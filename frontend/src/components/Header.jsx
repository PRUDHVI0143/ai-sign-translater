import React from 'react';
import {
  ShieldAlert,
  Power,
  Activity,
  HelpCircle,
  Sliders,
  Camera,
  Sparkles,
  MessageSquare,
  GraduationCap,
  MousePointer,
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
  controlEnabled,
  emergencyStopped,
  activeTab = 'translator',
  onTabChange,
  onToggleCamera,
  onToggleTheme,
  onToggleControl,
  onEmergencyStop,
  onOpenSettings,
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
            <p className="text-xs text-slate-500 dark:text-slate-400">Sign Language Learning & Friendly Translator</p>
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

      {/* Primary Center Mode Navigation Tabs */}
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
          onClick={() => onTabChange('controller')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'controller'
              ? 'bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <MousePointer className="w-3.5 h-3.5" />
          <span>Desktop Control</span>
        </button>
        <button
          onClick={() => onTabChange('bridge')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'bridge'
              ? 'bg-white dark:bg-slate-900 border border-orange-300 dark:border-orange-500/50 text-orange-700 dark:text-orange-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-orange-700 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Sign Bridge</span>
        </button>
      </nav>

      {/* Control Actions & Master Switches */}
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
          title="Sign Guide & System Info"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 border border-orange-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-orange-700 dark:hover:text-white transition-all"
          title="Pipeline Settings & Calibration"
        >
          <Sliders className="w-4 h-4" />
        </button>

        {/* Master Control Toggle Button (Relevant in Controller tab or universal) */}
        {activeTab === 'controller' && (
          <button
            onClick={onToggleControl}
            disabled={emergencyStopped}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold text-xs transition-all tracking-wide ${
              emergencyStopped
                ? 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-400 cursor-not-allowed'
                : controlEnabled
                ? 'bg-emerald-600 text-white border border-emerald-600 hover:bg-emerald-700 shadow-sm'
                : 'bg-orange-100 dark:bg-amber-500/20 text-orange-800 dark:text-amber-300 border border-orange-300 dark:border-amber-500/40 hover:bg-orange-200'
            }`}
          >
            <Power className={`w-3.5 h-3.5 ${controlEnabled && !emergencyStopped ? 'text-white' : 'text-orange-600 dark:text-amber-300'}`} />
            <span>{controlEnabled && !emergencyStopped ? 'ACTIVE' : 'PAUSED'}</span>
          </button>
        )}

        {/* Emergency Stop Button */}
        <button
          onClick={onEmergencyStop}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs transition-all uppercase tracking-wider ${
            emergencyStopped
              ? 'bg-rose-600 text-white border border-rose-600 glow-danger'
              : 'bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
          }`}
          title="Emergency Stop (Hotkey: ESC)"
        >
          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <span>{emergencyStopped ? 'STOPPED' : 'E-STOP'}</span>
        </button>
      </div>
    </header>
  );
}
