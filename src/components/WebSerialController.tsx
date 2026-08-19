import React, { useState, useEffect } from 'react';
import { SerialStatus } from '../types';
import { Cpu, Wifi, WifiOff, Terminal, Zap, RefreshCw } from 'lucide-react';

interface WebSerialControllerProps {
  onStartReceived: () => void;
}

export const WebSerialController: React.FC<WebSerialControllerProps> = ({ onStartReceived }) => {
  const [serialStatus, setSerialStatus] = useState<SerialStatus>({
    connected: false,
    baudRate: 115200,
    supported: typeof navigator !== 'undefined' && 'serial' in navigator,
  });

  const [serialLog, setSerialLog] = useState<string[]>([]);
  const [portInstance, setPortInstance] = useState<unknown | null>(null);

  const addLog = (msg: string) => {
    setSerialLog(prev => [ `[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 19) ]);
  };

  const connectWebSerial = async () => {
    if (!('serial' in navigator)) {
      alert('Web Serial API is not supported in this browser. Please use Google Chrome, Microsoft Edge, or Opera.');
      return;
    }

    try {
      // Request serial port from browser dialog
      const nav = navigator as unknown as { serial: { requestPort: () => Promise<{ open: (options: { baudRate: number }) => Promise<void>; readable: ReadableStream }> } };
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 115200 });

      setPortInstance(port);
      setSerialStatus(prev => ({
        ...prev,
        connected: true,
        portName: 'ESP32 (WebSerial)',
      }));

      addLog('USB Serial Connected at 115200 baud.');

      // Read loop
      readSerialLoop(port);
    } catch (err) {
      console.error('WebSerial connection error:', err);
      addLog(`Connection Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const readSerialLoop = async (port: { readable: ReadableStream }) => {
    try {
      const reader = port.readable.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          reader.releaseLock();
          break;
        }

        if (value) {
          buffer += decoder.decode(value);
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const cleanLine = line.trim();
            if (cleanLine) {
              addLog(`RX: ${cleanLine}`);
              if (cleanLine.toUpperCase().includes('START')) {
                addLog('🚀 "START" signal detected from GPIO 4 button!');
                onStartReceived();
              }
            }
          }
        }
      }
    } catch (err) {
      console.warn('Serial reader closed or disconnected:', err);
      setSerialStatus(prev => ({ ...prev, connected: false }));
      addLog('Serial port disconnected.');
    }
  };

  const disconnectWebSerial = async () => {
    if (portInstance) {
      try {
        const p = portInstance as { close?: () => Promise<void> };
        if (p.close) await p.close();
      } catch (e) {
        console.warn(e);
      }
      setPortInstance(null);
    }
    setSerialStatus(prev => ({ ...prev, connected: false }));
    addLog('Disconnected.');
  };

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg backdrop-blur">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-red-950/60 border border-red-800/40 rounded-lg text-red-500">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              ESP32 Web Serial Bridge
              <span className="text-[10px] bg-zinc-800 text-zinc-400 font-mono px-2 py-0.5 rounded">
                GPIO 4 Trigger
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Connect physical ESP32 directly over USB to trigger start sequence in browser
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {serialStatus.connected ? (
            <button
              onClick={disconnectWebSerial}
              className="flex items-center space-x-2 px-3 py-1.5 bg-red-900/40 hover:bg-red-800/60 text-red-300 border border-red-700/50 rounded-lg text-xs font-semibold transition"
            >
              <WifiOff className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          ) : (
            <button
              onClick={connectWebSerial}
              className="flex items-center space-x-2 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow-lg shadow-emerald-950/50"
            >
              <Wifi className="w-4 h-4" />
              <span>Connect ESP32 (USB)</span>
            </button>
          )}
        </div>
      </div>

      {/* Terminal Log Output */}
      <div className="mt-4 bg-black/80 rounded-lg p-3 font-mono text-xs border border-zinc-800/80">
        <div className="flex items-center justify-between text-zinc-500 text-[11px] mb-2 pb-1 border-b border-zinc-900">
          <span className="flex items-center gap-1">
            <Terminal className="w-3.5 h-3.5 text-zinc-400" />
            Serial Monitor Stream (115200 Baud)
          </span>
          <span className={serialStatus.connected ? 'text-emerald-400' : 'text-zinc-500'}>
            {serialStatus.connected ? '● CONNECTED' : '○ DISCONNECTED'}
          </span>
        </div>

        <div className="h-20 overflow-y-auto space-y-1 text-zinc-300 pr-1">
          {serialLog.length === 0 ? (
            <div className="text-zinc-600 italic">No serial data received yet. Click "Connect ESP32" or press spacebar to test manually.</div>
          ) : (
            serialLog.map((log, i) => (
              <div key={i} className={log.includes('START') ? 'text-emerald-400 font-bold' : 'text-zinc-300'}>
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
