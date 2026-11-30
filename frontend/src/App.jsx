import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import VideoFeed from './components/VideoFeed';
import HelpModal from './components/HelpModal';
import SignTranslator from './components/SignTranslator';
import SignAcademy from './components/SignAcademy';
import SignBridge from './components/SignBridge';
import MobileBottomNav from './components/MobileBottomNav';
import { playSound } from './utils/sound';
import aslData from './data/aslData.json';
import { classifyBrowserHand, evaluateBrowserLearning } from './utils/browserSignEngine';

export default function App() {
  const isStaticHost = typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
  const [activeTab, setActiveTab] = useState('translator'); // 'translator' | 'academy' | 'bridge'
  const [connected, setConnected] = useState(false);
  const [browserCameraActive, setBrowserCameraActive] = useState(false);
  const [browserLoading, setBrowserLoading] = useState(false);
  const [browserStatus, setBrowserStatus] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [frameData, setFrameData] = useState({
    image: '',
    landmarks: [],
    gesture: 'NONE',
    confidence: 0,
    action: 'IDLE',
    finger_states: {},
    fps: 0,
    is_synthetic: false,
    camera_enabled: true,
    sign_translation: {
      sign: 'NONE',
      confidence: 0.0,
      category: 'none',
      name: 'No Hand Detected',
      description: 'Position your hand clearly within the camera frame.',
      finger_states: {}
    },
    learning: {
      target: 'A',
      match_score: 0,
      feedback: ['Position your hand clearly within the camera frame.'],
      is_held_stable: false
    }
  });

  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('gb_theme') || 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('gb_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Preload static ASL dictionary & curriculum so all 13 lessons work on GitHub Pages too
  const [aslDictionary, setAslDictionary] = useState(() => aslData.dictionary || {});
  const [curriculum, setCurriculum] = useState(() => aslData.curriculum || []);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Browser camera + MediaPipe refs (for static GitHub Pages or offline backend)
  const browserVideoRef = useRef(null);
  const browserStreamRef = useRef(null);
  const browserLandmarkerRef = useRef(null);
  const browserRafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const targetSignRef = useRef('A');
  const holdStartRef = useRef(null);

  const getApiBase = () => {
    if (window.location.port === '5173') {
      return 'http://127.0.0.1:8000';
    }
    return '';
  };

  const getWsUrl = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    if (window.location.port === '5173') {
      return `${protocol}//127.0.0.1:8000/ws`;
    }
    return `${protocol}//${window.location.host}/ws`;
  };

  const connectWebSocket = useCallback(() => {
    if (isStaticHost) return;
    try {
      const wsUrl = getWsUrl();
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'PONG') return;
          setFrameData(data);
        } catch (err) {
          console.error('[WebSocket] Parse error:', err);
        }
      };
      ws.onclose = () => {
        setConnected(false);
        reconnectTimeoutRef.current = setTimeout(connectWebSocket, 2500);
      };
      ws.onerror = () => ws.close();
    } catch {
      reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
    }
  }, [isStaticHost]);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, [connectWebSocket]);

  // Refresh ASL dictionary & curriculum from local Python backend if available
  useEffect(() => {
    if (isStaticHost) return;
    const fetchAslData = async () => {
      try {
        const base = getApiBase();
        const [dictRes, currRes] = await Promise.all([
          fetch(`${base}/api/asl/dictionary`),
          fetch(`${base}/api/asl/curriculum`)
        ]);
        if (dictRes.ok) setAslDictionary(await dictRes.json());
        if (currRes.ok) setCurriculum(await currRes.json());
      } catch {
        // Static JSON fallback already loaded
      }
    };
    fetchAslData();
    const interval = setInterval(fetchAslData, 5000);
    return () => clearInterval(interval);
  }, [isStaticHost]);

  const stopBrowserCamera = useCallback(() => {
    if (browserRafRef.current) {
      cancelAnimationFrame(browserRafRef.current);
      browserRafRef.current = null;
    }
    if (browserStreamRef.current) {
      browserStreamRef.current.getTracks().forEach((t) => t.stop());
      browserStreamRef.current = null;
    }
    setBrowserCameraActive(false);
    setBrowserLoading(false);
    setBrowserStatus('');
  }, []);

  const startBrowserCamera = useCallback(async () => {
    try {
      stopBrowserCamera();
      setCameraError('');
      setBrowserLoading(true);
      setBrowserStatus('Starting camera...');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API is not supported in this browser.');
      }
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' }
      });
      browserStreamRef.current = media;
      setBrowserCameraActive(true);
      setTimeout(() => {
        if (browserVideoRef.current) browserVideoRef.current.srcObject = media;
      }, 60);

      setBrowserStatus('Loading hand tracking model...');
      if (!browserLandmarkerRef.current) {
        const vision = await import(
          /* @vite-ignore */
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm'
        );
        const fileset = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        browserLandmarkerRef.current = await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numHands: 1
        });
      }

      setBrowserLoading(false);
      setBrowserStatus('Camera live');
      let lastFpsTime = performance.now();
      let frames = 0;

      const loop = () => {
        const video = browserVideoRef.current;
        const landmarker = browserLandmarkerRef.current;
        if (video && landmarker && video.readyState >= 2) {
          if (video.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = video.currentTime;
            const res = landmarker.detectForVideo(video, performance.now());
            const hand = res?.landmarks?.[0] || [];
            const signRes = classifyBrowserHand(hand, aslDictionary);
            const learnRes = evaluateBrowserLearning(targetSignRef.current, signRes, aslDictionary);

            const now = Date.now();
            if (learnRes.match_score >= 75) {
              if (!holdStartRef.current) holdStartRef.current = now;
              else if (now - holdStartRef.current >= 950) learnRes.is_held_stable = true;
            } else {
              holdStartRef.current = null;
            }

            frames += 1;
            const elapsed = performance.now() - lastFpsTime;
            let fpsVal = null;
            if (elapsed >= 1000) {
              fpsVal = Math.round((frames * 1000) / elapsed);
              frames = 0;
              lastFpsTime = performance.now();
            }

            setFrameData((prev) => ({
              ...prev,
              landmarks: hand,
              gesture: signRes.sign,
              confidence: signRes.confidence,
              finger_states: signRes.finger_states,
              fps: fpsVal ?? prev.fps,
              camera_enabled: true,
              sign_translation: signRes,
              learning: learnRes
            }));
          }
        }
        browserRafRef.current = requestAnimationFrame(loop);
      };
      browserRafRef.current = requestAnimationFrame(loop);
    } catch (e) {
      setBrowserCameraActive(false);
      setBrowserLoading(false);
      setBrowserStatus('');
      const errName = e?.name || '';
      const errMsg = e?.message || '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setCameraError('Camera permission was denied. Please allow camera access in your browser settings and try again.');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraError('No camera was found on this device. Connect a webcam or switch to a device with a camera.');
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError' || errMsg.toLowerCase().includes('in use')) {
        setCameraError('Your camera is currently in use by another app or tab. Close it and tap Retry camera.');
      } else {
        setCameraError(errMsg || 'Unable to start camera. Please check permissions and try again.');
      }
    }
  }, [aslDictionary, stopBrowserCamera]);

  useEffect(() => () => stopBrowserCamera(), [stopBrowserCamera]);

  // Re-attach active MediaStream whenever <video> remounts (e.g., switching tabs)
  useEffect(() => {
    if (browserCameraActive && browserVideoRef.current && browserStreamRef.current) {
      if (browserVideoRef.current.srcObject !== browserStreamRef.current) {
        browserVideoRef.current.srcObject = browserStreamRef.current;
      }
      browserVideoRef.current.play().catch(() => {});
    }
  }, [browserCameraActive, activeTab]);

  const handleSetTargetSign = useCallback((target) => {
    targetSignRef.current = (target || 'A').toUpperCase();
    holdStartRef.current = null;
    if (connected && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'SET_LEARNING_TARGET',
        target
      }));
    }
  }, [connected]);

  const handleToggleCamera = () => {
    if (!connected) {
      if (browserCameraActive) {
        stopBrowserCamera();
        playSound('stop');
      } else {
        startBrowserCamera();
        playSound('action');
      }
      return;
    }

    const newEnabled = !(frameData.camera_enabled ?? true);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'TOGGLE_CAMERA',
        enabled: newEnabled
      }));
    } else {
      fetch(`${getApiBase()}/api/camera/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: newEnabled })
      });
    }
    playSound(newEnabled ? 'action' : 'stop');
  };

  const effectiveCameraOn = connected ? (frameData.camera_enabled ?? true) : browserCameraActive;

  return (
    <div className="min-h-screen bg-cyber-dark text-slate-800 dark:text-slate-100 flex flex-col transition-colors">
      <Header
        connected={connected || browserCameraActive}
        fps={frameData.fps}
        isSynthetic={frameData.is_synthetic}
        cameraEnabled={effectiveCameraOn}
        theme={theme}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onToggleCamera={handleToggleCamera}
        onToggleTheme={handleToggleTheme}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <main className="flex-1 p-3 sm:p-6 max-w-7xl mx-auto w-full">
        {/* TAB 1: SIGN TRANSLATOR */}
        {activeTab === 'translator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <VideoFeed
                frameImage={frameData.image}
                landmarks={frameData.landmarks}
                gesture={frameData.sign_translation?.name || frameData.gesture}
                confidence={frameData.sign_translation?.confidence || frameData.confidence}
                action={frameData.sign_translation?.sign !== 'NONE' ? `SIGN: ${frameData.sign_translation?.sign}` : 'IDLE'}
                fingerStates={frameData.sign_translation?.finger_states || frameData.finger_states}
                isSynthetic={frameData.is_synthetic}
                cameraEnabled={effectiveCameraOn}
                backendConnected={connected}
                browserCameraActive={browserCameraActive}
                browserVideoRef={browserVideoRef}
                browserStatus={browserStatus}
                cameraLoading={browserLoading}
                cameraError={cameraError}
                onToggleCamera={handleToggleCamera}
              />
            </div>

            <div className="lg:col-span-6">
              <SignTranslator
                signData={frameData.sign_translation || {}}
                dictionary={aslDictionary}
                fps={frameData.fps}
                cameraLive={effectiveCameraOn}
                onSelectSign={(signKey) => console.log('Selected sign:', signKey)}
              />
            </div>
          </div>
        )}

        {/* TAB 2: LEARNING ACADEMY */}
        {activeTab === 'academy' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="lg:sticky lg:top-20">
                <VideoFeed
                  frameImage={frameData.image}
                  landmarks={frameData.landmarks}
                  gesture={frameData.sign_translation?.name || frameData.gesture}
                  confidence={frameData.learning?.match_score ? frameData.learning.match_score / 100 : 0}
                  action={frameData.learning?.is_held_stable ? 'PERFECT HOLD!' : `TARGET: ${frameData.learning?.target || 'A'}`}
                  fingerStates={frameData.sign_translation?.finger_states || frameData.finger_states}
                  isSynthetic={frameData.is_synthetic}
                  cameraEnabled={effectiveCameraOn}
                  backendConnected={connected}
                  browserCameraActive={browserCameraActive}
                  browserVideoRef={browserVideoRef}
                  browserStatus={browserStatus}
                  cameraLoading={browserLoading}
                  cameraError={cameraError}
                  onToggleCamera={handleToggleCamera}
                />

                <div className="mt-3 p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-emerald-200 dark:border-cyber-border text-xs text-slate-700 dark:text-slate-300 shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">AI Practice Coach</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{frameData.learning?.match_score || 0}% match</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Position your hand in the video box and mimic the target handshape.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SignAcademy
                learningData={frameData.learning || {}}
                dictionary={aslDictionary}
                curriculum={curriculum}
                landmarks={frameData.landmarks}
                faceBox={frameData.face_box}
                backendConnected={connected}
                cameraEnabled={effectiveCameraOn}
                onToggleCamera={handleToggleCamera}
                onSetTargetSign={handleSetTargetSign}
              />
            </div>
          </div>
        )}

        {/* TAB 3: SIGN BRIDGE */}
        {activeTab === 'bridge' && (
          <SignBridge
            landmarks={frameData.landmarks}
            frameImage={frameData.image}
            signData={frameData.sign_translation || {}}
            dictionary={aslDictionary}
            browserCameraActive={browserCameraActive}
            browserStream={browserStreamRef.current}
            onToggleAppCamera={handleToggleCamera}
          />
        )}
      </main>

      <footer className="border-t border-emerald-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-4 pt-4 pb-24 lg:pb-5 text-center text-xs text-slate-600 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
          <span>
            Built by <strong className="font-semibold text-slate-900 dark:text-slate-100">Prudhvi Raj</strong>
          </span>
          <span className="hidden sm:inline text-slate-400" aria-hidden="true">•</span>
          <a
            href="https://github.com/PRUDHVI0143/ai-sign-translater"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-lg bg-emerald-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 font-mono font-semibold text-emerald-700 dark:text-emerald-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <span>GitHub: @PRUDHVI0143</span>
          </a>
        </div>
      </footer>

      <MobileBottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}
