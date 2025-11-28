import React, { useState, useEffect } from 'react';
import { XMarkIcon, KeyIcon, SparklesIcon } from '@heroicons/react/24/outline';

interface ApiKeyModalProps {
    isOpen: boolean;
    onSave: (key: string) => void;
    onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onSave, onClose }) => {
    const [key, setKey] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setKey('');
            setError('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!key.trim()) {
            setError('Please enter a valid API Key.');
            return;
        }
        if (!key.startsWith('AIza')) {
            setError('That doesn\'t look like a valid Gemini API key (usually starts with "AIza").');
            return;
        }
        onSave(key.trim());
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop with blur */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-md animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
                {/* Decorative Gradient Glow */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl opacity-30 blur-lg group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>

                <div className="relative bg-[#0E0E10] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">

                    {/* Background Pattern */}
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

                    {/* Header */}
                    <div className="relative px-6 pt-6 pb-2 flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                <KeyIcon className="w-6 h-6 text-blue-400" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-white tracking-tight">Unlock Creativity</h2>
                                <p className="text-xs text-zinc-400 mt-0.5">Enter your Gemini API Key to start.</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-zinc-500 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
                        >
                            <XMarkIcon className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Body */}
                    <form onSubmit={handleSubmit} className="relative p-6 space-y-6">
                        <div className="space-y-2">
                            <div className="relative group">
                                <input
                                    id="apiKey"
                                    type="password"
                                    value={key}
                                    onChange={(e) => {
                                        setKey(e.target.value);
                                        setError('');
                                    }}
                                    placeholder="AIzaSy..."
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-zinc-200 placeholder-zinc-600 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all font-mono text-sm"
                                    autoFocus
                                />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                    <SparklesIcon className={`w-4 h-4 text-blue-500 transition-opacity duration-300 ${key ? 'opacity-100' : 'opacity-0'}`} />
                                </div>
                            </div>
                            {error ? (
                                <p className="text-xs text-red-400 pl-1 flex items-center animate-in slide-in-from-top-1">
                                    <span className="w-1 h-1 bg-red-400 rounded-full mr-2"></span>
                                    {error}
                                </p>
                            ) : (
                                <p className="text-[10px] text-zinc-500 pl-1">
                                    Your key is stored securely in your browser's local database.
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                            <a
                                href="https://aistudio.google.com/app/apikey"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-zinc-400 hover:text-blue-400 transition-colors flex items-center gap-1 group"
                            >
                                <span>Get API Key</span>
                                <span className="group-hover:translate-x-0.5 transition-transform">&rarr;</span>
                            </a>

                            <button
                                type="submit"
                                className="
                  relative overflow-hidden
                  bg-gradient-to-r from-blue-600 to-indigo-600 
                  hover:from-blue-500 hover:to-indigo-500
                  text-white px-6 py-2.5 rounded-xl 
                  text-sm font-medium 
                  transition-all duration-200
                  shadow-lg shadow-blue-900/20 hover:shadow-blue-900/40
                  active:scale-95
                "
                            >
                                <span className="relative z-10">Save & Continue</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
