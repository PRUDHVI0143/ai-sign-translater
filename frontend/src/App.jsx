import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import VideoFeed from './components/VideoFeed';
import HelpModal from './components/HelpModal';
import SignTranslator from './components/SignTranslator';
import SignAcademy from './components/SignAcademy';
import SignBridge from './components/SignBridge';
import { playSound } from './utils/sound';

export default function App() {
  const [activeTab, setActiveTab] = useState('translator'); // 'translator' | 'academy' | 'bridge'
  const [connected, setConnected] = useState(false);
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

  // ASL Curriculum & Dictionary data
  const [aslDictionary, setAslDictionary] = useState({});
  const [curriculum, setCurriculum] = useState([]);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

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
    try {
      const wsUrl = getWsUrl();
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
      };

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
        reconnectTimeoutRef.current = setTimeout(connectWebSocket, 2000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (e) {
      reconnectTimeoutRef.current = setTimeout(connectWebSocket, 2500);
    }
  }, []);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, [connectWebSocket]);

  // Fetch ASL dictionary & curriculum
  useEffect(() => {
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
        // Backend offline or starting
      }
    };
    fetchAslData();
    const interval = setInterval(fetchAslData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSetTargetSign = useCallback((target) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'SET_LEARNING_TARGET',
        target
      }));
    } else {
      fetch(`${getApiBase()}/api/asl/target`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });
    }
  }, []);

  const handleToggleCamera = () => {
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

  return (
    <div className="min-h-screen bg-cyber-dark text-slate-800 dark:text-slate-100 flex flex-col transition-colors">
      <Header
        connected={connected}
        fps={frameData.fps}
        isSynthetic={frameData.is_synthetic}
        cameraEnabled={frameData.camera_enabled ?? true}
        theme={theme}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onToggleCamera={handleToggleCamera}
        onToggleTheme={handleToggleTheme}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {/* TAB 1: SIGN TRANSLATOR */}
        {activeTab === 'translator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <VideoFeed
                frameImage={frameData.image}
                gesture={frameData.sign_translation?.name || frameData.gesture}
                confidence={frameData.sign_translation?.confidence || frameData.confidence}
                action={frameData.sign_translation?.sign !== 'NONE' ? `SIGN: ${frameData.sign_translation?.sign}` : 'IDLE'}
                fingerStates={frameData.sign_translation?.finger_states || frameData.finger_states}
                isSynthetic={frameData.is_synthetic}
                cameraEnabled={frameData.camera_enabled ?? true}
                onToggleCamera={handleToggleCamera}
              />

              <div className="p-4 rounded-2xl bg-cyber-card border border-cyber-border text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between shadow-sm">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Sign recognition active: hold sign steady for ~0.75s to auto-commit
                </span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">ASL A–Z, 1–10 & Phrases</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <SignTranslator
                signData={frameData.sign_translation || {}}
                dictionary={aslDictionary}
                onSelectSign={(signKey) => console.log('Selected sign:', signKey)}
              />
            </div>
          </div>
        )}

        {/* TAB 2: LEARNING ACADEMY */}
        {activeTab === 'academy' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="sticky top-20">
                <VideoFeed
                  frameImage={frameData.image}
                  gesture={frameData.sign_translation?.name || frameData.gesture}
                  confidence={frameData.learning?.match_score ? frameData.learning.match_score / 100 : 0}
                  action={frameData.learning?.is_held_stable ? 'PERFECT HOLD!' : `TARGET: ${frameData.learning?.target || 'A'}`}
                  fingerStates={frameData.sign_translation?.finger_states || frameData.finger_states}
                  isSynthetic={frameData.is_synthetic}
                  cameraEnabled={frameData.camera_enabled ?? true}
                  onToggleCamera={handleToggleCamera}
                />

                <div className="mt-3 p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-emerald-200 dark:border-cyber-border text-xs text-slate-700 dark:text-slate-300 shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-emerald-700 dark:text-cyan-300">AI Practice Coach</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{frameData.learning?.match_score || 0}% match</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Position your hand in the video box and mimic the target handshape shown on the right.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SignAcademy
                learningData={frameData.learning || {}}
                dictionary={aslDictionary}
                curriculum={curriculum}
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
          />
        )}
      </main>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}
