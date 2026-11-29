import React, { useState } from 'react';
import { Sliders, Volume2, RotateCcw, Sparkles, Move, Settings2, Check } from 'lucide-react';

export default function ControlsPanel({
  settings,
  mappings = {},
  availableActions = [],
  onUpdateSetting,
  onUpdateMapping,
  onResetDefaults,
  soundEnabled,
  onToggleSound
}) {
  const [activeTab, setActiveTab] = useState('tracking'); // 'tracking' | 'mappings'

  const GESTURE_KEYS = [
    { key: 'index_pointing', label: 'Index Finger Extended' },
    { key: 'pinch', label: 'Thumb + Index Pinch' },
    { key: 'v_sign', label: 'V Sign (Peace)' },
    { key: 'swipe_right', label: 'Swipe Right' },
    { key: 'swipe_left', label: 'Swipe Left' },
    { key: 'swipe_up', label: 'Swipe Up' },
    { key: 'swipe_down', label: 'Swipe Down' },
    { key: 'fist', label: 'Closed Fist' },
    { key: 'open_palm', label: 'Hold Open Palm' }
  ];

  const defaultActionOptions = availableActions.length > 0 ? availableActions : [
    { action: "MOVE_CURSOR", label: "Move Cursor" },
    { action: "LEFT_CLICK_DRAG", label: "Left Click / Drag" },
    { action: "LEFT_CLICK", label: "Single Left Click" },
    { action: "RIGHT_CLICK", label: "Right Click" },
    { action: "DOUBLE_CLICK", label: "Double Click" },
    { action: "NEXT_SLIDE", label: "Next Slide (Right Arrow)" },
    { action: "PREV_SLIDE", label: "Previous Slide (Left Arrow)" },
    { action: "START_SLIDESHOW", label: "Start Presentation (F5)" },
    { action: "VOLUME_UP", label: "Volume Up" },
    { action: "VOLUME_DOWN", label: "Volume Down" },
    { action: "MUTE_VOLUME", label: "Mute Audio" },
    { action: "PLAY_PAUSE", label: "Media Play / Pause" },
    { action: "SWITCH_WINDOW", label: "Switch Window (Alt+Tab)" },
    { action: "COPY", label: "Copy (Ctrl+C)" },
    { action: "PASTE", label: "Paste (Ctrl+V)" },
    { action: "SCREENSHOT", label: "Screenshot (Win+Shift+S)" },
    { action: "PAUSE_CONTROLS", label: "Pause Controls" }
  ];

  return (
    <div className="bg-cyber-card border border-cyber-border rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
      {/* Top Header & Tabs */}
      <div className="flex items-center justify-between border-b border-cyber-border/70 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'tracking'
                ? 'bg-cyber-neon/15 text-cyber-neon border border-cyber-neon/30 shadow-sm shadow-cyber-neon/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Tracking & Kalman</span>
          </button>

          <button
            onClick={() => setActiveTab('mappings')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'mappings'
                ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/30 shadow-sm shadow-cyber-cyan/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Remap Gestures</span>
          </button>
        </div>

        <button
          onClick={onResetDefaults}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-all"
          title="Reset to recommended defaults"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* TAB 1: Tracking, Kalman Filter & Stability */}
      {activeTab === 'tracking' && (
        <div className="flex flex-col gap-4">
          {/* Kalman Filter Switch Banner */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="text-xs font-bold text-white block">Kalman Filter Smoothing</span>
                <span className="text-[10px] text-slate-400">
                  {settings.use_kalman_filter ? '4-State Kinematic Filter (Zero Tremor + Velocity Acceleration)' : 'Standard Exponential Moving Average'}
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.use_kalman_filter !== false}
                onChange={(e) => onUpdateSetting('use_kalman_filter', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyber-cyan"></div>
            </label>
          </div>

          {/* Sliders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Sensitivity */}
            <div className="flex flex-col gap-1.5 bg-cyber-dark/50 p-3 rounded-xl border border-cyber-border/60">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300">Cursor Sensitivity</span>
                <span className="mono text-cyber-neon font-bold">{settings.sensitivity?.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3.0"
                step="0.05"
                value={settings.sensitivity || 1.35}
                onChange={(e) => onUpdateSetting('sensitivity', parseFloat(e.target.value))}
                className="w-full accent-cyber-neon cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
              <span className="text-[10px] text-slate-500">Acceleration multiplier for display traversal</span>
            </div>

            {/* Drag & Hold Duration */}
            <div className="flex flex-col gap-1.5 bg-cyber-dark/50 p-3 rounded-xl border border-cyber-border/60">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1">
                  <Move className="w-3 h-3 text-amber-400" />
                  <span>Pinch Hold Duration</span>
                </span>
                <span className="mono text-amber-400 font-bold">{settings.drag_hold_threshold?.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0.15"
                max="0.80"
                step="0.02"
                value={settings.drag_hold_threshold || 0.28}
                onChange={(e) => onUpdateSetting('drag_hold_threshold', parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
              <span className="text-[10px] text-slate-500">Hold pinch this long to switch from tap-click to drag-and-drop</span>
            </div>

            {/* Pinch Distance Threshold */}
            <div className="flex flex-col gap-1.5 bg-cyber-dark/50 p-3 rounded-xl border border-cyber-border/60">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300">Pinch Distance Threshold</span>
                <span className="mono text-amber-400 font-bold">{settings.pinch_threshold?.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="0.03"
                max="0.12"
                step="0.005"
                value={settings.pinch_threshold || 0.065}
                onChange={(e) => onUpdateSetting('pinch_threshold', parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
              <span className="text-[10px] text-slate-500">Thumb-to-index proximity required to trigger Pinch</span>
            </div>

            {/* Command Cooldown */}
            <div className="flex flex-col gap-1.5 bg-cyber-dark/50 p-3 rounded-xl border border-cyber-border/60">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300">Command Cooldown</span>
                <span className="mono text-purple-400 font-bold">{settings.cooldown_seconds?.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2.0"
                step="0.05"
                value={settings.cooldown_seconds || 0.75}
                onChange={(e) => onUpdateSetting('cooldown_seconds', parseFloat(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
              <span className="text-[10px] text-slate-500">Time window preventing accidental duplicate triggers</span>
            </div>
          </div>

          {/* Sound Effect Toggle */}
          <div className="flex items-center justify-between pt-2 border-t border-cyber-border/70">
            <span className="text-xs text-slate-300">Audio Clicks & Chimes</span>
            <button
              onClick={onToggleSound}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                soundEnabled
                  ? 'bg-cyber-neon/15 border-cyber-neon/40 text-cyber-neon'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Audio: {soundEnabled ? 'ENABLED' : 'MUTED'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Dynamic Gesture-to-Command Remapping */}
      {activeTab === 'mappings' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Custom Action Assignment</span>
            <span className="text-[11px] text-slate-400">Remap gestures to any desktop shortcut</span>
          </div>

          <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
            {GESTURE_KEYS.map((g) => {
              const currentAction = (mappings && mappings[g.key]) || settings.gesture_mappings?.[g.key] || 'DEFAULT';
              const isEnabled = settings.gestures_enabled ? settings.gestures_enabled[g.key] !== false : true;

              return (
                <div
                  key={g.key}
                  className={`p-2.5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 transition-all ${
                    isEnabled ? 'bg-cyber-dark/60 border-cyber-border/70' : 'bg-slate-900/40 border-slate-800/40 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={(e) => {
                        const updated = { ...(settings.gestures_enabled || {}), [g.key]: e.target.checked };
                        onUpdateSetting('gestures_enabled', updated);
                      }}
                      className="accent-cyber-neon w-4 h-4 rounded cursor-pointer shrink-0"
                    />
                    <span className="text-xs font-bold text-slate-200">{g.label}</span>
                  </div>

                  <select
                    value={currentAction}
                    disabled={!isEnabled}
                    onChange={(e) => onUpdateMapping(g.key, e.target.value)}
                    className="bg-slate-800 border border-cyber-border/90 text-cyber-neon font-semibold text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyber-neon cursor-pointer max-w-full sm:max-w-[210px]"
                  >
                    {defaultActionOptions.map((opt) => (
                      <option key={opt.action} value={opt.action} className="bg-slate-900 text-slate-200">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
