import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import VideoFeed from './components/VideoFeed';
import GestureCards from './components/GestureCards';
import ControlsPanel from './components/ControlsPanel';
import ActivityLog from './components/ActivityLog';
import HelpModal from './components/HelpModal';
import SignTranslator from './components/SignTranslator';
import SignAcademy from './components/SignAcademy';
import SignBridge from './components/SignBridge';
import { playSound } from './utils/sound';

export default function App() {
  const [activeTab, setActiveTab] = useState('translator'); // 'translator' | 'academy' | 'controller'
  const [connected, setConnected] = useState(false);
  const [frameData, setFrameData] = useState({
    image: '',
    landmarks: [],
    gesture: 'NONE',
    confidence: 0,
    action: 'IDLE',
    executed: false,
    cursor: null,
    control_enabled: false,
    emergency_stopped: false,
    is_dragging: false,
    finger_states: {},
    use_kalman: true,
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

  const [settings, setSettings] = useState({
    smoothing_factor: 0.65,
    use_kalman_filter: true,
    kalman_process_noise: 0.08,
    kalman_measurement_noise: 2.5,
    sensitivity: 1.35,
    pinch_threshold: 0.065,
    drag_hold_threshold: 0.28,
    cooldown_seconds: 0.75,
    gestures_enabled: {},
    gesture_mappings: {}
  });

  const [mappings, setMappings] = useState({});
  const [availableActions, setAvailableActions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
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

  // Initialize WebSocket connection
  const connectWebSocket = useCallback(() => {
    try {
      const wsUrl = getWsUrl();
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        console.log('[WebSocket] Connected to GestureBridge backend:', wsUrl);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'PONG') return;

          setFrameData(data);

          if (data.executed && soundEnabled) {
            if (data.action?.includes('DRAG')) playSound('action');
            else if (data.action?.includes('CLICK')) playSound('click');
            else if (data.action?.includes('VOLUME')) playSound('volume');
            else if (data.action?.includes('STOP')) playSound('stop');
            else playSound('action');
          }
        } catch (err) {
          console.error('[WebSocket] Parse error:', err);
        }
      };

      ws.onclose = () => {
        setConnected(false);
        console.log('[WebSocket] Disconnected. Reconnecting in 2s...');
        reconnectTimeoutRef.current = setTimeout(connectWebSocket, 2000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (e) {
      console.error('[WebSocket] Setup error:', e);
      reconnectTimeoutRef.current = setTimeout(connectWebSocket, 2500);
    }
  }, [soundEnabled]);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, [connectWebSocket]);

  // Periodic fetch for settings, mappings, ASL curriculum & activity log
  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        const base = getApiBase();
        const [settingsRes, mappingsRes, actionsRes, logsRes, dictRes, currRes] = await Promise.all([
          fetch(`${base}/api/settings`),
          fetch(`${base}/api/mappings`),
          fetch(`${base}/api/available-actions`),
          fetch(`${base}/api/logs`),
          fetch(`${base}/api/asl/dictionary`),
          fetch(`${base}/api/asl/curriculum`)
        ]);

        if (settingsRes.ok) {
          const s = await settingsRes.json();
          setSettings(s);
          if (s.gesture_mappings) setMappings(s.gesture_mappings);
        }
        if (mappingsRes.ok) {
          const m = await mappingsRes.json();
          setMappings(m);
        }
        if (actionsRes.ok) {
          const a = await actionsRes.json();
          setAvailableActions(a);
        }
        if (logsRes.ok) {
          const l = await logsRes.json();
          setLogs(l);
        }
        if (dictRes.ok) {
          const d = await dictRes.json();
          setAslDictionary(d);
        }
        if (currRes.ok) {
          const c = await currRes.json();
          setCurriculum(c);
        }
      } catch (e) {
        // Backend offline or starting
      }
    };

    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 1500);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcut listener: ESC = Emergency Stop, Space = Toggle Control
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        handleEmergencyStop();
      } else if (e.key === ' ' && activeTab === 'controller' && !e.repeat) {
        e.preventDefault();
        handleToggleControl();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, frameData.control_enabled, frameData.emergency_stopped]);

  // Set Learning Target Sign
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

  // Command handlers
  const handleToggleControl = () => {
    const newEnabled = !frameData.control_enabled;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'TOGGLE_CONTROL',
        enabled: newEnabled
      }));
    } else {
      fetch(`${getApiBase()}/api/control/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: newEnabled })
      });
    }
    if (soundEnabled) playSound(newEnabled ? 'action' : 'stop');
  };

  const handleEmergencyStop = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'EMERGENCY_STOP' }));
    } else {
      fetch(`${getApiBase()}/api/control/emergency-stop`, { method: 'POST' });
    }
    if (soundEnabled) playSound('stop');
  };

  const handleResetFailsafe = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'RESET_FAILSAFE' }));
    }
  };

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
    if (soundEnabled) playSound(newEnabled ? 'action' : 'stop');
  };

  const handleUpdateSetting = (key, val) => {
    const updated = { ...settings, [key]: val };
    setSettings(updated);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'UPDATE_SETTINGS',
        settings: { [key]: val }
      }));
    } else {
      fetch(`${getApiBase()}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: val })
      });
    }
  };

  const handleUpdateMapping = (gestureKey, actionName) => {
    const updated = { ...mappings, [gestureKey]: actionName };
    setMappings(updated);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'UPDATE_MAPPING',
        gesture: gestureKey,
        action: actionName
      }));
    } else {
      fetch(`${getApiBase()}/api/mappings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [gestureKey]: actionName })
      });
    }
    if (soundEnabled) playSound('click');
  };

  const handleResetDefaults = () => {
    const defaults = {
      use_kalman_filter: true,
      kalman_process_noise: 0.08,
      kalman_measurement_noise: 2.5,
      smoothing_factor: 0.65,
      sensitivity: 1.35,
      pinch_threshold: 0.065,
      drag_hold_threshold: 0.28,
      cooldown_seconds: 0.75,
      gestures_enabled: {
        index_pointing: true,
        pinch: true,
        v_sign: true,
        swipe_right: true,
        swipe_left: true,
        swipe_up: true,
        swipe_down: true,
        fist: true,
        open_palm: true
      },
      gesture_mappings: {
        index_pointing: "MOVE_CURSOR",
        pinch: "LEFT_CLICK_DRAG",
        v_sign: "RIGHT_CLICK",
        swipe_right: "NEXT_SLIDE",
        swipe_left: "PREV_SLIDE",
        swipe_up: "VOLUME_UP",
        swipe_down: "VOLUME_DOWN",
        fist: "START_SLIDESHOW",
        open_palm: "PAUSE_CONTROLS"
      }
    };
    setSettings(defaults);
    setMappings(defaults.gesture_mappings);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'UPDATE_SETTINGS',
        settings: defaults
      }));
    }
  };

  return (
    <div className="min-h-screen bg-cyber-dark text-slate-100 flex flex-col font-sans">
      {/* Header Bar with 3-Mode Tab Navigation */}
      <Header
        connected={connected}
        fps={frameData.fps}
        isSynthetic={frameData.is_synthetic}
        cameraEnabled={frameData.camera_enabled ?? true}
        theme={theme}
        controlEnabled={frameData.control_enabled}
        emergencyStopped={frameData.emergency_stopped}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          // If switching away from controller, ensure computer control is paused for safety
          if (tab !== 'controller' && frameData.control_enabled) {
            handleToggleControl();
          }
        }}
        onToggleCamera={handleToggleCamera}
        onToggleTheme={handleToggleTheme}
        onToggleControl={handleToggleControl}
        onEmergencyStop={handleEmergencyStop}
        onOpenSettings={() => setIsSettingsOpen(!isSettingsOpen)}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      {/* Main Tab Views */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {/* ========================================================= */}
        {/* TAB 1: SIGN TRANSLATOR (Real-Time ASL to Text & Speech)  */}
        {/* ========================================================= */}
        {activeTab === 'translator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 6 cols: Live Webcam Video Feed with Hand Tracking */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <VideoFeed
                frameImage={frameData.image}
                gesture={frameData.sign_translation?.name || frameData.gesture}
                confidence={frameData.sign_translation?.confidence || frameData.confidence}
                action={frameData.sign_translation?.sign !== 'NONE' ? `SIGN: ${frameData.sign_translation?.sign}` : 'IDLE'}
                executed={false}
                cursor={null}
                controlEnabled={false}
                emergencyStopped={frameData.emergency_stopped}
                isDragging={false}
                fingerStates={frameData.sign_translation?.finger_states || frameData.finger_states}
                useKalman={frameData.use_kalman}
                isSynthetic={frameData.is_synthetic}
                cameraEnabled={frameData.camera_enabled ?? true}
                onToggleCamera={handleToggleCamera}
                onResetFailsafe={handleResetFailsafe}
              />

              <div className="p-4 rounded-2xl bg-cyber-card border border-cyber-border text-xs text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Sign recognition active: hold sign steady for ~0.7s to auto-commit
                </span>
                <span className="font-mono text-cyan-300">ASL Alphabet & Core Words</span>
              </div>
            </div>

            {/* Right 6 cols: Sign Translator (Sentence Builder & Fingerspelling Ribbon) */}
            <div className="lg:col-span-6">
              <SignTranslator
                signData={frameData.sign_translation || {}}
                dictionary={aslDictionary}
                onSelectSign={(signKey) => console.log('Selected sign:', signKey)}
              />
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: SIGN ACADEMY (Interactive Learning & Practice)     */}
        {/* ========================================================= */}
        {activeTab === 'academy' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Top/Left 5 cols: Live Camera Stream with Pose Feedback */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="sticky top-20">
                <VideoFeed
                  frameImage={frameData.image}
                  gesture={frameData.sign_translation?.name || frameData.gesture}
                  confidence={frameData.learning?.match_score ? frameData.learning.match_score / 100 : 0}
                  action={frameData.learning?.is_held_stable ? 'PERFECT HOLD!' : `TARGET: ${frameData.learning?.target || 'A'}`}
                  executed={frameData.learning?.is_held_stable}
                  cursor={null}
                  controlEnabled={false}
                  emergencyStopped={frameData.emergency_stopped}
                  isDragging={false}
                  fingerStates={frameData.sign_translation?.finger_states || frameData.finger_states}
                  useKalman={frameData.use_kalman}
                  isSynthetic={frameData.is_synthetic}
                  cameraEnabled={frameData.camera_enabled ?? true}
                  onToggleCamera={handleToggleCamera}
                  onResetFailsafe={handleResetFailsafe}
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

            {/* Right 7 cols: Sign Academy (Lessons, Visual Guide, Accuracy Gauge, Gamification) */}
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

        {/* ========================================================= */}
        {/* TAB 3: DESKTOP CONTROL (Computer AI Hand Control)         */}
        {/* ========================================================= */}
        {activeTab === 'controller' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Vision & Activity (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <VideoFeed
                frameImage={frameData.image}
                gesture={frameData.gesture}
                confidence={frameData.confidence}
                action={frameData.action}
                executed={frameData.executed}
                cursor={frameData.cursor}
                controlEnabled={frameData.control_enabled}
                emergencyStopped={frameData.emergency_stopped}
                isDragging={frameData.is_dragging}
                fingerStates={frameData.finger_states}
                useKalman={frameData.use_kalman}
                isSynthetic={frameData.is_synthetic}
                cameraEnabled={frameData.camera_enabled ?? true}
                onToggleCamera={handleToggleCamera}
                onResetFailsafe={handleResetFailsafe}
              />

              <ActivityLog logs={logs} />
            </div>

            {/* Right Column: Gestures & Calibration (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <GestureCards
                activeGesture={frameData.gesture}
                mappings={mappings}
                availableActions={availableActions}
                gesturesEnabled={settings.gestures_enabled || {}}
                onUpdateMapping={handleUpdateMapping}
                onToggleGesture={(key, enabled) => {
                  const updatedEnabled = { ...(settings.gestures_enabled || {}), [key]: enabled };
                  handleUpdateSetting('gestures_enabled', updatedEnabled);
                }}
              />

              <ControlsPanel
                settings={settings}
                mappings={mappings}
                availableActions={availableActions}
                onUpdateSetting={handleUpdateSetting}
                onUpdateMapping={handleUpdateMapping}
                onResetDefaults={handleResetDefaults}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled(!soundEnabled)}
              />
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: SIGN BRIDGE (Multilingual ASL & TTS)               */}
        {/* ========================================================= */}
        {activeTab === 'bridge' && (
          <SignBridge
            landmarks={frameData.landmarks}
            frameImage={frameData.image}
            signData={frameData.sign_translation || {}}
            dictionary={aslDictionary}
          />
        )}
      </main>

      {/* Settings Panel Modal / Drawer if opened */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-cyber-card border border-cyber-border rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-4">Pipeline Calibration</h3>
            <ControlsPanel
              settings={settings}
              mappings={mappings}
              availableActions={availableActions}
              onUpdateSetting={handleUpdateSetting}
              onUpdateMapping={handleUpdateMapping}
              onResetDefaults={handleResetDefaults}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled(!soundEnabled)}
            />
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="mt-4 w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white font-medium border border-cyber-border transition-all"
            >
              Close Settings
            </button>
          </div>
        </div>
      )}

      {/* Guide & First-Time Testing Checklist Modal */}
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}
