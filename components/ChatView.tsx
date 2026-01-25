import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mode, Message } from '../types';
import { MODES } from '../constants';
import { getChatInstance, generateTextFromImage, resetChat } from '../services/geminiService';
import { processInputWithGuardrails, checkOutputSafety, checkForNSFWContent } from '../services/guardrailsService';
import { logConversation } from '../services/loggingService';
import { SendIcon, PaperclipIcon, CloseIcon, MicIcon, LinkIcon, EmojiIcon, UserIcon, BotIcon, NewChatIcon } from './Icons';
import Spinner from './Spinner';
import EmojiPicker from './EmojiPicker';
import { GroundingSource } from '../types';

interface ChatViewProps {
  mode: Mode.TextToText | Mode.ImageToText;
}

const IMAGE_EDIT_STYLES = [
  'Cyberpunk Glow Up',
  'Cartoonify Me',
  'Ghibli Makeover',
  'Oil Painting Filter',
  'Magazine Cover Edit',
  'Surreal Dream Filter',
  'Anime Scene Overlay',
  'Noir Lighting Treatment',
  '3D Sculpted Look',
  'High-Fashion Editorial',
];

const getHostname = (url: string): string => {
  if (!url) return '';
  try {
    return new URL(url).hostname;
  } catch (e) {
    console.warn(`Could not parse URL for hostname: ${url}`);
    return url;
  }
};

const ChatView: React.FC<ChatViewProps> = ({ mode }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const currentModeDetails = MODES.find(m => m.id === mode);

  // Load chat history from localStorage on mode change
  useEffect(() => {
    resetChat();
    try {
      const savedMessages = localStorage.getItem(`chatHistory_${mode}`);
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      } else {
        setMessages([]);
      }
    } catch (e) {
      console.error("Failed to load chat history from localStorage:", e);
      setMessages([]);
    }
  }, [mode]);

  // Save chat history to localStorage when messages change
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(`chatHistory_${mode}`, JSON.stringify(messages));
      } catch (e) {
        console.error("Failed to save chat history to localStorage:", e);
      }
    } else {
      localStorage.removeItem(`chatHistory_${mode}`);
    }
  }, [messages, mode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'hi-IN';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? prev + ' ' : '') + transcript);
      };

      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'aborted') {
          setIsListening(false);
          return;
        }

        let errorMessage = 'An unknown speech recognition error occurred.';
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          errorMessage = 'Microphone access denied. Please allow microphone access in your browser settings to use voice input.';
        } else if (event.error === 'audio-capture') {
          errorMessage = 'Microphone not found or could not be accessed. Please check your hardware.';
        } else if (event.error === 'network') {
          errorMessage = 'A network error occurred during speech recognition. Please check your connection.';
        } else if (event.error === 'no-speech') {
          setIsListening(false);
          return;
        } else {
          errorMessage = `Speech recognition failed: ${event.error}. Please try again.`;
        }
        setError(errorMessage);
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    }
    return () => recognitionRef.current?.abort();
  }, []);

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition is not supported by your browser.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setError(null);
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = err => reject(err);
    });
  };

  const handleStyleClick = (style: string) => {
    setInput(prev => `${style}${prev ? ': ' + prev : ''}`);
  };

  const handleEmojiSelect = (emoji: string) => {
    setInput(prev => prev + emoji);
    setIsEmojiPickerOpen(false);
  };

  const handleNewChat = () => {
    setMessages([]);
    setError(null);
    setInput('');
    setImageFile(null);
    setImagePreview(null);
    resetChat();
    localStorage.removeItem(`chatHistory_${mode}`);
  };

  const handleSendMessage = useCallback(async () => {
    if ((!input.trim() && !imageFile) || isLoading) return;

    const nsfwError = mode === Mode.ImageToText ? checkForNSFWContent(input) : null;
    const nsfwDetected = !!nsfwError;

    if (nsfwError) {
      setError(nsfwError);
      logConversation({
        timestamp: new Date().toISOString(),
        userInput: input,
        geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${nsfwError}]`,
        source: mode,
        filters: { piiRedacted: false, sensitiveDetected: false, jailbreakDetected: false, nsfwDetected: true }
      });
      return;
    }

    const { processedText, error: guardrailError, filters: guardrailFilters } = processInputWithGuardrails(input);
    if (guardrailError) {
      setError(guardrailError);
      logConversation({
        timestamp: new Date().toISOString(),
        userInput: input,
        geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${guardrailError}]`,
        source: mode,
        filters: { ...guardrailFilters, nsfwDetected: false }
      });
      return;
    }
    const safeInput = processedText;

    setError(null);
    setIsLoading(true);
    setIsEmojiPickerOpen(false);

    const currentImageFile = imageFile;
    let imageForMessageDataUrl: string | undefined = undefined;
    if (currentImageFile) {
      const base64Data = await fileToBase64(currentImageFile);
      imageForMessageDataUrl = `data:${currentImageFile.type};base64,${base64Data}`;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input, // ✅ always string
      image: imageForMessageDataUrl,
    };
    setMessages(prev => [...prev, userMessage]);

    setInput('');
    setImageFile(null);
    setImagePreview(null);

    const combinedFilters = { ...guardrailFilters, nsfwDetected };

    try {
      if (mode === Mode.ImageToText && currentImageFile) {
        const base64Image = (imageForMessageDataUrl as string).split(',')[1];
        const response = await generateTextFromImage(safeInput, base64Image, currentImageFile.type);

        const safetyError = checkOutputSafety(response);
        if (safetyError) {
          setError(safetyError);
          logConversation({
            timestamp: new Date().toISOString(),
            userInput: safeInput,
            geminiResponse: `[BLOCKED BY API: ${safetyError}]`,
            source: mode,
            filters: combinedFilters
          });
        } else {
          const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
          let finalSources: GroundingSource[] = [];
          if (groundingChunks) {
            const sourcesFromChunk = groundingChunks
              .map((c: any) => ({ uri: c.web?.uri || '', title: c.web?.title || '' }))
              .filter((s: GroundingSource) => s.uri && s.title);
            finalSources.push(...sourcesFromChunk);
          }
          const uniqueSources = Array.from(new Map(finalSources.map(item => [item.uri, item])).values());

          const modelText = response.text ?? ''; // ✅ fix: string | undefined -> string

          const modelMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: modelText, // ✅ always string
            sources: uniqueSources.length > 0 ? uniqueSources : undefined,
          };

          setMessages(prev => [...prev, modelMessage]);

          logConversation({
            timestamp: new Date().toISOString(),
            userInput: safeInput,
            geminiResponse: modelText, // ✅ always string
            source: mode,
            filters: combinedFilters
          });
        }
      } else {
        const chat = getChatInstance();
        const stream = await chat.sendMessageStream({ message: safeInput });

        let modelResponse = '';
        let finalSources: GroundingSource[] = [];
        const modelMessageId = (Date.now() + 1).toString();

        setMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '...' }]);

        for await (const chunk of stream) {
          const safetyError = checkOutputSafety(chunk);
          if (safetyError) {
            setError(safetyError);
            setMessages(prev => prev.filter(m => m.id !== modelMessageId));
            logConversation({
              timestamp: new Date().toISOString(),
              userInput: safeInput,
              geminiResponse: `[BLOCKED BY API: ${safetyError}]`,
              source: mode,
              filters: combinedFilters
            });
            break;
          }

          // ✅ chunk.text can be undefined depending on SDK typing
          modelResponse += chunk.text ?? '';

          const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (groundingChunks) {
            const sourcesFromChunk = groundingChunks
              .map((c: any) => ({ uri: c.web?.uri || '', title: c.web?.title || '' }))
              .filter((s: GroundingSource) => s.uri && s.title);
            finalSources.push(...sourcesFromChunk);
          }

          const uniqueSources = Array.from(new Map(finalSources.map(item => [item.uri, item])).values());

          setMessages(prev =>
            prev.map(m => (m.id === modelMessageId ? { ...m, text: modelResponse, sources: uniqueSources } : m))
          );
        }

        if (!error) {
          logConversation({
            timestamp: new Date().toISOString(),
            userInput: safeInput,
            geminiResponse: modelResponse, // ✅ always string
            source: mode,
            filters: combinedFilters
          });
        }
      }
    } catch (e: any) {
      const msg = e?.message ? String(e.message) : 'An error occurred. Please try again.';
      setError(msg);
      console.error(e);
      logConversation({
        timestamp: new Date().toISOString(),
        userInput: safeInput,
        geminiResponse: `[ERROR: ${msg}]`,
        source: mode,
        filters: combinedFilters
      });
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, imageFile, mode, error]);

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (mode !== Mode.ImageToText || imageFile) return;
    const items = e.clipboardData.items;
    for (const item of Array.from(items) as DataTransferItem[]) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          setImageFile(file);
          setImagePreview(URL.createObjectURL(file));
        }
        break;
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-800/50" onPaste={handlePaste}>
      <div className="flex-1 overflow-y-auto p-6 space-y-6 relative">
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={handleNewChat}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-slate-700/80 rounded-full hover:bg-slate-700 transition-colors text-slate-300 backdrop-blur-sm"
            aria-label="Start a new chat"
            title="Start a new chat"
          >
            <NewChatIcon className="w-5 h-5" /> New Chat
          </button>
        </div>

        {messages.length === 0 && !isLoading && (
          <div className="text-center text-slate-400 flex flex-col items-center justify-center h-full">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-fuchsia-500 to-purple-600 text-transparent bg-clip-text">
              VibeBot
            </h1>
            <p className="mt-2">{currentModeDetails?.description}</p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && <BotIcon className="w-8 h-8 flex-shrink-0 rounded-full mt-1" />}
            <div
              className={`max-w-3xl p-4 rounded-xl ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-purple-600 text-white rounded-bl-none'
              }`}
            >
              {msg.image && <img src={msg.image} alt="user upload" className="rounded-lg mb-2 max-h-64" />}
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-4 pt-3 border-t border-purple-500/50">
                  <h4 className="text-xs font-semibold text-purple-200 mb-2 flex items-center gap-2">
                    <LinkIcon className="w-4 h-4" />
                    Sources
                  </h4>
                  <div className="flex flex-col space-y-2">
                    {msg.sources.map((source, index) => (
                      <a
                        key={index}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-purple-300 hover:underline truncate"
                        title={source.uri}
                      >
                        {index + 1}. {source.title || getHostname(source.uri)}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {msg.role === 'user' && <UserIcon className="w-8 h-8 flex-shrink-0 rounded-full mt-1" />}
          </div>
        ))}

        {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
          <div className="flex gap-4">
            <BotIcon className="w-8 h-8 flex-shrink-0 rounded-full mt-1" />
            <div className="max-w-xl p-4 rounded-xl bg-slate-700/60 rounded-bl-none">
              <Spinner />
            </div>
          </div>
        )}

        {error && <p className="text-red-400 text-center">{error}</p>}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-700/50">
        <div className="bg-slate-700/50 rounded-xl p-2 flex flex-col relative">
          {isEmojiPickerOpen && (
            <div className="absolute bottom-full right-0 mb-2">
              <EmojiPicker onSelect={handleEmojiSelect} onClose={() => setIsEmojiPickerOpen(false)} />
            </div>
          )}

          {imagePreview && (
            <div className="relative w-24 h-24 m-2">
              <img src={imagePreview} alt="preview" className="rounded-md object-cover w-full h-full" />
              <button
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-slate-800 rounded-full p-1 text-white hover:bg-red-500"
                aria-label="Remove image"
                title="Remove image"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          )}

          {mode === Mode.ImageToText && imagePreview && (
            <div className="px-2 pt-1 pb-3 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="text-sm font-medium text-slate-400">Styles:</span>
                {IMAGE_EDIT_STYLES.map(style => (
                  <button
                    key={style}
                    onClick={() => handleStyleClick(style)}
                    className="px-3 py-1 text-sm bg-slate-600/50 rounded-full hover:bg-slate-600 transition-colors text-slate-200"
                    aria-label={`Apply style: ${style}`}
                    title={`Apply style: ${style}`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center">
            {mode === Mode.ImageToText && (
              <label
                htmlFor="file-upload"
                aria-label="Attach an image"
                title="Attach an image"
                className="p-3 rounded-full hover:bg-purple-600/30 text-slate-400 hover:text-white cursor-pointer transition-colors"
              >
                <PaperclipIcon className="w-6 h-6" />
                <input id="file-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            )}

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={isListening ? "Listening..." : "Hinglish mein kuch poochho..."}
              className="flex-1 bg-transparent p-3 focus:outline-none resize-none text-slate-200 placeholder-slate-500"
              rows={1}
              disabled={isListening}
            />

            <button
              onClick={() => setIsEmojiPickerOpen(prev => !prev)}
              aria-label="Add emoji"
              title="Add emoji"
              className="p-3 rounded-full hover:bg-slate-600/70 text-slate-400 cursor-pointer transition-colors"
            >
              <EmojiIcon className="w-6 h-6" />
            </button>

            {(mode === Mode.TextToText || mode === Mode.ImageToText) && (
              <button
                onClick={handleToggleListening}
                aria-label={isListening ? 'Stop listening' : 'Start listening'}
                title={isListening ? 'Stop listening' : 'Start listening'}
                className={`p-3 rounded-full hover:bg-slate-600/70 cursor-pointer transition-colors ${
                  isListening ? 'text-red-500 animate-pulse' : 'text-slate-400'
                }`}
              >
                <MicIcon className="w-6 h-6" />
              </button>
            )}

            <button
              onClick={handleSendMessage}
              disabled={isLoading || (!input.trim() && !imageFile)}
              aria-label="Send message"
              title="Send message"
              className="p-3 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
            >
              <SendIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatView;
