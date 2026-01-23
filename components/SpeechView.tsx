
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { connectToSpeechSession } from '../services/geminiService';
import { checkOutputSafety, analyzeTextForLogging } from '../services/guardrailsService';
import { logConversation } from '../services/loggingService';
import { MicIcon, StopIcon, TrashIcon } from './Icons';
import { TranscriptEntry, Mode } from '../types';
import { Blob, LiveServerMessage } from '@google/genai';
import { VOICES } from '../constants';

// --- Singleton AudioContext Management ---
// Using module-level singletons for AudioContexts is more robust against browser
// policies that may suspend or close contexts unexpectedly. These getters ensure
// a valid, running context is available when needed.
let inputAudioContext: AudioContext | null = null;
let outputAudioContext: AudioContext | null = null;

const getInputAudioContext = () => {
    if (!inputAudioContext || inputAudioContext.state === 'closed') {
        inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    }
    return inputAudioContext;
};

const getOutputAudioContext = () => {
    if (!outputAudioContext || outputAudioContext.state === 'closed') {
        outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    return outputAudioContext;
};

// --- Audio Encoding/Decoding Helpers ---
function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const SpeechView: React.FC = () => {
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [status, setStatus] = useState<'idle' | 'listening' | 'speaking' | 'searching' | 'error'>('idle');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState(VOICES[0]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');
  const analyserRef = useRef<AnalyserNode | null>(null);
  const visualizerDataArrayRef = useRef<Uint8Array | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const savedTranscript = localStorage.getItem('speechTranscriptHistory');
      if (savedTranscript) {
        setTranscript(JSON.parse(savedTranscript));
      }
    } catch (e) {
      console.error("Failed to load transcript history:", e);
    }
  }, []);

  useEffect(() => {
    try {
      if (transcript.length > 0) {
        localStorage.setItem('speechTranscriptHistory', JSON.stringify(transcript));
      } else {
        localStorage.removeItem('speechTranscriptHistory');
      }
    } catch (e) {
      console.error("Failed to save transcript history:", e);
    }
  }, [transcript]);

  const addTranscriptEntry = useCallback((speaker: 'user' | 'model', text: string) => {
    if (!text.trim()) return;
    setTranscript((prev) => {
        const lastEntry = prev.length > 0 ? prev[prev.length - 1] : null;
        if (lastEntry && lastEntry.speaker === speaker) {
            const newTranscript = [...prev];
            newTranscript[newTranscript.length - 1] = {
                ...lastEntry,
                text: lastEntry.text + text,
            };
            return newTranscript;
        } else {
            return [...prev, { speaker, text }];
        }
    });
  }, []);

  const drawVisualizer = useCallback(() => {
    if (!analyserRef.current || !visualizerDataArrayRef.current || !canvasRef.current) {
        return;
    }

    animationFrameIdRef.current = requestAnimationFrame(drawVisualizer);
    
    analyserRef.current.getByteFrequencyData(visualizerDataArrayRef.current);
    
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = visualizerDataArrayRef.current;

    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
    const barWidth = (canvas.width / bufferLength) * 1.5;
    let barHeight;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] * 0.4;
        const gradient = canvasCtx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        gradient.addColorStop(0, '#a855f7');
        gradient.addColorStop(1, '#d946ef');
        canvasCtx.fillStyle = gradient;
        canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
    }
  }, []);

  const stopSession = useCallback(() => {
    sessionPromiseRef.current?.then(session => session.close());
    sessionPromiseRef.current = null;

    if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
    }

    if(scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
    }
    
    if (inputAudioContext && inputAudioContext.state !== 'closed') {
        inputAudioContext.close();
        inputAudioContext = null;
    }
    if (outputAudioContext && outputAudioContext.state !== 'closed') {
        outputAudioContext.close();
        outputAudioContext = null;
    }
    
    for (const source of audioSourcesRef.current.values()) {
        source.stop();
    }
    audioSourcesRef.current.clear();

    setIsSessionActive(false);
    setStatus('idle');
    
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);


  const startSession = useCallback(async () => {
    if (isSessionActive) return;
    setTranscript([]);
    setStatus('listening');
    setErrorMessage(null);

    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputDevices = devices.filter(device => device.kind === 'audioinput');

        if (audioInputDevices.length === 0) {
            throw new DOMException(
                'No microphone was found. Please connect a microphone and grant permission to use it.', 
                'NotFoundError'
            );
        }

        mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        const iac = getInputAudioContext();
        if (iac.state === 'suspended') await iac.resume();

        const oac = getOutputAudioContext();
        if (oac.state === 'suspended') await oac.resume();
        
        // "Unlock" audio playback by playing a silent buffer. This is a common workaround for
        // strict browser autoplay policies, ensuring the audio context is active for later use.
        const buffer = oac.createBuffer(1, 1, oac.sampleRate);
        const sourceNode = oac.createBufferSource();
        sourceNode.buffer = buffer;
        sourceNode.connect(oac.destination);
        sourceNode.start(0);

        const analyser = iac.createAnalyser();
        analyser.fftSize = 128;
        analyserRef.current = analyser;
        visualizerDataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);

        const inputLangName = 'English (US)';
        const outputLangName = 'Hinglish (India)';
        
        sessionPromiseRef.current = connectToSpeechSession({
            onopen: () => {
                setIsSessionActive(true);
                const currentInputContext = getInputAudioContext();
                const source = currentInputContext.createMediaStreamSource(mediaStreamRef.current!);
                scriptProcessorRef.current = currentInputContext.createScriptProcessor(4096, 1, 1);
                
                const muteNode = currentInputContext.createGain();
                muteNode.gain.value = 0;
                
                source.connect(analyserRef.current!);
                source.connect(scriptProcessorRef.current);
                scriptProcessorRef.current.connect(muteNode);
                muteNode.connect(currentInputContext.destination);

                scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                    const l = inputData.length;
                    const int16 = new Int16Array(l);
                    for (let i = 0; i < l; i++) {
                        int16[i] = inputData[i] * 32768;
                    }
                    const pcmBlob: Blob = {
                        data: encode(new Uint8Array(int16.buffer)),
                        mimeType: 'audio/pcm;rate=16000',
                    };
                    sessionPromiseRef.current?.then((session) => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };
            },
            onmessage: async (message: LiveServerMessage) => {
                 // --- Output Guardrail Check ---
                const safetyError = checkOutputSafety(message.serverContent?.modelTurn);
                if (safetyError) {
                    setErrorMessage(safetyError);
                    setStatus('error');
                    stopSession();
                    return;
                }

                if (message.serverContent?.outputTranscription) {
                    addTranscriptEntry('model', message.serverContent.outputTranscription.text);
                    currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                } 
                if (message.serverContent?.inputTranscription) {
                    addTranscriptEntry('user', message.serverContent.inputTranscription.text);
                    currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                }

                if (message.serverContent?.turnComplete) {
                    const { redactedText, filters } = analyzeTextForLogging(currentInputTranscriptionRef.current);
                    logConversation({
                        timestamp: new Date().toISOString(),
                        userInput: redactedText,
                        geminiResponse: currentOutputTranscriptionRef.current,
                        source: Mode.SpeechToSpeech,
                        filters,
                    });
                    currentInputTranscriptionRef.current = '';
                    currentOutputTranscriptionRef.current = '';
                }

                const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                if (audioData) {
                    setStatus('speaking');
                    const audioContext = getOutputAudioContext();
                    if (audioContext.state === 'suspended') {
                        await audioContext.resume();
                    }
                    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContext.currentTime);
                    const audioBuffer = await decodeAudioData(decode(audioData), audioContext, 24000, 1);
                    const source = audioContext.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(audioContext.destination);
                    source.onended = () => {
                        audioSourcesRef.current.delete(source);
                        if(audioSourcesRef.current.size === 0) {
                            setStatus('listening');
                        }
                    };
                    source.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += audioBuffer.duration;
                    audioSourcesRef.current.add(source);
                }
                
                if (message.serverContent?.interrupted) {
                    for (const source of audioSourcesRef.current.values()) {
                        source.stop();
                    }
                    audioSourcesRef.current.clear();
                    nextStartTimeRef.current = 0;
                }
            },
            onerror: (e: ErrorEvent) => {
                console.error('Session error:', e);
                let detail = "Please check your network connection and try again.";
                if (e.error && e.error.message) {
                    detail = e.error.message;
                } else if (e.message) {
                    detail = e.message;
                }
                setErrorMessage(`A connection error occurred: ${detail}`);
                setStatus('error');
                stopSession();
            },
            onclose: () => {
                stopSession();
            },
        }, selectedVoice, inputLangName, outputLangName);

    } catch (err) {
        console.error('Failed to start session:', err);
        setStatus('error');
        if (err instanceof DOMException) {
            if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                setErrorMessage('Microphone not found. Please ensure a microphone is connected and enabled in your system settings.');
            } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setErrorMessage('Microphone access was denied. Please allow microphone access in your browser settings.');
            } else {
                 setErrorMessage(`Could not access microphone: ${err.message}. Please check your hardware and browser settings.`);
            }
        } else if (err instanceof Error) {
            setErrorMessage(err.message || 'An unexpected error occurred.');
        } else {
            setErrorMessage('An unexpected error occurred while starting the session.');
        }
    }
  }, [isSessionActive, stopSession, addTranscriptEntry, selectedVoice]);

  useEffect(() => {
    if (isSessionActive) {
        drawVisualizer();
    } else {
        if (animationFrameIdRef.current) {
            cancelAnimationFrame(animationFrameIdRef.current);
            animationFrameIdRef.current = null;
        }
    }
  }, [isSessionActive, drawVisualizer]);


  useEffect(() => {
    return () => {
      stopSession();
    };
  }, [stopSession]);

  const handleClearTranscript = () => {
    setTranscript([]);
  };

  return (
    <div className="flex flex-col h-full bg-slate-800/50 p-6">
      <div className="flex-1 overflow-y-auto space-y-4 pr-4 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
        {transcript.length === 0 && !isSessionActive ? (
            <div className="text-center text-slate-400 flex flex-col items-center justify-center h-full">
                {status === 'error' && errorMessage ? (
                    <div className="text-center text-red-400 bg-red-900/30 p-4 rounded-lg">
                        <p className="font-semibold">Session Ended</p>
                        <p className="text-sm mt-1">{errorMessage}</p>
                    </div>
                ) : (
                    <>
                        <div className="mb-6 w-full max-w-xs mx-auto">
                            <div>
                                <label htmlFor="voice-select-speech" className="block text-sm font-medium text-slate-400 mb-2">VibeBot's Voice</label>
                                <select
                                    id="voice-select-speech"
                                    value={selectedVoice}
                                    onChange={(e) => setSelectedVoice(e.target.value)}
                                    className="w-full bg-slate-700/50 border border-slate-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                                >
                                    {VOICES.map(voice => (
                                        <option key={voice} value={voice}>{voice}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <p>Click the mic to start a conversation.</p>
                    </>
                )}
            </div>
        ) : (
            transcript.map((entry, index) => (
                <div key={index} className={`flex ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <p className={`max-w-xl p-3 rounded-lg text-white ${entry.speaker === 'user' ? 'bg-blue-600' : 'bg-purple-600'}`}>
                        {entry.text}
                    </p>
                </div>
            ))
        )}
      </div>

      <div className="h-24 flex items-center justify-center">
        <canvas
            ref={canvasRef}
            width="300"
            height="80"
            className="transition-opacity duration-500"
            style={{ opacity: isSessionActive && status !== 'speaking' ? 1 : 0 }}
        />
      </div>

      <div className="pt-2 border-t border-slate-700/50 flex flex-col items-center">
        <div className="flex items-center gap-4">
            <button
            onClick={isSessionActive ? stopSession : startSession}
            className={`flex items-center justify-center w-20 h-20 rounded-full text-white transition-all duration-300 transform hover:scale-105 ${
                isSessionActive ? 'bg-red-600 hover:bg-red-500' : 'bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:opacity-90'
            } ${status === 'listening' ? 'animate-pulse' : ''}`}
            >
            {isSessionActive ? <StopIcon className="w-8 h-8"/> : <MicIcon className="w-8 h-8"/>}
            </button>
            {transcript.length > 0 && !isSessionActive && (
                <button onClick={handleClearTranscript} aria-label="Clear transcript" className="p-3 rounded-full text-slate-400 bg-slate-700 hover:bg-red-500/30 hover:text-red-400 transition-colors">
                    <TrashIcon className="w-6 h-6" />
                </button>
            )}
        </div>
        <p className="mt-4 text-slate-400 capitalize">{status === 'error' ? 'Error' : status}</p>
      </div>
    </div>
  );
};

export default SpeechView;