import type {
  AchievementRecord,
  AppSettings,
  DailyActivityRecord,
  ExportEnvelope,
  GameSessionRecord,
  LearnerProfile,
  LessonProgressRecord,
  TypingSessionRecord,
} from '../types';
import { getLocalDateKey, validateExportEnvelope } from './analytics';

const DB_NAME = 'globaltype-academy';
const DB_VERSION = 1;

const KEYS = {
  settings: 'globaltype:v1:settings',
  profile: 'globaltype:v1:profile',
  onboarding: 'globaltype:v1:onboarding',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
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
  privacyConsentAccepted: true,
};

export interface SaveResult {
  saved: boolean;
  error?: string;
}

// In-memory fallback if IndexedDB is unavailable or blocked
const memoryFallback = {
  typingSessions: new Map<string, TypingSessionRecord>(),
  gameSessions: new Map<string, GameSessionRecord>(),
  lessonProgress: new Map<string, LessonProgressRecord>(),
  achievements: new Map<string, AchievementRecord>(),
  dailyActivity: new Map<string, DailyActivityRecord>(),
};

let dbPromise: Promise<IDBDatabase> | null = null;
let storageUnavailableReason: string | null = null;

export function getStorageWarning(): string | null {
  return storageUnavailableReason;
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    storageUnavailableReason = 'IndexedDB is unavailable in this browser. Sessions will stay in memory for this visit only.';
    return Promise.reject(new Error(storageUnavailableReason));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('typingSessions')) {
          db.createObjectStore('typingSessions', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('gameSessions')) {
          db.createObjectStore('gameSessions', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('lessonProgress')) {
          db.createObjectStore('lessonProgress', { keyPath: 'lessonId' });
        }
        if (!db.objectStoreNames.contains('achievements')) {
          db.createObjectStore('achievements', { keyPath: 'achievementId' });
        }
        if (!db.objectStoreNames.contains('dailyActivity')) {
          db.createObjectStore('dailyActivity', { keyPath: 'date' });
        }
      };
      request.onsuccess = () => {
        storageUnavailableReason = null;
        resolve(request.result);
      };
      request.onerror = () => {
        storageUnavailableReason =
          'Local database storage could not be opened. Progress may not persist after reload.';
        dbPromise = null;
        reject(request.error ?? new Error(storageUnavailableReason));
      };
    } catch (err) {
      storageUnavailableReason =
        'Local database storage is blocked by browser privacy settings.';
      dbPromise = null;
      reject(err);
    }
  });
  return dbPromise;
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDatabase();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    const map = memoryFallback[storeName as keyof typeof memoryFallback] as Map<string, T> | undefined;
    return map ? Array.from(map.values()) : [];
  }
}

async function idbPut<T>(storeName: string, value: T, key: string): Promise<SaveResult> {
  const map = memoryFallback[storeName as keyof typeof memoryFallback] as Map<string, T> | undefined;
  map?.set(key, value);

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    return { saved: true };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Unable to persist record to IndexedDB.';
    storageUnavailableReason = msg;
    return { saved: false, error: msg };
  }
}

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): SaveResult {
  try {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
    return { saved: true };
  } catch {
    return { saved: false, error: 'Unable to save settings in localStorage.' };
  }
}

export function getProfile(): LearnerProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.profile);
    if (!raw) return null;
    return JSON.parse(raw) as LearnerProfile;
  } catch {
    return null;
  }
}

export function saveProfile(profile: LearnerProfile): SaveResult {
  try {
    localStorage.setItem(KEYS.profile, JSON.stringify(profile));
    localStorage.setItem(KEYS.onboarding, profile.onboardingCompleted ? '1' : '0');
    return { saved: true };
  } catch {
    return { saved: false, error: 'Unable to save local profile.' };
  }
}

export function isOnboardingCompleted(): boolean {
  try {
    return localStorage.getItem(KEYS.onboarding) === '1';
  } catch {
    return false;
  }
}

export async function listTypingSessions(): Promise<TypingSessionRecord[]> {
  return idbGetAll<TypingSessionRecord>('typingSessions');
}

export async function getTypingSession(id: string): Promise<TypingSessionRecord | undefined> {
  const all = await listTypingSessions();
  return all.find((s) => s.id === id);
}

export async function saveTypingSession(record: TypingSessionRecord): Promise<SaveResult> {
  const res = await idbPut('typingSessions', record, record.id);
  if (record.completed) {
    const dateKey = getLocalDateKey(record.completedAt);
    const existingList = await idbGetAll<DailyActivityRecord>('dailyActivity');
    const prev = existingList.find((d) => d.date === dateKey) ?? {
      date: dateKey,
      practiceMinutes: 0,
      gameMinutes: 0,
      sessionsCount: 0,
    };
    await idbPut(
      'dailyActivity',
      {
        ...prev,
        practiceMinutes: Number((prev.practiceMinutes + record.activeDurationSeconds / 60).toFixed(2)),
        sessionsCount: prev.sessionsCount + 1,
      },
      dateKey
    );
  }
  return res;
}

export async function listGameSessions(): Promise<GameSessionRecord[]> {
  return idbGetAll<GameSessionRecord>('gameSessions');
}

export async function getGameSession(id: string): Promise<GameSessionRecord | undefined> {
  const all = await listGameSessions();
  return all.find((g) => g.id === id);
}

export async function saveGameSession(record: GameSessionRecord): Promise<SaveResult> {
  const res = await idbPut('gameSessions', record, record.id);
  if (record.completed) {
    const dateKey = getLocalDateKey(record.completedAt);
    const existingList = await idbGetAll<DailyActivityRecord>('dailyActivity');
    const prev = existingList.find((d) => d.date === dateKey) ?? {
      date: dateKey,
      practiceMinutes: 0,
      gameMinutes: 0,
      sessionsCount: 0,
    };
    await idbPut(
      'dailyActivity',
      {
        ...prev,
        gameMinutes: Number((prev.gameMinutes + record.activeDurationSeconds / 60).toFixed(2)),
        sessionsCount: prev.sessionsCount + 1,
      },
      dateKey
    );
  }
  return res;
}

export async function listLessonProgress(): Promise<LessonProgressRecord[]> {
  return idbGetAll<LessonProgressRecord>('lessonProgress');
}

export async function saveLessonProgress(record: LessonProgressRecord): Promise<SaveResult> {
  return idbPut('lessonProgress', record, record.lessonId);
}

export async function listAchievements(): Promise<AchievementRecord[]> {
  return idbGetAll<AchievementRecord>('achievements');
}

export async function saveAchievements(records: AchievementRecord[]): Promise<SaveResult> {
  let allSaved = true;
  let lastError: string | undefined;
  for (const r of records) {
    const res = await idbPut('achievements', r, r.achievementId);
    if (!res.saved) {
      allSaved = false;
      lastError = res.error;
    }
  }
  return { saved: allSaved, error: lastError };
}

export async function listDailyActivity(): Promise<Record<string, DailyActivityRecord>> {
  const list = await idbGetAll<DailyActivityRecord>('dailyActivity');
  const map: Record<string, DailyActivityRecord> = {};
  for (const item of list) {
    map[item.date] = item;
  }
  return map;
}

export async function exportAppData(): Promise<ExportEnvelope> {
  const [typingSessions, gameSessions, lessonProgress, achievements, dailyActivity] =
    await Promise.all([
      listTypingSessions(),
      listGameSessions(),
      listLessonProgress(),
      listAchievements(),
      listDailyActivity(),
    ]);

  return {
    schemaVersion: 1,
    product: 'GlobalType Academy',
    exportedAt: new Date().toISOString(),
    profile: getProfile(),
    settings: getSettings(),
    typingSessions,
    gameSessions,
    lessonProgress,
    achievements,
    dailyActivity,
  };
}

export async function importAppData(
  rawJson: unknown,
  mode: 'merge' | 'replace'
): Promise<{ ok: boolean; error?: string; counts?: { typing: number; games: number; lessons: number } }> {
  const validated = validateExportEnvelope(rawJson);
  if (!validated.valid || !validated.envelope) {
    return { ok: false, error: validated.error ?? 'Invalid backup payload.' };
  }
  const env = validated.envelope;

  if (mode === 'replace') {
    await clearAllLocalData(false);
  }

  saveSettings(env.settings);
  if (env.profile) {
    saveProfile(env.profile);
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(
        ['typingSessions', 'gameSessions', 'lessonProgress', 'achievements', 'dailyActivity'],
        'readwrite'
      );
      for (const s of env.typingSessions) tx.objectStore('typingSessions').put(s);
      for (const g of env.gameSessions) tx.objectStore('gameSessions').put(g);
      for (const l of env.lessonProgress) tx.objectStore('lessonProgress').put(l);
      for (const a of env.achievements) tx.objectStore('achievements').put(a);
      for (const d of Object.values(env.dailyActivity)) tx.objectStore('dailyActivity').put(d);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to write imported records.',
    };
  }

  return {
    ok: true,
    counts: {
      typing: env.typingSessions.length,
      games: env.gameSessions.length,
      lessons: env.lessonProgress.length,
    },
  };
}

export async function clearHistoryOnly(): Promise<void> {
  memoryFallback.typingSessions.clear();
  memoryFallback.gameSessions.clear();
  memoryFallback.dailyActivity.clear();
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(['typingSessions', 'gameSessions', 'dailyActivity'], 'readwrite');
      tx.objectStore('typingSessions').clear();
      tx.objectStore('gameSessions').clear();
      tx.objectStore('dailyActivity').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // fallback cleared above
  }
}

export async function clearAllLocalData(clearLocalPrefs = true): Promise<void> {
  if (clearLocalPrefs) {
    try {
      localStorage.removeItem(KEYS.settings);
      localStorage.removeItem(KEYS.profile);
      localStorage.removeItem(KEYS.onboarding);
    } catch {
      // ignore storage failure
    }
  }

  memoryFallback.typingSessions.clear();
  memoryFallback.gameSessions.clear();
  memoryFallback.lessonProgress.clear();
  memoryFallback.achievements.clear();
  memoryFallback.dailyActivity.clear();

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(
        ['typingSessions', 'gameSessions', 'lessonProgress', 'achievements', 'dailyActivity'],
        'readwrite'
      );
      tx.objectStore('typingSessions').clear();
      tx.objectStore('gameSessions').clear();
      tx.objectStore('lessonProgress').clear();
      tx.objectStore('achievements').clear();
      tx.objectStore('dailyActivity').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // fallback cleared above
  }
}
