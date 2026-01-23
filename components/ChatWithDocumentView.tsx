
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