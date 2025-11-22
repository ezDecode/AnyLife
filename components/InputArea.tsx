/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useCallback, useState, useEffect } from 'react';
import { ArrowUpTrayIcon, CpuChipIcon } from '@heroicons/react/24/outline';

interface InputAreaProps {
  onGenerate: (prompt: string, file?: File) => void;
  isGenerating: boolean;
  disabled?: boolean;
}

const CyclingText = () => {
  const words = [
    "a dashboard layout",
    "a landing page design",
    "a mobile app screen",
    "a component library",
    "a data visualization",
    "an admin panel"
  ];
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex(prev => (prev + 1) % words.length);
        setFade(true);
      }, 300);
    }, 3000);
    return () => clearInterval(interval);
  }, [words.length]);

  return (
    <span className={`
            transition-all duration-300
            ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'} 
            text-zinc-300
        `}>
      {words[index]}
    </span>
  );
};

export const InputArea: React.FC<InputAreaProps> = ({ onGenerate, isGenerating, disabled = false }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      onGenerate("", file);
    } else {
      alert("Please upload an image or PDF.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isGenerating) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [disabled, isGenerating]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    if (!disabled && !isGenerating) {
      setIsDragging(true);
    }
  }, [disabled, isGenerating]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div className="w-full max-w-3xl mx-auto z-20">
      <div className="relative group">
        <label
          className={`
            relative flex flex-col items-center justify-center
            h-80
            bg-zinc-900/30
            backdrop-blur-sm
            rounded-2xl border border-dashed
            cursor-pointer overflow-hidden
            transition-all duration-300
            ${isDragging
              ? 'border-zinc-500 bg-zinc-900/50'
              : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40'
            }
            ${isGenerating ? 'pointer-events-none opacity-50' : ''}
          `}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {/* Corner Brackets */}
          <div className={`absolute top-4 left-4 w-4 h-4 border-l border-t transition-colors duration-300 ${isDragging ? 'border-zinc-500' : 'border-zinc-800'}`}></div>
          <div className={`absolute top-4 right-4 w-4 h-4 border-r border-t transition-colors duration-300 ${isDragging ? 'border-zinc-500' : 'border-zinc-800'}`}></div>
          <div className={`absolute bottom-4 left-4 w-4 h-4 border-l border-b transition-colors duration-300 ${isDragging ? 'border-zinc-500' : 'border-zinc-800'}`}></div>
          <div className={`absolute bottom-4 right-4 w-4 h-4 border-r border-b transition-colors duration-300 ${isDragging ? 'border-zinc-500' : 'border-zinc-800'}`}></div>

          <div className="relative z-10 flex flex-col items-center text-center space-y-6 p-6">

            {/* Icon */}
            <div className="w-14 h-14 rounded-xl bg-zinc-800/60 border border-zinc-700/50 flex items-center justify-center backdrop-blur-sm transition-all duration-300 hover:bg-zinc-800">
              {isGenerating ? (
                <CpuChipIcon className="w-7 h-7 text-zinc-400 animate-spin-slow" />
              ) : (
                <ArrowUpTrayIcon className="w-7 h-7 text-zinc-400" />
              )}
            </div>

            {/* Text Content */}
            <div className="space-y-3">
              <h3 className="text-xl sm:text-2xl text-zinc-200 leading-tight font-medium tracking-tight flex flex-wrap items-center justify-center gap-x-2">
                <span className="text-zinc-400">Convert</span>
                <CyclingText />
                <span className="text-zinc-400">to code</span>
              </h3>
              <p className="text-zinc-600 text-xs sm:text-sm font-normal tracking-wide uppercase">
                Drag & Drop <span className="mx-2 text-zinc-800">|</span> Click to Upload
              </p>
            </div>
          </div>

          <input
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={handleFileChange}
            disabled={isGenerating || disabled}
          />
        </label>
      </div>
    </div>
  );
};
