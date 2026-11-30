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
    <header className="border-b border-emerald-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3 sm:px-6 py-2.5 sm:py-3 sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 shadow-sm transition-colors">
      {/* Brand & Connection Status */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center">
          <img
            src={theme === 'dark' ? './signlingo-logo-dark.png' : './signlingo-logo-light.png'}
            alt="SignLingo"
            className="h-8 sm:h-11 w-auto object-contain"
          />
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

      {/* Primary 3-Tab Navigation (Desktop; mobile uses MobileBottomNav) */}
      <nav aria-label="Primary Navigation" className="hidden lg:flex items-center p-1 rounded-xl bg-emerald-50/80 dark:bg-slate-800/90 border border-emerald-200 dark:border-slate-700 shadow-inner">
        <button
          onClick={() => onTabChange('translator')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            activeTab === 'translator'
              ? 'bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
          <span>Sign Translator</span>
        </button>

        <button
          onClick={() => onTabChange('academy')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            activeTab === 'academy'
              ? 'bg-white dark:bg-slate-900 border border-orange-300 dark:border-orange-500/50 text-orange-700 dark:text-orange-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-orange-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
          <span>Learning Academy</span>
        </button>

        <button
          onClick={() => onTabChange('bridge')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            activeTab === 'bridge'
              ? 'bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
          <span>Sign Bridge</span>
        </button>
      </nav>

      {/* Camera (Desktop), Theme & Help Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleCamera}
          className={`hidden lg:flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl font-semibold text-xs transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            cameraEnabled
              ? 'bg-emerald-50 dark:bg-emerald-500/15 hover:bg-orange-50 dark:hover:bg-rose-500/20 text-emerald-700 dark:text-emerald-300 hover:text-orange-700 dark:hover:text-rose-300 border-emerald-300 dark:border-emerald-500/40'
              : 'bg-orange-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-orange-800 dark:text-slate-300 border-orange-300 dark:border-slate-700'
          }`}
          title={cameraEnabled ? 'Stop camera' : 'Start camera'}
        >
          {cameraEnabled ? (
            <>
              <Video className="w-4 h-4" />
              <span>Stop camera</span>
            </>
          ) : (
            <>
              <VideoOff className="w-4 h-4 text-orange-600 dark:text-rose-400" />
              <span>Start camera</span>
            </>
          )}
        </button>

        <button
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <button
          onClick={onOpenHelp}
          aria-label="Sign Guide & Info"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          title="Sign Guide & Info"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
