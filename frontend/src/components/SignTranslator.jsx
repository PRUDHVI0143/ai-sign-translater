import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Copy,
  Check,
  Delete,
  Trash2,
  Space,
  Sparkles,
  BookOpen,
  Info,
  Play,
  RotateCcw,
  Sliders,
  Hand,
  Download,
  X,
  ChevronDown,
  Activity
} from 'lucide-react';
import { playSound } from '../utils/sound';
import { LOCALES, translateSignKey } from '../utils/translations';
import SignHandDiagram from './SignHandDiagram';

const SUGGESTION_WORDS = [
  'HELLO', 'HI', 'BYE', 'HELP', 'HOW ARE YOU', 'FINE',
  'THANK YOU', 'PLEASE', 'SORRY', 'YES', 'NO', 'GOOD MORNING', 'I LOVE YOU'
];

export default function SignTranslator({
  signData = {},
  dictionary = {},
  fps = 0,
  cameraLive = false,
  onSelectSign
}) {
  const [sentence, setSentence] = useState('');
  const [copied, setCopied] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [commitDelay, setCommitDelay] = useState(2.5); // 2.5s steady hold before taking sign
  const [holdProgress, setHoldProgress] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [selectedRefSign, setSelectedRefSign] = useState(null);
  const [customSignName, setCustomSignName] = useState('');
  const [customStatus, setCustomStatus] = useState('');
  const [customSigns, setCustomSigns] = useState([]);
  const [language, setLanguage] = useState('en-US');
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [showMoreTools, setShowMoreTools] = useState(false);

  const apiBase = window.location.port === '5173' ? 'http://127.0.0.1:8000' : '';

  useEffect(() => {
    fetch(`${apiBase}/api/asl/custom-signs`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => Array.isArray(list) && setCustomSigns(list))
      .catch(() => {});
  }, [apiBase]);

  const handleSaveCustomSign = async () => {
    const name = customSignName.trim();
    if (!name) return;
    try {
      const res = await fetch(`${apiBase}/api/asl/custom-sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomSigns(data.custom_signs || []);
        setCustomSignName('');
        setCustomStatus(`Saved "${data.name}"!`);
      } else {
        setCustomStatus(data.detail || 'Show your hand clearly in the camera first.');
      }
    } catch {
      setCustomStatus('Could not reach backend.');
    }
    setTimeout(() => setCustomStatus(''), 2500);
  };

  const handleDeleteCustomSign = async (name) => {
    try {
      const res = await fetch(`${apiBase}/api/asl/custom-sign/${encodeURIComponent(name)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok) {
        setCustomSigns(data.custom_signs || []);
      }
    } catch {
      // ignore
    }
  };

  const handleExportTxt = () => {
    if (!sentence.trim()) return;
    const blob = new Blob([sentence.trim()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gesturebridge-transcript-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Smart word auto-complete suggestions from last partial word
  const lastToken = (sentence.split(/\s+/).pop() || '').toUpperCase();
  const wordSuggestions = lastToken.length >= 1
    ? SUGGESTION_WORDS.filter((w) => w.startsWith(lastToken) && w !== lastToken).slice(0, 4)
    : [];

  const applySuggestion = (word) => {
    const parts = sentence.split(/\s+/);
    parts[parts.length - 1] = word;
    setSentence(parts.join(' ') + ' ');
    playSound('click');
  };

  const lastCommittedSignRef = useRef(null);
  const pendingSignRef = useRef(null);
  const holdStartRef = useRef(null);
  const dropGraceRef = useRef(null);
  const currentSign = signData.sign || 'NONE';
  const confidence = signData.confidence || 0;
  const signName = signData.name || currentSign;
  const category = signData.category || 'alphabet';

  // Text-to-Speech Functionality using native Web Speech API
  const speakText = (text) => {
    if (!text || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.trim());
      utterance.lang = language;
      const voices = window.speechSynthesis.getVoices();
      const prefix = language.split('-')[0].toLowerCase();
      const match =
        voices.find((v) => v.lang.toLowerCase() === language.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().split(/[-_]/)[0] === prefix);
      if (match) utterance.voice = match;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis error:', err);
      setSpeaking(false);
    }
  };

  // Commit Sign into the Sentence Builder with smooth 50ms progress ticks & 250ms anti-flicker grace
  useEffect(() => {
    const isValid = currentSign !== 'NONE' && currentSign !== 'UNKNOWN' && confidence >= 0.62;

    if (!isValid) {
      if (!dropGraceRef.current) dropGraceRef.current = performance.now();
      const graceTimer = setTimeout(() => {
        holdStartRef.current = null;
        pendingSignRef.current = null;
        lastCommittedSignRef.current = null;
        setHoldProgress(0);
      }, 250);
      return () => clearTimeout(graceTimer);
    }

    dropGraceRef.current = null;

    if (currentSign === lastCommittedSignRef.current) {
      setHoldProgress(0);
      return;
    }

    if (pendingSignRef.current !== currentSign) {
      pendingSignRef.current = currentSign;
      holdStartRef.current = performance.now();
      setHoldProgress(0);
    } else if (!holdStartRef.current) {
      holdStartRef.current = performance.now();
    }

    const tick = () => {
      if (!holdStartRef.current || pendingSignRef.current !== currentSign) return;
      const elapsed = (performance.now() - holdStartRef.current) / 1000;
      const progress = Math.min(100, Math.round((elapsed / commitDelay) * 100));
      setHoldProgress(progress);

      if (elapsed >= commitDelay) {
        lastCommittedSignRef.current = currentSign;
        pendingSignRef.current = null;
        holdStartRef.current = null;
        setHoldProgress(0);

        const addedText =
          currentSign.length === 1
            ? currentSign
            : ` ${translateSignKey(currentSign, language)} `;

        setSentence((prev) => {
          const updated = prev + addedText;
          if (autoSpeak && currentSign.length > 1) {
            speakText(translateSignKey(currentSign, language));
          }
          return updated;
        });

        playSound('click');
      }
    };

    tick();
    const intervalId = setInterval(tick, 50);
    return () => clearInterval(intervalId);
  }, [currentSign, confidence, commitDelay, autoSpeak, language]);

  const readableWord = (code) => {
    if (code === 'I_LOVE_YOU') return 'I love you';
    if (code === 'THANK_YOU') return 'Thank you';
    return code.replace(/_/g, ' ');
  };

  const handleBackspace = () => {
    setSentence((prev) => prev.slice(0, -1));
    playSound('action');
  };

  const handleSpace = () => {
    setSentence((prev) => prev + ' ');
    if (autoSpeak) {
      const words = sentence.trim().split(' ');
      const lastWord = words[words.length - 1];
      if (lastWord) speakText(lastWord);
    }
    playSound('action');
  };

  const handleClear = () => {
    setSentence('');
    lastCommittedSignRef.current = null;
    playSound('action');
  };

  const handleCopy = () => {
    if (!sentence) return;
    navigator.clipboard.writeText(sentence.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const alphabetList = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const commonSignsList = ['HELLO', 'THANK_YOU', 'YES', 'NO', 'I_LOVE_YOU', 'PEACE', 'OK', 'HELP'];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Live Detection & Hold Steady Card (shown when camera is live, directly below preview on mobile) */}
      {cameraLive && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 p-4 sm:p-5 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/40 flex items-center justify-center shrink-0">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-wider font-mono">
                  {currentSign !== 'NONE' && currentSign !== 'UNKNOWN'
                    ? currentSign.length === 1 ? currentSign : '🤟'
                    : '—'}
                </span>
              </div>

              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                  {category}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mt-1 truncate">
                  {currentSign !== 'NONE' && currentSign !== 'UNKNOWN'
                    ? `${signName}${language !== 'en-US' ? ` → ${translateSignKey(currentSign, language)}` : ''}`
                    : 'Waiting for hand sign...'}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                  {signData.description || 'Show an ASL handshape to translate in real time.'}
                </p>
              </div>
            </div>

            {/* Hold Steady Progress Bar */}
            <div className="w-full sm:w-60 bg-emerald-50/70 dark:bg-slate-800/80 rounded-xl p-3 border border-emerald-200/80 dark:border-slate-700 flex flex-col gap-1.5 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Hold steady
                </span>
                <span className="text-emerald-700 dark:text-emerald-300 font-mono font-bold">{holdProgress}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-emerald-100 dark:bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-75 rounded-full"
                  style={{ width: `${holdProgress}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-600 dark:text-slate-400 text-right">
                Hold steady for {commitDelay.toFixed(1)}s
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Translation Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 p-4 sm:p-6 shadow-lg relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-wide uppercase flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              Translation
            </h3>
            {sentence.trim().length > 0 && (
              <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                ({sentence.trim().length} chars)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Hold duration"
              value={commitDelay}
              onChange={(e) => setCommitDelay(Number(e.target.value))}
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-emerald-50/70 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="How long to hold a hand sign before taking it"
            >
              <option value={2.0}>Hold: 2.0s</option>
              <option value={2.5}>Hold: 2.5s</option>
              <option value={3.0}>Hold: 3.0s</option>
            </select>

            <select
              aria-label="Output language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-emerald-50/70 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Output language"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setAutoSpeak(!autoSpeak)}
              className={`min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                autoSpeak
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
              title="Automatically speak translated words"
            >
              {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>Auto-Speak</span>
            </button>
          </div>
        </div>

        {/* Translation Output Box */}
        <div className="relative min-h-[112px] p-4 rounded-xl bg-emerald-50/60 dark:bg-slate-950/70 border border-emerald-200/80 dark:border-slate-800 text-lg sm:text-xl font-semibold text-slate-900 dark:text-emerald-300 tracking-wide flex items-start break-words">
          {sentence.trim() ? (
            <span className="whitespace-pre-wrap">{sentence}</span>
          ) : (
            <span className="text-slate-500 dark:text-slate-400 font-normal text-sm sm:text-base">
              Your translation will appear here.
            </span>
          )}
        </div>

        {/* Smart Word Auto-Complete Suggestions */}
        {wordSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Suggestions:</span>
            {wordSuggestions.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => applySuggestion(w)}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                {w}
              </button>
            ))}
          </div>
        )}

        {/* Primary Output Actions: Read aloud & Copy */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => speakText(sentence)}
            disabled={!sentence.trim() || speaking}
            className={`min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed ${
              speaking
                ? 'bg-emerald-700 border-emerald-700 text-white animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white shadow-sm'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{speaking ? 'Speaking...' : 'Read aloud'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!sentence.trim()}
            className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50/80 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        {/* Editing Controls (Space, Backspace, Clear) */}
        <div className="grid grid-cols-3 gap-2 mt-2.5">
          <button
            type="button"
            onClick={handleSpace}
            disabled={!sentence.trim()}
            className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Space className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Space</span>
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            disabled={!sentence}
            className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-orange-50 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Delete className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <span>Backspace</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={!sentence}
            className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-rose-500/15 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear</span>
          </button>
        </div>

        {/* Secondary Tools & Optional Diagnostics Toggles */}
        <div className="mt-4 pt-3 border-t border-emerald-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowMoreTools(!showMoreTools)}
            aria-expanded={showMoreTools}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Sliders className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Export & Custom signs</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showMoreTools ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowDiagnostics(!showDiagnostics)}
            aria-expanded={showDiagnostics}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Activity className="w-4 h-4 text-orange-500 dark:text-orange-400" />
            <span>Diagnostics</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showDiagnostics ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Collapsible Secondary Tools: Export & Teach Custom Sign */}
        {showMoreTools && (
          <div className="mt-3 p-3.5 rounded-xl bg-emerald-50/50 dark:bg-slate-800/60 border border-emerald-200/80 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Transcript Export</span>
              <button
                type="button"
                onClick={handleExportTxt}
                disabled={!sentence.trim()}
                className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Export .txt</span>
              </button>
            </div>

            <div className="pt-3 border-t border-emerald-200/70 dark:border-slate-700 space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                Teach a custom sign
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={customSignName}
                  onChange={(e) => setCustomSignName(e.target.value)}
                  placeholder="Sign name (e.g. WATER)"
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleSaveCustomSign}
                  disabled={!customSignName.trim()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  Save Current Hand
                </button>
              </div>
              {customStatus && (
                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium block">{customStatus}</span>
              )}
              {customSigns.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Saved:</span>
                  {customSigns.map((cs) => (
                    <span key={cs} className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-1 rounded-lg bg-orange-50 dark:bg-orange-500/15 border border-orange-200 dark:border-orange-500/30 text-orange-700 dark:text-orange-300">
                      {cs}
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomSign(cs)}
                        className="hover:text-rose-600 p-0.5"
                        title={`Delete ${cs}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Optional Diagnostics Section (FPS & Confidence) */}
        {showDiagnostics && (
          <div className="mt-3 p-3.5 rounded-xl bg-emerald-50/50 dark:bg-slate-800/60 border border-emerald-200/80 dark:border-slate-700 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Frame Rate</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {cameraLive && fps ? `${fps} FPS` : '-- FPS'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Confidence</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {cameraLive ? `${Math.round(confidence * 100)}%` : '0%'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ASL Interactive Reference Ribbon */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 p-4 sm:p-5 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Hand className="w-4 h-4 text-cyber-neon" />
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              ASL Alphabet Quick Fingerspelling Guide
            </h3>
          </div>
          <span className="text-xs text-slate-500">Click any letter for guidance</span>
        </div>

        {/* 26 Letters Row */}
        <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-[repeat(13,minmax(0,1fr))] gap-1.5">
          {alphabetList.map((char) => {
            const isCurrent = currentSign === char;
            const isSelected = selectedRefSign === char;
            return (
              <button
                key={char}
                onClick={() => setSelectedRefSign(char === selectedRefSign ? null : char)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-cyber-neon/20 border-cyber-neon text-cyber-neon font-extrabold shadow-md shadow-cyber-neon/20 scale-105'
                    : isSelected
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                    : 'bg-slate-900/60 border-cyber-border hover:bg-slate-800 text-slate-300'
                }`}
              >
                <span className="text-sm font-mono font-bold">{char}</span>
              </button>
            );
          })}
        </div>

        {/* Common Word Signs Row */}
        <div className="mt-4 pt-3 border-t border-cyber-border/60">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
            Common Signs & Phrases
          </span>
          <div className="flex flex-wrap gap-2">
            {commonSignsList.map((signKey) => {
              const isCurrent = currentSign === signKey;
              return (
                <button
                  key={signKey}
                  onClick={() => setSelectedRefSign(signKey === selectedRefSign ? null : signKey)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    isCurrent
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold animate-pulse'
                      : 'bg-slate-900/50 border-cyber-border hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  {signKey.replace(/_/g, ' ')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Modal/Card for Selected Reference Sign */}
        {selectedRefSign && dictionary[selectedRefSign] && (
          <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-cyan-500/40 text-slate-200 animate-fadeIn">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-cyan-300">
                    {dictionary[selectedRefSign].name || selectedRefSign}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {dictionary[selectedRefSign].difficulty || 'Beginner'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {dictionary[selectedRefSign].description}
                </p>
                {dictionary[selectedRefSign].tips && (
                  <ul className="mt-2 space-y-1">
                    {dictionary[selectedRefSign].tips.map((tip, idx) => (
                      <li key={idx} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex items-start gap-3">
                <SignHandDiagram
                  signKey={selectedRefSign}
                  fingerStates={dictionary[selectedRefSign].finger_states || {}}
                />
                <button
                  onClick={() => setSelectedRefSign(null)}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
