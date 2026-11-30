import React, { useState, useEffect, useRef } from 'react';
import {
  Award,
  Flame,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Trophy,
  HelpCircle,
  Eye,
  EyeOff,
  RotateCcw,
  Target,
  Zap,
  BookOpen,
  Video
} from 'lucide-react';
import { playSound } from '../utils/sound';
import SignHandDiagram from './SignHandDiagram';
import { analyzeBrowserSequence } from '../utils/browserSignEngine';

const SPELLING_WORDS = ['HI', 'LOVE', 'HELP', 'YES', 'NO', 'FINE', 'BYE'];

export default function SignAcademy({
  learningData = {},
  dictionary = {},
  curriculum = [],
  landmarks = [],
  faceBox = null,
  backendConnected = false,
  cameraEnabled = false,
  onToggleCamera,
  onSetTargetSign
}) {
  const [selectedLessonIdx, setSelectedLessonIdx] = useState(0);
  const [selectedSignIdx, setSelectedSignIdx] = useState(0);
  const [xp, setXp] = useState(() => Number(localStorage.getItem('gb_academy_xp')) || 120);
  const [streak, setStreak] = useState(() => {
    const savedStreak = Number(localStorage.getItem('gb_academy_day_streak'));
    const lastDate = localStorage.getItem('gb_academy_last_date');
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (!lastDate) return 1;
    if (lastDate === today || lastDate === yesterday) return savedStreak || 1;
    return 1;
  });
  const [quizMode, setQuizMode] = useState(false);
  const [spellingMode, setSpellingMode] = useState(false);
  const [spellingWordIdx, setSpellingWordIdx] = useState(0);
  const [spellingLetterIdx, setSpellingLetterIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [celebration, setCelebration] = useState(false);
  const [isRecordingSeq, setIsRecordingSeq] = useState(false);
  const [seqProgress, setSeqProgress] = useState(0);
  const [seqResult, setSeqResult] = useState(null);
  const seqFramesRef = useRef([]);

  useEffect(() => {
    if (!isRecordingSeq) return;
    if (landmarks && landmarks.length >= 21) {
      seqFramesRef.current.push({ landmarks, face_box: faceBox });
    }
  }, [landmarks, faceBox, isRecordingSeq]);

  const startSequenceRecording = () => {
    seqFramesRef.current = [];
    setSeqResult(null);
    setSeqProgress(0);
    setIsRecordingSeq(true);
    const start = Date.now();
    const duration = 2500;
    const interval = setInterval(async () => {
      const elapsed = Date.now() - start;
      setSeqProgress(Math.min(100, Math.round((elapsed / duration) * 100)));
      if (elapsed >= duration) {
        clearInterval(interval);
        setIsRecordingSeq(false);
        const recorded = seqFramesRef.current;
        let result;
        if (backendConnected) {
          try {
            const base = window.location.port === '5173' ? 'http://127.0.0.1:8000' : '';
            const res = await fetch(`${base}/api/asl/analyze-sequence`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ target: currentSignKey, frames: recorded })
            });
            result = res.ok ? await res.json() : analyzeBrowserSequence(currentSignKey, recorded, dictionary);
          } catch {
            result = analyzeBrowserSequence(currentSignKey, recorded, dictionary);
          }
        } else {
          result = analyzeBrowserSequence(currentSignKey, recorded, dictionary);
        }
        setSeqResult(result);
        if (result?.passed) {
          playSound('action');
          setCompletedSigns((prev) => new Set(prev).add(currentSignKey));
          setXp((prev) => prev + (activeLesson.xp_per_sign || 35));
          setDailyCount((prev) => prev + 1);
        }
      }
    }, 80);
  };
  const [completedSigns, setCompletedSigns] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('gb_academy_completed') || '["A","E"]');
      return new Set(Array.isArray(saved) ? saved : ['A', 'E']);
    } catch {
      return new Set(['A', 'E']);
    }
  });

  useEffect(() => {
    localStorage.setItem('gb_academy_xp', String(xp));
  }, [xp]);

  useEffect(() => {
    localStorage.setItem('gb_academy_day_streak', String(streak));
  }, [streak]);

  const todayKey = new Date().toISOString().slice(0, 10);
  const [dailyCount, setDailyCount] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('gb_academy_daily') || '{}');
      return saved.date === new Date().toISOString().slice(0, 10) ? saved.count || 0 : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    localStorage.setItem('gb_academy_daily', JSON.stringify({ date: todayKey, count: dailyCount }));
  }, [dailyCount, todayKey]);

  const handleResetProgress = () => {
    setXp(0);
    setStreak(0);
    setDailyCount(0);
    setCompletedSigns(new Set());
  };

  const activeLesson = curriculum[selectedLessonIdx] || {
    id: 'lesson_1',
    title: 'Lesson 1: The Core Vowels',
    signs: ['A', 'E', 'I', 'O', 'U'],
    xp_per_sign: 25
  };

  const currentSpellingWord = SPELLING_WORDS[spellingWordIdx % SPELLING_WORDS.length];
  const currentSignKey = spellingMode
    ? currentSpellingWord[spellingLetterIdx] || 'A'
    : activeLesson.signs[selectedSignIdx] || 'A';
  const signInfo = dictionary[currentSignKey] || {
    name: `Letter ${currentSignKey}`,
    description: 'Position your hand as shown.',
    tips: ['Match the handshape on screen.'],
    difficulty: 'Beginner'
  };

  const matchScore = learningData.match_score || 0;
  const feedbackList = learningData.feedback || [];
  const isHeldStable = learningData.is_held_stable || false;

  // Sync target sign with backend on change
  useEffect(() => {
    if (onSetTargetSign) {
      onSetTargetSign(currentSignKey);
    }
  }, [currentSignKey, onSetTargetSign]);

  const celebrationLockRef = useRef(false);

  // Trigger celebration when a hold completes
  useEffect(() => {
    if (isHeldStable && !celebrationLockRef.current) {
      celebrationLockRef.current = true;
      setCelebration(true);
      playSound('action');

      const xpGain = activeLesson.xp_per_sign || 30;
      setXp((prev) => prev + xpGain);
      setDailyCount((prev) => prev + 1);

      // Update day-to-day streak once per calendar day
      const lastDate = localStorage.getItem('gb_academy_last_date');
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (lastDate !== todayKey) {
        setStreak((prev) => (lastDate === yesterday ? prev + 1 : 1));
        localStorage.setItem('gb_academy_last_date', todayKey);
      }

      setCompletedSigns((prev) => {
        const nextSet = new Set(prev);
        nextSet.add(currentSignKey);
        return nextSet;
      });
    } else if (!isHeldStable) {
      celebrationLockRef.current = false;
    }
  }, [isHeldStable, currentSignKey, activeLesson]);

  // Auto-advance after celebration (separate effect so timer is never cancelled by state change)
  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(() => {
      setCelebration(false);
      if (spellingMode) {
        if (spellingLetterIdx < currentSpellingWord.length - 1) {
          setSpellingLetterIdx((prev) => prev + 1);
        } else {
          setSpellingWordIdx((prev) => (prev + 1) % SPELLING_WORDS.length);
          setSpellingLetterIdx(0);
        }
      } else if (selectedSignIdx < activeLesson.signs.length - 1) {
        setSelectedSignIdx((prev) => prev + 1);
      } else if (selectedLessonIdx < curriculum.length - 1) {
        const nextLessonIdx = selectedLessonIdx + 1;
        setSelectedLessonIdx(nextLessonIdx);
        setSelectedSignIdx(0);
        setShowVideo(curriculum[nextLessonIdx]?.id === 'lesson_tutorial');
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [celebration]);

  const handleNext = () => {
    setCelebration(false);
    if (selectedSignIdx < activeLesson.signs.length - 1) {
      setSelectedSignIdx(selectedSignIdx + 1);
    } else if (selectedLessonIdx < curriculum.length - 1) {
      const nextIdx = selectedLessonIdx + 1;
      setSelectedLessonIdx(nextIdx);
      setSelectedSignIdx(0);
      setShowVideo(curriculum[nextIdx]?.id === 'lesson_tutorial');
    }
  };

  const handlePrev = () => {
    setCelebration(false);
    if (selectedSignIdx > 0) {
      setSelectedSignIdx(selectedSignIdx - 1);
    } else if (selectedLessonIdx > 0) {
      const prevIdx = selectedLessonIdx - 1;
      setSelectedLessonIdx(prevIdx);
      const prevSigns = curriculum[prevIdx]?.signs || [];
      setSelectedSignIdx(Math.max(0, prevSigns.length - 1));
      setShowVideo(curriculum[prevIdx]?.id === 'lesson_tutorial');
    }
  };

  const alphabetPickerLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const handleSelectAlphabetLetter = (letter) => {
    setCelebration(false);
    setQuizMode(false);
    setSpellingMode(false);
    for (let li = 0; li < curriculum.length; li++) {
      const si = (curriculum[li]?.signs || []).indexOf(letter);
      if (si !== -1) {
        setSelectedLessonIdx(li);
        setSelectedSignIdx(si);
        setShowVideo(curriculum[li]?.id === 'lesson_tutorial');
        return;
      }
    }
    if (onSetTargetSign) onSetTargetSign(letter);
  };

  const handleAlphabetKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = alphabetPickerLetters[(idx + 1) % alphabetPickerLetters.length];
      handleSelectAlphabetLetter(next);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = alphabetPickerLetters[(idx - 1 + alphabetPickerLetters.length) % alphabetPickerLetters.length];
      handleSelectAlphabetLetter(prev);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelectAlphabetLetter('A');
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelectAlphabetLetter('Z');
    }
  };

  const getScoreColor = () => {
    if (matchScore >= 80) return 'text-emerald-400 border-emerald-500 bg-emerald-500/15';
    if (matchScore >= 50) return 'text-amber-400 border-amber-500 bg-amber-500/15';
    return 'text-rose-400 border-rose-500 bg-rose-500/15';
  };

  return (
    <div className="space-y-6">
      {/* Academy Gamification Header Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-cyber-card border border-cyber-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Total XP</span>
            <span className="text-lg font-bold text-white font-mono">{xp} XP</span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-cyber-card border border-cyber-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Daily Streak</span>
            <span className="text-lg font-bold text-white font-mono">
              🔥 {streak} {streak === 1 ? 'Day' : 'Days'}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-cyber-card border border-cyber-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Daily Goal</span>
            <span className="text-base font-bold text-white font-mono whitespace-nowrap">
              {Math.min(dailyCount, 5)}/5 today
            </span>
            <span className="text-[10px] text-slate-400 block">
              {completedSigns.size} mastered
            </span>
          </div>
          <button
            onClick={handleResetProgress}
            className="ml-auto p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 border border-slate-700 text-slate-400 hover:text-rose-400 transition-all"
            title="Reset XP & mastered progress"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-cyber-card border border-cyber-border flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Practice Mode</span>
            <span className="text-xs font-semibold text-cyan-300">
              {spellingMode ? 'Word Spelling' : quizMode ? 'Memory Quiz' : 'Guided Practice'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setSpellingMode(!spellingMode);
                setSpellingLetterIdx(0);
                setQuizMode(false);
                setShowHint(false);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                spellingMode
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title="Spell full words letter by letter"
            >
              Spell
            </button>
            <button
              onClick={() => {
                setQuizMode(!quizMode);
                setSpellingMode(false);
                setShowHint(false);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                quizMode
                  ? 'bg-orange-500 border-orange-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Word Spelling Challenge Bar */}
      {spellingMode && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
              Word Spelling Challenge
            </span>
            <div className="flex items-center gap-2 mt-1">
              {currentSpellingWord.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono font-bold text-lg border ${
                    idx < spellingLetterIdx
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : idx === spellingLetterIdx
                      ? 'bg-orange-500 text-white border-orange-500 animate-pulse'
                      : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-emerald-200 dark:border-slate-700'
                  }`}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
          <button
            onClick={() => {
              setSpellingWordIdx((prev) => (prev + 1) % SPELLING_WORDS.length);
              setSpellingLetterIdx(0);
            }}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Next Word →
          </button>
        </div>
      )}

      {/* Lesson Selector Ribbon */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {curriculum.map((lesson, idx) => {
          const isSelected = selectedLessonIdx === idx;
          const lessonDoneCount = lesson.signs.filter((s) => completedSigns.has(s)).length;
          return (
            <button
              key={lesson.id}
              onClick={() => {
                setSelectedLessonIdx(idx);
                setSelectedSignIdx(0);
                setCelebration(false);
                setShowVideo(lesson.id === 'lesson_tutorial');
              }}
              className={`flex-shrink-0 px-4 py-2.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border-cyber-neon text-white font-bold shadow-lg shadow-cyber-neon/10'
                  : 'bg-cyber-card/70 border-cyber-border text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className={`w-3.5 h-3.5 ${isSelected ? 'text-cyber-neon' : 'text-slate-500'}`} />
              <span>{lesson.title.split(':')[0]}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900/80 text-slate-400">
                {lessonDoneCount}/{lesson.signs.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Lesson Progress Bar */}
      {(() => {
        const doneInLesson = activeLesson.signs.filter((s) => completedSigns.has(s)).length;
        const pct = activeLesson.signs.length ? Math.round((doneInLesson / activeLesson.signs.length) * 100) : 0;
        const hasNextLesson = selectedLessonIdx < curriculum.length - 1;
        return (
          <div className="p-3.5 rounded-2xl bg-cyber-card border border-cyber-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-white">{activeLesson.title}</span>
                <span className="font-mono text-emerald-400">
                  {doneInLesson}/{activeLesson.signs.length} mastered ({pct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            {hasNextLesson && (
              <button
                onClick={() => {
                  const nextIdx = selectedLessonIdx + 1;
                  setSelectedLessonIdx(nextIdx);
                  setSelectedSignIdx(0);
                  setCelebration(false);
                  setShowVideo(curriculum[nextIdx]?.id === 'lesson_tutorial');
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm"
              >
                <span>Next Lesson</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      })()}

      {/* Optional Embedded Video Tutorial Card */}
      {activeLesson.video_url && (
        <div className="rounded-2xl bg-cyber-card border border-cyber-border p-4 shadow-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <Video className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block">
                  Video Tutorial Lesson
                </span>
                <h3 className="text-sm font-bold text-white">
                  {activeLesson.video_title || activeLesson.title}
                  {activeLesson.video_author ? ` — ${activeLesson.video_author}` : ''}
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowVideo((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-xs text-cyan-200 font-medium transition-all"
              >
                {showVideo ? 'Hide Video' : 'Watch Video'}
              </button>
              {activeLesson.external_url && (
                <a
                  href={activeLesson.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyber-border text-xs text-slate-300 font-medium transition-all"
                >
                  Open Link
                </a>
              )}
            </div>
          </div>
          {showVideo && (
            <>
              <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-cyber-border bg-black">
                <iframe
                  src={activeLesson.video_url}
                  title={activeLesson.video_title || activeLesson.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <p className="text-xs text-slate-400">
                {activeLesson.description}
              </p>
            </>
          )}
        </div>
      )}

      {/* Swipeable, Keyboard-Accessible A–Z Picker */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 p-3.5 sm:p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
            A–Z Letter Picker
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Swipe or use arrow keys
          </span>
        </div>
        <div
          role="listbox"
          aria-label="ASL Alphabet A to Z picker"
          className="flex items-center gap-2 overflow-x-auto pb-1.5 snap-x snap-mandatory scroll-smooth"
        >
          {alphabetPickerLetters.map((letter, idx) => {
            const isSelected = currentSignKey === letter;
            const isMastered = completedSigns.has(letter);
            return (
              <button
                key={letter}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelectAlphabetLetter(letter)}
                onKeyDown={(e) => handleAlphabetKeyDown(e, idx)}
                className={`snap-start min-w-[44px] min-h-[44px] px-3 rounded-xl font-mono font-bold text-sm border flex flex-col items-center justify-center shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isSelected
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm ring-2 ring-emerald-400/40'
                    : isMastered
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                    : 'bg-white dark:bg-slate-800 border-emerald-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
                }`}
              >
                <span>{letter}</span>
                {isMastered && (
                  <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-emerald-500'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Target Sign Focus Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Column: Target Sign Card & Guidance */}
        <div className="lg:col-span-7 rounded-2xl bg-cyber-card border border-cyber-border p-4 sm:p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between">
          {/* Success Celebration Overlay */}
          {celebration && (
            <div className="absolute inset-0 bg-cyber-dark/95 backdrop-blur-md z-20 flex flex-col items-center justify-center gap-3 animate-fadeIn">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 animate-bounce shadow-2xl shadow-emerald-500/40">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-white tracking-wide">Awesome Job!</h3>
              <p className="text-sm text-emerald-300 font-mono">+{activeLesson.xp_per_sign || 30} XP Earned</p>
              <button
                onClick={handleNext}
                className="mt-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all"
              >
                Continue →
              </button>
              <span className="text-xs text-slate-400">Loading next sign...</span>
            </div>
          )}

          <div>
            {/* Header: Sign Navigation & Difficulty */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full bg-cyber-neon/15 text-cyber-neon border border-cyber-neon/30">
                {signInfo.category || 'Alphabet'}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrev}
                  disabled={selectedSignIdx === 0 && selectedLessonIdx === 0}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 border border-cyber-border text-xs font-semibold"
                  title="Previous sign or lesson"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <span className="text-xs font-mono text-slate-400 px-2">
                  {selectedSignIdx + 1} / {activeLesson.signs.length}
                </span>
                <button
                  onClick={handleNext}
                  disabled={selectedSignIdx === activeLesson.signs.length - 1 && selectedLessonIdx === curriculum.length - 1}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-30 text-xs font-semibold shadow-sm"
                  title={selectedSignIdx === activeLesson.signs.length - 1 ? 'Move to next lesson' : 'Next sign / question'}
                >
                  <span>{selectedSignIdx === activeLesson.signs.length - 1 && selectedLessonIdx < curriculum.length - 1 ? 'Next Lesson' : 'Next'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Target Display Title & Reference Hand Diagram */}
            <div className="flex flex-wrap items-center justify-between gap-4 my-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-500/20 via-cyan-500/20 to-teal-400/20 border-2 border-cyber-neon/50 flex items-center justify-center shadow-xl shadow-cyber-neon/20">
                  <span className="text-4xl font-black text-white font-mono tracking-wider">
                    {signInfo.label || currentSignKey}
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">
                    {signInfo.name || `Sign ${currentSignKey}`}
                  </h2>
                  <span className="text-xs text-emerald-400 font-medium">
                    Difficulty: {signInfo.difficulty || 'Beginner'}
                  </span>
                </div>
              </div>

              {(!quizMode || showHint) && (
                <SignHandDiagram
                  signKey={currentSignKey}
                  fingerStates={signInfo.finger_states || {}}
                />
              )}
            </div>

            {/* Primary Start Practice CTA */}
            <div className="my-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (!cameraEnabled && onToggleCamera) {
                    onToggleCamera();
                  } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="min-h-[44px] flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Target className="w-4 h-4" />
                <span>{cameraEnabled ? 'Practice active — hold sign in camera' : 'Start practice'}</span>
              </button>
            </div>

            {/* Guided Instructions vs Hidden Quiz */}
            {!quizMode || showHint ? (
              <div className="space-y-3 mt-4">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-cyber-border/70">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    How to Form This Sign:
                  </span>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {signInfo.description}
                  </p>
                </div>

                {signInfo.tips && (
                  <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30">
                    <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block mb-1.5">
                      Posture Rules & Tips:
                    </span>
                    <ul className="space-y-1">
                      {signInfo.tips.map((tip, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-purple-950/20 border border-purple-500/30 text-center my-6 flex flex-col items-center gap-3">
                <HelpCircle className="w-8 h-8 text-purple-400 animate-pulse" />
                <h4 className="text-base font-bold text-white">Quiz Mode Active</h4>
                <p className="text-xs text-slate-300 max-w-sm">
                  Show the sign for <span className="font-bold text-purple-300">"{currentSignKey}"</span> from memory in front of your camera.
                </p>
                <button
                  onClick={() => setShowHint(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Reveal Hint</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Sign Picker from Current Lesson */}
          <div className="mt-6 pt-4 border-t border-cyber-border/60">
            {/* 2+ Step Video Record Analyzer */}
            <div className="mb-4 p-3.5 rounded-xl bg-orange-50/70 dark:bg-slate-800/80 border border-orange-200 dark:border-slate-700 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 block">
                    2+ Step Sign Video Analyzer
                  </span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">
                    Record a 2.5s clip to verify Step 1 → Movement → Step 2
                  </span>
                </div>
                <button
                  onClick={startSequenceRecording}
                  disabled={isRecordingSeq}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                    isRecordingSeq
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-orange-500 hover:bg-orange-600 text-white'
                  }`}
                >
                  {isRecordingSeq ? `Recording ${seqProgress}%...` : 'Record 2.5s Clip'}
                </button>
              </div>
              {isRecordingSeq && (
                <div className="w-full h-1.5 rounded-full bg-orange-200 dark:bg-slate-700 overflow-hidden">
                  <div className="h-full bg-orange-500 transition-all duration-75" style={{ width: `${seqProgress}%` }} />
                </div>
              )}
              {seqResult && (
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${seqResult.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-orange-700 dark:text-orange-300'}`}>
                      {seqResult.passed ? 'Verified Pass!' : 'Try Again'} ({seqResult.overall_score}%)
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                      <span className={seqResult.step1_ok ? 'text-emerald-600' : 'text-rose-500'}>
                        Step 1 {seqResult.step1_ok ? '✓' : '✗'}
                      </span>
                      <span className={seqResult.movement_ok ? 'text-emerald-600' : 'text-rose-500'}>
                        Motion {seqResult.movement_ok ? '✓' : '✗'}
                      </span>
                      <span className={seqResult.step2_ok ? 'text-emerald-600' : 'text-rose-500'}>
                        Step 2 {seqResult.step2_ok ? '✓' : '✗'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{seqResult.feedback}</p>
                </div>
              )}
            </div>

            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Signs in this lesson:
            </span>
            <div className="flex flex-wrap gap-2">
              {activeLesson.signs.map((sign, idx) => {
                const isSelected = selectedSignIdx === idx;
                const isDone = completedSigns.has(sign);
                return (
                  <button
                    key={sign}
                    onClick={() => {
                      setSelectedSignIdx(idx);
                      setCelebration(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-cyber-neon/20 border-cyber-neon text-cyber-neon shadow-md shadow-cyber-neon/20 scale-105'
                        : isDone
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-slate-900 border-cyber-border text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{sign}</span>
                    {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Real-Time Accuracy Meter & Live AI Coach */}
        <div className="lg:col-span-5 rounded-2xl bg-cyber-card border border-cyber-border p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-cyber-neon" />
                Live AI Match Evaluation
              </h3>
              <span className="text-xs text-slate-500 font-mono">Real-Time</span>
            </div>

            {/* Circular / Large Accuracy Gauge */}
            <div className="flex flex-col items-center justify-center py-6">
              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* SVG Ring Meter */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className="stroke-slate-800"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className={`transition-all duration-150 ${
                      matchScore >= 80 ? 'stroke-emerald-400' : matchScore >= 50 ? 'stroke-amber-400' : 'stroke-rose-500'
                    }`}
                    strokeWidth="8"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * matchScore) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-white font-mono">
                    {matchScore}%
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    Accuracy
                  </span>
                </div>
              </div>

              {/* Status Badge */}
              <div className={`mt-3 px-3 py-1 rounded-full border text-xs font-semibold ${getScoreColor()}`}>
                {matchScore >= 80 ? '✓ Excellent Form — Hold It!' : matchScore >= 50 ? 'Getting Closer' : 'Adjust Hand Pose'}
              </div>
            </div>

            {/* AI Posture Coach Live Feedback */}
            <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-cyber-border">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-3.5 h-3.5 text-cyber-neon" />
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  AI Posture Coach
                </span>
              </div>

              {feedbackList.length > 0 ? (
                <ul className="space-y-1.5">
                  {feedbackList.map((tip, idx) => (
                    <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyber-neon mt-1 flex-shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400 italic">
                  Show your hand in the webcam feed to receive real-time corrective feedback.
                </p>
              )}
            </div>
          </div>

          {/* Hold to Complete Progress Bar */}
          <div className="mt-6 pt-4 border-t border-cyber-border/60">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-medium">
              <span>Hold validation ({matchScore >= 75 ? 'Holding...' : 'Need 75%+ score'})</span>
              <span className="font-mono text-emerald-400">{isHeldStable ? '100%' : matchScore >= 75 ? 'Counting...' : '0%'}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 rounded-full ${
                  isHeldStable
                    ? 'w-full bg-emerald-400'
                    : matchScore >= 75
                    ? 'w-2/3 bg-cyan-400 animate-pulse'
                    : 'w-0'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
