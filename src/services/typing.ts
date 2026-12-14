import type { TypingMetrics, TypingSessionRecord } from '../types';

export type TypingPhase = 'ready' | 'active' | 'paused' | 'completed';

export interface CharacterFeedback {
  index: number;
  expected: string;
  actual: string | null;
  status: 'correct' | 'incorrect' | 'pending';
}

export interface WeakKeyStat {
  key: string;
  attempts: number;
  errors: number;
  accuracy: number;
}

/**
 * Canonical typing metric computation:
 * - correctCharacters: committed characters matching target at the same index
 * - incorrectCharacters: max(0, totalTypedCharacters - correctCharacters)
 * - WPM = (correctCharacters / 5) / activeElapsedMinutes
 * - Accuracy = totalTypedCharacters > 0 ? (correctCharacters / totalTypedCharacters) * 100 : 0
 */
export function computeTypingMetrics(
  targetText: string,
  typedText: string,
  activeDurationSeconds: number
): TypingMetrics {
  const targetChars = Array.from(targetText);
  const typedChars = Array.from(typedText);
  const totalTypedCharacters = typedChars.length;

  let correctCharacters = 0;
  const limit = Math.min(targetChars.length, typedChars.length);
  for (let i = 0; i < limit; i++) {
    if (typedChars[i] === targetChars[i]) {
      correctCharacters++;
    }
  }

  const incorrectCharacters = Math.max(0, totalTypedCharacters - correctCharacters);
  const activeMinutes = activeDurationSeconds > 0 ? activeDurationSeconds / 60 : 0;

  const wpm =
    correctCharacters > 0 && activeMinutes > 0
      ? correctCharacters / 5 / activeMinutes
      : 0;

  const accuracy =
    totalTypedCharacters > 0 ? (correctCharacters / totalTypedCharacters) * 100 : 0;

  return {
    correctCharacters,
    incorrectCharacters,
    totalTypedCharacters,
    wpm,
    accuracy,
  };
}

export function evaluateCharacterFeedback(
  targetText: string,
  typedText: string
): CharacterFeedback[] {
  const targetChars = Array.from(targetText);
  const typedChars = Array.from(typedText);

  return targetChars.map((expected, index) => {
    if (index >= typedChars.length) {
      return { index, expected, actual: null, status: 'pending' };
    }
    const actual = typedChars[index];
    return {
      index,
      expected,
      actual,
      status: actual === expected ? 'correct' : 'incorrect',
    };
  });
}

export interface TimerState {
  phase: TypingPhase;
  activeMs: number;
  lastResumeTimestamp: number | null;
}

export function createTimerState(): TimerState {
  return {
    phase: 'ready',
    activeMs: 0,
    lastResumeTimestamp: null,
  };
}

export function startOrResumeTimer(state: TimerState, nowMs: number): TimerState {
  if (state.phase === 'active' || state.phase === 'completed') {
    return state;
  }
  return {
    phase: 'active',
    activeMs: state.activeMs,
    lastResumeTimestamp: nowMs,
  };
}

export function pauseTimer(state: TimerState, nowMs: number): TimerState {
  if (state.phase !== 'active') {
    return state;
  }
  const delta = state.lastResumeTimestamp !== null ? Math.max(0, nowMs - state.lastResumeTimestamp) : 0;
  return {
    phase: 'paused',
    activeMs: state.activeMs + delta,
    lastResumeTimestamp: null,
  };
}

export function completeTimer(state: TimerState, nowMs: number): TimerState {
  if (state.phase === 'completed') {
    return state;
  }
  const delta =
    state.phase === 'active' && state.lastResumeTimestamp !== null
      ? Math.max(0, nowMs - state.lastResumeTimestamp)
      : 0;
  return {
    phase: 'completed',
    activeMs: state.activeMs + delta,
    lastResumeTimestamp: null,
  };
}

export function getActiveSeconds(state: TimerState, nowMs: number): number {
  const liveDelta =
    state.phase === 'active' && state.lastResumeTimestamp !== null
      ? Math.max(0, nowMs - state.lastResumeTimestamp)
      : 0;
  return (state.activeMs + liveDelta) / 1000;
}

export function analyzeWeakKeys(sessions: TypingSessionRecord[], minAttempts = 3): WeakKeyStat[] {
  const stats = new Map<string, { attempts: number; errors: number }>();

  for (const session of sessions) {
    if (!session.completed) continue;
    const target = Array.from(session.targetText);
    const typed = Array.from(session.typedText);
    const len = Math.min(target.length, typed.length);

    for (let i = 0; i < len; i++) {
      const ch = target[i];
      if (ch === ' ' || ch === '\n') continue;
      const key = ch.toLowerCase();
      const entry = stats.get(key) ?? { attempts: 0, errors: 0 };
      entry.attempts += 1;
      if (typed[i] !== target[i]) {
        entry.errors += 1;
      }
      stats.set(key, entry);
    }
  }

  const list: WeakKeyStat[] = [];
  for (const [key, { attempts, errors }] of stats.entries()) {
    if (attempts >= minAttempts) {
      list.push({
        key,
        attempts,
        errors,
        accuracy: ((attempts - errors) / attempts) * 100,
      });
    }
  }

  return list.sort((a, b) => a.accuracy - b.accuracy || b.errors - a.errors);
}
