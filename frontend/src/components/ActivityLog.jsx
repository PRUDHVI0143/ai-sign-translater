import React from 'react';
import { Terminal, Clock, CheckCircle2 } from 'lucide-react';

export default function ActivityLog({ logs }) {
  return (
    <div className="bg-cyber-card border border-cyber-border rounded-2xl p-4 flex flex-col gap-3 shadow-xl h-full max-h-[380px]">
      <div className="flex items-center justify-between border-b border-cyber-border/70 pb-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyber-cyan" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Command Execution Log</h3>
        </div>
        <span className="text-[10px] mono text-slate-400">{logs.length} Recorded</span>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1 text-xs mono">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-500 text-[11px] text-center">
            <Clock className="w-6 h-6 mb-1.5 text-slate-600 opacity-60" />
            <span>Waiting for executed commands...</span>
            <span className="text-[10px] text-slate-600 mt-0.5">Enable computer control to begin</span>
          </div>
        ) : (
          logs.slice().reverse().map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 rounded-lg bg-cyber-dark/60 border border-cyber-border/50 text-[11px] hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center gap-2 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyber-neon shrink-0" />
                <span className="font-bold text-slate-200">{item.action}</span>
                {item.details && (
                  <span className="text-slate-400 truncate text-[10px]">{item.details}</span>
                )}
              </div>
              <span className="text-slate-500 text-[10px] shrink-0 ml-2">{item.time_str}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
