import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Copy, Trash2, Check, Globe, Mic, MicOff, Download } from 'lucide-react';
import SignHandDiagram from './SignHandDiagram';
import { LOCALES, translateSignKey } from '../utils/translations';

// Sign Bridge – Multilingual ASL Translator & Speech Engine
// Supports backend AI signData + browser MediaPipe 3D geometric fallback
// Across English, Hindi, Spanish, French, and Tamil.

const PATTERN_TO_KEY = {
  '01000': 'ONE',
  '01100': 'TWO',
  '11100': 'THREE',
  '01111': 'FOUR',
  '11111': 'HELLO',
  '11001': 'I_LOVE_YOU',
  '10000': 'TEN',
  '10001': 'Y'
};

const vector = (a, b) => [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)];
const length = (v) => Math.hypot(...v);
const distance = (a, b) => length(vector(a, b));

function cosine(a, b) {
  const denominator = length(a) * length(b);
  if (!denominator) return 0;
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  return dot / denominator;
}

// Upgraded 3D joint-cosine + thumb-opposition browser classifier
function classifyLandmarks(hand) {
  if (!hand || hand.length < 21) return null;
  const palmLength = distance(hand[0], hand[9]);
  if (!palmLength) return null;

  const thumbCos = cosine(vector(hand[2], hand[3]), vector(hand[3], hand[4]));
  const dThumbIdx = distance(hand[4], hand[5]) / palmLength;
  const dThumbPinky = distance(hand[4], hand[17]) / palmLength;
  const thumbExtended = (thumbCos > 0.30 && dThumbIdx > 0.48) || dThumbPinky > 1.02;

  const fingersExtended = [5, 9, 13, 17].map((base) => {
    const mcp = hand[base];
    const pip = hand[base + 1];
    const dip = hand[base + 2];
    const tip = hand[base + 3];
    const c1 = cosine(vector(mcp, pip), vector(pip, dip));
    const c2 = cosine(vector(pip, dip), vector(dip, tip));
    return 0.5 * (c1 + c2) > 0.58 && distance(tip, hand[0]) > distance(pip, hand[0]) * 1.08;
  });

  // Check 6/7/8/9 thumb-to-finger contact
  const [idx, mid, rng, pnk] = fingersExtended;
  if (!idx && mid && rng && pnk && distance(hand[4], hand[8]) / palmLength < 0.38) return 'NINE';
  if (idx && !mid && rng && pnk && distance(hand[4], hand[12]) / palmLength < 0.42) return 'EIGHT';
  if (idx && mid && !rng && pnk && distance(hand[4], hand[16]) / palmLength < 0.42) return 'SEVEN';
  if (idx && mid && rng && !pnk && distance(hand[4], hand[20]) / palmLength < 0.42) return 'SIX';

  const pattern = [thumbExtended, ...fingersExtended].map(Number).join('');
  return PATTERN_TO_KEY[pattern] || null;
}

export default function SignBridge({
  landmarks = [],
  frameImage = '',
  signData = {},
  dictionary = {},
  browserCameraActive = false,
  browserStream = null,
  onToggleAppCamera
}) {
  const videoRef = useRef(null);
  const sharedVideoRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);

  const [status, setStatus] = useState('Using AI Vision Pipeline');
  const [cameraActive, setCameraActive] = useState(false);
  const [signKey, setSignKey] = useState(null);
  const [phrase, setPhrase] = useState([]);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [language, setLanguage] = useState('en-US');
  const [audioStatus, setAudioStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const [listening, setListening] = useState(false);
  const [spokenInput, setSpokenInput] = useState('');

  const candidateRef = useRef(null);
  const candidateSinceRef = useRef(0);
  const unrecognizedSinceRef = useRef(null);
  const announcedRef = useRef(null);
  const autoSpeakRef = useRef(autoSpeak);
  const languageRef = useRef(language);
  const signRef = useRef(signKey);

  useEffect(() => { autoSpeakRef.current = autoSpeak; }, [autoSpeak]);
  useEffect(() => { languageRef.current = language; }, [language]);
  useEffect(() => { signRef.current = signKey; }, [signKey]);

  const translateKey = (key = signRef.current, lang = languageRef.current) => {
    return translateSignKey(key, lang);
  };

  const speakText = (text) => {
    if (!text) return;
    const synth = window.speechSynthesis;
    if (!synth) {
      setAudioStatus('Speech playback is unavailable in this browser.');
      return;
    }

    const lang = languageRef.current;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    const voices = synth.getVoices();
    const prefix = lang.split('-')[0].toLowerCase();
    const match =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().split(/[-_]/)[0] === prefix);

    if (match) {
      utter.voice = match;
      setAudioStatus('');
    } else {
      setAudioStatus(`No dedicated ${lang} voice found; using default voice.`);
    }
    synth.speak(utter);
  };

  const commitDetectedKey = (key) => {
    const now = Date.now();
    if (key && key !== 'NONE' && key !== 'UNKNOWN') {
      unrecognizedSinceRef.current = null;
      if (key !== candidateRef.current) {
        candidateRef.current = key;
        candidateSinceRef.current = now;
      } else if (now - candidateSinceRef.current >= 450) {
        if (signRef.current !== key) {
          signRef.current = key;
          setSignKey(key);
          setPhrase((prev) => [...prev.slice(-11), key]);
          if (autoSpeakRef.current && announcedRef.current !== key) {
            announcedRef.current = key;
            speakText(translateKey(key, languageRef.current));
          }
        }
      }
    } else {
      candidateRef.current = null;
      if (!unrecognizedSinceRef.current) {
        unrecognizedSinceRef.current = now;
      } else if (now - unrecognizedSinceRef.current >= 1400 && signRef.current !== null) {
        signRef.current = null;
        announcedRef.current = null;
        setSignKey(null);
      }
    }
  };

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setStatus('Using AI Vision Pipeline');
  };

  const startCamera = async () => {
    try {
      stopCamera();
      setStatus('Starting browser camera...');
      const media = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = media;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = media;
      }, 50);

      setStatus('Loading MediaPipe Hand model...');
      if (!landmarkerRef.current) {
        const vision = await import(
          /* @vite-ignore */
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm'
        );
        const fileset = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        landmarkerRef.current = await vision.HandLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numHands: 1
        });
      }

      setStatus('Browser camera + MediaPipe active');
      const detectLoop = () => {
        const video = videoRef.current;
        const landmarker = landmarkerRef.current;
        if (video && landmarker && video.readyState >= 2) {
          if (video.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = video.currentTime;
            const res = landmarker.detectForVideo(video, performance.now());
            const hand = res?.landmarks?.[0] || [];
            commitDetectedKey(classifyLandmarks(hand));
          }
        }
        rafRef.current = requestAnimationFrame(detectLoop);
      };
      rafRef.current = requestAnimationFrame(detectLoop);
    } catch (e) {
      console.error(e);
      setCameraActive(false);
      setStatus(`Camera error (${e?.name || 'Error'}: ${e?.message || 'unavailable'}) — using AI backend stream`);
    }
  };

  useEffect(() => () => stopCamera(), []);

  // Attach shared App browser stream when browserCameraActive is already on
  useEffect(() => {
    if (browserCameraActive && sharedVideoRef.current && browserStream) {
      sharedVideoRef.current.srcObject = browserStream;
      sharedVideoRef.current.play().catch(() => {});
    }
  }, [browserCameraActive, browserStream]);

  // Attach local SignBridge stream whenever cameraActive toggles
  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  // Use backend 52-sign engine output when available, else classify landmarks directly
  useEffect(() => {
    if (cameraActive) return;
    if (signData?.sign && signData.sign !== 'NONE' && signData.sign !== 'UNKNOWN' && (signData.confidence || 0) >= 0.7) {
      commitDetectedKey(signData.sign);
    } else {
      commitDetectedKey(classifyLandmarks(landmarks));
    }
  }, [landmarks, signData, cameraActive]);

  const phraseText = phrase.map((k) => translateKey(k, language)).join(' · ');

  const handleCopy = () => {
    if (!phraseText) return;
    navigator.clipboard.writeText(phraseText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleExportTxt = () => {
    if (!phraseText) return;
    const blob = new Blob([phraseText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signbridge-phrase-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVoiceToSign = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setAudioStatus('Voice recognition is not supported in this browser.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = language;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      setSpokenInput(transcript);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  // Convert spoken/typed English text into matching dictionary sign keys (words first, else letters)
  const textToSignKeys = (text) => {
    if (!text.trim()) return [];
    const upper = text.trim().toUpperCase().replace(/[^A-Z0-9\s]/g, '');
    const phraseAliases = [
      ['HOW ARE YOU', 'HOW_ARE_YOU'],
      ['GOOD MORNING', 'GOOD_MORNING'],
      ['NICE TO MEET YOU', 'NICE_TO_MEET_YOU'],
      ['THANK YOU', 'THANK_YOU'],
      ['I LOVE YOU', 'I_LOVE_YOU']
    ];
    let normalized = upper;
    for (const [p, k] of phraseAliases) {
      normalized = normalized.replaceAll(p, ` ${k} `);
    }
    const tokens = normalized.split(/\s+/).filter(Boolean);
    const out = [];
    for (const tok of tokens) {
      if (dictionary[tok]) {
        out.push(tok);
      } else {
        for (const ch of tok) {
          if (dictionary[ch]) out.push(ch);
        }
      }
    }
    return out.slice(0, 8);
  };

  const replySignKeys = textToSignKeys(spokenInput);

  return (
    <div className="max-w-4xl mx-auto p-3.5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 shadow-xl space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Sign Bridge — Multilingual Voice Translator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sign numbers (1–10), letters (A–Z), or everyday phrases to translate & speak in 5 languages.
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-300 font-medium" role="status">
          {status}
        </span>
      </div>

      <div className="relative w-full aspect-[4/3] bg-slate-950 rounded-xl overflow-hidden border border-emerald-200 dark:border-slate-800 flex items-center justify-center">
        {cameraActive ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            onLoadedMetadata={(e) => e.currentTarget.play().catch(() => {})}
            className="w-full h-full object-contain -scale-x-100"
          />
        ) : browserCameraActive ? (
          <video
            ref={sharedVideoRef}
            autoPlay
            muted
            playsInline
            onLoadedMetadata={(e) => e.currentTarget.play().catch(() => {})}
            className="w-full h-full object-contain -scale-x-100"
          />
        ) : frameImage ? (
          <img
            src={frameImage}
            alt="AI Vision Feed"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 p-6 text-center">
            <p className="text-sm text-slate-300">Camera is off</p>
            {onToggleAppCamera && (
              <button
                onClick={onToggleAppCamera}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Start Browser Camera
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {!cameraActive ? (
            <button
              onClick={startCamera}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-sm"
            >
              Start Browser Camera
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-all shadow-sm"
            >
              Stop Browser Camera
            </button>
          )}

          <div className="flex items-center gap-2">
            <label htmlFor="bridge-language" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Output language:
            </label>
            <select
              id="bridge-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={autoSpeak}
            onChange={(e) => setAutoSpeak(e.target.checked)}
            className="rounded border-emerald-300 text-emerald-600"
          />
          Speak new signs automatically
        </label>
      </div>

      {/* Live Current Sign Card */}
      <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
            Recognized Sign
          </p>
          <p id="result" className="text-2xl font-bold text-slate-900 dark:text-white" aria-live="polite" lang={signKey ? language : 'en'}>
            {signKey ? translateKey(signKey, language) : 'Waiting for a sign...'}
          </p>
        </div>

        <button
          onClick={() => speakText(translateKey(signKey, language))}
          disabled={!signKey}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          <Volume2 className="w-4 h-4" />
          <span>Play Audio</span>
        </button>
      </div>

      {/* Phrase Builder */}
      <div className="p-4 rounded-xl bg-orange-50/60 dark:bg-slate-800/60 border border-orange-200 dark:border-slate-700 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-wider font-bold text-orange-700 dark:text-orange-300">
            Translated Phrase History
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => speakText(phraseText)}
              disabled={!phraseText}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-40"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Speak Phrase</span>
            </button>
            <button
              onClick={handleCopy}
              disabled={!phraseText}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium disabled:opacity-40"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={handleExportTxt}
              disabled={!phraseText}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-300 text-xs font-medium disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.txt</span>
            </button>
            <button
              onClick={() => setPhrase([])}
              disabled={!phraseText}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 text-xs font-medium disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 min-h-[24px]">
          {phraseText || 'Hold signs steadily to build a translated phrase...'}
        </p>
      </div>

      {audioStatus && (
        <p className="text-xs text-orange-700 dark:text-amber-300" role="status">
          {audioStatus}
        </p>
      )}

      {/* Two-Way Speech-to-Sign Reply Panel */}
      <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-slate-800/70 border border-emerald-200 dark:border-slate-700 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400">
            Two-Way Mode: Voice / Text → Sign Diagrams
          </span>
          <button
            onClick={handleVoiceToSign}
            disabled={listening}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              listening
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{listening ? 'Listening...' : 'Speak to Sign (Mic)'}</span>
          </button>
        </div>

        <input
          type="text"
          value={spokenInput}
          onChange={(e) => setSpokenInput(e.target.value)}
          placeholder="Speak with mic or type a reply (e.g. Hello, how are you, thank you)..."
          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 text-xs text-slate-800 dark:text-white"
        />

        {replySignKeys.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2">
            {replySignKeys.map((k, idx) => (
              <div key={`${k}-${idx}`} className="flex flex-col items-center gap-1">
                <SignHandDiagram
                  signKey={k}
                  fingerStates={dictionary[k]?.finger_states || {}}
                />
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {dictionary[k]?.label || k}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
