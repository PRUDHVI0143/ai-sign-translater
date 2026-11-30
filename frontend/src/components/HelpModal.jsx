import React from 'react';
import { X, BookOpen, Sparkles } from 'lucide-react';

export default function HelpModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const MODES_INFO = [
    {
      title: 'Sign Translator',
      desc: 'Translates ASL fingerspelling (A–Z), numbers (1–10), everyday phrases, and custom signs in real time. Hold a sign steady for your configured hold duration (2.0s–3.0s, default 2.5s) to append it to the Translation box, translate into 5 languages, read aloud, or export as .txt.'
    },
    {
      title: 'Learning Academy',
      desc: '13 structured lessons with video tutorials, step-by-step hand-pose reference diagrams, Guided Practice, Memory Quiz, and Word Spelling Challenge. Earn XP, track your Day-to-Day Daily Streak, and complete your 5-sign Daily Goal.'
    },
    {
      title: 'Sign Bridge (Two-Way)',
      desc: 'Multilingual translator & speech bridge (English, Hindi, Spanish, French, Tamil) plus Two-Way Speech-to-Sign mode—speak with your mic or type a reply to display matching ASL hand diagrams.'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-cyber-card border border-cyber-border rounded-2xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-cyber-border pb-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-800 dark:text-white tracking-wide">
              About SignLingo — AI Sign Language Learning & Translator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-orange-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
            Three Focused Sign Language Modes
          </h3>
          <div className="space-y-2.5">
            {MODES_INFO.map((m, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700">
                <span className="text-xs font-bold text-slate-800 dark:text-white block mb-1">{m.title}</span>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-orange-50/80 dark:bg-slate-800/70 border border-orange-200 dark:border-slate-700 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-200">
          <Sparkles className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Quick Tips:</strong> Keep your hand inside the camera frame. For chin/forehead signs like <strong>THANK YOU</strong>, <strong>MOM</strong>, and <strong>DAD</strong>, keep your face visible so the face-anchor detector can guide accuracy. Use <strong>Stop camera</strong> anytime for privacy, and switch between <strong>Light</strong> and <strong>Dark</strong> mode in the header.
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs">
          <span className="text-slate-700 dark:text-slate-200">
            Built by <strong className="font-semibold text-slate-900 dark:text-white">Prudhvi Raj</strong>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://github.com/PRUDHVI0143/ai-sign-translater"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 font-mono font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-colors"
            >
              GitHub: @PRUDHVI0143
            </a>
            <a
              href="https://prudhvi0143.github.io/ai-sign-translater/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-colors"
            >
              Live Website
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
        >
          Got It, Start Exploring
        </button>
      </div>
    </div>
  );
}
