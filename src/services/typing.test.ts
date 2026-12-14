import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeWeakKeys,
  completeTimer,
  computeTypingMetrics,
  createTimerState,
  evaluateCharacterFeedback,
  getActiveSeconds,
  pauseTimer,
  startOrResumeTimer,
} from './typing';
import type { TypingSessionRecord } from '../types';

test('computeTypingMetrics calculates canonical WPM and accuracy', () => {
  // 50 correct characters in 60 seconds => (50 / 5) / 1 = 10 WPM, 100% accuracy
  const res = computeTypingMetrics('a'.repeat(50), 'a'.repeat(50), 60);
  assert.equal(res.correctCharacters, 50);
  assert.equal(res.incorrectCharacters, 0);
  assert.equal(res.totalTypedCharacters, 50);
  assert.equal(res.wpm, 10);
  assert.equal(res.accuracy, 100);
});

test('computeTypingMetrics guards zero characters and zero duration', () => {
  const empty = computeTypingMetrics('hello', '', 0);
  assert.equal(empty.wpm, 0);
  assert.equal(empty.accuracy, 0);
  assert.equal(empty.totalTypedCharacters, 0);

  const partialError = computeTypingMetrics('hello', 'hxllo', 30);
  assert.equal(partialError.correctCharacters, 4);
  assert.equal(partialError.incorrectCharacters, 1);
  assert.equal(partialError.accuracy, 80);
  assert.equal(partialError.wpm, (4 / 5) / 0.5);
});

test('timer state machine excludes paused intervals from active elapsed seconds', () => {
  let timer = createTimerState();
  timer = startOrResumeTimer(timer, 1000);
  assert.equal(getActiveSeconds(timer, 6000), 5);

  timer = pauseTimer(timer, 6000);
  assert.equal(timer.phase, 'paused');
  assert.equal(getActiveSeconds(timer, 20000), 5); // 14s paused ignored

  timer = startOrResumeTimer(timer, 20000);
  timer = completeTimer(timer, 25000);
  assert.equal(timer.phase, 'completed');
  assert.equal(getActiveSeconds(timer, 99999), 10); // 5s + 5s active
});

test('evaluateCharacterFeedback supports Unicode and backspace updates', () => {
  const feedback = evaluateCharacterFeedback('سلام', 'سلا');
  assert.equal(feedback.length, 4);
  assert.equal(feedback[0].status, 'correct');
  assert.equal(feedback[2].status, 'correct');
  assert.equal(feedback[3].status, 'pending');
});

test('analyzeWeakKeys detects lowest accuracy keys across completed sessions', () => {
  const sessions: TypingSessionRecord[] = [
    {
      id: '1',
      kind: 'practice',
      contentLanguage: 'en',
      startedAt: '2026-01-01T00:00:00.000Z',
      completedAt: '2026-01-01T00:01:00.000Z',
      activeDurationSeconds: 60,
      targetText: 'quiz quick',
      typedText: 'wxiz wxick',
      correctCharacters: 6,
      incorrectCharacters: 4,
      totalTypedCharacters: 10,
      wpm: 1.2,
      accuracy: 60,
      completed: true,
    },
  ];
  const weak = analyzeWeakKeys(sessions, 2);
  assert.equal(weak[0].key, 'q');
  assert.equal(weak[0].accuracy, 0);
});
