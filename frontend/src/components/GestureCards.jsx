import React, { useState } from 'react';
import {
  MousePointer,
  Hand,
  ArrowRight,
  ArrowLeft,
  Volume2,
  Volume1,
  PlaySquare,
  PauseCircle,
  Scissors,
  SlidersHorizontal
} from 'lucide-react';

const GESTURE_DEFINITIONS = [
  {
    key: 'index_pointing',
    name: 'Index Finger',
    defaultAction: 'Move Cursor',
    desc: 'Point index finger; curl other fingers.',
    icon: MousePointer,
    category: 'Mouse'
  },
  {
    key: 'pinch',
    name: 'Thumb + Index Pinch',
    defaultAction: 'Left Click / Drag',
    desc: 'Tap to click, hold to drag-and-drop.',
    icon: Hand,
    category: 'Mouse'
  },
  {
    key: 'v_sign',
    name: 'V Sign (Peace)',
    defaultAction: 'Right Click',
    desc: 'Extend index and middle fingers in V shape.',
    icon: Scissors,
    category: 'Mouse'
  },
  {
    key: 'swipe_right',
    name: 'Swipe Right',
    defaultAction: 'Next Slide',
    desc: 'Rapid horizontal movement to right.',
    icon: ArrowRight,
    category: 'Slides'
  },
  {
    key: 'swipe_left',
    name: 'Swipe Left',
    defaultAction: 'Previous Slide',
    desc: 'Rapid horizontal movement to left.',
    icon: ArrowLeft,
    category: 'Slides'
  },
  {
    key: 'swipe_up',
    name: 'Swipe Up',
    defaultAction: 'Volume Up',
    desc: 'Rapid upward hand movement.',
    icon: Volume2,
    category: 'Audio'
  },
  {
    key: 'swipe_down',
    name: 'Swipe Down',
    defaultAction: 'Volume Down',
    desc: 'Rapid downward hand movement.',
    icon: Volume1,
    category: 'Audio'
  },
  {
    key: 'fist',
    name: 'Closed Fist',
    defaultAction: 'Start Slideshow (F5)',
    desc: 'Tightly curl all fingers into a fist.',
    icon: PlaySquare,
    category: 'Slides'
  },
  {
    key: 'open_palm',
    name: 'Hold Open Palm',
    defaultAction: 'Pause Controls',
    desc: 'Hold all 5 fingers spread for 0.5s.',
    icon: PauseCircle,
    category: 'Safety'
  }
];

const CATEGORIES = ['All', 'Mouse', 'Slides', 'Audio', 'Safety'];

export default function GestureCards({
  activeGesture,
  mappings = {},
  availableActions = [],
  gesturesEnabled = {},
  onUpdateMapping,
  onToggleGesture
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = selectedCategory === 'All'
    ? GESTURE_DEFINITIONS
    : GESTURE_DEFINITIONS.filter((g) => g.category === selectedCategory);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-800 dark:text-white tracking-wide uppercase flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Active Gesture Mappings
        </h2>
        <div className="flex flex-wrap items-center gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-emerald-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {filtered.map((item) => {
          const Icon = item.icon;
          const isActive = activeGesture && activeGesture.toLowerCase() === item.key.toLowerCase();
          const isEnabled = gesturesEnabled[item.key] !== false;
          const currentActionKey = mappings[item.key] || '';
          const mappedAction = currentActionKey
            ? currentActionKey.replace(/_/g, ' ')
            : item.defaultAction;

          return (
            <div
              key={item.key}
              className={`p-3 rounded-xl border transition-all duration-200 relative overflow-hidden flex flex-col justify-between gap-2.5 ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 shadow-md scale-[1.01]'
                  : isEnabled
                  ? 'bg-white dark:bg-slate-900 border-emerald-200/80 dark:border-slate-700 hover:border-orange-300 dark:hover:border-slate-600'
                  : 'bg-slate-100/80 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                      isActive
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-orange-50 dark:bg-slate-800 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                      {item.name}
                    </h3>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {item.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {isActive && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-600 text-white animate-pulse">
                      Active
                    </span>
                  )}
                  {onToggleGesture && (
                    <button
                      onClick={() => onToggleGesture(item.key, !isEnabled)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-all ${
                        isEnabled
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                      }`}
                      title={isEnabled ? 'Disable gesture' : 'Enable gesture'}
                    >
                      {isEnabled ? 'ON' : 'OFF'}
                    </button>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                {item.desc}
              </p>

              <div className="pt-2 border-t border-emerald-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <SlidersHorizontal className="w-3 h-3 text-orange-500" />
                  Action:
                </span>
                {onUpdateMapping && availableActions.length > 0 ? (
                  <select
                    value={currentActionKey}
                    onChange={(e) => onUpdateMapping(item.key, e.target.value)}
                    className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-emerald-800 dark:text-emerald-300 max-w-[140px] truncate"
                  >
                    {availableActions.map((act) => (
                      <option key={act.action} value={act.action}>
                        {act.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 truncate">
                    {mappedAction}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
