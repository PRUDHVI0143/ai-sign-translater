import React from 'react';

/**
 * Renders a crisp, 100% offline-safe SVG reference hand diagram for any ASL sign
 * in GestureBridge's dictionary, showing exact finger extension, curl, pinch,
 * spread, crossing, orientation, and motion cues.
 */
export default function SignHandDiagram({ signKey = 'A', fingerStates = {} }) {
  const key = (signKey || 'A').toUpperCase();

  // Derive finger states with defaults
  const thumb = !!fingerStates.thumb;
  const index = !!fingerStates.index;
  const middle = !!fingerStates.middle;
  const ring = !!fingerStates.ring;
  const pinky = !!fingerStates.pinky;

  // Special pose flags
  const isHorizontal = key === 'G' || key === 'H';
  const isDownward = key === 'P' || key === 'Q';
  const isPinchCircle = key === 'F' || key === 'OK';
  const isORing = key === 'O';
  const isCArc = key === 'C';
  const isHookX = key === 'X';
  const isCrossedR = key === 'R';
  const isSpreadV = key === 'V' || key === 'PEACE' || key === 'TWO' || key === 'W' || key === 'FOUR' || key === 'FIVE' || key === 'HELLO' || key === 'THREE';
  const isThumbAcrossS = key === 'S' || key === 'SORRY';
  const isThumbUnderE = key === 'E' || key === 'M' || key === 'N' || key === 'T';

  const motionMap = {
    HELLO: 'Wave gently outward',
    THANK_YOU: 'Move forward from chin',
    YES: 'Nod fist up & down',
    NO: 'Snap index & middle to thumb',
    PLEASE: 'Circle flat hand on chest',
    SORRY: 'Circle fist on chest',
    HELP: 'Lift fist on open palm',
    J: 'Swoop pinky down & up in a J',
    Z: 'Trace a Z zig-zag in the air'
  };
  const motionHint = motionMap[key];

  // Rotation for horizontal/downward signs
  const groupTransform = isHorizontal
    ? 'rotate(-90 80 88)'
    : isDownward
    ? 'rotate(180 80 88)'
    : '';

  const extStroke = '#059669'; // emerald-600
  const extFill = 'rgba(16, 185, 129, 0.18)';
  const curlStroke = '#cbd5e1'; // slate-300
  const curlFill = '#f1f5f9';   // slate-100
  const jointColor = '#f97316'; // light orange joint accent

  // Helper to draw an anatomical tapered finger segment (extended vs curled)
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
          <line x1="-3.5" y1={topY * 0.38} x2="3.5" y2={topY * 0.38} stroke={extStroke} strokeWidth="1.2" opacity="0.55" />
          <line x1="-3" y1={topY * 0.68} x2="3" y2={topY * 0.68} stroke={extStroke} strokeWidth="1.2" opacity="0.55" />
          <circle cx="0" cy={topY + 5.5} r="2.8" fill={jointColor} />
        </g>
      );
    }

    // Curled finger knuckle folded naturally onto palm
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
          strokeWidth="1.8"
        />
        <line x1="-3.5" y1="-5" x2="3.5" y2="-5" stroke="#94a3b8" strokeWidth="1.2" opacity="0.7" />
      </g>
    );
  };

  // Finger spread angles
  const indexTilt = isCrossedR ? 8 : isSpreadV ? -10 : 0;
  const middleTilt = isCrossedR ? -10 : isSpreadV ? (key === 'W' || key === 'THREE' ? 4 : 10) : 0;
  const ringTilt = isSpreadV ? 12 : 0;
  const pinkyTilt = key === 'Y' || key === 'I_LOVE_YOU' ? 22 : isSpreadV ? 20 : 0;

  return (
    <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
        Hand Pose Reference
      </span>

      <svg
        viewBox="0 0 160 170"
        className="w-36 h-36 drop-shadow-[0_2px_8px_rgba(5,150,105,0.12)]"
        aria-label={`Reference hand diagram for ${key}`}
      >
        <g transform={groupTransform}>
          {/* Wrist */}
          <rect
            x="58"
            y="128"
            width="44"
            height="28"
            rx="8"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="1.8"
          />

          {/* Palm */}
          <rect
            x="45"
            y="74"
            width="70"
            height="62"
            rx="18"
            fill="#ffffff"
            stroke="#94a3b8"
            strokeWidth="2.2"
          />

          {/* Special O / C shapes */}
          {isORing ? (
            <g>
              <ellipse
                cx="78"
                cy="66"
                rx="22"
                ry="24"
                fill="none"
                stroke={extStroke}
                strokeWidth="7"
              />
              <circle cx="62" cy="70" r="5" fill={jointColor} />
            </g>
          ) : isCArc ? (
            <g>
              <path
                d="M 102 44 Q 68 32 56 64 Q 52 94 86 98"
                fill="none"
                stroke={extStroke}
                strokeWidth="9"
                strokeLinecap="round"
              />
              <circle cx="102" cy="44" r="4" fill={jointColor} />
              <circle cx="86" cy="98" r="4" fill={jointColor} />
            </g>
          ) : (
            <>
              {/* 4 Fingers: Index, Middle, Ring, Pinky */}
              {!isPinchCircle && renderFinger(54, 78, 52, index, indexTilt, isHookX)}
              {renderFinger(71, 75, 58, middle, middleTilt, false)}
              {renderFinger(88, 77, 52, ring, ringTilt, false)}
              {renderFinger(105, 82, 42, pinky, pinkyTilt, false)}

              {/* F / OK pinch circle */}
              {isPinchCircle && (
                <g>
                  <circle
                    cx="50"
                    cy="74"
                    r="12"
                    fill="none"
                    stroke={extStroke}
                    strokeWidth="4"
                  />
                  <circle cx="43" cy="67" r="3.5" fill={jointColor} />
                </g>
              )}

              {/* Thumb */}
              {!isPinchCircle && (
                thumb ? (
                  <g
                    transform={`translate(45, 108) rotate(${
                      key === 'L' ? -78 : key === 'A' ? -14 : -48
                    })`}
                  >
                    <rect
                      x="-6"
                      y="-38"
                      width="12"
                      height="40"
                      rx="6"
                      fill={extFill}
                      stroke={extStroke}
                      strokeWidth="2.2"
                    />
                    <circle cx="0" cy="-32" r="3" fill={jointColor} />
                  </g>
                ) : (
                  <g>
                    {/* Tucked thumb across palm / front of fingers */}
                    <rect
                      x={isThumbAcrossS ? 48 : isThumbUnderE ? 52 : 46}
                      y={isThumbAcrossS ? 76 : isThumbUnderE ? 92 : 84}
                      width="36"
                      height="11"
                      rx="5.5"
                      fill={curlFill}
                      stroke={isThumbAcrossS ? '#94a3b8' : curlStroke}
                      strokeWidth="1.8"
                    />
                  </g>
                )
              )}
            </>
          )}
        </g>
      </svg>

      {/* Compact finger-state pills */}
      <div className="flex flex-wrap items-center justify-center gap-1 mt-1">
        {[
          ['T', thumb],
          ['I', index],
          ['M', middle],
          ['R', ring],
          ['P', pinky]
        ].map(([label, isUp]) => (
          <span
            key={label}
            className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
              isUp
                ? 'bg-emerald-100 border-emerald-300 text-emerald-800 font-bold'
                : 'bg-white border-slate-200 text-slate-400'
            }`}
            title={isUp ? 'Extended' : 'Curled'}
          >
            {label}
          </span>
        ))}
      </div>

      {motionHint && (
        <span className="mt-1.5 text-[10px] text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full font-medium text-center">
          ↻ {motionHint}
        </span>
      )}
    </div>
  );
}
