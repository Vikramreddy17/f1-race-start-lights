import React from 'react';
import { ReactionRecord } from '../types';
import { Timer, Zap, Trophy, AlertTriangle, History, RotateCcw } from 'lucide-react';

interface TelemetryStatsProps {
  records: ReactionRecord[];
  onClearHistory: () => void;
  onTestReaction: () => void;
  isRacing: boolean;
}

export const TelemetryStats: React.FC<TelemetryStatsProps> = ({
  records,
  onClearHistory,
  onTestReaction,
  isRacing,
}) => {
  const validRecords = records.filter(r => r.status === 'VALID');
  const bestMs = validRecords.length > 0 ? Math.min(...validRecords.map(r => r.reactionMs)) : null;
  const avgMs = validRecords.length > 0 ? Math.round(validRecords.reduce((a, b) => a + b.reactionMs, 0) / validRecords.length) : null;
  const lastRecord = records[0];

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-red-950/60 border border-red-800/40 rounded-lg text-red-500">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Driver Reaction & Timing Telemetry</h3>
            <p className="text-xs text-zinc-400">Click or press Spacebar when lights go OUT to record reaction time</p>
          </div>
        </div>

        {records.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center space-x-1.5 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded text-xs transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Stats</span>
          </button>
        )}
      </div>

      {/* REACTION TEST ACTIVE BUTTON */}
      {isRacing && (
        <div className="p-4 bg-emerald-950/40 border-2 border-emerald-500/60 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center space-x-3">
            <Zap className="w-6 h-6 text-emerald-400 animate-bounce" />
            <div>
              <div className="text-sm font-bold text-emerald-300">LIGHTS ARE OUT! GO GO GO!</div>
              <div className="text-xs text-emerald-400/80">Click the button now or hit Spacebar to record your reaction time!</div>
            </div>
          </div>
          <button
            onClick={onTestReaction}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-sm rounded-lg shadow-lg shadow-emerald-900/50 transition-all scale-105 active:scale-95"
          >
            ⚡ REACTION TRIGGER
          </button>
        </div>
      )}

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Last Reaction */}
        <div className="bg-zinc-950/80 border border-zinc-800 p-3.5 rounded-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">LAST REACTION</span>
            <div className="text-2xl font-mono font-bold text-white mt-0.5">
              {lastRecord ? (
                lastRecord.status === 'JUMP_START' ? (
                  <span className="text-amber-400 text-lg flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" /> JUMP START
                  </span>
                ) : (
                  `${lastRecord.reactionMs} ms`
                )
              ) : (
                '--'
              )}
            </div>
          </div>
          <Timer className="w-6 h-6 text-zinc-700" />
        </div>

        {/* Best Personal Record */}
        <div className="bg-zinc-950/80 border border-zinc-800 p-3.5 rounded-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">PERSONAL BEST</span>
            <div className="text-2xl font-mono font-bold text-emerald-400 mt-0.5">
              {bestMs !== null ? `${bestMs} ms` : '--'}
            </div>
          </div>
          <Zap className="w-6 h-6 text-emerald-500/40" />
        </div>

        {/* Average Reaction */}
        <div className="bg-zinc-950/80 border border-zinc-800 p-3.5 rounded-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase">AVERAGE REACTION</span>
            <div className="text-2xl font-mono font-bold text-cyan-400 mt-0.5">
              {avgMs !== null ? `${avgMs} ms` : '--'}
            </div>
          </div>
          <Trophy className="w-6 h-6 text-cyan-500/40" />
        </div>
      </div>

      {/* HISTORY TABLE */}
      {records.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 mb-2 font-mono">
            <History className="w-3.5 h-3.5" />
            <span>SESSION ATTEMPTS LOG</span>
          </div>
          <div className="max-h-36 overflow-y-auto rounded-lg border border-zinc-800/80 bg-black/50">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-zinc-900 text-zinc-400 sticky top-0 border-b border-zinc-800">
                <tr>
                  <th className="py-2 px-3">TIME</th>
                  <th className="py-2 px-3">REACTION TIME</th>
                  <th className="py-2 px-3">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-zinc-300">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-zinc-900/50">
                    <td className="py-1.5 px-3 text-zinc-500">{r.timestamp}</td>
                    <td className="py-1.5 px-3 font-bold">
                      {r.status === 'JUMP_START' ? '--' : `${r.reactionMs} ms`}
                    </td>
                    <td className="py-1.5 px-3">
                      {r.status === 'JUMP_START' ? (
                        <span className="text-amber-400 font-bold">FALSE START</span>
                      ) : (
                        <span className="text-emerald-400 font-bold">CLEAN</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
