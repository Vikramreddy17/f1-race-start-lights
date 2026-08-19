import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SequencePhase, ReactionRecord } from './types';
import { audioSynth } from './utils/audioSynth';
import { F1LightHousing } from './components/F1LightHousing';
import { WebSerialController } from './components/WebSerialController';
import { TelemetryStats } from './components/TelemetryStats';
import { Esp32CodeViewer } from './components/Esp32CodeViewer';
import { PythonCodeViewer } from './components/PythonCodeViewer';
import { WiringSchematic } from './components/WiringSchematic';
import { VsCodeSetupGuide } from './components/VsCodeSetupGuide';
import { Flag, Cpu, Terminal, Layers, Volume2, VolumeX, ShieldAlert, Zap, BookOpen } from 'lucide-react';

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'simulator' | 'vscode' | 'python' | 'esp32' | 'schematics'>('simulator');

  // F1 Start Sequence State
  const [phase, setPhase] = useState<SequencePhase>('IDLE');
  const [lightStates, setLightStates] = useState<boolean[]>([false, false, false, false, false]);
  const [timerElapsedMs, setTimerElapsedMs] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Telemetry & Reaction State
  const [reactionRecords, setReactionRecords] = useState<ReactionRecord[]>([]);
  const [lastReactionStatus, setLastReactionStatus] = useState<'VALID' | 'JUMP_START' | null>(null);

  // Timers & Time Tracking
  const lightsOutTimeRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const timeoutIdsRef = useRef<NodeJS.Timeout[]>([]);

  const clearAllTimeouts = () => {
    timeoutIdsRef.current.forEach(clearTimeout);
    timeoutIdsRef.current = [];
  };

  // Sound helper guard
  const triggerSound = useCallback((type: 'beep' | 'rev' | 'stop_rev' | 'go') => {
    if (!soundEnabled) return;
    if (type === 'beep') audioSynth.playBeep();
    if (type === 'rev') audioSynth.startEngineRev();
    if (type === 'stop_rev') audioSynth.stopEngineRev();
    if (type === 'go') audioSynth.playGoSignal();
  }, [soundEnabled]);

  // RESET SYSTEM
  const resetSystem = useCallback(() => {
    clearAllTimeouts();
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    audioSynth.stopEngineRev();

    setPhase('IDLE');
    setLightStates([false, false, false, false, false]);
    setTimerElapsedMs(0);
    setIsTimerRunning(false);
  }, []);

  // START F1 SEQUENCE (Matches Python & ESP32 7-step sequence)
  const runF1Sequence = useCallback(() => {
    if (phase !== 'IDLE' && phase !== 'RACING') return;

    resetSystem();
    setLastReactionStatus(null);

    // 1. Reset done above. Now sequential lights 1 to 5
    const steps = [
      { phase: 'BLINK_1' as SequencePhase, lights: [true, false, false, false, false], delay: 0 },
      { phase: 'PAUSE_1' as SequencePhase, lights: [false, false, false, false, false], delay: 500 },

      { phase: 'BLINK_2' as SequencePhase, lights: [false, true, false, false, false], delay: 600 },
      { phase: 'PAUSE_2' as SequencePhase, lights: [false, false, false, false, false], delay: 1100 },

      { phase: 'BLINK_3' as SequencePhase, lights: [false, false, true, false, false], delay: 1200 },
      { phase: 'PAUSE_3' as SequencePhase, lights: [false, false, false, false, false], delay: 1700 },

      { phase: 'BLINK_4' as SequencePhase, lights: [false, false, false, true, false], delay: 1800 },
      { phase: 'PAUSE_4' as SequencePhase, lights: [false, false, false, false, false], delay: 2300 },

      { phase: 'BLINK_5' as SequencePhase, lights: [false, false, false, false, true], delay: 2400 },
      { phase: 'PAUSE_5' as SequencePhase, lights: [false, false, false, false, false], delay: 2900 },
    ];

    steps.forEach((step) => {
      const tid = setTimeout(() => {
        setPhase(step.phase);
        setLightStates(step.lights);
        if (step.phase.startsWith('BLINK_')) {
          triggerSound('beep');
        }
      }, step.delay);
      timeoutIdsRef.current.push(tid);
    });

    // 3. Pause (1 second delay with all lights off)
    const pauseTid = setTimeout(() => {
      setPhase('PAUSE');
      setLightStates([false, false, false, false, false]);
    }, 3000);
    timeoutIdsRef.current.push(pauseTid);

    // 4. All ON (All 5 lights turn ON simultaneously + engine rev sound)
    const allOnTid = setTimeout(() => {
      setPhase('ALL_ON');
      setLightStates([true, true, true, true, true]);
      triggerSound('rev');

      // 5. Tension Delay: Random duration between 0.2 and 3.0 seconds
      const tensionMs = Math.floor(Math.random() * 2800) + 200; // 200ms to 3000ms

      // 6. Lights Out & Go!
      const goTid = setTimeout(() => {
        triggerSound('go');
        setPhase('RACING');
        setLightStates([false, false, false, false, false]);

        // 7. Precise Timer Start
        lightsOutTimeRef.current = performance.now();
        setIsTimerRunning(true);
      }, tensionMs);

      timeoutIdsRef.current.push(goTid);
    }, 4000);

    timeoutIdsRef.current.push(allOnTid);
  }, [phase, resetSystem, triggerSound]);

  // HIGH FREQUENCY TIMER UPDATE LOOP (00:00.0)
  useEffect(() => {
    if (!isTimerRunning) return;

    const updateTimer = () => {
      const now = performance.now();
      const elapsed = now - lightsOutTimeRef.current;
      setTimerElapsedMs(elapsed);
      animFrameRef.current = requestAnimationFrame(updateTimer);
    };

    animFrameRef.current = requestAnimationFrame(updateTimer);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isTimerRunning]);

  // REACTION TEST HANDLER (SPACEBAR OR CLICK WHEN RACING)
  const handleReactionPress = useCallback(() => {
    if (phase === 'ALL_ON') {
      // FALSE / JUMP START!
      resetSystem();
      setLastReactionStatus('JUMP_START');
      const record: ReactionRecord = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString(),
        reactionMs: 0,
        status: 'JUMP_START',
        formattedTime: '00:00.0',
      };
      setReactionRecords(prev => [record, ...prev]);
      return;
    }

    if (phase === 'RACING' && isTimerRunning) {
      // CLEAN REACTION!
      const reactionTimeMs = Math.round(performance.now() - lightsOutTimeRef.current);
      setIsTimerRunning(false);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

      setLastReactionStatus('VALID');
      const record: ReactionRecord = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString(),
        reactionMs: reactionTimeMs,
        status: 'VALID',
        formattedTime: formatTimerDisplay(timerElapsedMs),
      };
      setReactionRecords(prev => [record, ...prev]);
    }
  }, [phase, isTimerRunning, resetSystem, timerElapsedMs]);

  // KEYBOARD SPACEBAR LISTENER
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'IDLE' || phase === 'RACING') {
          runF1Sequence();
        } else if (phase === 'ALL_ON') {
          handleReactionPress();
        } else if (phase === 'RACING') {
          handleReactionPress();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, runF1Sequence, handleReactionPress]);

  // FORMAT TIMER DIGITS INTO 00:00.0
  const formatTimerDisplay = (ms: number): string => {
    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSeconds = Math.floor(ms / 1000);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60);

    const pad = (num: number, size = 2) => String(num).padStart(size, '0');
    return `${pad(minutes)}:${pad(seconds)}.${tenths}`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-red-600 selection:text-white">
      {/* TOP HEADER */}
      <header className="border-b border-zinc-800 bg-zinc-900/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl shadow-lg shadow-red-950/80 text-white">
              <Flag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                F1 RACE START LIGHT SYSTEM
                <span className="text-[10px] bg-red-950 text-red-400 border border-red-800/60 px-2 py-0.5 rounded-full font-mono uppercase">
                  PROTOTYPE PACKAGE
                </span>
              </h1>
              <p className="text-xs text-zinc-400">ESP32 Hardware + Python Tkinter/Pygame GUI + Web Simulator</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                soundEnabled
                  ? 'bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700'
                  : 'bg-red-950/40 border-red-900/60 text-red-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? 'Synth Audio: ON' : 'Muted'}</span>
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="max-w-6xl mx-auto px-4 flex items-center space-x-1 sm:space-x-2 overflow-x-auto border-t border-zinc-800/60 pt-2 pb-2">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'simulator'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Interactive Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('vscode')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'vscode'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>VS Code Run Guide</span>
          </button>

          <button
            onClick={() => setActiveTab('python')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'python'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Python Desktop GUI</span>
          </button>

          <button
            onClick={() => setActiveTab('esp32')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'esp32'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>ESP32 Firmware (C++)</span>
          </button>

          <button
            onClick={() => setActiveTab('schematics')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'schematics'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Wiring & Architecture</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            {/* MECHANICAL LIGHT HOUSING DISPLAY */}
            <F1LightHousing
              phase={phase}
              lightStates={lightStates}
              formattedTimer={formatTimerDisplay(timerElapsedMs)}
              isTimerRunning={isTimerRunning}
              onTriggerStart={runF1Sequence}
              reactionStatus={lastReactionStatus}
            />

            {/* WEB SERIAL USB CONNECTION BRIDGE */}
            <WebSerialController onStartReceived={runF1Sequence} />

            {/* REACTION & TELEMETRY STATS */}
            <TelemetryStats
              records={reactionRecords}
              onClearHistory={() => setReactionRecords([])}
              onTestReaction={handleReactionPress}
              isRacing={phase === 'RACING'}
            />
          </div>
        )}

        {activeTab === 'vscode' && <VsCodeSetupGuide />}

        {activeTab === 'esp32' && <Esp32CodeViewer />}

        {activeTab === 'python' && <PythonCodeViewer />}

        {activeTab === 'schematics' && <WiringSchematic />}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-zinc-800/80 bg-zinc-900/60 py-4 text-center text-xs text-zinc-500 font-mono">
        F1 Race Start Light Hardware-Software Package • ESP32 GPIO 4 @ 115200 Baud • Tkinter & Web Dashboard
      </footer>
    </div>
  );
}
