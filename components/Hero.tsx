/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';

export const Hero: React.FC = () => {
  return (
    <div className="text-center relative z-10 max-w-4xl mx-auto px-4 pt-16 pb-12">
      <h1 className="text-4xl sm:text-5xl md:text-7xl font-medium tracking-tight text-white mb-6 leading-tight">
        Transform vision<br />
        into <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-blue-500 animate-gradient-x" style={{ backgroundSize: '200% 200%' }}>production code</span>.
      </h1>
      <p className="text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed font-normal">
        Powered by Gemini's advanced multimodal AI capabilities.<br className="hidden sm:block" />
        Upload wireframes, sketches, screenshots, or design mockups,<br className="hidden sm:block" />
        and instantly generate pixel-perfect, fully functional web applications.
      </p>
    </div>
  );
};

