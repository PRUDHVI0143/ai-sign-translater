import React, { useEffect, useRef } from 'react';
import { Hand, Zap, VideoOff, Video } from 'lucide-react';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]
];
const FINGERTIPS = new Set([4, 8, 12, 16, 20]);

export default function VideoFeed({
  frameImage,
  landmarks = [],
  gesture,
  confidence,
  action,
  fingerStates,
  isSynthetic,
  cameraEnabled = true,
  backendConnected = false,
  browserCameraActive = false,
  browserVideoRef,
  browserStatus = '',
  onToggleCamera
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !browserCameraActive) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!landmarks || landmarks.length < 21) return;

    // Draw mint-green bone connections
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const [a, b] of HAND_CONNECTIONS) {
      const p1 = landmarks[a];
      const p2 = landmarks[b];
      if (!p1 || !p2) continue;
      ctx.beginPath();
      ctx.moveTo(p1.x * w, p1.y * h);
      ctx.lineTo(p2.x * w, p2.y * h);
      ctx.stroke();
    }

    // Draw white joints & warm light-orange fingertips
    landmarks.forEach((lm, idx) => {
      const x = lm.x * w;
      const y = lm.y * h;
      const isTip = FINGERTIPS.has(idx);
      ctx.beginPath();
      ctx.arc(x, y, isTip ? 6 : idx === 0 ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isTip ? '#fb923c' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isTip ? '#ffffff' : '#059669';
      ctx.stroke();
    });
  }, [landmarks, browserCameraActive]);
  const getActionColor = () => {
    if (action.includes('PERFECT')) return 'text-emerald-700 dark:text-emerald-300 border-emerald-400 bg-emerald-50/95 dark:bg-emerald-500/20';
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
    <div className="relative rounded-2xl overflow-hidden bg-cyber-card border border-cyber-border shadow-2xl flex flex-col items-center justify-center min-h-[250px] sm:min-h-[420px] aspect-[4/3] w-full max-w-full">
      {/* Live Video Feed (Browser MediaPipe or Backend Stream) */}
      {browserCameraActive ? (
        <div className="relative w-full h-full min-h-[250px] sm:min-h-[360px] bg-slate-950">
          <video
            ref={browserVideoRef}
            autoPlay
            muted
            playsInline
            onLoadedMetadata={(e) => e.currentTarget.play().catch(() => {})}
            className="w-full h-full object-cover -scale-x-100 select-none pointer-events-none"
          />
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none"
          />
        </div>
      ) : !cameraEnabled ? (
        <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-slate-800/90 border border-emerald-200 dark:border-slate-700 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            {backendConnected ? <VideoOff className="w-7 h-7 text-rose-500" /> : <Video className="w-7 h-7" />}
          </div>
          <div>
            <p className="text-sm text-slate-800 dark:text-white font-semibold">
              {backendConnected ? 'Camera is Turned Off' : 'Browser AI Camera Ready'}
            </p>
            <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1 max-w-xs">
              {browserStatus || (backendConnected
                ? 'Your webcam is released and inactive for privacy.'
                : 'Click below to run real-time MediaPipe sign tracking directly in your browser.')}
            </span>
          </div>
          {onToggleCamera && (
            <button
              onClick={onToggleCamera}
              className="mt-1 flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-sm"
            >
              <Video className="w-3.5 h-3.5" />
              <span>{backendConnected ? 'Turn On Camera' : 'Start Browser Camera'}</span>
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
          <div className="w-12 h-12 rounded-full border-2 border-emerald-200 border-t-emerald-600 animate-spin" />
          <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
            {browserStatus || 'Starting AI Vision Stream...'}
          </p>
        </div>
      )}

      {/* Top HUD: Recognized Sign & Target */}
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
        <div className="flex items-center gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-emerald-200 dark:border-slate-700 shadow-lg">
          <Hand className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[11px] sm:text-xs font-bold text-slate-800 dark:text-white tracking-wide">
              {gesture !== 'NONE' && gesture !== 'TRACKING' ? gesture.replace(/_/g, ' ') : (gesture === 'TRACKING' ? 'HAND TRACKING' : 'NO HAND DETECTED')}
            </span>
            {confidence > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold">
                {Math.round(confidence * 100)}%
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {action && action !== 'IDLE' && action !== 'NO_HAND' && (
            <div className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl backdrop-blur-md border text-[11px] sm:text-xs font-bold shadow-lg ${getActionColor()}`}>
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{action.replace(/_/g, ' ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Live Finger Telemetry HUD (Bottom Bar) */}
      {fingerStates && Object.keys(fingerStates).length > 0 && (
        <div className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 flex items-center gap-1 sm:gap-1.5 pointer-events-none bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-emerald-200 dark:border-slate-700 shadow-lg">
          <span className="text-[10px] text-slate-600 dark:text-slate-400 uppercase tracking-wider font-semibold mr-1">Fingers:</span>
          {fingers.map((f) => {
            const isExt = fingerStates[f.key];
            return (
              <span
                key={f.key}
                title={`${f.key}: ${isExt ? 'Extended' : 'Curled'}`}
                className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold transition-all ${
                  isExt
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700'
                }`}
              >
                {f.label}
              </span>
            );
          })}
        </div>
      )}

      {/* Synthetic Camera Watermark */}
      {isSynthetic && (
        <div className="absolute bottom-4 right-4 pointer-events-none">
          <div className="px-2.5 py-1 rounded-lg bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border border-orange-200 dark:border-slate-700 text-[10px] text-orange-700 dark:text-slate-400 mono">
            Simulated Hand Active
          </div>
        </div>
      )}
    </div>
  );
}
