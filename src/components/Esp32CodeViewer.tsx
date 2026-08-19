import React, { useState } from 'react';
import { ESP32_CPP_CODE } from '../data/esp32Code';
import { Copy, Check, Download, Cpu, Terminal, BookOpen } from 'lucide-react';

export const Esp32CodeViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(ESP32_CPP_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([ESP32_CPP_CODE], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esp32_f1_lights.ino';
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
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              ESP32 C++ Hardware Firmware
              <span className="text-xs font-mono bg-zinc-800 text-red-400 px-2 py-0.5 rounded">
                esp32_f1_lights.ino
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Debounced Push Button on GPIO 4 → 115200 Baud Serial Output
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-semibold transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy C++ Code'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition shadow"
          >
            <Download className="w-4 h-4" />
            <span>Download .ino</span>
          </button>
        </div>
      </div>

      {/* QUICK HARDWARE WIRING GUIDELINE */}
      <div className="p-4 bg-black/60 border border-zinc-800 rounded-lg text-xs space-y-2">
        <div className="flex items-center space-x-2 text-zinc-200 font-bold uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-red-500" />
          <span>ESP32 Hardware Connection Guide</span>
        </div>
        <ul className="list-disc list-inside text-zinc-400 space-y-1 font-mono">
          <li><strong>Pin 1:</strong> Connect Button Leg 1 to ESP32 <span className="text-red-400">GPIO 4</span>.</li>
          <li><strong>Pin 2:</strong> Connect Button Leg 2 to ESP32 <span className="text-red-400">GND</span>.</li>
          <li><strong>Internal Pull-Up:</strong> Software configures <code className="text-emerald-400">INPUT_PULLUP</code> on GPIO 4.</li>
          <li><strong>USB Connection:</strong> Connect ESP32 to PC via MicroUSB/USB-C cable at <strong>115200 baud</strong>.</li>
        </ul>
      </div>

      {/* CODE EDITOR WINDOW */}
      <div className="relative rounded-lg overflow-hidden border border-zinc-800 bg-black/90">
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-zinc-800 text-xs font-mono text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-red-500" />
            C++ Arduino Source Code
          </span>
          <span className="text-[11px] text-zinc-500">ESP32 Arduino Core</span>
        </div>

        <pre className="p-4 text-xs font-mono text-zinc-200 overflow-x-auto max-h-[400px] leading-relaxed select-all">
          <code>{ESP32_CPP_CODE}</code>
        </pre>
      </div>
    </div>
  );
};
