import React, { useState } from 'react';
import { PYTHON_GUI_CODE } from '../data/pythonCode';
import { Copy, Check, Download, Terminal, Volume2, FileText, Info } from 'lucide-react';

export const PythonCodeViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(PYTHON_GUI_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([PYTHON_GUI_CODE], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'f1_lights_gui.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg space-y-5">
      {/* HEADER & ACTIONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-red-950/60 border border-red-800/40 rounded-lg text-red-500">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Python Desktop GUI Application
              <span className="text-xs font-mono bg-zinc-800 text-red-400 px-2 py-0.5 rounded">
                f1_lights_gui.py
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Tkinter Dashboard + PySerial ESP32 Input + Pygame Audio Synthesizer
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-semibold transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy Python Code'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition shadow"
          >
            <Download className="w-4 h-4" />
            <span>Download .py</span>
          </button>
        </div>
      </div>

      {/* SETUP & AUDIO INSTRUCTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-4 bg-black/60 border border-zinc-800 rounded-lg space-y-2">
          <div className="flex items-center space-x-2 text-zinc-200 font-bold uppercase tracking-wider">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>1. Installation & Running</span>
          </div>
          <p className="text-zinc-400">Install dependencies via pip:</p>
          <pre className="p-2 bg-zinc-950 text-emerald-400 rounded font-mono text-[11px] select-all">
            pip install pyserial pygame
          </pre>
          <p className="text-zinc-400">Run the script in Python 3:</p>
          <pre className="p-2 bg-zinc-950 text-yellow-300 rounded font-mono text-[11px] select-all">
            python f1_lights_gui.py
          </pre>
        </div>

        <div className="p-4 bg-black/60 border border-zinc-800 rounded-lg space-y-2">
          <div className="flex items-center space-x-2 text-zinc-200 font-bold uppercase tracking-wider">
            <Volume2 className="w-4 h-4 text-red-400" />
            <span>2. Custom Sound Assets (WAV/MP3)</span>
          </div>
          <p className="text-zinc-400 leading-relaxed">
            The Python app auto-generates clean synthetic audio files if missing! To use your own sound effects, place custom <code className="text-red-400">.wav</code> files in the script folder:
          </p>
          <ul className="list-disc list-inside text-zinc-400 font-mono text-[11px] space-y-1">
            <li><code className="text-zinc-200">beep.wav</code> - Light turn ON beep</li>
            <li><code className="text-zinc-200">revving.wav</code> - V10/V6 Engine roar</li>
            <li><code className="text-zinc-200">go.wav</code> - Race start / Lights out signal</li>
          </ul>
        </div>
      </div>

      {/* CODE EDITOR WINDOW */}
      <div className="relative rounded-lg overflow-hidden border border-zinc-800 bg-black/90">
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-zinc-800 text-xs font-mono text-zinc-400">
          <span className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-red-500" />
            Python 3 Tkinter & Pygame GUI Source Code
          </span>
          <span className="text-[11px] text-zinc-500">Python 3.8+</span>
        </div>

        <pre className="p-4 text-xs font-mono text-zinc-200 overflow-x-auto max-h-[400px] leading-relaxed select-all">
          <code>{PYTHON_GUI_CODE}</code>
        </pre>
      </div>
    </div>
  );
};
