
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