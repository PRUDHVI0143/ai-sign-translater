import React from 'react';

/**
 * Renders an illustrated, 100% offline-safe SVG reference hand diagram
 * with anatomical palm contour, tapered fingers, fingernail highlights,
 * pinch/contact rings (F, OK, 6, 7, 8, 9), and directional motion arrows.
 */
export default function SignHandDiagram({ signKey = 'A', fingerStates = {} }) {
  const key = (signKey || 'A').toUpperCase();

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
  const isSpreadV = ['V', 'PEACE', 'TWO', 'W', 'FOUR', 'FIVE', 'HELLO', 'HI', 'BYE', 'THREE', 'FINE', 'HOW_ARE_YOU', 'FAMILY'].includes(key);
  const isThumbAcrossS = key === 'S' || key === 'SORRY';
  const isThumbUnder = ['E', 'M', 'N', 'T'].includes(key);

  // Contact ring positions for F/OK/9 (index), 8 (middle), 7 (ring), 6 (pinky)
  const contactFinger =
    key === 'F' || key === 'OK' || key === 'NINE'
      ? { x: 54, y: 74 }
      : key === 'EIGHT'
      ? { x: 71, y: 71 }
      : key === 'SEVEN'
      ? { x: 88, y: 73 }
      : key === 'SIX'
      ? { x: 105, y: 78 }
      : null;

  const motionMap = {
    HELLO: 'Wave gently outward',
    HI: 'Small friendly wave',
    BYE: 'Wave fingers goodbye',
    THANK_YOU: 'Move forward from chin',
    YES: 'Nod fist up & down',
    NO: 'Snap index & middle to thumb',
    PLEASE: 'Circle flat hand on chest',
    SORRY: 'Circle fist on chest',
    HELP: 'Lift fist on open palm',
    J: 'Swoop pinky down & up in a J',
    Z: 'Trace a Z zig-zag in the air',
    WATER: 'Tap W-chin twice',
    EAT: 'Tap fingertips to mouth',
    DRINK: 'Tilt C-hand toward mouth',
    MORE: 'Tap pinched fingertips together',
    MOM: 'Tap open thumb to chin',
    DAD: 'Tap open thumb to forehead',
    STOP: 'Chop flat hand onto palm'
  };
  const motionHint = motionMap[key];

  const groupTransform = isHorizontal
    ? 'rotate(-90 80 88)'
    : isDownward
    ? 'rotate(180 80 88)'
    : '';

  const extStroke = '#059669';
  const extFill = 'rgba(16, 185, 129, 0.20)';
  const curlStroke = '#94a3b8';
  const curlFill = 'rgba(226, 232, 240, 0.65)';
  const jointColor = '#f97316';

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
          <circle cx="12" cy="-21" r="3.8" fill={jointColor} />
        </g>
      );
    }

    if (isExt) {
      const topY = -height;
      return (
        <g transform={`translate(${x}, ${yBase}) rotate(${tiltDeg})`}>
          <path
            d={`M -6.5 2 L -5.2 ${topY + 6} Q -5 ${topY} 0 ${topY} Q 5 ${topY} 5.2 ${topY + 6} L 6.5 2 Z`}
            fill={extFill}
            stroke={extStroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Subtle fingernail & knuckle creases */}
          <rect x="-3" y={topY + 2.5} width="6" height="5" rx="2.5" fill="rgba(255,255,255,0.65)" />
          <line x1="-3.5" y1={topY * 0.38} x2="3.5" y2={topY * 0.38} stroke={extStroke} strokeWidth="1.2" opacity="0.5" />
          <line x1="-3" y1={topY * 0.68} x2="3" y2={topY * 0.68} stroke={extStroke} strokeWidth="1.2" opacity="0.5" />
          <circle cx="0" cy={topY + 5.5} r="2.4" fill={jointColor} />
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
          fill={curlFill}
          stroke={curlStroke}
          strokeWidth="1.7"
        />
        <line x1="-3.5" y1="-5" x2="3.5" y2="-5" stroke="#64748b" strokeWidth="1.2" opacity="0.6" />
      </g>
    );
  };

  const indexTilt = isCrossedR ? 8 : isSpreadV ? -10 : 0;
  const middleTilt = isCrossedR ? -10 : isSpreadV ? (key === 'W' || key === 'THREE' ? 4 : 10) : 0;
  const ringTilt = isSpreadV ? 12 : 0;
  const pinkyTilt = key === 'Y' || key === 'I_LOVE_YOU' ? 22 : isSpreadV ? 20 : 0;

  return (
    <div className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700 shadow-sm">
      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
        Hand Pose Reference
      </span>

      <svg
        viewBox="0 0 160 175"
        className="w-40 h-40 drop-shadow-[0_3px_10px_rgba(5,150,105,0.14)]"
        aria-label={`Reference hand diagram for ${key}`}
      >
        <g transform={groupTransform}>
          {/* Wrist */}
          <path
            d="M 60 130 L 60 154 Q 60 160 66 160 L 94 160 Q 100 160 100 154 L 100 130 Z"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="1.8"
          />

          {/* Anatomical curved palm with thumb-mount */}
          <path
            d="M 46 84 Q 44 72 56 72 L 104 72 Q 116 72 115 86 L 113 116 Q 112 134 94 134 L 64 134 Q 42 132 42 110 Z"
            fill="#ffffff"
            stroke="#64748b"
            strokeWidth="2.1"
          />
          {/* Subtle palm crease */}
          <path
            d="M 55 96 Q 76 92 102 104"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {isORing ? (
            <g>
              <ellipse cx="78" cy="64" rx="22" ry="23" fill={extFill} stroke={extStroke} strokeWidth="6.5" />
              <circle cx="60" cy="68" r="4.8" fill={jointColor} />
            </g>
          ) : isCArc ? (
            <g>
              <path
                d="M 102 42 Q 66 30 55 64 Q 51 95 88 99"
                fill="none"
                stroke={extStroke}
                strokeWidth="9"
                strokeLinecap="round"
              />
              <circle cx="102" cy="42" r="4" fill={jointColor} />
              <circle cx="88" cy="99" r="4" fill={jointColor} />
            </g>
          ) : (
            <>
              {/* 4 Fingers */}
              {!(contactFinger && contactFinger.x === 54) && renderFinger(54, 76, 52, index, indexTilt, isHookX)}
              {!(contactFinger && contactFinger.x === 71) && renderFinger(71, 73, 58, middle, middleTilt, false)}
              {!(contactFinger && contactFinger.x === 88) && renderFinger(88, 75, 52, ring, ringTilt, false)}
              {!(contactFinger && contactFinger.x === 105) && renderFinger(105, 80, 42, pinky, pinkyTilt, false)}

              {/* Pinch / Contact Ring (F, OK, 6, 7, 8, 9) */}
              {contactFinger && (
                <g>
                  <circle
                    cx={contactFinger.x - 4}
                    cy={contactFinger.y}
                    r="11"
                    fill={extFill}
                    stroke={extStroke}
                    strokeWidth="3.8"
                  />
                  <circle cx={contactFinger.x - 10} cy={contactFinger.y - 5} r="3.8" fill={jointColor} />
                </g>
              )}

              {/* Thumb */}
              {!contactFinger && (
                thumb ? (
                  <g transform={`translate(45, 108) rotate(${key === 'L' ? -78 : key === 'A' ? -14 : -48})`}>
                    <path
                      d="M -6 2 L -5 -32 Q -5 -39 0 -39 Q 5 -39 5 -32 L 6 2 Z"
                      fill={extFill}
                      stroke={extStroke}
                      strokeWidth="2.1"
                    />
                    <circle cx="0" cy="-33" r="2.8" fill={jointColor} />
                  </g>
                ) : (
                  <rect
                    x={isThumbAcrossS ? 48 : isThumbUnder ? 52 : 46}
                    y={isThumbAcrossS ? 75 : isThumbUnder ? 91 : 83}
                    width="36"
                    height="11"
                    rx="5.5"
                    fill={curlFill}
                    stroke={isThumbAcrossS ? '#64748b' : curlStroke}
                    strokeWidth="1.8"
                  />
                )
              )}
            </>
          )}

          {/* Motion Trajectory Overlay Arrows */}
          {key === 'J' && (
            <path
              d="M 122 44 L 122 86 Q 122 104 106 98"
              fill="none"
              stroke={jointColor}
              strokeWidth="2.5"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
          )}
          {key === 'Z' && (
            <path
              d="M 38 22 L 72 22 L 42 46 L 74 46"
              fill="none"
              stroke={jointColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {(key === 'HELLO' || key === 'HI' || key === 'BYE') && (
            <path
              d="M 122 36 Q 134 28 136 44"
              fill="none"
              stroke={jointColor}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}
        </g>
      </svg>

      {/* Finger state pills */}
      <div className="flex flex-wrap items-center justify-center gap-1 mt-1">
        {[
          ['T', thumb, 'Thumb'],
          ['I', index, 'Index'],
          ['M', middle, 'Middle'],
          ['R', ring, 'Ring'],
          ['P', pinky, 'Pinky']
        ].map(([label, isUp, full]) => (
          <span
            key={label}
            className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
              isUp
                ? 'bg-emerald-600 border-emerald-600 text-white font-bold'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
            title={`${full}: ${isUp ? 'Extended' : 'Curled'}`}
          >
            {label}
          </span>
        ))}
      </div>

      {motionHint && (
        <span className="mt-1.5 text-[10px] text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-500/20 px-2.5 py-0.5 rounded-full font-semibold text-center">
          ↻ {motionHint}
        </span>
      )}
    </div>
  );
}
