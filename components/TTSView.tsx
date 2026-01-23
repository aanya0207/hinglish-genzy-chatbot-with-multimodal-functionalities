import React, { useState, useEffect, useRef } from 'react';
import { generateSpeech, generateVibeBotText } from '../services/geminiService';
import { processInputWithGuardrails } from '../services/guardrailsService';
import { logConversation } from '../services/loggingService';
import { Mode } from '../types';
import { SpeakerIcon, SendIcon, PlayIcon, PauseIcon } from './Icons';
import Spinner from './Spinner';
import { VOICES } from '../constants';

// --- Audio Decoding and WAV Conversion Helpers ---

// Decodes a base64 string into a Uint8Array.
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Decodes raw PCM audio data into an AudioBuffer.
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

// Converts an AudioBuffer to a WAV file ArrayBuffer.
function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
    const numOfChan = buffer.numberOfChannels,
        length = buffer.length * numOfChan * 2 + 44,
        wavBuffer = new ArrayBuffer(length),
        view = new DataView(wavBuffer),
        channels = [],
        sampleRate = buffer.sampleRate;
    let offset = 0,
        pos = 0;

    const setUint16 = (data: number) => {
        view.setUint16(pos, data, true);
        pos += 2;
    }
    const setUint32 = (data: number) => {
        view.setUint32(pos, data, true);
        pos += 4;
    }

    setUint32(0x46464952); // "RIFF"
    setUint32(length - 8);
    setUint32(0x45564157); // "WAVE"
    setUint32(0x20746d66); // "fmt " chunk
    setUint32(16);
    setUint16(1);
    setUint16(numOfChan);
    setUint32(sampleRate);
    setUint32(sampleRate * 2 * numOfChan);
    setUint16(numOfChan * 2);
    setUint16(16);
    setUint32(0x61746164); // "data" chunk
    setUint32(length - pos - 4);

    for (let i = 0; i < buffer.numberOfChannels; i++) {
        channels.push(buffer.getChannelData(i));
    }

    while (pos < length) {
        for (let i = 0; i < numOfChan; i++) {
            let sample = Math.max(-1, Math.min(1, channels[i][offset]));
            sample = (sample < 0 ? sample * 0x8000 : sample * 0x7FFF) | 0;
            view.setInt16(pos, sample, true);
            pos += 2;
        }
        offset++;
    }

    return wavBuffer;
}


const SAMPLE_RATE = 24000;

const TTSView: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [selectedVoice, setSelectedVoice] = useState(VOICES[0]);
    const [rate, setRate] = useState(1.0);
    const [pitch, setPitch] = useState(0);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const audioContextRef = useRef<AudioContext | null>(null);
    const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

    const getAudioContext = () => {
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: SAMPLE_RATE });
        }
        return audioContextRef.current;
    };

    useEffect(() => {
        // Cleanup function to close the AudioContext when the component unmounts.
        return () => {
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
                audioContextRef.current.close();
            }
        };
    }, []);

    useEffect(() => {
        return () => {
            if (audioUrl) URL.revokeObjectURL(audioUrl);
            if (audioSourceRef.current) audioSourceRef.current.stop();
        };
    }, [audioUrl]);

    const stopPlayback = () => {
        if (audioSourceRef.current) {
            audioSourceRef.current.stop();
            audioSourceRef.current.disconnect();
            audioSourceRef.current = null;
        }
        setIsPlaying(false);
    };

    const togglePlayback = async () => {
        if (isPlaying) {
            stopPlayback();
            return;
        }

        const audioContext = getAudioContext();
        if (!audioBuffer || !audioContext) return;
        
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }

        stopPlayback(); // Stop any previous playback

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = rate;
        source.connect(audioContext.destination);
        source.start(0);
        
        source.onended = () => {
            setIsPlaying(false);
            audioSourceRef.current = null;
        };

        audioSourceRef.current = source;
        setIsPlaying(true);
    };


    const handleSubmit = async () => {
        if (!prompt.trim() || isLoading) return;

        const { processedText, error: guardrailError, filters: guardrailFilters } = processInputWithGuardrails(prompt);
        if (guardrailError) {
          setError(guardrailError);
          logConversation({
              timestamp: new Date().toISOString(),
              userInput: prompt,
              geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${guardrailError}]`,
              source: Mode.TextToSpeech,
              filters: { ...guardrailFilters, nsfwDetected: false }
          });
          return;
        }
        const safePrompt = processedText;
        const combinedFilters = { ...guardrailFilters, nsfwDetected: false };

        setIsLoading(true);
        setError(null);
        stopPlayback();
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
        setAudioBuffer(null);

        try {
            const vibeBotText = await generateVibeBotText(safePrompt);

            const instructions = [];
            if (rate <= 0.75) instructions.push("at a very slow pace");
            else if (rate < 1.0) instructions.push("at a slow pace");
            else if (rate >= 1.25) instructions.push("at a quick pace");
            else if (rate > 1.0) instructions.push("at a slightly quick pace");

            if (pitch <= -6) instructions.push("with a very low pitch");
            else if (pitch < 0) instructions.push("with a low pitch");
            else if (pitch >= 6) instructions.push("with a very high pitch");
            else if (pitch > 0) instructions.push("with a high pitch");

            let finalPrompt = vibeBotText;
            if (instructions.length > 0) {
                finalPrompt = `Say the following ${instructions.join(' and ')}: "${vibeBotText}"`;
            }

            const base64Audio = await generateSpeech(finalPrompt, selectedVoice);
            const audioContext = getAudioContext();
            if (!audioContext) throw new Error("AudioContext could not be created.");


            const audioBytes = decode(base64Audio);
            const buffer = await decodeAudioData(audioBytes, audioContext, SAMPLE_RATE, 1);
            setAudioBuffer(buffer);

            // Create WAV for download link
            const wavBuffer = audioBufferToWav(buffer);
            const blob = new Blob([wavBuffer], { type: 'audio/wav' });
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);

            logConversation({
                timestamp: new Date().toISOString(),
                userInput: safePrompt,
                geminiResponse: '[Audio Generated Successfully]',
                source: Mode.TextToSpeech,
                filters: combinedFilters
            });

        } catch (e: any) {
            console.error('Text-to-Speech failed:', e);
            setError(e.message || 'An error occurred. Please try again.');
            logConversation({
                timestamp: new Date().toISOString(),
                userInput: safePrompt,
                geminiResponse: `[ERROR: ${e.message}]`,
                source: Mode.TextToSpeech,
                filters: combinedFilters
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-800/50">
            <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
                {isLoading ? (
                    <div className="text-center">
                        <Spinner />
                        <p className="mt-4 text-slate-400">Generating audio...</p>
                    </div>
                ) : error ? (
                    <div className="text-center text-red-400 bg-red-900/30 p-4 rounded-lg">
                        <p className="font-semibold">Generation Failed</p>
                        <p className="text-sm mt-1">{error}</p>
                    </div>
                ) : audioBuffer ? (
                    <div className="flex flex-col items-center gap-6 w-full max-w-md">
                         <button
                            onClick={togglePlayback}
                            className="flex items-center justify-center w-20 h-20 rounded-full text-white transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:opacity-90"
                            aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                        >
                            {isPlaying ? <PauseIcon className="w-8 h-8"/> : <PlayIcon className="w-8 h-8"/>}
                        </button>
                        <a
                            href={audioUrl!}
                            download={`vibebot-tts-${new Date().toISOString()}.wav`}
                            className="inline-flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-colors font-semibold"
                        >
                            Download Audio
                        </a>
                    </div>
                ) : (
                    <div className="text-center text-slate-400">
                        <SpeakerIcon className="w-24 h-24 mx-auto text-slate-600" />
                        <h2 className="mt-4 text-xl font-semibold">Text to Speech</h2>
                        <p className="mt-2">Enter some text and hear VibeBot say it.</p>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-slate-700/50">
                <div className="bg-slate-700/50 rounded-xl p-2 flex flex-col">
                    <div className="flex items-center">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSubmit();
                                }
                            }}
                            placeholder="Enter text to generate speech..."
                            className="flex-1 bg-transparent p-3 focus:outline-none resize-none placeholder-slate-500"
                            rows={3}
                            disabled={isLoading}
                        />
                         <button
                            onClick={handleSubmit}
                            disabled={isLoading || !prompt.trim()}
                            className="p-3 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed hover:opacity-90 transition-opacity self-end"
                            aria-label="Generate speech"
                        >
                            <SendIcon className="w-6 h-6" />
                        </button>
                    </div>
                     <div className="p-3 border-t border-slate-700/50 mt-2 grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4 items-center">
                        <div className="flex items-center">
                            <label htmlFor="voice-select" className="text-sm font-medium text-slate-400 mr-3 whitespace-nowrap">Voice:</label>
                            <select
                                id="voice-select"
                                value={selectedVoice}
                                onChange={(e) => setSelectedVoice(e.target.value)}
                                disabled={isLoading}
                                className="w-full bg-slate-600/50 rounded-md px-3 py-1.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                            >
                                {VOICES.map(voice => (
                                    <option key={voice} value={voice}>{voice}</option>
                                ))}
                            </select>
                        </div>
                         <div className="flex flex-col">
                            <label htmlFor="rate-slider" className="text-sm font-medium text-slate-400 mb-1">Rate ({rate.toFixed(1)}x)</label>
                            <input 
                                id="rate-slider"
                                type="range" 
                                min="0.5" 
                                max="2.0" 
                                step="0.1" 
                                value={rate} 
                                onChange={(e) => setRate(parseFloat(e.target.value))} 
                                disabled={isLoading}
                                className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                aria-label="Speech rate"
                            />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="pitch-slider" className="text-sm font-medium text-slate-400 mb-1">Pitch ({pitch > 0 ? '+' : ''}{pitch})</label>
                            <input 
                                id="pitch-slider"
                                type="range" 
                                min="-10" 
                                max="10" 
                                step="1" 
                                value={pitch} 
                                onChange={(e) => setPitch(parseInt(e.target.value, 10))}
                                disabled={isLoading}
                                className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                aria-label="Speech pitch"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TTSView;