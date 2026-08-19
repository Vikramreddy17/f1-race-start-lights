import React from 'react';
import { SequencePhase } from '../types';

interface F1LightHousingProps {
  phase: SequencePhase;
  lightStates: boolean[];
  formattedTimer: string;
  isTimerRunning: boolean;
  onTriggerStart: () => void;
  reactionStatus?: 'VALID' | 'JUMP_START' | null;
}

export const F1LightHousing: React.FC<F1LightHousingProps> = ({
  phase,
  lightStates,
  formattedTimer,
  isTimerRunning,
  onTriggerStart,
  reactionStatus,
}) => {
  return (
    <div className="relative w-full max-w-4xl mx-auto flex flex-col items-center">
      {/* Top Banner Status */}
      <div className="w-full flex items-center justify-between mb-3 px-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-lg backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <span className="relative flex h-3 w-3">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
              phase === 'RACING' ? 'bg-emerald-400 opacity-75' : phase === 'IDLE' ? 'bg-zinc-500 opacity-50' : 'bg-red-500 opacity-75'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${
              phase === 'RACING' ? 'bg-emerald-500' : phase === 'IDLE' ? 'bg-zinc-500' : 'bg-red-600'
            }`}></span>
          </span>
          <span className="text-xs font-mono tracking-widest text-zinc-300 uppercase">
            STATUS: <strong className="text-white font-bold">{phase}</strong>
          </span>
        </div>

        {reactionStatus && (
          <div className={`px-3 py-1 rounded text-xs font-black tracking-wider ${
            reactionStatus === 'JUMP_START' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
          }`}>
            {reactionStatus === 'JUMP_START' ? '⚠️ FALSE / JUMP START' : '⚡ CLEAN RACE START'}
          </div>
        )}

        <div className="text-xs font-mono text-zinc-400">
          DIMENSIONS: <span className="text-zinc-200">600mm × 230mm</span>
        </div>
      </div>

      {/* MECHANICAL HOUSING ENCLOSURE */}
      <div className="relative w-full bg-gradient-to-b from-zinc-800 via-zinc-900 to-black p-6 sm:p-8 rounded-2xl border-2 border-zinc-700/80 shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Housing Texture Overlay & Metal Bevels */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:12px_12px] opacity-40 pointer-events-none" />
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-red-600/60 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700" />

        {/* Mounting Brackets (Matching Reference Image Side Flanges) */}
        <div className="absolute left-1 top-1/2 -translate-y-1/2 w-3 h-20 bg-zinc-700 border-r border-zinc-600 rounded-l flex flex-col justify-between py-2 items-center">
          <div className="w-1.5 h-1.5 rounded-full bg-black shadow-inner" />
          <div className="w-1.5 h-1.5 rounded-full bg-black shadow-inner" />
        </div>
        <div className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-20 bg-zinc-700 border-l border-zinc-600 rounded-r flex flex-col justify-between py-2 items-center">
          <div className="w-1.5 h-1.5 rounded-full bg-black shadow-inner" />
          <div className="w-1.5 h-1.5 rounded-full bg-black shadow-inner" />
        </div>

        {/* LIGHTS ROW CONTAINER */}
        <div className="bg-zinc-950 p-4 sm:p-6 rounded-xl border border-zinc-800 shadow-inner flex justify-center items-center gap-2 sm:gap-6 mb-6">
          {lightStates.map((isOn, idx) => (
            <div key={idx} className="relative group flex flex-col items-center">
              {/* Sun Visor / Light Hood Cap */}
              <div className="w-16 sm:w-28 h-4 sm:h-6 bg-gradient-to-b from-zinc-700 to-zinc-900 rounded-t-lg border-t border-x border-zinc-600 shadow-md" />
              
              {/* Circular Light Assembly Housing */}
              <div className="relative w-16 h-16 sm:w-28 sm:h-28 rounded-full bg-gradient-to-b from-zinc-900 to-black p-1.5 sm:p-2 border-2 border-zinc-700 shadow-2xl flex items-center justify-center">
                
                {/* Inner Light Lens */}
                <div 
                  className={`w-full h-full rounded-full transition-all duration-100 relative overflow-hidden flex items-center justify-center ${
                    isOn 
                      ? 'bg-red-600 shadow-[0_0_50px_rgba(255,0,0,1)] border-2 border-white' 
                      : 'bg-gradient-to-br from-zinc-950 via-red-950/40 to-black border border-red-950/60'
                  }`}
                >
                  {/* LED Dot Array Pattern Inside Circular Lens */}
                  <div className="grid grid-cols-4 gap-1 p-2 w-full h-full opacity-80">
                    {Array.from({ length: 16 }).map((_, dotIdx) => (
                      <div 
                        key={dotIdx}
                        className={`rounded-full transition-colors duration-100 ${
                          isOn 
                            ? 'bg-yellow-100 shadow-[0_0_6px_#fff]' 
                            : 'bg-red-950/60 border border-red-900/30'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Glass Reflection Highlight Overlay */}
                  <div className="absolute top-1 left-2 right-2 h-1/3 rounded-t-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
                </div>
              </div>

              <span className="text-[10px] font-mono text-zinc-500 mt-1">LIGHT {idx + 1}</span>
            </div>
          ))}
        </div>

        {/* CENTERED LOWER DIGITAL TIMER DISPLAY (200mm Centered Module) */}
        <div className="flex flex-col items-center">
          <div className="relative bg-black px-6 sm:px-10 py-3 sm:py-4 rounded-xl border-2 border-red-900/60 shadow-[0_0_30px_rgba(255,0,0,0.15)] flex flex-col items-center min-w-[220px] sm:min-w-[280px]">
            <div className="text-[10px] font-mono tracking-widest text-red-500/80 mb-0.5 uppercase">
              RACE CHRONOMETER
            </div>

            <div className={`font-mono text-4xl sm:text-6xl font-black tracking-widest transition-colors ${
              isTimerRunning ? 'text-red-500 drop-shadow-[0_0_12px_rgba(255,0,0,0.8)]' : 'text-red-900/70'
            }`}>
              {formattedTimer}
            </div>

            {/* Sub-label for minutes : seconds . tenths */}
            <div className="flex justify-between w-full text-[9px] font-mono text-zinc-500 mt-1 px-1">
              <span>MIN</span>
              <span>SEC</span>
              <span>TENTHS</span>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK HARDWARE PROMPT TRIGGER */}
      <div className="mt-4 flex items-center justify-between w-full px-2 text-xs text-zinc-400">
        <div className="flex items-center space-x-2">
          <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-zinc-200 font-mono shadow-sm">SPACEBAR</kbd>
          <span>Trigger Start Sequence</span>
        </div>
        <button 
          onClick={onTriggerStart}
          disabled={phase !== 'IDLE' && phase !== 'RACING'}
          className="px-4 py-1.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors shadow"
        >
          {phase === 'IDLE' || phase === 'RACING' ? '⚡ Trigger Start' : 'Sequence Active...'}
        </button>
      </div>
    </div>
  );
};
