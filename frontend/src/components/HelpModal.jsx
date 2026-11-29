import React from 'react';
import { X, CheckCircle, ShieldAlert, Key, BookOpen, MessageSquare, GraduationCap, Volume2 } from 'lucide-react';

export default function HelpModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const MODES_INFO = [
    {
      title: "🗣️ Sign Translator",
      desc: "Translates ASL fingerspelling (A-Z) and common signs (Hello, Thank You, I Love You, Peace, OK). Hold sign for 0.7s to commit letter into the Sentence Builder. Click 'Speak Aloud' for crystal-clear Text-to-Speech (TTS)."
    },
    {
      title: "🎓 Sign Academy",
      desc: "Interactive learning tutor. Select lessons (Vowels, Open Shapes, Knuckle Letters, Phrases). Mimic the target sign in front of the camera: the AI coach calculates a real-time 0–100% match score with posture tips. Hold for 1s to pass and earn XP!"
    },
    {
      title: "🖱️ Desktop Control",
      desc: "Control your computer cursor, clicks, volume, and presentation slides using hand movements and pinches with Kalman-filtered precision."
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-cyber-card border border-cyber-border rounded-2xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyber-border pb-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyber-neon" />
            <h2 className="text-base font-bold text-white tracking-wide">
              GestureBridge — Sign Language & AI Control Guide
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Core Operating Modes */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-xs font-bold text-cyber-cyan uppercase tracking-wider">
            Three Powerful Operating Modes
          </h3>
          <div className="space-y-2.5">
            {MODES_INFO.map((m, i) => (
              <div key={i} className="p-3 rounded-xl bg-cyber-dark/70 border border-cyber-border/70">
                <span className="text-xs font-bold text-white block mb-1">{m.title}</span>
                <p className="text-xs text-slate-300 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Global Hotkeys */}
        <div className="flex flex-col gap-2.5 pt-2 border-t border-cyber-border">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5" />
            <span>Keyboard Shortcuts & Safety</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-cyber-dark/60 border border-cyber-border/60 flex items-center justify-between">
              <span className="text-slate-300 font-medium">Emergency Stop</span>
              <kbd className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-mono font-bold">ESC</kbd>
            </div>
            <div className="p-2.5 rounded-lg bg-cyber-dark/60 border border-cyber-border/60 flex items-center justify-between">
              <span className="text-slate-300 font-medium">Toggle Controls (Desktop mode)</span>
              <kbd className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono font-bold">SPACE</kbd>
            </div>
          </div>
        </div>

        {/* Safety Note */}
        <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 flex items-start gap-3 text-xs text-rose-200">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Failsafe Protection:</strong> In desktop control mode, hit <kbd className="font-mono bg-rose-900/50 px-1 py-0.5 rounded border border-rose-500/40">ESC</kbd> or slam cursor to screen corners to immediately halt mouse movement. In Sign Translator and Academy modes, mouse control is automatically paused.
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-cyber-neon text-cyber-dark font-bold text-xs uppercase tracking-wider hover:bg-cyber-neon/90 transition-all shadow-lg shadow-cyber-neon/20"
        >
          Got It, Start Exploring
        </button>
      </div>
    </div>
  );
}
