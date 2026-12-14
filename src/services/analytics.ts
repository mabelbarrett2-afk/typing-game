import type {
  AchievementDefinition,
  AchievementRecord,
  AppSettings,
  DailyActivityRecord,
  ExportEnvelope,
  GameId,
  GameSessionRecord,
  LanguageCode,
  LessonProgressRecord,
  TypingSessionRecord,
} from '../types';

export const SUPPORTED_LANGUAGE_CODES: readonly LanguageCode[] = [
  'en',
  'ur',
  'ar',
  'es',
  'fr',
  'de',
  'zh',
  'ja',
  'hi',
  'pt',
];

export const SUPPORTED_GAME_IDS: readonly GameId[] = [
  'car-racing',
  'subway-runner',
  'falling-words',
  'space-shooter',
  'adventure',
  'rhythm',
  'sixty-second',
];

export interface ProgressSummary {
  currentWpm: number;
  bestWpm: number;
  weightedAccuracy: number;
  totalPracticeMinutes: number;
  totalGameMinutes: number;
  lessonsCompletedCount: number;
  testsCompletedCount: number;
  practiceCompletedCount: number;
  gamesPlayedCount: number;
  bestGameScore: number;
  longestPracticeMinutes: number;
  currentStreakDays: number;
  todayPracticeMinutes: number;
  dailyGoalMinutes: number;
  dailyGoalPercent: number;
  totalXp: number;
  totalCoins: number;
  weeklySeries: Array<{
    date: string;
    label: string;
    practiceMinutes: number;
    gameMinutes: number;
    avgWpm: number;
  }>;
}

export function getLocalDateKey(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function deriveProgressSummary(
  typingSessions: TypingSessionRecord[],
  gameSessions: GameSessionRecord[],
  lessonProgress: LessonProgressRecord[],
  unlockedAchievements: AchievementRecord[],
  achievementDefs: AchievementDefinition[],
  settings: AppSettings,
  now: Date = new Date()
): ProgressSummary {
  const completedTyping = typingSessions
    .filter((s) => s.completed)
    .slice()
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  const completedGames = gameSessions
    .filter((g) => g.completed)
    .slice()
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  const currentWpm = completedTyping.length > 0 ? completedTyping[0].wpm : 0;
  const bestWpm = completedTyping.reduce((max, s) => Math.max(max, s.wpm), 0);

  let sumCorrect = 0;
  let sumTyped = 0;
  let totalPracticeSeconds = 0;
  let longestPracticeSeconds = 0;

  for (const s of completedTyping) {
    sumCorrect += s.correctCharacters;
    sumTyped += s.totalTypedCharacters;
    totalPracticeSeconds += s.activeDurationSeconds;
    if (s.activeDurationSeconds > longestPracticeSeconds) {
      longestPracticeSeconds = s.activeDurationSeconds;
    }
  }

  const weightedAccuracy = sumTyped > 0 ? (sumCorrect / sumTyped) * 100 : 0;
  const totalPracticeMinutes = totalPracticeSeconds / 60;
  const longestPracticeMinutes = longestPracticeSeconds / 60;

  let totalGameSeconds = 0;
  let bestGameScore = 0;
  for (const g of completedGames) {
    totalGameSeconds += g.activeDurationSeconds;
    if (g.score > bestGameScore) {
      bestGameScore = g.score;
    }
  }
  const totalGameMinutes = totalGameSeconds / 60;

  const lessonsCompletedCount = lessonProgress.filter((l) => l.status === 'completed').length;
  const testsCompletedCount = completedTyping.filter((s) => s.kind === 'test').length;
  const practiceCompletedCount = completedTyping.filter((s) => s.kind === 'practice').length;
  const gamesPlayedCount = completedGames.length;

  // Map local dates -> practice & game minutes (daily goal counts practice/lessons/tests ONLY)
  const dailyMap = new Map<
    string,
    { practiceSec: number; gameSec: number; wpmSum: number; wpmCount: number }
  >();

  for (const s of completedTyping) {
    const key = getLocalDateKey(s.completedAt);
    const entry = dailyMap.get(key) ?? { practiceSec: 0, gameSec: 0, wpmSum: 0, wpmCount: 0 };
    entry.practiceSec += s.activeDurationSeconds;
    entry.wpmSum += s.wpm;
    entry.wpmCount += 1;
    dailyMap.set(key, entry);
  }

  for (const g of completedGames) {
    const key = getLocalDateKey(g.completedAt);
    const entry = dailyMap.get(key) ?? { practiceSec: 0, gameSec: 0, wpmSum: 0, wpmCount: 0 };
    entry.gameSec += g.activeDurationSeconds;
    dailyMap.set(key, entry);
  }

  const todayKey = getLocalDateKey(now);
  const todayEntry = dailyMap.get(todayKey);
  const todayPracticeMinutes = todayEntry ? todayEntry.practiceSec / 60 : 0;
  const dailyGoalMinutes = settings.dailyPracticeGoalMinutes;
  const dailyGoalPercent =
    dailyGoalMinutes > 0 ? Math.min(100, (todayPracticeMinutes / dailyGoalMinutes) * 100) : 0;

  // Streak across consecutive local calendar days with any completed typing or game session
  let currentStreakDays = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!dailyMap.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dailyMap.has(getLocalDateKey(cursor))) {
    currentStreakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Last 7 days local series
  const weeklySeries: ProgressSummary['weeklySeries'] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = getLocalDateKey(d);
    const entry = dailyMap.get(key);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    weeklySeries.push({
      date: key,
      label,
      practiceMinutes: entry ? Number((entry.practiceSec / 60).toFixed(1)) : 0,
      gameMinutes: entry ? Number((entry.gameSec / 60).toFixed(1)) : 0,
      avgWpm: entry && entry.wpmCount > 0 ? Math.round(entry.wpmSum / entry.wpmCount) : 0,
    });
  }

  // Deterministic XP & Coins from unlocked achievements + completed sessions
  const unlockedSet = new Set(unlockedAchievements.map((a) => a.achievementId));
  let totalXp = completedTyping.length * 25 + completedGames.length * 20;
  let totalCoins = completedGames.length * 10 + lessonsCompletedCount * 15;

  for (const def of achievementDefs) {
    if (unlockedSet.has(def.id)) {
      totalXp += def.xpReward;
      totalCoins += def.coinReward;
    }
  }

  return {
    currentWpm,
    bestWpm,
    weightedAccuracy,
    totalPracticeMinutes,
    totalGameMinutes,
    lessonsCompletedCount,
    testsCompletedCount,
    practiceCompletedCount,
    gamesPlayedCount,
    bestGameScore,
    longestPracticeMinutes,
    currentStreakDays,
    todayPracticeMinutes,
    dailyGoalMinutes,
    dailyGoalPercent,
    totalXp,
    totalCoins,
    weeklySeries,
  };
}

export function evaluateAchievementUnlocks(
  typingSessions: TypingSessionRecord[],
  gameSessions: GameSessionRecord[],
  lessonProgress: LessonProgressRecord[],
  existing: AchievementRecord[],
  nowIso: string = new Date().toISOString()
): AchievementRecord[] {
  const already = new Set(existing.map((a) => a.achievementId));
  const newlyUnlocked: AchievementRecord[] = [];
  const completedTyping = typingSessions.filter((s) => s.completed);
  const completedGames = gameSessions.filter((g) => g.completed);
  const completedLessons = lessonProgress.filter((l) => l.status === 'completed');

  const unlock = (achievementId: string, condition: boolean) => {
    if (condition && !already.has(achievementId)) {
      already.add(achievementId);
      newlyUnlocked.push({ achievementId, unlockedAt: nowIso });
    }
  };

  unlock('first-practice', completedTyping.length >= 1);
  unlock('first-lesson', completedLessons.length >= 1);
  unlock('three-lessons', completedLessons.length >= 3);
  unlock('accuracy-builder', completedTyping.some((s) => s.accuracy >= 95 && s.totalTypedCharacters >= 40));
  unlock('precision-master', completedTyping.some((s) => s.accuracy >= 98 && s.totalTypedCharacters >= 80));
  unlock('speed-starter', completedTyping.some((s) => s.wpm >= 35));
  unlock('speed-pro', completedTyping.some((s) => s.wpm >= 60));
  unlock('test-finisher', completedTyping.some((s) => s.kind === 'test'));
  unlock('game-explorer', completedGames.length >= 1);
  unlock(
    'arcade-all-rounder',
    new Set(completedGames.map((g) => g.gameId)).size >= 3
  );

  // 3-day & 7-day local streak check
  const activeDates = new Set<string>([
    ...completedTyping.map((s) => getLocalDateKey(s.completedAt)),
    ...completedGames.map((g) => getLocalDateKey(g.completedAt)),
  ]);
  unlock('three-day-learner', activeDates.size >= 3);
  unlock('seven-day-learner', activeDates.size >= 7);

  return newlyUnlocked;
}

export function validateExportEnvelope(raw: unknown): {
  valid: boolean;
  error?: string;
  envelope?: ExportEnvelope;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file must be a JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.product !== 'GlobalType Academy') {
    return { valid: false, error: 'Invalid backup product identifier.' };
  }
  if (obj.schemaVersion !== 1) {
    return { valid: false, error: 'Unsupported backup schema version.' };
  }
  if (!obj.settings || typeof obj.settings !== 'object') {
    return { valid: false, error: 'Backup is missing settings data.' };
  }
  const settings = obj.settings as Partial<AppSettings>;
  if (
    !settings.interfaceLanguage ||
    !SUPPORTED_LANGUAGE_CODES.includes(settings.interfaceLanguage)
  ) {
    return { valid: false, error: 'Backup contains an unsupported interface language.' };
  }
  if (!Array.isArray(obj.typingSessions) || !Array.isArray(obj.gameSessions)) {
    return { valid: false, error: 'Backup sessions data is malformed.' };
  }
  if (!Array.isArray(obj.lessonProgress) || !Array.isArray(obj.achievements)) {
    return { valid: false, error: 'Backup progress data is malformed.' };
  }

  for (const item of obj.typingSessions) {
    if (!item || typeof item !== 'object') {
      return { valid: false, error: 'Invalid typing session entry in backup.' };
    }
    const s = item as Partial<TypingSessionRecord>;
    if (
      typeof s.id !== 'string' ||
      typeof s.wpm !== 'number' ||
      !Number.isFinite(s.wpm) ||
      s.wpm < 0 ||
      typeof s.accuracy !== 'number' ||
      !Number.isFinite(s.accuracy) ||
      s.accuracy < 0 ||
      s.accuracy > 100
    ) {
      return { valid: false, error: 'Typing session metrics failed validation.' };
    }
  }

  for (const item of obj.gameSessions) {
    if (!item || typeof item !== 'object') {
      return { valid: false, error: 'Invalid game session entry in backup.' };
    }
    const g = item as Partial<GameSessionRecord>;
    if (
      typeof g.id !== 'string' ||
      !g.gameId ||
      !SUPPORTED_GAME_IDS.includes(g.gameId) ||
      typeof g.score !== 'number' ||
      !Number.isFinite(g.score) ||
      g.score < 0
    ) {
      return { valid: false, error: 'Game session entry failed validation.' };
    }
  }

  const dailyActivity =
    obj.dailyActivity && typeof obj.dailyActivity === 'object'
      ? (obj.dailyActivity as Record<string, DailyActivityRecord>)
      : {};

  return {
    valid: true,
    envelope: {
      schemaVersion: 1,
      product: 'GlobalType Academy',
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      profile: (obj.profile as ExportEnvelope['profile']) ?? null,
      settings: obj.settings as AppSettings,
      typingSessions: obj.typingSessions as TypingSessionRecord[],
      gameSessions: obj.gameSessions as GameSessionRecord[],
      lessonProgress: obj.lessonProgress as LessonProgressRecord[],
      achievements: obj.achievements as AchievementRecord[],
      dailyActivity,
    },
  };
}
