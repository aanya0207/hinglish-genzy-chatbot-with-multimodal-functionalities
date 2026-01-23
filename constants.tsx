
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