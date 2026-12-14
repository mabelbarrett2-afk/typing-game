import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveProgressSummary,
  evaluateAchievementUnlocks,
  validateExportEnvelope,
} from './analytics';
import type {
  AchievementDefinition,
  AppSettings,
  GameSessionRecord,
  LessonProgressRecord,
  TypingSessionRecord,
} from '../types';

const defaultSettings: AppSettings = {
  interfaceLanguage: 'en',
  contentLanguage: 'en',
  keyboardLayout: 'qwerty',
  theme: 'light',
  dailyPracticeGoalMinutes: 10,
  defaultPracticeMode: 'words',
  soundEffectsEnabled: true,
  musicEnabled: false,
  textSize: 'standard',
  highContrast: false,
  reducedMotion: false,
  graphicsQuality: 'medium',
};

const sampleAchievements: AchievementDefinition[] = [
  {
    id: 'first-practice',
    title: 'First Practice',
    category: 'Learning',
    requirementText: 'Complete 1 typing session',
    xpReward: 50,
    coinReward: 20,
  },
  {
    id: 'game-explorer',
    title: 'Game Explorer',
    category: 'Gaming',
    requirementText: 'Complete 1 3D game',
    xpReward: 40,
    coinReward: 25,
  },
];

test('deriveProgressSummary separates practice and game minutes and computes weighted accuracy', () => {
  const now = new Date('2026-12-13T12:00:00');
  const typingSessions: TypingSessionRecord[] = [
    {
      id: 't1',
      kind: 'practice',
      contentLanguage: 'en',
      startedAt: '2026-12-13T10:00:00',
      completedAt: '2026-12-13T10:03:00',
      activeDurationSeconds: 180, // 3 min
      targetText: 'a'.repeat(100),
      typedText: 'a'.repeat(100),
      correctCharacters: 100,
      incorrectCharacters: 0,
      totalTypedCharacters: 100,
      wpm: 20,
      accuracy: 100,
      completed: true,
    },
    {
      id: 't2',
      kind: 'test',
      contentLanguage: 'en',
      startedAt: '2026-12-13T11:00:00',
      completedAt: '2026-12-13T11:02:00',
      activeDurationSeconds: 120, // 2 min
      targetText: 'b'.repeat(200),
      typedText: 'b'.repeat(150) + 'x'.repeat(50),
      correctCharacters: 150,
      incorrectCharacters: 50,
      totalTypedCharacters: 200,
      wpm: 15,
      accuracy: 75,
      completed: true,
    },
  ];
  const gameSessions: GameSessionRecord[] = [
    {
      id: 'g1',
      gameId: 'car-racing',
      startedAt: '2026-12-13T11:30:00',
      completedAt: '2026-12-13T11:35:00',
      activeDurationSeconds: 300, // 5 min game time (must NOT count toward daily practice goal!)
      score: 1200,
      correctCharacters: 80,
      incorrectCharacters: 0,
      totalTypedCharacters: 80,
      wpm: 16,
      accuracy: 100,
      completed: true,
      metrics: { distanceTravelled: 450 },
    },
  ];
  const lessons: LessonProgressRecord[] = [
    { lessonId: 'home-row-basics', status: 'completed', completedSteps: ['s1'] },
  ];

  const summary = deriveProgressSummary(
    typingSessions,
    gameSessions,
    lessons,
    [],
    sampleAchievements,
    defaultSettings,
    now
  );

  assert.equal(summary.totalPracticeMinutes, 5);
  assert.equal(summary.totalGameMinutes, 5);
  assert.equal(summary.todayPracticeMinutes, 5);
  assert.equal(summary.dailyGoalPercent, 50); // 5 / 10 practice min, NOT 10/10!
  // Weighted accuracy: (100 + 150) / (100 + 200) = 250 / 300 = 83.333...%
  assert.equal(Math.round(summary.weightedAccuracy * 100) / 100, 83.33);
  assert.equal(summary.bestWpm, 20);
  assert.equal(summary.currentWpm, 15);
  assert.equal(summary.bestGameScore, 1200);
});

test('evaluateAchievementUnlocks avoids duplicate unlocks', () => {
  const typing: TypingSessionRecord[] = [
    {
      id: 't1',
      kind: 'practice',
      contentLanguage: 'en',
      startedAt: '2026-12-13T10:00:00',
      completedAt: '2026-12-13T10:01:00',
      activeDurationSeconds: 60,
      targetText: 'hello world',
      typedText: 'hello world',
      correctCharacters: 11,
      incorrectCharacters: 0,
      totalTypedCharacters: 11,
      wpm: 2.2,
      accuracy: 100,
      completed: true,
    },
  ];
  const firstRun = evaluateAchievementUnlocks(typing, [], [], [], '2026-12-13T10:01:00.000Z');
  assert.equal(firstRun.some((a) => a.achievementId === 'first-practice'), true);

  const secondRun = evaluateAchievementUnlocks(typing, [], [], firstRun, '2026-12-13T10:02:00.000Z');
  assert.equal(secondRun.length, 0);
});

test('validateExportEnvelope rejects invalid payloads without mutating state', () => {
  assert.equal(validateExportEnvelope(null).valid, false);
  assert.equal(validateExportEnvelope({ product: 'Other' }).valid, false);
  assert.equal(
    validateExportEnvelope({
      schemaVersion: 1,
      product: 'GlobalType Academy',
      exportedAt: '2026-12-13T00:00:00.000Z',
      profile: null,
      settings: defaultSettings,
      typingSessions: [],
      gameSessions: [],
      lessonProgress: [],
      achievements: [],
      dailyActivity: {},
    }).valid,
    true
  );
});
