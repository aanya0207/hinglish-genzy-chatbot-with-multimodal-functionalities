# VibeBot UI Spec

## Existing Code
// .env.local
GEMINI_API_KEY="AIzaSyCEGlTagCNFfLP2QkvPUKyy3f3fVjKfL9U"
SERPAPI_API_KEY

// App.tsx

import React, { useState } from 'react';
import { Mode } from './types';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import ImageView from './components/ImageView';
import SpeechView from './components/SpeechView';
import ChatWithDocumentView from './components/ChatWithDocumentView';
import TTSView from './components/TTSView';
import LogView from './components/LogView';

const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>(Mode.TextToText);

  const renderView = () => {
    switch (mode) {
      case Mode.TextToText:
        return <ChatView key={Mode.TextToText} mode={Mode.TextToText} />;
      case Mode.ImageToText:
        return <ChatView key={Mode.ImageToText} mode={Mode.ImageToText} />;
      case Mode.TextToImage:
        return <ImageView />;
      case Mode.SpeechToSpeech:
        return <SpeechView key={Mode.SpeechToSpeech} />;
      case Mode.ChatWithDocument:
        return <ChatWithDocumentView />;
      case Mode.TextToSpeech:
        return <TTSView />;
      case Mode.LogViewer:
        return <LogView />;
      default:
        return <ChatView key={Mode.TextToText} mode={Mode.TextToText} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-200 font-sans">
      <Sidebar currentMode={mode} setMode={setMode} />
      <main className="flex-1 flex flex-col overflow-hidden">
        {renderView()}
      </main>
    </div>
  );
};

export default App;

// constants.tsx

import React from 'react';
import { Mode } from './types';
import { MessageIcon, ImageIcon, PhotoIcon, MicIcon, DocumentIcon, SpeakerIcon, FileCodeIcon } from './components/Icons';

export const MODES = [
  {
    id: Mode.TextToText,
    name: 'Chat',
    icon: <MessageIcon className="w-5 h-5" />,
    description: "Engage in a text-based conversation."
  },
  {
    id: Mode.ImageToText,
    name: 'Image Chat',
    icon: <PhotoIcon className="w-5 h-5" />,
    description: "Upload an image and ask questions about it."
  },
  {
    id: Mode.TextToImage,
    name: 'Image Generation',
    icon: <ImageIcon className="w-5 h-5" />,
    description: "Create an image from a text description."
  },
  {
    id: Mode.SpeechToSpeech,
    name: 'Voice Conversation',
    icon: <MicIcon className="w-5 h-5" />,
    description: "Have a real-time voice conversation."
  },
  {
    id: Mode.ChatWithDocument,
    name: 'Chat with Document',
    icon: <DocumentIcon className="w-5 h-5" />,
    description: "Upload a document and ask questions about it."
  },
  {
    id: Mode.TextToSpeech,
    name: 'Text to Speech',
    icon: <SpeakerIcon className="w-5 h-5" />,
    description: "Convert text into natural-sounding speech."
  },
  {
    id: Mode.LogViewer,
    name: 'History Log',
    icon: <FileCodeIcon className="w-5 h-5" />,
    description: "View all conversation history as a live JSON object."
  },
];

export const VOICES = ['Zephyr', 'Kore', 'Puck', 'Charon', 'Fenrir', 'Echo', 'Sierra', 'Tango', 'Nova', 'Luna', 'Atlas'];

// index.html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VibeBot</title>
    <script src="https://cdn.tailwindcss.com"></script>
  <script type="importmap">
{
  "imports": {
    "react-dom/": "https://aistudiocdn.com/react-dom@^19.2.0/",
    "@google/genai": "https://aistudiocdn.com/@google/genai@^1.24.0",
    "react/": "https://aistudiocdn.com/react@^19.2.0/",
    "react": "https://aistudiocdn.com/react@^19.2.0",
    "dompurify": "https://aistudiocdn.com/dompurify@^3.3.0"
  }
}
</script>
<link rel="stylesheet" href="/index.css">
</head>
  <body class="bg-slate-900 text-slate-200">
    <div id="root"></div>
    <script type="module" src="/index.tsx"></script>
  </body>
</html>

// index.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
//metadata.json
{
  "name": "Hinglish Genzy Chatbot",
  "description": "A feature-rich clone of Gemini, offering text-to-text, image-to-text, text-to-image, and real-time speech-to-speech conversations powered by the Google Gemini API.",
  "requestFramePermissions": [
    "microphone"
  ]
}
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "types": [
      "node"
    ],
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}
// types.ts
export enum Mode {
  TextToText = 'text-to-text',
  ImageToText = 'image-to-text',
  TextToImage = 'text-to-image',
  SpeechToSpeech = 'speech-to-speech',
  ChatWithDocument = 'chat-with-document',
  TextToSpeech = 'text-to-speech',
  LogViewer = 'log-viewer',
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // base64 data URL string
  sources?: GroundingSource[];
}

export interface TranscriptEntry {
  speaker: 'user' | 'model';
  text: string;
}

export interface DocumentChatHistoryItem {
  id: string;
  files: { name: string; content: string }[];
  messages: Message[];
  timestamp: number;
}

export interface ImageHistoryItem {
  id: string;
  prompt: string;
  image: string; // base64 data URL string
  timestamp: number;
}

export interface GuardrailFilters {
  piiRedacted: boolean;
  sensitiveDetected: boolean;
  jailbreakDetected: boolean;
  nsfwDetected: boolean;
}

export interface LogEntry {
  timestamp: string;
  userInput: string;
  geminiResponse: string;
  source: Mode | string;
  filters: GuardrailFilters;
}
// components
// components/ChatView.tsx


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
        reader.onerror = error => reject(error);
    });
  }
  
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
    resetChat(); // Resets the backend chat session
    localStorage.removeItem(`chatHistory_${mode}`); // Clear storage for the current mode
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

    const currentImageFile = imageFile; // Store ref before clearing state
    let imageForMessageDataUrl: string | undefined = undefined;
    if (currentImageFile) {
        const base64Data = await fileToBase64(currentImageFile);
        imageForMessageDataUrl = `data:${currentImageFile.type};base64,${base64Data}`;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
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
                const uniqueSources = Array.from(new Map(finalSources.map(item => [item['uri'], item])).values());

                const modelMessage: Message = {
                    id: (Date.now() + 1).toString(),
                    role: 'model',
                    text: response.text,
                    sources: uniqueSources.length > 0 ? uniqueSources : undefined,
                };
                setMessages(prev => [...prev, modelMessage]);
                logConversation({
                    timestamp: new Date().toISOString(),
                    userInput: safeInput,
                    geminiResponse: response.text,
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
                modelResponse += chunk.text;

                const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
                if (groundingChunks) {
                    const sourcesFromChunk = groundingChunks
                        .map((c: any) => ({ uri: c.web?.uri || '', title: c.web?.title || '' }))
                        .filter((s: GroundingSource) => s.uri && s.title);
                    finalSources.push(...sourcesFromChunk);
                }
                
                const uniqueSources = Array.from(new Map(finalSources.map(item => [item['uri'], item])).values());

                setMessages(prev => prev.map(m => 
                    m.id === modelMessageId ? { ...m, text: modelResponse, sources: uniqueSources } : m
                ));
            }

            if (!error) {
                logConversation({
                    timestamp: new Date().toISOString(),
                    userInput: safeInput,
                    geminiResponse: modelResponse,
                    source: mode,
                    filters: combinedFilters
                });
            }
        }
    } catch (e: any) {
      setError(e.message || 'An error occurred. Please try again.');
      console.error(e);
      logConversation({
        timestamp: new Date().toISOString(),
        userInput: safeInput,
        geminiResponse: `[ERROR: ${e.message}]`,
        source: mode,
        filters: combinedFilters
      });
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, imageFile, mode]);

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
          <button onClick={handleNewChat} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-slate-700/80 rounded-full hover:bg-slate-700 transition-colors text-slate-300 backdrop-blur-sm">
              <NewChatIcon className="w-5 h-5" /> New Chat
          </button>
        </div>
        {messages.length === 0 && !isLoading && (
            <div className="text-center text-slate-400 flex flex-col items-center justify-center h-full">
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-fuchsia-500 to-purple-600 text-transparent bg-clip-text">VibeBot</h1>
                <p className="mt-2">{currentModeDetails?.description}</p>
            </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
             {msg.role === 'model' && <BotIcon className="w-8 h-8 flex-shrink-0 rounded-full mt-1" />}
             <div className={`max-w-3xl p-4 rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-purple-600 text-white rounded-bl-none'}`}>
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
         {isLoading && messages.length > 0 && messages[messages.length-1].role === 'user' && (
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
                    <button onClick={removeImage} className="absolute -top-2 -right-2 bg-slate-800 rounded-full p-1 text-white hover:bg-red-500">
                        <CloseIcon className="w-4 h-4"/>
                    </button>
                </div>
            )}
            {mode === Mode.ImageToText && imagePreview && (
                <div className="px-2 pt-1 pb-3 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="text-sm font-medium text-slate-400">Styles:</span>
                        {IMAGE_EDIT_STYLES.map(style => (
                        <button key={style} onClick={() => handleStyleClick(style)} className="px-3 py-1 text-sm bg-slate-600/50 rounded-full hover:bg-slate-600 transition-colors text-slate-200">{style}</button>
                        ))}
                    </div>
                </div>
            )}
            <div className="flex items-center">
                {mode === Mode.ImageToText && (
                    <label htmlFor="file-upload" aria-label="Attach an image" className="p-3 rounded-full hover:bg-purple-600/30 text-slate-400 hover:text-white cursor-pointer transition-colors">
                        <PaperclipIcon className="w-6 h-6" />
                        <input id="file-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                )}
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                    placeholder={isListening ? "Listening..." : "Hinglish mein kuch poochho..."}
                    className="flex-1 bg-transparent p-3 focus:outline-none resize-none text-slate-200 placeholder-slate-500"
                    rows={1}
                    disabled={isListening}
                />
                 <button onClick={() => setIsEmojiPickerOpen(prev => !prev)} aria-label="Add emoji" className="p-3 rounded-full hover:bg-slate-600/70 text-slate-400 cursor-pointer transition-colors">
                    <EmojiIcon className="w-6 h-6" />
                </button>
                {(mode === Mode.TextToText || mode === Mode.ImageToText) && (
                    <button
                        onClick={handleToggleListening}
                        aria-label={isListening ? 'Stop listening' : 'Start listening'}
                        className={`p-3 rounded-full hover:bg-slate-600/70 cursor-pointer transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}
                    >
                        <MicIcon className="w-6 h-6" />
                    </button>
                )}
                <button
                    onClick={handleSendMessage}
                    disabled={isLoading || (!input.trim() && !imageFile)}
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
// components/ChatWithDocumentView.tsx

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Message, DocumentChatHistoryItem, Mode } from '../types';
import { getChatWithDocumentInstance } from '../services/geminiService';
import { processInputWithGuardrails, checkOutputSafety } from '../services/guardrailsService';
import { logConversation } from '../services/loggingService';
import { SendIcon, UploadIcon, DocumentIcon, CloseIcon, SummarizeIcon, KeypointsIcon, TableIcon, HistoryIcon, UserIcon, BotIcon } from './Icons';
import Spinner from './Spinner';
import type { Chat } from '@google/genai';

const ChatWithDocumentView: React.FC = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [filesContent, setFilesContent] = useState<{ name: string; content: string }[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [history, setHistory] = useState<DocumentChatHistoryItem[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [activePreviewFile, setActivePreviewFile] = useState<string | null>(null);
    
    const chatSessionRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('documentChatHistory');
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            }
        } catch (e) {
            console.error("Failed to load document chat history:", e);
        }
    }, []);

    useEffect(() => {
        if (filesContent.length === 0 || !currentSessionId || messages.length === 0) return;
        if (messages.length === 1 && messages[0].role === 'model' && messages[0].text === '...') return;

        const updateHistory = (prev: DocumentChatHistoryItem[]) => {
            const newHistoryEntry: DocumentChatHistoryItem = {
                id: currentSessionId,
                files: filesContent,
                messages,
                timestamp: Date.now(),
            };

            const existingIndex = prev.findIndex(item => item.id === currentSessionId);
            let updatedHistory;

            if (existingIndex > -1) {
                updatedHistory = [...prev];
                updatedHistory[existingIndex] = newHistoryEntry;
            } else {
                updatedHistory = [newHistoryEntry, ...prev];
            }
            
            const MAX_HISTORY_ITEMS = 20;
            if (updatedHistory.length > MAX_HISTORY_ITEMS) {
                updatedHistory = updatedHistory.slice(0, MAX_HISTORY_ITEMS);
            }

            try {
                localStorage.setItem('documentChatHistory', JSON.stringify(updatedHistory));
            } catch (e) {
                console.error("Failed to save chat history:", e);
            }
            return updatedHistory;
        };

        setHistory(updateHistory);
    }, [messages, filesContent, currentSessionId]);

    const handleFileChange = (selectedFiles: FileList | null) => {
        if (selectedFiles && selectedFiles.length > 0) {
            setError(null);
            const filesArray = Array.from(selectedFiles);
            setFiles(filesArray);
            readFiles(filesArray);
        }
    };

    const readFiles = (filesToRead: File[]) => {
        setIsLoading(true);
        const readers = filesToRead.map(file => {
            return new Promise<{ name: string, content: string }>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const content = e.target?.result as string;
                    resolve({ name: file.name, content });
                };
                reader.onerror = () => reject(`Failed to read file: ${file.name}`);
                reader.readAsText(file);
            });
        });

        Promise.all(readers)
            .then(contents => {
                setFilesContent(contents);
                setActivePreviewFile(contents[0]?.name || null);
                const newSessionId = Date.now().toString();
                setCurrentSessionId(newSessionId);
                startChatSession(contents);
                setIsLoading(false);
            })
            .catch(err => {
                setError(String(err));
                setIsLoading(false);
            });
    };

    const startChatSession = (docContents: { name: string, content: string }[]) => {
        chatSessionRef.current = getChatWithDocumentInstance(docContents);
        setMessages([]);
        setInput('');
    };
    
    const handleSendMessage = useCallback(async (prompt: string) => {
        if (!prompt.trim() || !chatSessionRef.current) return;

        const { processedText, error: guardrailError, filters: guardrailFilters } = processInputWithGuardrails(prompt);
        if (guardrailError) {
          setError(guardrailError);
          logConversation({
              timestamp: new Date().toISOString(),
              userInput: prompt,
              geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${guardrailError}]`,
              source: Mode.ChatWithDocument,
              filters: { ...guardrailFilters, nsfwDetected: false } // NSFW not checked here
          });
          return;
        }
        const safePrompt = processedText;
        const combinedFilters = { ...guardrailFilters, nsfwDetected: false };

        setIsLoading(true);
        setError(null);

        const userMessage: Message = { id: Date.now().toString(), role: 'user', text: prompt };
        setMessages(prev => [...prev, userMessage]);
        setInput('');

        try {
            const stream = await chatSessionRef.current.sendMessageStream({ message: safePrompt });
            
            let modelResponse = '';
            const modelMessageId = (Date.now() + 1).toString();
            setMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '...' }]);

            for await (const chunk of stream) {
                 const safetyError = checkOutputSafety(chunk);
                if (safetyError) {
                    setError(safetyError);
                    setMessages(prev => prev.filter(m => m.id !== modelMessageId));
                    logConversation({
                        timestamp: new Date().toISOString(),
                        userInput: safePrompt,
                        geminiResponse: `[BLOCKED BY API: ${safetyError}]`,
                        source: Mode.ChatWithDocument,
                        filters: combinedFilters
                    });
                    break;
                }
                modelResponse += chunk.text;
                setMessages(prev => prev.map(m =>
                    m.id === modelMessageId ? { ...m, text: modelResponse } : m
                ));
            }

            if (!error) {
                logConversation({
                    timestamp: new Date().toISOString(),
                    userInput: safePrompt,
                    geminiResponse: modelResponse,
                    source: Mode.ChatWithDocument,
                    filters: combinedFilters
                });
            }

        } catch (e: any) {
            setError('An error occurred. Please try again.');
            console.error(e);
            logConversation({
                timestamp: new Date().toISOString(),
                userInput: safePrompt,
                geminiResponse: `[ERROR: ${e.message}]`,
                source: Mode.ChatWithDocument,
                filters: combinedFilters
            });
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleActionClick = (actionPrompt: string) => {
        handleSendMessage(actionPrompt);
    };

    const resetView = () => {
        setFiles([]);
        setFilesContent([]);
        setActivePreviewFile(null);
        setMessages([]);
        setInput('');
        setError(null);
        setCurrentSessionId(null);
        chatSessionRef.current = null;
    };

    const handleLoadFromHistory = (item: DocumentChatHistoryItem) => {
        setError(null);
        const loadedFiles = item.files.map(f => new File([f.content], f.name, { type: 'text/plain' }));
        setFiles(loadedFiles);
        setFilesContent(item.files);
        setActivePreviewFile(item.files[0]?.name || null);
        setMessages(item.messages);
        setCurrentSessionId(item.id);
        chatSessionRef.current = getChatWithDocumentInstance(item.files);
    };

    const handleDeleteHistoryItem = (idToDelete: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const updatedHistory = history.filter(item => item.id !== idToDelete);
        setHistory(updatedHistory);
        localStorage.setItem('documentChatHistory', JSON.stringify(updatedHistory));
    };

    const handleClearHistory = () => {
        setHistory([]);
        localStorage.removeItem('documentChatHistory');
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragOver(true); };
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragOver(false); };
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileChange(e.dataTransfer.files);
        }
    };

    const activeFileContent = filesContent.find(f => f.name === activePreviewFile)?.content || '';

    const ChatArea = () => (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-700/50 flex justify-between items-center flex-shrink-0">
                <div className="flex items-center gap-3 overflow-hidden">
                    <DocumentIcon className="w-6 h-6 text-purple-400 flex-shrink-0" />
                    <span className="font-semibold truncate" title={files.map(f => f.name).join(', ')}>
                        {files.length > 1 ? `${files.length} documents` : files[0]?.name}
                    </span>
                </div>
                <button onClick={resetView} className="p-2 rounded-full hover:bg-slate-700">
                    <CloseIcon className="w-5 h-5"/>
                </button>
            </div>
            <div className="flex flex-1 overflow-hidden">
                <div className="w-2/5 border-r border-slate-700/50 flex flex-col">
                    {filesContent.length > 1 && (
                        <div className="p-2 border-b border-slate-700/50">
                            <select
                                value={activePreviewFile || ''}
                                onChange={(e) => setActivePreviewFile(e.target.value)}
                                className="w-full bg-slate-700/50 rounded-md px-3 py-1 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                            >
                                {filesContent.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                            </select>
                        </div>
                    )}
                    <div className="flex-1 overflow-y-auto p-4 bg-slate-900/50 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
                        <pre className="text-sm text-slate-300 whitespace-pre-wrap font-sans">
                            {activeFileContent}
                        </pre>
                    </div>
                </div>
                <div className="w-3/5 flex flex-col h-full">
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {messages.map((msg) => (
                           <div key={msg.id} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                             {msg.role === 'model' && <BotIcon className="w-8 h-8 flex-shrink-0 rounded-full mt-1" />}
                             <div className={`max-w-3xl p-4 rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-purple-600 text-white rounded-bl-none'}`}>
                               <p className="whitespace-pre-wrap">{msg.text}</p>
                            </div>
                            {msg.role === 'user' && <UserIcon className="w-8 h-8 flex-shrink-0 rounded-full mt-1" />}
                          </div>
                        ))}
                        {isLoading && messages.length > 0 && messages[messages.length-1].role === 'user' && (
                            <div className="flex items-start gap-4">
                                <BotIcon className="w-8 h-8 flex-shrink-0 rounded-full mt-1" />
                                <div className="max-w-xl p-4 rounded-xl bg-slate-700 rounded-bl-none">
                                    <Spinner />
                                </div>
                            </div>
                        )}
                        {error && <p className="text-red-400 text-center">{error}</p>}
                        <div ref={messagesEndRef} />
                    </div>
                     <div className="p-4 border-t border-slate-700/50">
                        <div className="flex items-center gap-2 whitespace-nowrap overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
                            <button onClick={() => handleActionClick("Summarize the documents.")} className="flex items-center gap-2 px-3 py-1 text-sm bg-slate-600/50 rounded-full hover:bg-slate-600 transition-colors text-slate-200"><SummarizeIcon className="w-4 h-4"/> Summarize</button>
                            <button onClick={() => handleActionClick("Extract the key points from all documents.")} className="flex items-center gap-2 px-3 py-1 text-sm bg-slate-600/50 rounded-full hover:bg-slate-600 transition-colors text-slate-200"><KeypointsIcon className="w-4 h-4"/> Key Points</button>
                            <button onClick={() => handleActionClick("Generate a CSV from the content of the documents.")} className="flex items-center gap-2 px-3 py-1 text-sm bg-slate-600/50 rounded-full hover:bg-slate-600 transition-colors text-slate-200"><TableIcon className="w-4 h-4"/> Generate CSV</button>
                        </div>
                        <div className="bg-slate-700/50 rounded-xl p-2 flex items-center">
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(input); } }}
                                placeholder="Ask a question about your documents..."
                                className="flex-1 bg-transparent p-3 focus:outline-none resize-none placeholder-slate-500"
                                rows={1}
                            />
                            <button
                                onClick={() => handleSendMessage(input)}
                                disabled={isLoading || !input.trim()}
                                className="p-3 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                            >
                                <SendIcon className="w-6 h-6" />
                            </button>
                        </div>
                     </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col h-full bg-slate-800/50">
            {filesContent.length > 0 ? <ChatArea /> : (
                <div className="flex-1 flex flex-col p-8">
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`flex-1 flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-colors ${isDragOver ? 'border-purple-500 bg-purple-900/20' : 'border-slate-600'}`}
                    >
                        <UploadIcon className="w-16 h-16 text-slate-500 mb-4" />
                        <h2 className="text-2xl font-semibold mb-2">Upload Document(s)</h2>
                        <p className="text-slate-400 mb-6 text-center">Drag & drop files here or click to select.</p>
                        <button onClick={() => fileInputRef.current?.click()} className="px-6 py-2 bg-purple-600 rounded-lg hover:bg-purple-500 transition-colors">
                            Select Files
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            onChange={(e) => handleFileChange(e.target.files)}
                            accept=".txt,.md,.csv,.py,.js,.html,.css,.ts,.tsx"
                            multiple
                        />
                        {error && <p className="text-red-400 mt-4">{error}</p>}
                    </div>
                     {history.length > 0 && (
                        <div className="mt-8">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-300">
                                    <HistoryIcon className="w-6 h-6" />
                                    Recent Chats
                                </h3>
                                <button onClick={handleClearHistory} className="text-sm text-red-400 hover:underline">Clear History</button>
                            </div>
                            <div className="max-h-48 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
                                {history.map(item => (
                                    <div
                                        key={item.id}
                                        onClick={() => handleLoadFromHistory(item)}
                                        className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors"
                                    >
                                        <div className="flex flex-col overflow-hidden">
                                            <span className="font-medium text-slate-200 truncate" title={item.files.map(f => f.name).join(', ')}>
                                                {item.files.length > 1 ? `${item.files.length} documents` : item.files[0]?.name}
                                            </span>
                                            <span className="text-xs text-slate-400">{new Date(item.timestamp).toLocaleString()}</span>
                                        </div>
                                        <button
                                            onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                                            className="p-2 rounded-full text-slate-400 hover:bg-red-500/20 hover:text-red-400 flex-shrink-0 ml-2"
                                            aria-label="Delete history item"
                                        >
                                            <CloseIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChatWithDocumentView;
// EmojiPicker.tsx = add the code & upgrade the ui
// Icons.tsx
import React from 'react';

// A base Icon component to provide common props.
const Icon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    {props.children}
  </svg>
);

export const MessageIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
  </Icon>
);

export const ImageIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
  </Icon>
);

export const PhotoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
  </Icon>
);

export const MicIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 013-3 3 3 0 013 3v8.25a3 3 0 01-3 3z" />
  </Icon>
);

export const SendIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
    </Icon>
);

export const PaperclipIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.735l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l7.693-7.693a3 3 0 014.242 4.242l-6.182 6.182a1.5 1.5 0 01-2.121-2.121l4.636-4.636" />
    </Icon>
);

export const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </Icon>
);

export const GeminiIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm.5 16.5a6 6 0 110-12 6 6 0 010 12z" />
        <path d="M12.5 8.5a4 4 0 100 8 4 4 0 000-8z" />
    </svg>
);

export const StopIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
  </Icon>
);

export const DocumentIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </Icon>
);

export const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </Icon>
);

export const SummarizeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
    </Icon>
);

export const KeypointsIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h.008v.008H3.75V12zm0 4.5h.008v.008H3.75v-.008zm0 4.5h.008v.008H3.75V21zm4.5 0h.008v.008H8.25V21zm0-4.5h.008v.008H8.25v-.008zm0-4.5h.008v.008H8.25V12zm4.5 0h.008v.008h-.008V12zm0 4.5h.008v.008h-.008v-.008zm0 4.5h.008v.008h-.008V21zm4.5 0h.008v.008h-.008V21zm0-4.5h.008v.008h-.008v-.008zm0-4.5h.008v.008h-.008V12zM3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125V4.125c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v2.25c0 .621.504 1.125 1.125 1.125z" />
    </Icon>
);

export const TableIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125c-.621 0-1.125.504-1.125 1.125v12.75c0 .621.504 1.125 1.125 1.125z" />
    </Icon>
);

export const LinkIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
  </Icon>
);

export const EmojiIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4.082 4.082 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </Icon>
);

export const CalendarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18M12 12.75h.008v.008H12v-.008zm0 4.5h.008v.008H12v-.008zM7.5 12.75h.008v.008H7.5v-.008zm0 4.5h.008v.008H7.5v-.008zm4.5-4.5h.008v.008h-.008v-.008zm4.5 4.5h.008v.008h-.008v-.008zm-4.5-4.5h.008v.008h-.008v-.008z" />
    </Icon>
);

export const SpeakerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
  </Icon>
);

const botAvatarDataUri = 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNjQgNjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkLXB1cnBsZSIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3R5bGU9InN0b3AtY29sb3I6I2M0YjVmZDtzdG9wLW9wYWNpdHk6MSIgLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM4YjVjZjY7c3RvcC1vcGFjaXR5OjEiIC8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHBhdGggZD0iTTUyLDY0SDEyQTEyLDEyLDAsMCwxLDAsNTJWMTJBMTIsMTIsMCwwLDEsMTIsMEg1MkExMiwxMiwwLDAsMSw2NCwxMlY1MkExMiwxMiwwLDAsMSw1Miw2NFoiIGZpbGw9InVybCgjZ3JhZC1wdXJwbGUpIi8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTAsIDEwKSBzY2FsZSgwLjcpIj48cGF0aCBkPSJNNDUuNywyMS44YTE4LjIsMTguMiwwLDAsMC0zMS40LDAgTDQuMywzMS43YTQuNiw0LjYsMCwwLDAsNC42LDQuNmgzLjZWMjUuNGExMy43LDEzLjcsMCwwLDEsMjcsMFYzNi4zSDQ1LjFhNC42LDQuNiwwLDAsMCw0LjYtNC42WiIgZmlsbD0iIzViMjFiNiIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMzYuMyIgcj0iMTMuNyIgZmlsbD0iI2E3OGJmYSIvPjxjaXJjbGUgY3g9IjI3LjQiIGN5PSIzNi4zIiByPSIzLjYiIGZpbGw9IiMxZTI5M2IiLz48Y2lyY2xlIGN4PSIzNi42IiBjeT0iMzYuMyIgcj0iMy42IiBmaWxsPSIjMWUyOTNiIi8+PHBhdGggZD0iTTI5LjIsNDMuM2E1LjUsNS41LDAsMCwwLDUuNiwwYy4zLS4yLjEtLjYtLjItLjZoLTVjLS4zLDAtLjUuNC0uMi42WiIgZmlsbD0iIzFlMjkzYiIvPjwvZz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSIxMiIgZmlsbD0iIzViMjFiNiIgc3Ryb2tlPSIjMWUyOTNiIiBzdHJva2Utd2lkdGg9IjIiLz48dGV4dCB4PSI1MCIgeT0iNTUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj4/PC90ZXh0Pjwvc3ZnPg==';
const userAvatarDataUri = 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNjQgNjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkLWJsdWUiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM5M2M1ZmQ7c3RvcC1vcGFjaXR5OjEiIC8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojM2I4MmY2O3N0b3Atb3BhY2l0eToxIiAvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxwYXRoIGQ9Ik01Miw2NEgxMkExMiwxMiwwLDAsMSwwLDUyVjEyQTEyLDEyLDAsMCwxLDEyLDBINTJBMTIsMTIsMCwwLDEsNjQsMTJWNTJBMTIsMTIsMCwwLDEsNTIsNjRaIiBmaWxsPSJ1cmwoI2dyYWQtYmx1ZSkiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMCwgMTApIHNjYWxlKDAuNykiPjxwYXRoIGQ9Ik00NS43LDIxOGExOC4yLDE4LjIsMCwwLDAtMzEuNCwwTDQuMywzMS43YTQuNiw0LjYsMCwwLDAsNC42LDQuNmgzLjZWMjUuNGExMy43LDEzLjcsMCwwLDEsMjcsMFYzNi4zSDQ1LjFhNC42LDQuNiwwLDAsMCw0LjYtNC42WiIgZmlsbD0iIzFlNDBhZiIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMzYuMyIgcj0iMTMuNyIgZmlsbD0iIzkzYzVmZCIvPjxjaXJjbGUgY3g9IjI3LjQiIGN5PSIzNi4zIiByPSIzLjYiIGZpbGw9IiMxZTI5M2IiLz48Y2lyY2xlIGN4PSIzNi42IiBjeT0iMzYuMyIgcj0iMy42IiBmaWxsPSIjMWUyOTNiIi8+PHBhdGggZD0iTTI5LjIsNDMuM2E1LjUsNS41LDAsMCwwLDUuNiwwYy4zLS4yLjEtLjYtLjItLjZoLTVjLS4zLDAtLjUuNC0uMi42WiIgZmlsbD0iIzFlMjkzYiIvPjwvZz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSIxMiIgZmlsbD0iIzFlNDBhZiIgc3Ryb2tlPSIjMWUyOTNiIiBzdHJva2Utd2lkdGg9IjIiLz48dGV4dCB4PSI1MCIgeT0iNTUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj4/PC90ZXh0Pjwvc3ZnPg==';


export const UserIcon: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = (props) => (
    <img src={userAvatarDataUri} alt="User Avatar" {...props} />
);

export const BotIcon: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = (props) => (
    <img src={botAvatarDataUri} alt="Bot Avatar" {...props} />
);

export const NewChatIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Icon>
);

export const TrashIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.067-2.09 1.02-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </Icon>
);

export const FileCodeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
    </Icon>
);

export const PlayIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.279 19.99c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
    </svg>
);

export const PauseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 00-.75.75v12a.75.75 0 00.75.75h2.25a.75.75 0 00.75-.75v-12a.75.75 0 00-.75-.75H6.75zm8.25 0a.75.75 0 00-.75.75v12a.75.75 0 00.75.75h2.25a.75.75 0 00.75-.75v-12a.75.75 0 00-.75-.75h-2.25z" clipRule="evenodd" />
    </svg>
);


// --- Icons for Emoji Picker ---
export const SearchIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </Icon>
);

export const HistoryIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Icon>
);

export const SmileyIcon: React.FC<React.SVGProps<SVGSVGElement>> = EmojiIcon;

export const AnimalIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12.001 2.003c-2.484.38-4.755 1.48-6.55 3.275m13.1 0a9.002 9.002 0 01-6.55 3.275m0 0V2.003" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12.001 2.003c2.484.38 4.755 1.48 6.55 3.275M4.21 9.423a8.962 8.962 0 00-.81 3.827c0 2.483 1.007 4.73 2.63 6.354M20.6 9.423c.33.87.5 1.804.5 2.777 0 2.483-1.007 4.73-2.63 6.354" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 14.25h5M8.5 10.5h.01M15.5 10.5h.01" />
    </Icon>
);

export const FoodIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 11h16M4 11a2 2 0 01-2-2V7a2 2 0 012-2h16a2 2 0 012 2v2a2 2 0 01-2 2M4 11v6a2 2 0 002 2h12a2 2 0 002-2v-6" />
    </Icon>
);

export const TravelIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-8.25V15M12 4.5v15m0 0h-3.75a1.5 1.5 0 01-1.5-1.5V6a1.5 1.5 0 011.5-1.5H12m0 15h3.75a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H12m-6 3.75h12M9 3.75h6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 17.25h16.5" />
  </Icon>
);

export const ActivityIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <Icon {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.25 9.75l17.5 4.5M3.25 14.25l17.5-4.5M12 3.25v17.5" />
    </Icon>
);

export const ObjectIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.385m5.043.025a15.994 15.994 0 001.622-3.385m3.388 1.62a15.998 15.998 0 00-1.62-3.388m-5.043-.025a15.994 15.994 0 01-1.622-3.385m-3.388 1.62a15.998 15.998 0 01-1.62-3.388m5.043.025a15.994 15.994 0 00-1.622-3.385" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-2.25 2.25m0 0l-2.25 2.25M17.25 10.5l2.25-2.25m-4.5 0l2.25 2.25" />
  </Icon>
);

export const SymbolIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V7.5A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v1.5M9 9l-2.25 2.25M9 9l2.25-2.25" />
  </Icon>
);

export const FlagIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Icon {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" />
  </Icon>
);
//components/ImageView.tsx


import React, { useState, useEffect } from 'react';
import { generateImage, editImage } from '../services/geminiService';
import { processInputWithGuardrails, checkOutputSafety, checkForNSFWContent } from '../services/guardrailsService';
import { logConversation } from '../services/loggingService';
import { Mode, ImageHistoryItem } from '../types';
import { SendIcon, ImageIcon, PaperclipIcon, CloseIcon } from './Icons';
import Spinner from './Spinner';

const IMAGE_GEN_STYLES = [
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

const ImageView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [history, setHistory] = useState<ImageHistoryItem[]>([]);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('imageGenerationHistory');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load image generation history:", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('imageGenerationHistory', JSON.stringify(history));
    } catch (e) {
      console.error("Failed to save image generation history:", e);
    }
  }, [history]);

  const handleStyleClick = (style: string) => {
    setPrompt(prev => `${style}${prev ? ', ' + prev : ''}`);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setGeneratedImage(null);
      setError(null);
      setImagePreview(URL.createObjectURL(file));
      e.target.value = ''; // Allow re-uploading the same file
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
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt to continue.');
      return;
    }
    if (isLoading) return;

    const nsfwError = checkForNSFWContent(prompt);
    if (nsfwError) {
        setError(nsfwError);
        logConversation({
            timestamp: new Date().toISOString(),
            userInput: prompt,
            geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${nsfwError}]`,
            source: Mode.TextToImage,
            filters: { piiRedacted: false, sensitiveDetected: false, jailbreakDetected: false, nsfwDetected: true }
        });
        return;
    }

    const { processedText, error: guardrailError, filters: guardrailFilters } = processInputWithGuardrails(prompt);
    if (guardrailError) {
      setError(guardrailError);
      logConversation({
          timestamp: new Date().toISOString(),
          userInput: prompt,
          geminiResponse: `[BLOCKED BY CLIENT GUARDRAIL: ${guardrailError}]`,
          source: Mode.TextToImage,
          filters: { ...guardrailFilters, nsfwDetected: false }
      });
      return;
    }
    const safePrompt = processedText;
    const combinedFilters = { ...guardrailFilters, nsfwDetected: !!nsfwError };

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      let resultBase64: string;
      if (imageFile) {
        const base64Image = await fileToBase64(imageFile);
        resultBase64 = await editImage(safePrompt, base64Image, imageFile.type);
      } else {
        const response = await generateImage(safePrompt);

        const safetyError = checkOutputSafety(response);
        if (safetyError) {
          throw new Error(safetyError);
        }

        if (response.generatedImages && response.generatedImages.length > 0) {
          resultBase64 = response.generatedImages[0].image.imageBytes;
        } else {
          throw new Error('No image was generated. Please try a different prompt.');
        }
      }
      const imageUrl = `data:image/jpeg;base64,${resultBase64}`;
      setGeneratedImage(imageUrl);

      const newHistoryItem: ImageHistoryItem = {
        id: Date.now().toString(),
        prompt: safePrompt,
        image: imageUrl,
        timestamp: Date.now(),
      };
      setHistory(prev => [newHistoryItem, ...prev.slice(0, 19)]); // Keep history to 20 items

      logConversation({
        timestamp: new Date().toISOString(),
        userInput: safePrompt,
        geminiResponse: '[Image Generated Successfully]',
        source: imageFile ? Mode.ImageToText : Mode.TextToImage,
        filters: combinedFilters
      });

    } catch (e: any) {
      console.error('Image generation/editing failed:', e);
      setError(e.message || 'An error occurred. Please try again.');
       logConversation({
        timestamp: new Date().toISOString(),
        userInput: safePrompt,
        geminiResponse: `[ERROR: ${e.message}]`,
        source: imageFile ? Mode.ImageToText : Mode.TextToImage,
        filters: combinedFilters
      });
    } finally {
      setIsLoading(false);
      removeImage();
      setPrompt('');
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (imageFile) return;
    const items = e.clipboardData.items;
    for (const item of Array.from(items) as DataTransferItem[]) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          setImageFile(file);
          setGeneratedImage(null);
          setError(null);
          setImagePreview(URL.createObjectURL(file));
        }
        break;
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-800/50" onPaste={handlePaste}>
      <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        {isLoading ? (
          <div className="text-center">
            <Spinner />
            <p className="mt-4 text-slate-400">Generating your masterpiece...</p>
            <p className="mt-2 text-sm text-slate-500">This might take a moment.</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-400 bg-red-900/30 p-4 rounded-lg">
            <p className="font-semibold">Generation Failed</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        ) : generatedImage ? (
          <img src={generatedImage} alt={prompt} className="max-w-full max-h-full rounded-lg shadow-lg object-contain" />
        ) : imagePreview ? (
          <img src={imagePreview} alt="Upload preview" className="max-w-full max-h-full rounded-lg shadow-lg object-contain" />
        ) : (
          <div className="text-center text-slate-400">
            <ImageIcon className="w-24 h-24 mx-auto text-slate-600" />
            <h2 className="mt-4 text-xl font-semibold">Generate an Image</h2>
            <p className="mt-2">Describe the image you want to create, or upload one to edit.</p>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="p-4 border-t border-slate-700/50">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-semibold text-slate-400">History</h3>
            <button onClick={() => setHistory([])} className="text-xs text-red-400 hover:underline">Clear History</button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
            {history.map(item => (
              <img
                key={item.id}
                src={item.image}
                alt={item.prompt}
                title={item.prompt}
                onClick={() => {
                  setGeneratedImage(item.image);
                  setError(null);
                }}
                className="w-20 h-20 rounded-md object-cover cursor-pointer hover:ring-2 ring-purple-500 transition-all flex-shrink-0"
              />
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-slate-700/50">
        <div className="bg-slate-700/50 rounded-xl p-2 flex flex-col">
          {imagePreview && (
            <div className="relative w-24 h-24 m-2">
              <img src={imagePreview} alt="preview" className="rounded-md object-cover w-full h-full" />
              <button onClick={removeImage} className="absolute -top-2 -right-2 bg-slate-800 rounded-full p-1 text-white hover:bg-red-500">
                <CloseIcon className="w-4 h-4"/>
              </button>
            </div>
          )}
          <div className="px-2 pt-1 pb-3 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-sm font-medium text-slate-400">Styles:</span>
              {IMAGE_GEN_STYLES.map(style => (
                <button
                  key={style}
                  onClick={() => handleStyleClick(style)}
                  className="px-3 py-1 text-sm bg-slate-600/50 rounded-full hover:bg-slate-600 transition-colors text-slate-200"
                >
                  {style}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center">
            <label htmlFor="image-gen-upload" aria-label="Attach an image" className="p-3 rounded-full hover:bg-purple-600/30 text-slate-400 hover:text-white cursor-pointer transition-colors">
              <PaperclipIcon className="w-6 h-6" />
              <input id="image-gen-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} disabled={isLoading} />
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={imageFile ? "Describe the edits..." : "A lofi synthwave scene with a cat..."}
              className="flex-1 bg-transparent p-3 focus:outline-none resize-none text-slate-200 placeholder-slate-500"
              rows={1}
              disabled={isLoading}
            />
            <button
              onClick={handleSubmit}
              disabled={isLoading || !prompt.trim()}
              className="p-3 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              aria-label="Generate image"
            >
              <SendIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageView;
// components/LogView.tsx


import React, { useState, useEffect, useCallback } from 'react';
import { TrashIcon } from './Icons';

const HISTORY_KEYS = [
    'chatHistory_text-to-text',
    'chatHistory_image-to-text',
    'imageGenerationHistory',
    'speechTranscriptHistory',
    'documentChatHistory',
];

const LogView: React.FC = () => {
    const [historyData, setHistoryData] = useState<Record<string, any>>({});
    const [lastUpdated, setLastUpdated] = useState<string>('');

    const loadHistory = useCallback(() => {
        const allHistory: Record<string, any> = {};
        HISTORY_KEYS.forEach(key => {
            try {
                const item = localStorage.getItem(key);
                if (item) {
                    allHistory[key] = JSON.parse(item);
                }
            } catch (e) {
                console.error(`Failed to parse history for key: ${key}`, e);
                allHistory[key] = { error: "Failed to parse JSON data." };
            }
        });
        setHistoryData(allHistory);
        setLastUpdated(new Date().toLocaleTimeString());
    }, []);

    useEffect(() => {
        loadHistory();

        const handleStorageChange = (event: StorageEvent) => {
            if (!event.key || HISTORY_KEYS.includes(event.key)) {
                loadHistory();
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [loadHistory]);

    const handleClearAllHistory = () => {
        if (window.confirm('Are you sure you want to clear all conversation history from all modes? This action cannot be undone.')) {
            HISTORY_KEYS.forEach(key => {
                localStorage.removeItem(key);
            });
            loadHistory();
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-900 text-slate-300">
            <div className="p-4 border-b border-slate-700/50 flex justify-between items-center flex-shrink-0">
                <div>
                    <h2 className="text-xl font-semibold">Live History Log</h2>
                    <p className="text-sm text-slate-400">
                        This is a live view of all history data saved in your browser's local storage.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleClearAllHistory}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm bg-red-800/80 rounded-full hover:bg-red-700 transition-colors text-red-100 backdrop-blur-sm"
                    >
                        <TrashIcon className="w-5 h-5" /> Clear All History
                    </button>
                </div>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-gray-900/50 font-mono text-sm scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
                <pre>
                    <code>
                        {Object.keys(historyData).length > 0
                            ? JSON.stringify(historyData, null, 2)
                            : "{\n  \"status\": \"No history found in localStorage.\"\n}"
                        }
                    </code>
                </pre>
            </div>
             <div className="p-2 border-t border-slate-700/50 text-center text-xs text-slate-500">
                Last updated: {lastUpdated}
            </div>
        </div>
    );
};

export default LogView;
// components/Sidebar.tsx
import React from 'react';
import { Mode } from '../types';
import { MODES } from '../constants';
import { BotIcon } from './Icons';

interface SidebarProps {
  currentMode: Mode;
  setMode: (mode: Mode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode }) => {
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-700/50 p-4 flex flex-col">
      <div className="flex items-center gap-3 mb-8">
        <BotIcon className="w-10 h-10" />
        <h1 className="text-2xl font-bold bg-gradient-to-r from-fuchsia-500 to-purple-600 text-transparent bg-clip-text">
          VibeBot
        </h1>
      </div>
      <nav className="flex flex-col space-y-2">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            onClick={() => setMode(mode.id)}
            className={`flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 text-left ${
              currentMode === mode.id
                ? 'bg-purple-600/20 text-white shadow-[0_0_10px_rgba(147,51,234,0.5)]'
                : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
            }`}
          >
            {mode.icon}
            <span>{mode.name}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
//components/SpeechView.tsx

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
// components/Spinner.tsx
import React from 'react';

const Spinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center space-x-2">
      <div className="w-3 h-3 bg-fuchsia-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
      <div className="w-3 h-3 bg-fuchsia-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
      <div className="w-3 h-3 bg-fuchsia-400 rounded-full animate-pulse"></div>
    </div>
  );
};

export default Spinner;
// components/TTSView.tsx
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
