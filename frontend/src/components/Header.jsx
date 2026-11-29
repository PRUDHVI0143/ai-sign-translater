import React from 'react';
import {
  Activity,
  HelpCircle,
  Camera,
  Sparkles,
  MessageSquare,
  GraduationCap,
  Video,
  VideoOff,
  Sun,
  Moon
} from 'lucide-react';

export default function Header({
  connected,
  fps,
  isSynthetic,
  cameraEnabled = true,
  theme = 'light',
  activeTab = 'translator',
  onTabChange,
  onToggleCamera,
  onToggleTheme,
  onOpenHelp
}) {
  return (
    <header className="border-b border-emerald-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-6 py-3 sticky top-0 z-50 flex flex-wrap items-center justify-between gap-4 shadow-sm transition-colors">
      {/* Brand & Connection Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-100 via-green-50 to-orange-100 dark:from-emerald-900/50 dark:via-slate-800 dark:to-orange-900/40 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-1.5">
                Gesture<span className="text-emerald-600 dark:text-emerald-400">Bridge</span>
              </h1>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-500/30">
                Sign & Learn
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Sign Language Learning & Translator</p>
          </div>
        </div>

        {/* Live FPS & Engine Status */}
        <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-emerald-200 dark:border-slate-700">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-xs">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
            <span className="text-slate-700 dark:text-slate-200 font-medium">{connected ? 'Online' : 'Connecting...'}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-slate-800 border border-orange-200 dark:border-slate-700 text-xs text-orange-700 dark:text-orange-300 mono">
            <Activity className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
            <span>{fps ? `${fps} FPS` : '-- FPS'}</span>
          </div>

          {isSynthetic && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-100 dark:bg-amber-500/20 border border-orange-300 dark:border-amber-500/30 text-xs text-orange-800 dark:text-amber-300">
              <Camera className="w-3.5 h-3.5" />
              <span>Simulated Feed</span>
            </div>
          )}
        </div>
      </div>

      {/* Primary 3-Tab Navigation: Sign Translator, Learning Academy, Sign Bridge */}
      <nav className="flex items-center p-1 rounded-xl bg-emerald-50/80 dark:bg-slate-800/90 border border-emerald-200 dark:border-slate-700 shadow-inner">
        <button
          onClick={() => onTabChange('translator')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'translator'
              ? 'bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Sign Translator</span>
        </button>

        <button
          onClick={() => onTabChange('academy')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'academy'
              ? 'bg-white dark:bg-slate-900 border border-orange-300 dark:border-orange-500/50 text-orange-700 dark:text-orange-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-orange-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Learning Academy</span>
        </button>

        <button
          onClick={() => onTabChange('bridge')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'bridge'
              ? 'bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Sign Bridge</span>
        </button>
      </nav>

      {/* Camera, Theme & Help Controls */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onToggleCamera}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-xs transition-all border ${
            cameraEnabled
              ? 'bg-emerald-50 dark:bg-emerald-500/15 hover:bg-orange-50 dark:hover:bg-rose-500/20 text-emerald-700 dark:text-emerald-300 hover:text-orange-700 dark:hover:text-rose-300 border-emerald-300 dark:border-emerald-500/40'
              : 'bg-orange-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-orange-800 dark:text-slate-300 border-orange-300 dark:border-slate-700'
          }`}
          title={cameraEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
        >
          {cameraEnabled ? (
            <>
              <Video className="w-3.5 h-3.5" />
              <span>Turn Off Camera</span>
            </>
          ) : (
            <>
              <VideoOff className="w-3.5 h-3.5 text-orange-600 dark:text-rose-400" />
              <span>Turn On Camera</span>
            </>
          )}
        </button>

        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 border border-orange-200 dark:border-slate-700 text-orange-600 dark:text-amber-300 transition-all"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          onClick={onOpenHelp}
          className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white transition-all"
          title="Sign Guide & Info"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
