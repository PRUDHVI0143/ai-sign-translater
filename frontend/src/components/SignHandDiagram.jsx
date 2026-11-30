import React from 'react';

/**
 * Multi-step definitions for ASL signs that involve 2+ sequential poses or movements.
 * Each step specifies fingerStates, pose overrides, optional face/chest anchor,
 * motion arrow, and a concise step caption.
 */
const MULTI_STEP_SIGNS = {
  THANK_YOU: [
    { label: 'Step 1', caption: 'Fingertips at chin', anchor: 'chin', motion: 'forward', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Move forward & down', anchor: null, motion: 'forward', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  HELLO: [
    { label: 'Step 1', caption: 'Open hand at temple', anchor: 'forehead', motion: 'wave', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Salute / wave outward', anchor: null, motion: 'wave', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  HI: [
    { label: 'Step 1', caption: 'Raise open 5-hand', anchor: null, motion: 'wave', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Small friendly wave', anchor: null, motion: 'wave', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  BYE: [
    { label: 'Step 1', caption: 'Open palm forward', anchor: null, motion: 'down', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Fold fingers down', anchor: null, motion: null, fingerStates: { thumb: true, index: false, middle: false, ring: false, pinky: false } }
  ],
  YES: [
    { label: 'Step 1', caption: 'Make S-fist upright', anchor: null, motion: 'nod', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'S' },
    { label: 'Step 2', caption: 'Nod wrist up & down', anchor: null, motion: 'nod', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'S' }
  ],
  NO: [
    { label: 'Step 1', caption: 'Index & middle open', anchor: null, motion: 'snap', fingerStates: { thumb: true, index: true, middle: true, ring: false, pinky: false } },
    { label: 'Step 2', caption: 'Snap onto thumb tip', anchor: null, motion: null, fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' }
  ],
  PLEASE: [
    { label: 'Step 1', caption: 'Flat hand on chest', anchor: 'chest', motion: 'circle', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Rub in a circle', anchor: 'chest', motion: 'circle', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  SORRY: [
    { label: 'Step 1', caption: 'S-fist on chest', anchor: 'chest', motion: 'circle', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'S' },
    { label: 'Step 2', caption: 'Circle gently on chest', anchor: 'chest', motion: 'circle', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'S' }
  ],
  HELP: [
    { label: 'Step 1', caption: 'Thumbs-up on palm', anchor: 'palm', motion: 'up', fingerStates: { thumb: true, index: false, middle: false, ring: false, pinky: false }, poseKey: 'TEN' },
    { label: 'Step 2', caption: 'Lift both hands up', anchor: 'palm', motion: 'up', fingerStates: { thumb: true, index: false, middle: false, ring: false, pinky: false }, poseKey: 'TEN' }
  ],
  HOW_ARE_YOU: [
    { label: 'Step 1', caption: 'Curved palms inward', anchor: 'chest', motion: 'forward', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true }, poseKey: 'C' },
    { label: 'Step 2', caption: 'Roll palms upward', anchor: null, motion: 'forward', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  GOOD_MORNING: [
    { label: 'Step 1', caption: 'Flat hand at chest', anchor: 'chest', motion: 'up', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Rise upward like sun', anchor: null, motion: 'up', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  J: [
    { label: 'Step 1', caption: 'Start with I (pinky)', anchor: null, motion: 'j_swoop', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: true }, poseKey: 'I' },
    { label: 'Step 2', caption: 'Swoop down & curve', anchor: null, motion: 'j_swoop', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: true }, poseKey: 'J' }
  ],
  Z: [
    { label: 'Step 1', caption: 'Point index upright', anchor: null, motion: 'z_zig', fingerStates: { thumb: false, index: true, middle: false, ring: false, pinky: false }, poseKey: 'ONE' },
    { label: 'Step 2', caption: 'Trace Z in the air', anchor: null, motion: 'z_zig', fingerStates: { thumb: false, index: true, middle: false, ring: false, pinky: false }, poseKey: 'Z' }
  ],
  MOM: [
    { label: 'Step 1', caption: 'Open 5-hand', anchor: 'chin', motion: null, fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Tap thumb to chin', anchor: 'chin', motion: 'tap', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  DAD: [
    { label: 'Step 1', caption: 'Open 5-hand', anchor: 'forehead', motion: null, fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Tap thumb to forehead', anchor: 'forehead', motion: 'tap', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  WATER: [
    { label: 'Step 1', caption: 'Form W-handshape', anchor: 'chin', motion: null, fingerStates: { thumb: false, index: true, middle: true, ring: true, pinky: false }, poseKey: 'W' },
    { label: 'Step 2', caption: 'Tap index to chin 2×', anchor: 'chin', motion: 'tap', fingerStates: { thumb: false, index: true, middle: true, ring: true, pinky: false }, poseKey: 'W' }
  ],
  EAT: [
    { label: 'Step 1', caption: 'Flat O fingertips', anchor: 'chin', motion: 'tap', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' },
    { label: 'Step 2', caption: 'Tap to mouth twice', anchor: 'chin', motion: 'tap', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' }
  ],
  DRINK: [
    { label: 'Step 1', caption: 'Hold C-cup shape', anchor: 'chin', motion: 'up', fingerStates: { thumb: true, index: false, middle: false, ring: false, pinky: false }, poseKey: 'C' },
    { label: 'Step 2', caption: 'Tilt C toward mouth', anchor: 'chin', motion: 'up', fingerStates: { thumb: true, index: false, middle: false, ring: false, pinky: false }, poseKey: 'C' }
  ],
  MORE: [
    { label: 'Step 1', caption: 'Pinch fingertips (O)', anchor: null, motion: 'tap', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' },
    { label: 'Step 2', caption: 'Tap fingertips together', anchor: null, motion: 'tap', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' }
  ],
  HAPPY: [
    { label: 'Step 1', caption: 'Flat hand on chest', anchor: 'chest', motion: 'up', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Brush upward twice', anchor: 'chest', motion: 'up', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  SAD: [
    { label: 'Step 1', caption: 'Open 5-hand at face', anchor: 'forehead', motion: 'down', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Slide downward slowly', anchor: 'chin', motion: 'down', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } }
  ],
  WHITE: [
    { label: 'Step 1', caption: '5-hand on chest', anchor: 'chest', motion: 'forward', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Pull out into O-pinch', anchor: null, motion: 'forward', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' }
  ],
  LEARN: [
    { label: 'Step 1', caption: 'Open hand palm-up', anchor: 'palm', motion: 'up', fingerStates: { thumb: true, index: true, middle: true, ring: true, pinky: true } },
    { label: 'Step 2', caption: 'Lift & close to forehead', anchor: 'forehead', motion: 'up', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' }
  ],
  TEACHER: [
    { label: 'Step 1', caption: 'Flat-O at forehead', anchor: 'forehead', motion: 'forward', fingerStates: { thumb: false, index: false, middle: false, ring: false, pinky: false }, poseKey: 'O' },
    { label: 'Step 2', caption: 'Open B-hands downward', anchor: null, motion: 'down', fingerStates: { thumb: false, index: true, middle: true, ring: true, pinky: true }, poseKey: 'B' }
  ],
  TOMORROW: [
    { label: 'Step 1', caption: 'A-fist near cheek', anchor: 'chin', motion: 'forward', fingerStates: { thumb: true, index: false, middle: false, ring: false, pinky: false }, poseKey: 'A' },
    { label: 'Step 2', caption: 'Arc thumb forward', anchor: null, motion: 'forward', fingerStates: { thumb: true, index: false, middle: false, ring: false, pinky: false }, poseKey: 'A' }
  ],
  LATER: [
    { label: 'Step 1', caption: 'Hold L-handshape', anchor: null, motion: 'forward', fingerStates: { thumb: true, index: true, middle: false, ring: false, pinky: false }, poseKey: 'L' },
    { label: 'Step 2', caption: 'Pivot index forward', anchor: null, motion: 'forward', fingerStates: { thumb: true, index: true, middle: false, ring: false, pinky: false }, poseKey: 'L' }
  ]
};

function SingleHandSVG({ signKey = 'A', fingerStates = {}, anchor = null, motion = null, sizeClass = 'w-36 h-36' }) {
  const key = (signKey || 'A').toUpperCase();
  const uid = `${key}-${anchor || 'n'}-${motion || 'm'}`;

  const thumb = !!fingerStates.thumb;
  const index = !!fingerStates.index;
  const middle = !!fingerStates.middle;
  const ring = !!fingerStates.ring;
  const pinky = !!fingerStates.pinky;

  const isHorizontal = key === 'G' || key === 'H';
  const isDownward = key === 'P' || key === 'Q';
  const isORing = key === 'O';
  const isCArc = key === 'C';
  const isHookX = key === 'X';
  const isCrossedR = key === 'R';
  const isSpreadV = ['V', 'PEACE', 'TWO', 'W', 'FOUR', 'FIVE', 'HELLO', 'HI', 'BYE', 'THREE', 'FINE', 'HOW_ARE_YOU', 'FAMILY', 'HAPPY', 'SAD', 'EXCITED', 'WHAT'].includes(key);
  const isThumbAcrossS = key === 'S' || key === 'SORRY';
  const isThumbUnder = ['E', 'M', 'N', 'T', 'BATHROOM'].includes(key);

  const contactFinger =
    key === 'F' || key === 'OK' || key === 'NINE' || key === 'FAMILY'
      ? { x: 54, y: 74 }
      : key === 'EIGHT'
      ? { x: 71, y: 71 }
      : key === 'SEVEN'
      ? { x: 88, y: 73 }
      : key === 'SIX'
      ? { x: 105, y: 78 }
      : null;

  const groupTransform = isHorizontal
    ? 'rotate(-90 80 90)'
    : isDownward
    ? 'rotate(180 80 90)'
    : '';

  const extStroke = '#047857';
  const curlStroke = '#94a3b8';
  const arrowColor = '#ea580c';

  const renderFinger = (x, yBase, height, isExt, tiltDeg = 0, isHook = false) => {
    if (isHook) {
      return (
        <g transform={`translate(${x}, ${yBase})`}>
          <path
            d="M -5 2 L -5 -24 Q -5 -36 6 -33 L 12 -21"
            fill="none"
            stroke={extStroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="-21" r="3.6" fill={arrowColor} />
        </g>
      );
    }

    if (isExt) {
      const topY = -height;
      return (
        <g transform={`translate(${x}, ${yBase}) rotate(${tiltDeg})`}>
          <path
            d={`M -6.5 3 L -5.4 ${topY + 7} Q -5 ${topY} 0 ${topY} Q 5 ${topY} 5.4 ${topY + 7} L 6.5 3 Z`}
            fill={`url(#extGrad-${uid})`}
            stroke={extStroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Fingernail & realistic joint creases */}
          <rect x="-3.2" y={topY + 2.2} width="6.4" height="5.2" rx="2.6" fill="rgba(255,255,255,0.75)" />
          <line x1="-3.5" y1={topY * 0.36} x2="3.5" y2={topY * 0.36} stroke={extStroke} strokeWidth="1.1" opacity="0.45" />
          <line x1="-3" y1={topY * 0.66} x2="3" y2={topY * 0.66} stroke={extStroke} strokeWidth="1.1" opacity="0.45" />
        </g>
      );
    }

    return (
      <g transform={`translate(${x}, ${yBase})`}>
        <rect
          x="-6.5"
          y="-15"
          width="13"
          height="20"
          rx="6.5"
          fill="#e2e8f0"
          stroke={curlStroke}
          strokeWidth="1.6"
        />
        <line x1="-3.5" y1="-5" x2="3.5" y2="-5" stroke="#64748b" strokeWidth="1.2" opacity="0.55" />
      </g>
    );
  };

  const indexTilt = isCrossedR ? 8 : isSpreadV ? -10 : 0;
  const middleTilt = isCrossedR ? -10 : isSpreadV ? (key === 'W' || key === 'THREE' || key === 'WATER' ? 4 : 10) : 0;
  const ringTilt = isSpreadV ? 12 : 0;
  const pinkyTilt = key === 'Y' || key === 'I_LOVE_YOU' ? 22 : isSpreadV ? 20 : 0;

  return (
    <svg
      viewBox="0 0 160 175"
      className={`${sizeClass} drop-shadow-[0_4px_10px_rgba(5,150,105,0.14)]`}
      aria-label={`Hand reference for ${key}`}
    >
      <defs>
        <linearGradient id={`palmGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ecfdf5" />
        </linearGradient>
        <linearGradient id={`extGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="100%" stopColor="#d1fae5" />
        </linearGradient>
        <marker id={`arrow-${uid}`} markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={arrowColor} />
        </marker>
      </defs>

      {/* Optional Body/Face Anchor Badges */}
      {anchor === 'chin' && (
        <g opacity="0.85">
          <path d="M 16 42 Q 24 54 34 42" fill="none" stroke={arrowColor} strokeWidth="2.2" strokeLinecap="round" />
          <text x="14" y="34" fontSize="9" fontWeight="bold" fill={arrowColor}>CHIN</text>
        </g>
      )}
      {anchor === 'forehead' && (
        <g opacity="0.85">
          <path d="M 14 28 Q 26 20 38 28" fill="none" stroke={arrowColor} strokeWidth="2.2" strokeLinecap="round" />
          <text x="10" y="18" fontSize="8.5" fontWeight="bold" fill={arrowColor}>HEAD</text>
        </g>
      )}
      {anchor === 'chest' && (
        <g opacity="0.85">
          <rect x="14" y="114" width="24" height="16" rx="4" fill="rgba(249,115,22,0.15)" stroke={arrowColor} strokeWidth="1.5" />
          <text x="12" y="109" fontSize="8" fontWeight="bold" fill={arrowColor}>CHEST</text>
        </g>
      )}
      {anchor === 'palm' && (
        <rect x="44" y="132" width="72" height="10" rx="5" fill="rgba(249,115,22,0.25)" stroke={arrowColor} strokeWidth="1.5" />
      )}

      <g transform={groupTransform}>
        {/* Wrist */}
        <path
          d="M 60 130 L 60 155 Q 60 161 66 161 L 94 161 Q 100 161 100 155 L 100 130 Z"
          fill="#f8fafc"
          stroke="#94a3b8"
          strokeWidth="1.8"
        />

        {/* Anatomical Palm with natural thenar curve */}
        <path
          d="M 46 84 Q 44 71 57 71 L 103 71 Q 116 71 115 86 L 113 116 Q 112 134 94 134 L 64 134 Q 42 132 42 110 Z"
          fill={`url(#palmGrad-${uid})`}
          stroke="#475569"
          strokeWidth="2"
        />
        {/* Palm & thumb muscle creases */}
        <path d="M 55 95 Q 76 91 102 103" fill="none" stroke="#cbd5e1" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M 48 112 Q 62 114 68 128" fill="none" stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round" />

        {isORing ? (
          <g>
            <ellipse cx="78" cy="64" rx="22" ry="23" fill={`url(#extGrad-${uid})`} stroke={extStroke} strokeWidth="6.5" />
            <circle cx="60" cy="68" r="4.8" fill={arrowColor} />
          </g>
        ) : isCArc ? (
          <g>
            <path
              d="M 102 42 Q 66 30 55 64 Q 51 95 88 99"
              fill="none"
              stroke={extStroke}
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            <circle cx="102" cy="42" r="4.2" fill={arrowColor} />
            <circle cx="88" cy="99" r="4.2" fill={arrowColor} />
          </g>
        ) : (
          <>
            {!(contactFinger && contactFinger.x === 54) && renderFinger(54, 76, 52, index, indexTilt, isHookX)}
            {!(contactFinger && contactFinger.x === 71) && renderFinger(71, 73, 58, middle, middleTilt, false)}
            {!(contactFinger && contactFinger.x === 88) && renderFinger(88, 75, 52, ring, ringTilt, false)}
            {!(contactFinger && contactFinger.x === 105) && renderFinger(105, 80, 42, pinky, pinkyTilt, false)}

            {contactFinger && (
              <g>
                <circle
                  cx={contactFinger.x - 4}
                  cy={contactFinger.y}
                  r="11"
                  fill={`url(#extGrad-${uid})`}
                  stroke={extStroke}
                  strokeWidth="3.8"
                />
                <circle cx={contactFinger.x - 10} cy={contactFinger.y - 5} r="3.8" fill={arrowColor} />
              </g>
            )}

            {!contactFinger && (
              thumb ? (
                <g transform={`translate(45, 108) rotate(${key === 'L' ? -78 : key === 'A' ? -14 : -48})`}>
                  <path
                    d="M -6 2 L -5 -32 Q -5 -39 0 -39 Q 5 -39 5 -32 L 6 2 Z"
                    fill={`url(#extGrad-${uid})`}
                    stroke={extStroke}
                    strokeWidth="2"
                  />
                  <rect x="-2.8" y="-36.5" width="5.6" height="4.8" rx="2.4" fill="rgba(255,255,255,0.75)" />
                </g>
              ) : (
                <rect
                  x={isThumbAcrossS ? 48 : isThumbUnder ? 52 : 46}
                  y={isThumbAcrossS ? 75 : isThumbUnder ? 91 : 83}
                  width="36"
                  height="11"
                  rx="5.5"
                  fill="#e2e8f0"
                  stroke={isThumbAcrossS ? '#64748b' : curlStroke}
                  strokeWidth="1.7"
                />
              )
            )}
          </>
        )}

        {/* Motion Arrows */}
        {(motion === 'j_swoop' || key === 'J') && (
          <path d="M 122 44 L 122 86 Q 122 104 106 98" fill="none" stroke={arrowColor} strokeWidth="2.5" strokeDasharray="4 3" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {(motion === 'z_zig' || key === 'Z') && (
          <path d="M 38 22 L 72 22 L 42 46 L 74 46" fill="none" stroke={arrowColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {motion === 'wave' && (
          <path d="M 118 38 Q 134 26 138 46" fill="none" stroke={arrowColor} strokeWidth="2.5" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {motion === 'up' && (
          <path d="M 130 96 L 130 56" fill="none" stroke={arrowColor} strokeWidth="2.6" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {motion === 'down' && (
          <path d="M 130 56 L 130 96" fill="none" stroke={arrowColor} strokeWidth="2.6" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {motion === 'forward' && (
          <path d="M 118 68 Q 134 64 142 82" fill="none" stroke={arrowColor} strokeWidth="2.5" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {motion === 'circle' && (
          <path d="M 124 94 A 14 14 0 1 1 136 106" fill="none" stroke={arrowColor} strokeWidth="2.4" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {motion === 'nod' && (
          <path d="M 126 70 Q 136 82 126 94" fill="none" stroke={arrowColor} strokeWidth="2.4" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
        {motion === 'tap' && (
          <path d="M 28 52 L 42 64" fill="none" stroke={arrowColor} strokeWidth="2.4" strokeLinecap="round" markerEnd={`url(#arrow-${uid})`} />
        )}
      </g>
    </svg>
  );
}

/**
 * Renders either a 2-step visual hand-pose sequence (for multi-step signs/words)
 * or a single high-detail anatomical hand diagram (for static letters/numbers).
 */
export default function SignHandDiagram({ signKey = 'A', fingerStates = {} }) {
  const key = (signKey || 'A').toUpperCase();
  const steps = MULTI_STEP_SIGNS[key];

  const thumb = !!fingerStates.thumb;
  const index = !!fingerStates.index;
  const middle = !!fingerStates.middle;
  const ring = !!fingerStates.ring;
  const pinky = !!fingerStates.pinky;

  return (
    <div className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-emerald-50/90 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700 shadow-sm">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          {steps ? 'Step-by-Step Hand Guide' : 'Hand Pose Reference'}
        </span>
        {steps && (
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300">
            {steps.length} Steps
          </span>
        )}
      </div>

      {steps ? (
        <div className="flex items-center gap-2">
          {steps.map((st, idx) => (
            <React.Fragment key={st.label}>
              <div className="flex flex-col items-center p-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-slate-700 shadow-xs">
                <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 mb-1">
                  {st.label}
                </span>
                <SingleHandSVG
                  signKey={st.poseKey || key}
                  fingerStates={st.fingerStates}
                  anchor={st.anchor}
                  motion={st.motion}
                  sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                />
                <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 text-center mt-1 max-w-[104px] leading-tight">
                  {st.caption}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <span className="text-orange-500 font-bold text-lg select-none">→</span>
              )}
            </React.Fragment>
          ))}
        </div>
      ) : (
        <SingleHandSVG
          signKey={key}
          fingerStates={fingerStates}
          sizeClass="w-40 h-40"
        />
      )}

      {/* Clear Palm Orientation & Finger Status Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2.5">
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border border-orange-200 dark:border-orange-500/30">
          {key === 'G' || key === 'H' ? 'Palm Sideways' : key === 'P' || key === 'Q' ? 'Palm Down' : key === 'PLEASE' || key === 'SORRY' ? 'Palm Inward' : 'Palm Forward'}
        </span>
        {[
          ['Thumb', thumb],
          ['Index', index],
          ['Middle', middle],
          ['Ring', ring],
          ['Pinky', pinky]
        ].map(([label, isUp]) => (
          <span
            key={label}
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
              isUp
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400 line-through'
            }`}
            title={`${label}: ${isUp ? 'Extended' : 'Curled'}`}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
