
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