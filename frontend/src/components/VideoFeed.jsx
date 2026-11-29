import React from 'react';
import { Crosshair, Hand, ShieldAlert, Zap, AlertTriangle, Move, Sparkles, VideoOff, Video } from 'lucide-react';

export default function VideoFeed({
  frameImage,
  gesture,
  confidence,
  action,
  executed,
  cursor,
  controlEnabled,
  emergencyStopped,
  isDragging,
  fingerStates,
  useKalman,
  isSynthetic,
  cameraEnabled = true,
  onToggleCamera,
  onResetFailsafe
}) {
  const getActionColor = () => {
    if (isDragging || action === 'DRAGGING') return 'text-amber-400 border-amber-500/60 bg-amber-500/20 animate-pulse';
    if (action.includes('CLICK')) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    if (action.includes('SLIDE')) return 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10';
    if (action.includes('VOLUME') || action.includes('MUTE')) return 'text-purple-400 border-purple-500/40 bg-purple-500/10';
    if (action.includes('MOVE')) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (action.includes('PAUSE') || action.includes('STOP')) return 'text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-500/40 bg-rose-50/95 dark:bg-rose-500/15';
    return 'text-orange-700 dark:text-orange-300 border-orange-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90';
  };

  const fingers = [
    { key: 'thumb', label: 'T' },
    { key: 'index', label: 'I' },
    { key: 'middle', label: 'M' },
    { key: 'ring', label: 'R' },
    { key: 'pinky', label: 'P' },
  ];

  return (
    <div className="relative rounded-2xl overflow-hidden bg-cyber-card border border-cyber-border shadow-2xl flex flex-col items-center justify-center min-h-[420px] aspect-[4/3] max-w-full">
      {/* Live Video Feed Image */}
      {!cameraEnabled ? (
        <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/90 border border-slate-700 flex items-center justify-center text-rose-400">
            <VideoOff className="w-7 h-7" />
          </div>
          <div>
            <p className="text-sm text-white font-semibold">Camera is Turned Off</p>
            <span className="text-xs text-slate-400 block mt-1">
              Your webcam is released and inactive for privacy.
            </span>
          </div>
          {onToggleCamera && (
            <button
              onClick={onToggleCamera}
              className="mt-1 flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-all"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Turn On Camera</span>
            </button>
          )}
        </div>
      ) : frameImage ? (
        <img
          src={frameImage}
          alt="GestureBridge Camera Stream"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="w-12 h-12 rounded-full border-2 border-cyber-neon/30 border-t-cyber-neon animate-spin" />
          <p className="text-sm text-slate-300 font-medium">Connecting to AI Vision Pipeline...</p>
          <span className="text-xs text-slate-500">Ensure Python backend is running on 127.0.0.1:8000</span>
        </div>
      )}

      {/* Floating Header HUD */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        {/* Active Gesture & Mode Pill */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-emerald-200 dark:border-slate-700 shadow-lg">
            <Hand className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-white tracking-wide">
                {gesture !== 'NONE' && gesture !== 'TRACKING' ? gesture.replace(/_/g, ' ') : (gesture === 'TRACKING' ? 'HAND TRACKING' : 'NO HAND DETECTED')}
              </span>
              {confidence > 0 && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold">
                  {Math.round(confidence * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* Kalman Filter Pill */}
          {useKalman && (
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-50/90 dark:bg-slate-900/90 backdrop-blur-md border border-orange-200 dark:border-slate-700 text-[10px] font-mono text-orange-700 dark:text-orange-300 font-semibold shadow">
              <Sparkles className="w-3 h-3 text-orange-500" />
              <span>Kalman 4D</span>
            </div>
          )}
        </div>

        {/* Action Dispatch Pill */}
        <div className="flex items-center gap-2">
          {isDragging && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl backdrop-blur-md border border-amber-500/60 bg-amber-500/25 text-amber-300 text-xs font-bold shadow-lg shadow-amber-500/20 animate-pulse">
              <Move className="w-3.5 h-3.5" />
              <span>DRAGGING</span>
            </div>
          )}

          {action && action !== 'IDLE' && action !== 'NO_HAND' && !isDragging && (
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl backdrop-blur-md border text-xs font-bold shadow-lg transition-all ${getActionColor()} ${executed ? 'scale-105 shadow-cyber-neon/20' : ''}`}>
              <Zap className="w-3.5 h-3.5" />
              <span>{action.replace(/_/g, ' ')}</span>
            </div>
          )}

          {cursor && (
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-cyber-dark/85 backdrop-blur-md border border-cyber-border text-[11px] font-mono text-slate-300">
              <Crosshair className="w-3 h-3 text-cyber-cyan" />
              <span>{cursor.screen_x}, {cursor.screen_y}</span>
            </div>
          )}
        </div>
      </div>

      {/* Live Finger Telemetry HUD (Bottom Bar) */}
      {fingerStates && Object.keys(fingerStates).length > 0 && (
        <div className="absolute bottom-4 left-4 flex items-center gap-1.5 pointer-events-none bg-cyber-dark/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-cyber-border/70 shadow-lg">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mr-1">Fingers:</span>
          {fingers.map((f) => {
            const isExt = fingerStates[f.key];
            return (
              <span
                key={f.key}
                title={`${f.key}: ${isExt ? 'Extended' : 'Curled'}`}
                className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold transition-all ${
                  isExt
                    ? 'bg-cyber-neon text-cyber-dark shadow-sm shadow-cyber-neon/40'
                    : 'bg-slate-800 text-slate-500 border border-slate-700/60'
                }`}
              >
                {f.label}
              </span>
            );
          })}
        </div>
      )}

      {/* Emergency Stop / Paused Overlay Banner */}
      {emergencyStopped && (
        <div className="absolute inset-0 bg-rose-950/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-6 text-center z-20">
          <div className="w-16 h-16 rounded-full bg-rose-600/30 border border-rose-500 flex items-center justify-center animate-bounce">
            <ShieldAlert className="w-8 h-8 text-rose-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-wide">EMERGENCY STOP ACTIVATED</h3>
            <p className="text-xs text-rose-200 mt-1 max-w-sm">
              All mouse and keyboard interactions have been forcefully terminated.
            </p>
          </div>
          <button
            onClick={onResetFailsafe}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 transition-all pointer-events-auto"
          >
            Reset Safety Failsafe
          </button>
        </div>
      )}

      {/* Paused Floating Watermark */}
      {!controlEnabled && !emergencyStopped && (
        <div className="absolute top-16 left-4 pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/20 backdrop-blur-md border border-amber-500/40 text-amber-300 text-xs font-semibold shadow-lg">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Computer Control Paused (Preview Only)</span>
          </div>
        </div>
      )}

      {/* Synthetic Camera Watermark */}
      {isSynthetic && (
        <div className="absolute bottom-4 right-4 pointer-events-none">
          <div className="px-2.5 py-1 rounded-lg bg-cyber-dark/80 backdrop-blur-md border border-cyber-border text-[10px] text-slate-400 mono">
            Simulated Hand Active
          </div>
        </div>
      )}
    </div>
  );
}
