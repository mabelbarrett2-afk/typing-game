export type LanguageCode =
  | 'en'
  | 'ur'
  | 'ar'
  | 'es'
  | 'fr'
  | 'de'
  | 'zh'
  | 'ja'
  | 'hi'
  | 'pt';

export type GameId =
  | 'car-racing'
  | 'subway-runner'
  | 'falling-words'
  | 'space-shooter'
  | 'adventure'
  | 'rhythm'
  | 'sixty-second';

export type SessionKind = 'lesson' | 'practice' | 'test';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type ThemeMode = 'light' | 'dark' | 'system';
export type PracticeMode = 'words' | 'sentences' | 'paragraph';
export type TestDifficulty = 'beginner' | 'standard' | 'advanced';
export type PracticeDifficulty = 'easy' | 'medium' | 'hard';
export type KeyboardLayout = 'qwerty' | 'azerty' | 'qwertz' | 'phonetic';

export interface LearnerProfile {
  id: string;
  displayName?: string;
  skillLevel?: 'beginner' | 'intermediate' | 'advanced';
  createdAt: string;
  onboardingCompleted: boolean;
}

export interface AppSettings {
  interfaceLanguage: LanguageCode;
  contentLanguage: LanguageCode;
  keyboardLayout: KeyboardLayout;
  theme: ThemeMode;
  dailyPracticeGoalMinutes: 5 | 10 | 15 | 20;
  defaultPracticeMode: PracticeMode;
  soundEffectsEnabled: boolean;
  musicEnabled: boolean;
  textSize: 'standard' | 'large';
  highContrast: boolean;
  reducedMotion: boolean;
  graphicsQuality: GraphicsQuality;
  privacyConsentAccepted?: boolean;
}

export interface TypingMetrics {
  correctCharacters: number;
  incorrectCharacters: number;
  totalTypedCharacters: number;
  wpm: number;
  accuracy: number;
}

export interface TypingSessionRecord extends TypingMetrics {
  id: string;
  kind: SessionKind;
  lessonId?: string;
  mode?: PracticeMode;
  difficulty?: PracticeDifficulty | TestDifficulty;
  contentLanguage: string;
  startedAt: string;
  completedAt: string;
  activeDurationSeconds: number;
  targetText: string;
  typedText: string;
  completed: boolean;
}

export interface GameSessionRecord extends TypingMetrics {
  id: string;
  gameId: GameId;
  startedAt: string;
  completedAt: string;
  activeDurationSeconds: number;
  score: number;
  completed: boolean;
  metrics: Record<string, number | string | boolean>;
}

export interface LessonProgressRecord {
  lessonId: string;
  status: 'not-started' | 'in-progress' | 'completed';
  bestWpm?: number;
  bestAccuracy?: number;
  completedAt?: string;
  completedSteps: string[];
}

export interface AchievementRecord {
  achievementId: string;
  unlockedAt: string;
}

export interface DailyActivityRecord {
  date: string; // YYYY-MM-DD in local calendar
  practiceMinutes: number;
  gameMinutes: number;
  sessionsCount: number;
}

export interface ExportEnvelope {
  schemaVersion: 1;
  product: 'GlobalType Academy';
  exportedAt: string;
  profile: LearnerProfile | null;
  settings: AppSettings;
  typingSessions: TypingSessionRecord[];
  gameSessions: GameSessionRecord[];
  lessonProgress: LessonProgressRecord[];
  achievements: AchievementRecord[];
  dailyActivity: Record<string, DailyActivityRecord>;
}

export interface LessonStep {
  id: string;
  title: string;
  prompt: string;
  minAccuracy: number;
  minWpm: number;
}

export interface LessonTeachingPoint {
  title: string;
  explanation: string;
  tip: string;
}

export interface LessonDefinition {
  id: string;
  title: string;
  category:
    | 'Home Row'
    | 'Top Row'
    | 'Bottom Row'
    | 'Capital Letters'
    | 'Numbers'
    | 'Punctuation'
    | 'Common Words'
    | 'Sentences';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  description: string;
  objective: string;
  teaching?: LessonTeachingPoint[];
  focusKeys: string[];
  steps: LessonStep[];
}

export interface GameDefinition {
  id: GameId;
  route: string;
  title: string;
  description: string;
  skillFocus: 'Speed' | 'Accuracy' | 'Reflexes' | 'Challenge';
  difficulty: 'Beginner' | 'Intermediate' | 'All Levels';
  artwork: string;
  controlsDesktop: string;
  controlsMobile: string;
  durationSeconds: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  category: 'Learning' | 'Accuracy' | 'Speed' | 'Consistency' | 'Gaming';
  requirementText: string;
  xpReward: number;
  coinReward: number;
}
