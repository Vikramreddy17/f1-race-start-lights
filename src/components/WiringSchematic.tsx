import React from 'react';
import { Cpu, ArrowRight, ShieldAlert, Layers, CheckCircle2 } from 'lucide-react';

export const WiringSchematic: React.FC = () => {
  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg space-y-6">
      {/* HEADER */}
      <div className="flex items-center space-x-3 pb-4 border-b border-zinc-800">
        <div className="p-2.5 bg-red-950/60 border border-red-800/40 rounded-lg text-red-500">
          <Layers className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">System Architecture & Wiring Schematic</h3>
          <p className="text-xs text-zinc-400">
            Physical ESP32 Pin Connections & Serial Communication Protocol
          </p>
        </div>
      </div>

      {/* VISUAL PIPELINE DIAGRAM */}
      <div className="bg-black/80 border border-zinc-800/80 rounded-xl p-6 relative overflow-hidden">
        <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-6">
          END-TO-END SIGNAL PIPELINE
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center relative z-10">
          {/* STEP 1: PHYSICAL BUTTON & ESP32 */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 flex flex-col items-center text-center space-y-3 relative group">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-800 flex items-center justify-center text-red-500 font-black text-sm shadow-inner">
              GPIO 4
            </div>
            <div>
              <div className="text-sm font-bold text-white">Push Button (Tactile)</div>
              <div className="text-xs text-zinc-400 mt-1">Leg 1 → GPIO 4<br />Leg 2 → GND</div>
            </div>
            <div className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-emerald-400 rounded">
              INPUT_PULLUP (Active LOW)
            </div>
          </div>

          {/* ARROW 1 */}
          <div className="hidden md:flex flex-col items-center justify-center text-red-500">
            <span className="text-[10px] font-mono text-zinc-400 mb-1">Debounced Signal</span>
            <ArrowRight className="w-6 h-6 animate-pulse" />
            <span className="text-[10px] font-mono text-red-400 font-bold mt-1">"START\n" @ 115200</span>
          </div>

          {/* STEP 2: USB SERIAL INTERFACE */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 flex flex-col items-center text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-800 flex items-center justify-center text-cyan-400 font-bold text-xs">
              USB
            </div>
            <div>
              <div className="text-sm font-bold text-white">Serial Bus Transmission</div>
              <div className="text-xs text-zinc-400 mt-1">Baud Rate: 115,200<br />Data Bits: 8, Stop: 1</div>
            </div>
            <div className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-cyan-400 rounded">
              pyserial / WebSerial API
            </div>
          </div>

          {/* ARROW 2 */}
          <div className="hidden md:flex flex-col items-center justify-center text-red-500">
            <span className="text-[10px] font-mono text-zinc-400 mb-1">State Machine</span>
            <ArrowRight className="w-6 h-6 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400 font-bold mt-1">F1 Start Sequence</span>
          </div>

          {/* STEP 3: PYTHON GUI / WEB DASHBOARD */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 flex flex-col items-center text-center space-y-3 md:col-span-1">
            <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-800 flex items-center justify-center text-emerald-400 font-bold text-xs">
              GUI
            </div>
            <div>
              <div className="text-sm font-bold text-white">Dashboard Display</div>
              <div className="text-xs text-zinc-400 mt-1">5 LED Light Housing<br />00:00.0 Digital Timer</div>
            </div>
            <div className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-emerald-400 rounded">
              Tkinter + Pygame Audio
            </div>
          </div>
        </div>
      </div>

      {/* PIN SUMMARY TABLE & DIMENSION SPECIFICATIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
        <div className="bg-black/60 border border-zinc-800 rounded-lg p-4 space-y-3">
          <div className="text-zinc-200 font-bold uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-red-500" />
            <span>ESP32 Pin Summary Table</span>
          </div>

          <table className="w-full text-left">
            <thead className="text-zinc-500 border-b border-zinc-800">
              <tr>
                <th className="py-1">ESP32 PIN</th>
                <th className="py-1">COMPONENT</th>
                <th className="py-1">MODE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              <tr>
                <td className="py-1.5 text-red-400 font-bold">GPIO 4</td>
                <td className="py-1.5">Push Button Terminal 1</td>
                <td className="py-1.5 text-emerald-400">INPUT_PULLUP</td>
              </tr>
              <tr>
                <td className="py-1.5 text-zinc-400 font-bold">GND</td>
                <td className="py-1.5">Push Button Terminal 2</td>
                <td className="py-1.5 text-zinc-500">Ground Reference</td>
              </tr>
              <tr>
                <td className="py-1.5 text-cyan-400 font-bold">USB D+/D-</td>
                <td className="py-1.5">PC / Laptop USB Port</td>
                <td className="py-1.5 text-cyan-400">UART Serial (115200)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="bg-black/60 border border-zinc-800 rounded-lg p-4 space-y-3">
          <div className="text-zinc-200 font-bold uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-yellow-500" />
            <span>Mechanical Prototype Specifications</span>
          </div>

          <ul className="space-y-2 text-zinc-400">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Housing Enclosure:</strong> 600 mm width × 230 mm height matte dark grey powder-coated aluminum casing.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Light Arrays:</strong> 5 × 100mm circular red LED matrices with sun shields/visors.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Chronometer:</strong> 200 mm width centered 7-segment digital LED block (<code className="text-red-400">00:00.0</code> format).</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
