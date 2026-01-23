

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