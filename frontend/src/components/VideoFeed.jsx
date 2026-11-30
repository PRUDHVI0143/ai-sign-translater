import React, { useEffect, useRef } from 'react';
import { Hand, Zap, VideoOff, Video, AlertTriangle, RotateCcw } from 'lucide-react';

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
  cameraLoading = false,
  cameraError = '',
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

  const isLive = browserCameraActive || (cameraEnabled && Boolean(frameImage));

  return (
    <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 shadow-lg flex flex-col w-full max-w-full">
      {/* Live Camera Status Bar with Easy-to-Reach Stop Camera Control */}
      {isLive && (
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-emerald-50/70 dark:bg-slate-800/80 border-b border-emerald-200/80 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              {browserStatus || 'Camera live'}
            </span>
          </div>
          {onToggleCamera && (
            <button
              type="button"
              onClick={onToggleCamera}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-500/15 border border-emerald-200 dark:border-slate-700 hover:border-rose-300 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:text-rose-700 dark:hover:text-rose-300 flex items-center gap-1.5 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <VideoOff className="w-4 h-4 text-rose-500" />
              <span>Stop camera</span>
            </button>
          )}
        </div>
      )}

      {/* Camera Viewport */}
      <div className="relative flex flex-col items-center justify-center min-h-[240px] sm:min-h-[380px] aspect-[4/3] w-full bg-emerald-50/40 dark:bg-slate-950/60">
        {browserCameraActive ? (
          <div className="relative w-full h-full min-h-[240px] sm:min-h-[360px] bg-slate-950">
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
        ) : cameraLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="w-12 h-12 rounded-full border-2 border-emerald-200 dark:border-slate-700 border-t-emerald-600 dark:border-t-emerald-400 animate-spin" />
            <p className="text-sm text-slate-800 dark:text-slate-100 font-semibold">
              {browserStatus || 'Starting camera...'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs">
              Please allow camera access if your browser prompts you.
            </p>
          </div>
        ) : cameraError ? (
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center max-w-sm">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 dark:bg-orange-500/15 border border-orange-200 dark:border-orange-500/30 flex items-center justify-center text-orange-600 dark:text-orange-300">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <p className="text-base text-slate-900 dark:text-slate-100 font-bold">
                Camera unavailable
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {cameraError}
              </p>
            </div>
            {onToggleCamera && (
              <button
                type="button"
                onClick={onToggleCamera}
                className="mt-1 min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry camera</span>
              </button>
            )}
          </div>
        ) : !cameraEnabled ? (
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center max-w-sm">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Video className="w-7 h-7" />
            </div>
            <div>
              <p className="text-base text-slate-900 dark:text-slate-100 font-bold">
                Camera off
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Tap Start camera to allow webcam access and translate ASL signs in real time.
              </p>
            </div>
            {onToggleCamera && (
              <button
                type="button"
                onClick={onToggleCamera}
                className="mt-1 min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Video className="w-4 h-4" />
                <span>Start camera</span>
              </button>
            )}
          </div>
        ) : frameImage ? (
          <img
            src={frameImage}
            alt="SignLingo Camera Stream"
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="w-12 h-12 rounded-full border-2 border-emerald-200 dark:border-slate-700 border-t-emerald-600 animate-spin" />
            <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">
              {browserStatus || 'Starting AI Vision Stream...'}
            </p>
          </div>
        )}

        {/* Top HUD (only when live) */}
        {isLive && (
          <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3.5 sm:left-3.5 sm:right-3.5 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
            <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-emerald-200 dark:border-slate-700 shadow-sm">
              <Hand className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11px] sm:text-xs font-bold text-slate-800 dark:text-white tracking-wide">
                {gesture !== 'NONE' && gesture !== 'TRACKING' ? gesture.replace(/_/g, ' ') : (gesture === 'TRACKING' ? 'HAND TRACKING' : 'NO HAND DETECTED')}
              </span>
            </div>

            {action && action !== 'IDLE' && action !== 'NO_HAND' && (
              <div className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-xl backdrop-blur-md border text-[11px] sm:text-xs font-bold shadow-sm ${getActionColor()}`}>
                <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>{action.replace(/_/g, ' ')}</span>
              </div>
            )}
          </div>
        )}

        {/* Live Finger Telemetry HUD (Bottom Bar, only when live) */}
        {isLive && fingerStates && Object.keys(fingerStates).length > 0 && (
          <div className="absolute bottom-2.5 left-2.5 sm:bottom-3.5 sm:left-3.5 flex items-center gap-1 sm:gap-1.5 pointer-events-none bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-xl border border-emerald-200 dark:border-slate-700 shadow-sm">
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
        {isLive && isSynthetic && (
          <div className="absolute bottom-2.5 right-2.5 pointer-events-none">
            <div className="px-2.5 py-1 rounded-lg bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border border-orange-200 dark:border-slate-700 text-[10px] text-orange-700 dark:text-slate-400 mono">
              Simulated Hand Active
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
