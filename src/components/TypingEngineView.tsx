import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Square } from 'lucide-react';
import {
  completeTimer,
  computeTypingMetrics,
  createTimerState,
  evaluateCharacterFeedback,
  getActiveSeconds,
  pauseTimer,
  startOrResumeTimer,
  type TypingPhase,
} from '../services/typing';
import { soundService } from '../services/audio';
import { useApp } from '../context/AppContext';
import type { TypingMetrics } from '../types';

export interface TypingCompletionPayload extends TypingMetrics {
  targetText: string;
  typedText: string;
  startedAt: string;
  completedAt: string;
  activeDurationSeconds: number;
}

interface TypingEngineViewProps {
  targetText: string;
  contentDir?: 'ltr' | 'rtl';
  modeLabel?: string;
  countdownSeconds?: number | null;
  autoStart?: boolean;
  onComplete: (payload: TypingCompletionPayload) => void;
  onRestartRequested?: () => void;
  onActiveKeyChange?: (key: string | undefined) => void;
}

export function TypingEngineView({
  targetText,
  contentDir = 'ltr',
  modeLabel,
  countdownSeconds = null,
  autoStart = false,
  onComplete,
  onRestartRequested,
  onActiveKeyChange,
}: TypingEngineViewProps) {
  const { settings } = useApp();
  const [typedText, setTypedText] = useState('');
  const [phase, setPhase] = useState<TypingPhase>(autoStart ? 'active' : 'ready');
  const [timerState, setTimerState] = useState(() =>
    autoStart ? startOrResumeTimer(createTimerState(), Date.now()) : createTimerState()
  );
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [isComposing, setIsComposing] = useState(false);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const completionLockRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Reset cleanly when prompt changes
  useEffect(() => {
    setTypedText('');
    const initTimer = autoStart
      ? startOrResumeTimer(createTimerState(), Date.now())
      : createTimerState();
    setTimerState(initTimer);
    setPhase(autoStart ? 'active' : 'ready');
    setActiveSeconds(0);
    startedAtRef.current = new Date().toISOString();
    completionLockRef.current = false;
  }, [targetText, autoStart]);

  const finishSession = (finalTyped: string) => {
    if (completionLockRef.current) return;
    completionLockRef.current = true;
    const now = Date.now();
    const closedTimer = completeTimer(timerState, now);
    setTimerState(closedTimer);
    setPhase('completed');
    const finalSeconds = Math.max(0.5, getActiveSeconds(closedTimer, now));
    setActiveSeconds(finalSeconds);
    const metrics = computeTypingMetrics(targetText, finalTyped, finalSeconds);
    soundService.playSuccess(settings.soundEffectsEnabled);
    onComplete({
      ...metrics,
      targetText,
      typedText: finalTyped,
      startedAt: startedAtRef.current,
      completedAt: new Date().toISOString(),
      activeDurationSeconds: Number(finalSeconds.toFixed(2)),
    });
  };

  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => {
      const secs = getActiveSeconds(timerState, Date.now());
      setActiveSeconds(secs);
      if (countdownSeconds !== null && secs >= countdownSeconds) {
        finishSession(typedText);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, timerState, countdownSeconds, typedText]);

  const feedback = useMemo(
    () => evaluateCharacterFeedback(targetText, typedText),
    [targetText, typedText]
  );

  const liveMetrics = useMemo(
    () => computeTypingMetrics(targetText, typedText, activeSeconds),
    [targetText, typedText, activeSeconds]
  );

  const nextExpectedChar = targetText[typedText.length];
  useEffect(() => {
    onActiveKeyChange?.(nextExpectedChar);
  }, [nextExpectedChar, onActiveKeyChange]);

  const handleStart = () => {
    if (phase === 'active') return;
    const now = Date.now();
    if (phase === 'ready') {
      startedAtRef.current = new Date().toISOString();
    }
    const nextTimer = startOrResumeTimer(timerState, now);
    setTimerState(nextTimer);
    setPhase('active');
    inputRef.current?.focus();
  };

  const handlePause = () => {
    if (phase !== 'active') return;
    const now = Date.now();
    const paused = pauseTimer(timerState, now);
    setTimerState(paused);
    setActiveSeconds(getActiveSeconds(paused, now));
    setPhase('paused');
  };

  const handleRestart = () => {
    setTypedText('');
    setTimerState(createTimerState());
    setPhase('ready');
    setActiveSeconds(0);
    completionLockRef.current = false;
    onRestartRequested?.();
    inputRef.current?.focus();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (phase === 'completed' || phase === 'paused') return;
    const val = e.target.value;

    if (phase === 'ready' && val.length > 0) {
      const now = Date.now();
      startedAtRef.current = new Date().toISOString();
      setTimerState(startOrResumeTimer(timerState, now));
      setPhase('active');
    }

    // Do not score uncommitted IME text while composing
    setTypedText(val);
    if (!isComposing && val.length > 0) {
      const lastIdx = val.length - 1;
      const isCorrect = val[lastIdx] === targetText[lastIdx];
      soundService.playKey(settings.soundEffectsEnabled, isCorrect);
    }

    if (!isComposing && val.length >= targetText.length && countdownSeconds === null) {
      finishSession(val);
    }
  };

  const remainingSeconds =
    countdownSeconds !== null ? Math.max(0, Math.ceil(countdownSeconds - activeSeconds)) : null;

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const progressPct =
    countdownSeconds !== null
      ? Math.min(100, (activeSeconds / countdownSeconds) * 100)
      : targetText.length > 0
        ? Math.min(100, (typedText.length / targetText.length) * 100)
        : 0;

  return (
    <div className="space-y-5">
      {/* Live Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] px-4 py-3">
          <div className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">
            {countdownSeconds !== null ? 'Time Remaining' : 'Active Time'}
          </div>
          <div
            data-testid="typing-timer"
            className="text-2xl font-bold font-mono-num mt-0.5 text-[#101B3D] dark:text-white"
          >
            {remainingSeconds !== null ? formatSec(remainingSeconds) : formatSec(activeSeconds)}
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] px-4 py-3">
          <div className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">WPM</div>
          <div
            data-testid="typing-wpm"
            className="text-2xl font-bold font-mono-num mt-0.5 text-[#3157D5] dark:text-[#6A89FF]"
          >
            {Math.round(liveMetrics.wpm)}
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] px-4 py-3">
          <div className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">Accuracy</div>
          <div
            data-testid="typing-accuracy"
            className="text-2xl font-bold font-mono-num mt-0.5 text-[#1F8A66] dark:text-[#35C99A]"
          >
            {liveMetrics.totalTypedCharacters > 0 ? `${Math.round(liveMetrics.accuracy)}%` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] px-4 py-3">
          <div className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">Correct</div>
          <div className="text-2xl font-bold font-mono-num mt-0.5 text-[#18233F] dark:text-white">
            {liveMetrics.correctCharacters}
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] px-4 py-3">
          <div className="text-xs font-medium text-[#5B657C] dark:text-[#A4AAC7]">Errors</div>
          <div className="text-2xl font-bold font-mono-num mt-0.5 text-[#E45B68]">
            {liveMetrics.incorrectCharacters}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[#5B657C] dark:text-[#A4AAC7]">
          <span>{modeLabel || 'Active Typing Prompt'}</span>
          <span className="font-mono-num">{Math.round(progressPct)}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#E4E9F2] dark:bg-[#242F51] overflow-hidden">
          <div
            className="h-full bg-[#3157D5] dark:bg-[#26C6DA] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Prompt Display */}
      <div
        dir={contentDir}
        aria-label="Target typing prompt"
        className="rounded-2xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] p-6 text-xl sm:text-2xl leading-relaxed tracking-wide font-mono-num select-none"
      >
        {feedback.map((item) => {
          const isCurrent = item.index === typedText.length;
          return (
            <span
              key={item.index}
              className={
                item.status === 'correct'
                  ? 'text-[#187A59] dark:text-[#35C99A]'
                  : item.status === 'incorrect'
                    ? 'bg-[#FFEDEC] dark:bg-[#40000C] text-[#C62838] dark:text-[#FF8A95] underline decoration-wavy decoration-[#E45B68]'
                    : isCurrent
                      ? 'bg-[#DDE1FF] dark:bg-[#3157D5] text-[#101B3D] dark:text-white rounded px-0.5 underline decoration-2'
                      : 'text-[#68738A] dark:text-[#A4AAC7]'
              }
            >
              {item.expected}
            </span>
          );
        })}
      </div>

      {/* Input Area + Pause Overlay */}
      <div className="relative">
        <label htmlFor="typing-workspace-input" className="sr-only">
          Type the prompt text above
        </label>
        <textarea
          id="typing-workspace-input"
          ref={inputRef}
          dir={contentDir}
          rows={3}
          value={typedText}
          onChange={handleInputChange}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={(e) => {
            setIsComposing(false);
            const finalVal = (e.target as HTMLTextAreaElement).value;
            if (finalVal.length >= targetText.length && countdownSeconds === null) {
              finishSession(finalVal);
            }
          }}
          disabled={phase === 'paused' || phase === 'completed'}
          placeholder={
            phase === 'ready'
              ? 'Click here and start typing to begin...'
              : 'Keep typing steadily...'
          }
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="w-full rounded-2xl border-2 border-[#CBD4E6] dark:border-[#3B4569] focus:border-[#3157D5] dark:focus:border-[#26C6DA] bg-white dark:bg-[#0B1228] px-5 py-4 text-lg font-mono-num text-[#18233F] dark:text-white outline-none disabled:opacity-60"
        />

        {phase === 'paused' && (
          <div className="absolute inset-0 rounded-2xl bg-[#101B3D]/90 text-white flex flex-col items-center justify-center gap-3 p-4">
            <p className="text-base font-bold">Session Paused — Timer Stopped</p>
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white font-semibold text-sm"
            >
              <Play className="w-4 h-4" />
              <span>Resume</span>
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {phase === 'ready' && (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2646b3] text-white text-sm font-semibold"
            >
              <Play className="w-4 h-4" />
              <span>Start</span>
            </button>
          )}
          {phase === 'active' && (
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}
          {phase === 'paused' && (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
            >
              <Play className="w-4 h-4" />
              <span>Resume</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E9F2] dark:border-[#3B4569] bg-white dark:bg-[#172344] text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
          {phase !== 'ready' && phase !== 'completed' && (
            <button
              type="button"
              onClick={() => finishSession(typedText)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E45B68] text-[#E45B68] hover:bg-[#FFEDEC] dark:hover:bg-[#40000C] text-sm font-semibold"
            >
              <Square className="w-4 h-4" />
              <span>Finish Session</span>
            </button>
          )}
        </div>

        <p className="text-xs text-[#5B657C] dark:text-[#A4AAC7] flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#35C99A]" />
          <span>WPM = (Correct chars ÷ 5) ÷ Active min · Backspace supported</span>
        </p>
      </div>
    </div>
  );
}
