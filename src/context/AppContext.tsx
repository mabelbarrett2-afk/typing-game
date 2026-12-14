import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { getLanguageMeta, t, type TranslationKey } from '../data/languages';
import {
  deriveProgressSummary,
  evaluateAchievementUnlocks,
  type ProgressSummary,
} from '../services/analytics';
import {
  clearAllLocalData,
  clearHistoryOnly,
  DEFAULT_SETTINGS,
  getProfile,
  getSettings,
  getStorageWarning,
  importAppData,
  listAchievements,
  listGameSessions,
  listLessonProgress,
  listTypingSessions,
  saveAchievements,
  saveGameSession,
  saveLessonProgress,
  saveProfile,
  saveSettings,
  saveTypingSession,
} from '../services/storage';
import type {
  AchievementRecord,
  AppSettings,
  GameSessionRecord,
  LearnerProfile,
  LessonProgressRecord,
  TypingSessionRecord,
} from '../types';

interface AppContextValue {
  loaded: boolean;
  profile: LearnerProfile | null;
  settings: AppSettings;
  typingSessions: TypingSessionRecord[];
  gameSessions: GameSessionRecord[];
  lessonProgress: LessonProgressRecord[];
  achievements: AchievementRecord[];
  summary: ProgressSummary;
  storageWarning: string | null;
  lastSaveNotice: string | null;
  dir: 'ltr' | 'rtl';
  tr: (key: TranslationKey) => string;
  updateSettings: (patch: Partial<AppSettings>) => void;
  updateProfile: (patch: Partial<LearnerProfile>) => void;
  recordTypingSession: (session: TypingSessionRecord) => Promise<boolean>;
  recordGameSession: (session: GameSessionRecord) => Promise<boolean>;
  recordLessonProgress: (record: LessonProgressRecord) => Promise<boolean>;
  refreshData: () => Promise<void>;
  restoreFromEnvelope: (
    rawJson: unknown,
    mode: 'merge' | 'replace'
  ) => Promise<{ ok: boolean; error?: string; counts?: { typing: number; games: number; lessons: number } }>;
  wipeHistory: () => Promise<void>;
  wipeAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<LearnerProfile | null>(() => getProfile());
  const [settings, setSettings] = useState<AppSettings>(() => getSettings());
  const [typingSessions, setTypingSessions] = useState<TypingSessionRecord[]>([]);
  const [gameSessions, setGameSessions] = useState<GameSessionRecord[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgressRecord[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [lastSaveNotice, setLastSaveNotice] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [tSessions, gSessions, lProgress, aRecords] = await Promise.all([
      listTypingSessions(),
      listGameSessions(),
      listLessonProgress(),
      listAchievements(),
    ]);
    setTypingSessions(tSessions);
    setGameSessions(gSessions);
    setLessonProgress(lProgress);
    setAchievements(aRecords);
    setProfile(getProfile());
    setSettings(getSettings());
    setStorageWarning(getStorageWarning());
    setLoaded(true);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const langMeta = getLanguageMeta(settings.interfaceLanguage);
  const dir = langMeta.dir;

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.interfaceLanguage;
    root.dir = dir;

    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
    root.classList.toggle('dark', useDark);
    root.classList.toggle('large-text', settings.textSize === 'large');
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('reduced-motion', settings.reducedMotion);
  }, [settings, dir]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      const res = saveSettings(next);
      if (!res.saved) {
        setStorageWarning(res.error ?? 'Unable to persist settings locally.');
        setLastSaveNotice(null);
      } else {
        setLastSaveNotice('Saved on this device');
      }
      return next;
    });
  }, []);

  const updateProfile = useCallback((patch: Partial<LearnerProfile>) => {
    setProfile((prev) => {
      const base: LearnerProfile = prev ?? {
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `learner-${Date.now()}`,
        createdAt: new Date().toISOString(),
        onboardingCompleted: false,
      };
      const next: LearnerProfile = { ...base, ...patch };
      const res = saveProfile(next);
      if (!res.saved) {
        setStorageWarning(res.error ?? 'Unable to persist profile locally.');
        setLastSaveNotice(null);
      } else {
        setLastSaveNotice('Saved on this device');
      }
      return next;
    });
  }, []);

  const syncAchievements = useCallback(
    async (
      nextTyping: TypingSessionRecord[],
      nextGames: GameSessionRecord[],
      nextLessons: LessonProgressRecord[],
      existing: AchievementRecord[]
    ) => {
      const unlocks = evaluateAchievementUnlocks(nextTyping, nextGames, nextLessons, existing);
      if (unlocks.length > 0) {
        await saveAchievements(unlocks);
        setAchievements((prev) => [...prev, ...unlocks]);
      }
    },
    []
  );

  const recordTypingSession = useCallback(
    async (session: TypingSessionRecord): Promise<boolean> => {
      const res = await saveTypingSession(session);
      const nextTyping = [...typingSessions.filter((s) => s.id !== session.id), session];
      setTypingSessions(nextTyping);
      if (!res.saved) {
        setStorageWarning(res.error ?? 'Could not save session to local database.');
        setLastSaveNotice(null);
      } else {
        setStorageWarning(getStorageWarning());
        setLastSaveNotice('Saved on this device');
      }
      await syncAchievements(nextTyping, gameSessions, lessonProgress, achievements);
      return res.saved;
    },
    [typingSessions, gameSessions, lessonProgress, achievements, syncAchievements]
  );

  const recordGameSession = useCallback(
    async (session: GameSessionRecord): Promise<boolean> => {
      const res = await saveGameSession(session);
      const nextGames = [...gameSessions.filter((g) => g.id !== session.id), session];
      setGameSessions(nextGames);
      if (!res.saved) {
        setStorageWarning(res.error ?? 'Could not save game record to local database.');
        setLastSaveNotice(null);
      } else {
        setStorageWarning(getStorageWarning());
        setLastSaveNotice('Saved on this device');
      }
      await syncAchievements(typingSessions, nextGames, lessonProgress, achievements);
      return res.saved;
    },
    [typingSessions, gameSessions, lessonProgress, achievements, syncAchievements]
  );

  const recordLessonProgress = useCallback(
    async (record: LessonProgressRecord): Promise<boolean> => {
      const res = await saveLessonProgress(record);
      const nextLessons = [
        ...lessonProgress.filter((l) => l.lessonId !== record.lessonId),
        record,
      ];
      setLessonProgress(nextLessons);
      if (!res.saved) {
        setStorageWarning(res.error ?? 'Could not save lesson checkpoint locally.');
        setLastSaveNotice(null);
      } else {
        setStorageWarning(getStorageWarning());
        setLastSaveNotice('Saved on this device');
      }
      await syncAchievements(typingSessions, gameSessions, nextLessons, achievements);
      return res.saved;
    },
    [typingSessions, gameSessions, lessonProgress, achievements, syncAchievements]
  );

  const restoreFromEnvelope = useCallback(
    async (rawJson: unknown, mode: 'merge' | 'replace') => {
      const res = await importAppData(rawJson, mode);
      if (res.ok) {
        await loadAll();
        setLastSaveNotice('Restored on this device');
      }
      return res;
    },
    [loadAll]
  );

  const wipeHistory = useCallback(async () => {
    await clearHistoryOnly();
    await loadAll();
    setLastSaveNotice('History cleared from this device');
  }, [loadAll]);

  const wipeAllData = useCallback(async () => {
    await clearAllLocalData(true);
    setProfile(null);
    setSettings(DEFAULT_SETTINGS);
    setTypingSessions([]);
    setGameSessions([]);
    setLessonProgress([]);
    setAchievements([]);
    setLastSaveNotice(null);
  }, []);

  const summary = useMemo(
    () =>
      deriveProgressSummary(
        typingSessions,
        gameSessions,
        lessonProgress,
        achievements,
        ACHIEVEMENTS,
        settings
      ),
    [typingSessions, gameSessions, lessonProgress, achievements, settings]
  );

  const tr = useCallback((key: TranslationKey) => t(settings.interfaceLanguage, key), [
    settings.interfaceLanguage,
  ]);

  const value: AppContextValue = {
    loaded,
    profile,
    settings,
    typingSessions,
    gameSessions,
    lessonProgress,
    achievements,
    summary,
    storageWarning,
    lastSaveNotice,
    dir,
    tr,
    updateSettings,
    updateProfile,
    recordTypingSession,
    recordGameSession,
    recordLessonProgress,
    refreshData: loadAll,
    restoreFromEnvelope,
    wipeHistory,
    wipeAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
