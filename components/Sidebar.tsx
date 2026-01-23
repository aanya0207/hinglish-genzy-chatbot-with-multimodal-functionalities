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