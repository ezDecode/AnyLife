import React, { useState, useEffect, useRef } from 'react';
import { Hero } from './components/Hero';
import { InputArea } from './components/InputArea';
import { LivePreview } from './components/LivePreview';
import { CreationHistory } from './components/CreationHistory';
import { ToastContainer, useToast } from './components/Toast';
import { generateVisualSummary } from './services/gemini';
import { db, Creation } from './services/indexedDB';
import { ArrowUpTrayIcon } from '@heroicons/react/24/solid';

import { ApiKeyModal } from './components/ApiKeyModal';

// Fallback UUID generator for environments where crypto.randomUUID is not available
const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback using crypto.getRandomValues
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = crypto.getRandomValues(new Uint8Array(1))[0] % 16;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
  // Final fallback using Math.random
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const App: React.FC = () => {
  const [activeCreation, setActiveCreation] = useState<Creation | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<Creation[]>([]);
  const [apiKey, setApiKey] = useState<string>('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);
  const { toasts, showToast, dismissToast } = useToast();

  // Initialize IndexedDB and load history on mount
  useEffect(() => {
    const initHistory = async () => {
      try {
        // Initialize IndexedDB
        await db.init();

        // Load existing creations from IndexedDB
        const loadedHistory = await db.getAllCreations();

        if (loadedHistory.length > 0) {
          setHistory(loadedHistory);
        }

        // Check for stored API Key
        const storedKey = await db.getApiKey();
        if (storedKey) {
          setApiKey(storedKey);
        } else {
          // If no key found, show modal
          setShowApiKeyModal(true);
        }

      } catch (error) {
        console.error("Failed to initialize IndexedDB:", error);
        // Fallback: continue without persistence
        showToast("Unable to initialize local storage. Creations won't be saved.", 'warning', 5000);
      }
    };

    initHistory();
  }, []);

  // Save history to IndexedDB when it changes
  useEffect(() => {
    const saveHistory = async () => {
      if (history.length > 0) {
        try {
          // Save only the most recent item (the one that was just added)
          const latestCreation = history[0];
          await db.saveCreation(latestCreation);
        } catch (e) {
          console.warn("Failed to save to IndexedDB:", e);
        }
      }
    };

    saveHistory();
  }, [history]);

  const handleSaveApiKey = async (key: string) => {
    try {
      await db.saveApiKey(key);
      setApiKey(key);
      setShowApiKeyModal(false);
      showToast("API Key saved successfully!", 'success');
    } catch (error) {
      console.error("Failed to save API key:", error);
      showToast("Failed to save API key locally.", 'error');
    }
  };

  // Helper to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        } else {
          reject(new Error('Failed to convert file to base64'));
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleGenerate = async (promptText: string, file?: File) => {
    if (!apiKey && !process.env.API_KEY) {
      setShowApiKeyModal(true);
      showToast("Please enter your API Key to continue.", 'info');
      return;
    }

    setIsGenerating(true);
    // Clear active creation to show loading state
    setActiveCreation(null);

    try {
      let imageBase64: string | undefined;
      let mimeType: string | undefined;

      if (file) {
        imageBase64 = await fileToBase64(file);
        mimeType = file.type.toLowerCase();
      }

      const html = await generateVisualSummary(promptText, imageBase64, mimeType, apiKey);

      if (html) {
        const newCreation: Creation = {
          id: generateUUID(),
          name: file ? file.name : 'New Creation',
          html: html,
          // Store the full data URL for easy display
          originalImage: imageBase64 && mimeType ? `data:${mimeType};base64,${imageBase64}` : undefined,
          timestamp: new Date(),
        };
        setActiveCreation(newCreation);
        setHistory(prev => [newCreation, ...prev]);
        showToast('✨ Visual Summary generated successfully!', 'success');
      }

    } catch (error) {
      console.error("Failed to generate:", error);
      showToast("Generation failed. Please verify your API key and try again.", 'error', 5000);
      // If generation fails, it might be an invalid key. Show modal again?
      // setShowApiKeyModal(true); 
    } finally {
      setIsGenerating(false);
    }
  };

  const resetActiveCreation = () => {
    setActiveCreation(null);
    setIsGenerating(false);
  };

  const selectCreationFromHistory = (creation: Creation) => {
    setActiveCreation(creation);
  };

  const triggerImportDialog = () => {
    importInputRef.current?.click();
  };

  const processImportedFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const parsed = JSON.parse(json);

        // Basic validation
        if (parsed.html && parsed.name) {
          const importedCreation: Creation = {
            ...parsed,
            timestamp: new Date(parsed.timestamp || Date.now()),
            id: parsed.id || generateUUID()
          };

          // Add to history if not already there (by ID check)
          setHistory(prev => {
            const exists = prev.some(c => c.id === importedCreation.id);
            return exists ? prev : [importedCreation, ...prev];
          });

          // Set as active immediately
          setActiveCreation(importedCreation);
          showToast("Creation imported successfully!", 'success');
        } else {
          showToast("Invalid file format. Please upload a valid creation file.", 'error');
        }
      } catch (err) {
        console.error("Import error", err);
        showToast("Import failed. Please check the file and try again.", 'error');
      }
      // Reset input
      if (importInputRef.current) importInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const isFocused = !!activeCreation || isGenerating;

  return (
    <div className="h-screen bg-zinc-950 bg-dot-grid text-zinc-50 selection:bg-blue-500/30 overflow-hidden relative flex flex-col">

      {/* Centered Content Container */}
      <div
        className={`
          min-h-full flex flex-col w-full max-w-7xl mx-auto px-4 sm:px-6 relative z-10 
          transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) overflow-y-auto scrollbar-hide
          ${isFocused
            ? 'opacity-0 scale-95 blur-sm pointer-events-none h-screen overflow-hidden'
            : 'opacity-100 scale-100 blur-0'
          }
        `}
      >
        {/* Main Vertical Centering Wrapper */}
        <div className="flex-1 flex flex-col justify-center items-center w-full py-12 md:py-20">

          {/* 1. Hero Section */}
          <div className="w-full mb-8 md:mb-16">
            <Hero />
          </div>

          {/* 2. Input Section */}
          <div className="w-full flex justify-center mb-8">
            <InputArea onGenerate={handleGenerate} isGenerating={isGenerating} disabled={isFocused} />
          </div>

        </div>

        {/* 3. History Section & Footer - Stays at bottom */}
        <div className="flex-shrink-0 pb-6 w-full mt-auto flex flex-col items-center gap-6">
          <div className="w-full px-2 md:px-0">
            <CreationHistory history={history} onSelect={selectCreationFromHistory} />
          </div>

          <a
            href="https://github.com/ezDecode"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-600 hover:text-zinc-400 text-xs font-mono transition-colors pb-2"
          >
            Created by @ezDecode
          </a>
        </div>
      </div>

      {/* Live Preview - Always mounted for smooth transition */}
      <LivePreview
        creation={activeCreation}
        isLoading={isGenerating}
        isFocused={isFocused}
        onReset={resetActiveCreation}
      />

      {/* Subtle Import Button (Bottom Right) */}
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={triggerImportDialog}
          className="flex items-center space-x-2 p-2 text-zinc-500 hover:text-zinc-300 transition-colors opacity-60 hover:opacity-100"
          title="Import Artifact"
        >
          <span className="text-xs font-medium uppercase tracking-wider hidden sm:inline">Import Project</span>
          <ArrowUpTrayIcon className="w-5 h-5" />
        </button>
        <input
          type="file"
          ref={importInputRef}
          onChange={processImportedFile}
          accept=".json"
          className="hidden"
        />
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={dismissToast} />

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={showApiKeyModal}
        onSave={handleSaveApiKey}
        onClose={() => setShowApiKeyModal(false)}
      />
    </div>
  );
};

export default App;