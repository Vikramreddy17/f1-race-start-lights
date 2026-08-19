import React, { useState } from 'react';
import { Terminal, CheckCircle2, AlertTriangle, Play, HelpCircle, Copy, Check, ExternalLink, Cpu } from 'lucide-react';

export const VsCodeSetupGuide: React.FC = () => {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 shadow-lg space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-red-950/60 border border-red-800/40 rounded-lg text-red-500">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              VS Code Execution & Setup Guide
              <span className="text-xs font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/50 px-2 py-0.5 rounded">
                ESP32 → Python / Web
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Step-by-step instructions to run your F1 start light app from Visual Studio Code
            </p>
          </div>
        </div>
      </div>

      {/* CRITICAL WARNING NOTICE: SERIAL PORT LOCK */}
      <div className="p-4 bg-amber-950/30 border-2 border-amber-500/50 rounded-xl flex items-start gap-3.5">
        <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-bold text-amber-300 uppercase tracking-wider text-sm">
            CRITICAL FIRST STEP: Close the Arduino IDE Serial Monitor!
          </div>
          <p className="text-zinc-300 leading-relaxed">
            Serial/COM ports can only be opened by <strong>one program at a time</strong>. Because your Arduino IDE Serial Monitor is currently open, it is locking the COM port.
          </p>
          <div className="bg-black/50 p-2.5 rounded border border-amber-500/30 font-mono text-amber-200 mt-2">
            👉 <strong>Close the Serial Monitor window in Arduino IDE</strong> before running the Python script in VS Code!
          </div>
        </div>
      </div>

      {/* STEP BY STEP WALKTHROUGH */}
      <div className="space-y-4">
        <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-2">
          <Play className="w-4 h-4 text-red-500" />
          OPTION A: Running the Python Desktop Application (Recommended)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* STEP 1 */}
          <div className="bg-black/60 border border-zinc-800 rounded-lg p-4 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-zinc-400 font-bold">
                <span className="flex items-center gap-1.5 text-white">
                  <span className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px]">1</span>
                  Open Terminal in VS Code
                </span>
              </div>
              <p className="text-zinc-400">
                In VS Code, open the integrated terminal:
              </p>
              <div className="bg-zinc-950 p-2 rounded border border-zinc-800 font-mono text-zinc-300 flex items-center justify-between">
                <span>Ctrl + ` (or Terminal &gt; New Terminal)</span>
              </div>
            </div>
          </div>

          {/* STEP 2 */}
          <div className="bg-black/60 border border-zinc-800 rounded-lg p-4 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-zinc-400 font-bold">
                <span className="flex items-center gap-1.5 text-white">
                  <span className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px]">2</span>
                  Install Python Dependencies
                </span>
              </div>
              <p className="text-zinc-400">
                Install <code className="text-emerald-400">pyserial</code> and <code className="text-emerald-400">pygame</code>:
              </p>
              <div className="bg-zinc-950 p-2 rounded border border-zinc-800 font-mono text-emerald-400 flex items-center justify-between">
                <span>pip install pyserial pygame</span>
                <button
                  onClick={() => copyToClipboard('pip install pyserial pygame', 'pip')}
                  className="text-zinc-400 hover:text-white ml-2"
                >
                  {copiedCmd === 'pip' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* STEP 3 */}
          <div className="bg-black/60 border border-zinc-800 rounded-lg p-4 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-zinc-400 font-bold">
                <span className="flex items-center gap-1.5 text-white">
                  <span className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px]">3</span>
                  Run Python GUI Script
                </span>
              </div>
              <p className="text-zinc-400">
                Execute the Python application:
              </p>
              <div className="bg-zinc-950 p-2 rounded border border-zinc-800 font-mono text-yellow-300 flex items-center justify-between">
                <span>python f1_lights_gui.py</span>
                <button
                  onClick={() => copyToClipboard('python f1_lights_gui.py', 'pyrun')}
                  className="text-zinc-400 hover:text-white ml-2"
                >
                  {copiedCmd === 'pyrun' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HOW TO USE IN PYTHON GUI */}
      <div className="p-4 bg-black/60 border border-zinc-800 rounded-lg text-xs space-y-3">
        <div className="font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Inside the Python GUI Window:</span>
        </div>
        <ol className="list-decimal list-inside text-zinc-300 space-y-1.5 leading-relaxed font-sans">
          <li>Select your ESP32 COM port from the dropdown (e.g. <code>COM3</code>, <code>COM4</code>, or <code>/dev/ttyUSB0</code>). If it doesn't appear, click the 🔄 refresh icon.</li>
          <li>Click the green <strong className="text-emerald-400">"CONNECT ESP32"</strong> button. The status will turn green and say <strong className="text-emerald-400">"CONNECTED"</strong>.</li>
          <li>Press the physical button connected to ESP32 <strong className="text-red-400">GPIO 4</strong>!</li>
          <li>The 7-step F1 sequence will immediately trigger:
            <ul className="list-disc list-inside ml-4 text-zinc-400 mt-1 space-y-0.5">
              <li>Lights 1 to 5 blink sequentially with beep audio</li>
              <li>1-second blackout pause</li>
              <li>All 5 lights turn ON with engine roar sound</li>
              <li>Random 0.2s - 3.0s tension hold</li>
              <li>Lights OUT & GO horn + digital timer starts counting!</li>
            </ul>
          </li>
        </ol>
      </div>

      {/* OPTION B: RUNNING THIS WEB DASHBOARD IN VS CODE */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-2">
          <ExternalLink className="w-4 h-4 text-cyan-400" />
          OPTION B: Running the Web React Dashboard in VS Code
        </h4>

        <div className="p-4 bg-black/60 border border-zinc-800 rounded-lg text-xs space-y-3">
          <p className="text-zinc-300">
            If you downloaded the entire web application project into VS Code and want to launch this live web dashboard locally:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-zinc-950 p-3 rounded border border-zinc-800 font-mono">
              <span className="text-zinc-500 block mb-1"># 1. Install Node modules:</span>
              <div className="text-cyan-400 flex items-center justify-between">
                <span>npm install</span>
                <button onClick={() => copyToClipboard('npm install', 'npmi')} className="text-zinc-400 hover:text-white">
                  {copiedCmd === 'npmi' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>

            <div className="bg-zinc-950 p-3 rounded border border-zinc-800 font-mono">
              <span className="text-zinc-500 block mb-1"># 2. Start local dev server:</span>
              <div className="text-emerald-400 flex items-center justify-between">
                <span>npm run dev</span>
                <button onClick={() => copyToClipboard('npm run dev', 'npmdev')} className="text-zinc-400 hover:text-white">
                  {copiedCmd === 'npmdev' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
          </div>
          <p className="text-zinc-400 text-[11px]">
            Then open <code className="text-zinc-200">http://localhost:3000</code> in Google Chrome or Edge. You can click <strong>"Connect ESP32 (USB)"</strong> right in the browser using the WebSerial API!
          </p>
        </div>
      </div>

      {/* TROUBLESHOOTING COMMON ERRORS */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-yellow-400" />
          Common Errors & Quick Fixes
        </h4>

        <div className="space-y-2 text-xs">
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg">
            <span className="text-red-400 font-mono font-bold block mb-1">
              ❌ Error: "PermissionError(13, 'Access is denied.')" or "Port is busy"
            </span>
            <p className="text-zinc-400">
              <strong>Cause:</strong> Arduino IDE Serial Monitor (or another program) is still connected to the ESP32. <br />
              <strong>Fix:</strong> Close the Serial Monitor tab/window in Arduino IDE, then click "Connect ESP32" in Python.
            </p>
          </div>

          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg">
            <span className="text-red-400 font-mono font-bold block mb-1">
              ❌ Error: "No module named 'serial'" or "No module named 'pygame'"
            </span>
            <p className="text-zinc-400">
              <strong>Fix:</strong> Run <code className="text-emerald-400">pip install pyserial pygame</code> (make sure you install <code>pyserial</code>, NOT <code>serial</code>).
            </p>
          </div>

          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg">
            <span className="text-red-400 font-mono font-bold block mb-1">
              ❌ "No Ports Found" in the dropdown list
            </span>
            <p className="text-zinc-400">
              <strong>Fix:</strong> Ensure your USB cable supports data transfer (some cheap cables are charging-only). Check Windows Device Manager under "Ports (COM &amp; LPT)" for CP2102 or CH340 drivers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
