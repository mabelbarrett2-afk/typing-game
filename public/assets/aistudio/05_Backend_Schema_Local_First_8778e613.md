# GlobalType Academy — Backend Schema / Local Data Schema

| Field | Value |
|---|---|
| Document | Backend Schema deliverable (local-first data model) |
| Version | 1.0 |
| Status | Data contract for browser persistence |
| Remote backend | **None by approved product scope** |
| Primary persistence | IndexedDB |
| Settings/profile persistence | localStorage |

## 1. Important architecture clarification

The project title requested is “Backend Schema”, but the approved GlobalType Academy product explicitly has **no backend, no server database, no API, no authentication, and no cloud sync**. Therefore this document defines the complete **browser-local data schema** that fulfills the same data-contract purpose for this release.

Do not create a server database, Supabase/Firebase project, REST API, GraphQL API, account table, or admin/user table as part of this baseline. A true remote backend would require a separate approved product/architecture change.

## 2. Storage architecture

| Store | Technology | Purpose |
|---|---|---|
| Profile | localStorage | Optional display name and onboarding status |
| Settings | localStorage | Language, content language, theme, daily goal, sound, accessibility, graphics quality |
| Onboarding marker | localStorage | Whether local learner setup has been completed |
| `typingSessions` | IndexedDB | Completed lesson, practice, and timed-test records |
| `gameSessions` | IndexedDB | Completed 3D game records |
| `lessonProgress` | IndexedDB | Per-lesson completion/checkpoint/best metrics |
| `achievements` | IndexedDB | Locally unlocked achievements |
| `dailyActivity` | IndexedDB | Aggregated daily active learning minutes |

### 2.1 Current identifiers

```text
IndexedDB database: globaltype-academy
Current DB version: 1
localStorage:
  globaltype:v1:settings
  globaltype:v1:profile
  globaltype:v1:onboarding
```

## 3. Entity relationship overview

```mermaid
erDiagram
  LEARNER_PROFILE ||--|| APP_SETTINGS : has_local_preferences
  TYPING_SESSIONS }o--|| LESSON_PROGRESS : contributes_to
  GAME_SESSIONS }o--|| ACHIEVEMENTS : may_unlock
  TYPING_SESSIONS }o--|| DAILY_ACTIVITY : contributes_practice_minutes
  GAME_SESSIONS }o--|| DAILY_ACTIVITY : contributes_separate_game_activity

  LEARNER_PROFILE {
    string id PK
    string displayName
    string createdAt
    boolean onboardingCompleted
  }
  APP_SETTINGS {
    string interfaceLanguage
    string contentLanguage
    string theme
    number dailyPracticeGoalMinutes
    boolean soundEffectsEnabled
    boolean musicEnabled
    string textSize
    boolean highContrast
    boolean reducedMotion
    string graphicsQuality
  }
  TYPING_SESSIONS {
    string id PK
    string kind
    string contentLanguage
    string startedAt
    string completedAt
    number activeDurationSeconds
    number wpm
    number accuracy
  }
  GAME_SESSIONS {
    string id PK
    string gameId
    string startedAt
    string completedAt
    number activeDurationSeconds
    number score
    number wpm
    number accuracy
  }
  LESSON_PROGRESS {
    string lessonId PK
    string status
    number bestWpm
    number bestAccuracy
  }
  ACHIEVEMENTS {
    string achievementId PK
    string unlockedAt
  }
  DAILY_ACTIVITY {
    string date PK
    number minutes
  }
```

The relationship diagram is conceptual. Browser storage does not require foreign-key enforcement; consistency is maintained by stable IDs and domain services.

## 4. TypeScript data contracts

The interfaces below reflect the approved domain model and the current source `src/types/index.ts`. A later schema migration may add optional fields, but must preserve existing field meaning or provide a migration.

### 4.1 Enums

```ts
export type LanguageCode =
  | 'en' | 'ur' | 'ar' | 'es' | 'fr'
  | 'de' | 'zh' | 'ja' | 'hi' | 'pt';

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
```

### 4.2 LearnerProfile — localStorage

```ts
export interface LearnerProfile {
  id: string;                 // UUID generated locally
  displayName?: string;       // Optional; no email/phone/password
  createdAt: string;          // ISO 8601 timestamp
  onboardingCompleted: boolean;
}
```

Storage key: `globaltype:v1:profile`.

Validation:
- `id` must be a non-empty locally generated identifier.
- `displayName` is optional and should have a safe maximum length (recommended 40 characters).
- `createdAt` must parse as ISO 8601.
- No sensitive identity attributes are required.

### 4.3 AppSettings — localStorage

```ts
export interface AppSettings {
  interfaceLanguage: LanguageCode;
  contentLanguage: string;
  theme: ThemeMode;
  dailyPracticeGoalMinutes: 5 | 10 | 15 | 20;
  soundEffectsEnabled: boolean;
  musicEnabled: boolean;
  textSize: 'standard' | 'large';
  highContrast: boolean;
  reducedMotion: boolean;
  graphicsQuality: GraphicsQuality;
}
```

Storage key: `globaltype:v1:settings`.

Defaults in current source:

```json
{
  "interfaceLanguage": "en",
  "contentLanguage": "en",
  "theme": "light",
  "dailyPracticeGoalMinutes": 10,
  "soundEffectsEnabled": true,
  "musicEnabled": false,
  "textSize": "standard",
  "highContrast": false,
  "reducedMotion": false,
  "graphicsQuality": "medium"
}
```

### 4.4 TypingMetrics

```ts
export interface TypingMetrics {
  correctCharacters: number;
  incorrectCharacters: number;
  totalTypedCharacters: number;
  wpm: number;
  accuracy: number;
}
```

Metric invariants:

```text
0 <= correctCharacters <= totalTypedCharacters
incorrectCharacters = max(0, totalTypedCharacters - correctCharacters)
WPM = (correctCharacters / 5) / activeElapsedMinutes
Accuracy = totalTypedCharacters > 0
  ? (correctCharacters / totalTypedCharacters) * 100
  : 0
```

The formula is canonical across lessons, practice, tests, games, charts, and results. Do not calculate an unweighted arithmetic average of session accuracy percentages for aggregate accuracy.

### 4.5 TypingSessionRecord — IndexedDB `typingSessions`

```ts
export interface TypingSessionRecord extends TypingMetrics {
  id: string; // UUID primary key
  kind: SessionKind;
  lessonId?: string;
  mode?: 'words' | 'sentences' | 'paragraph';
  difficulty?:
    | 'easy' | 'medium' | 'hard'
    | 'beginner' | 'standard' | 'advanced';
  contentLanguage: string;
  startedAt: string;              // ISO 8601
  completedAt: string;            // ISO 8601
  activeDurationSeconds: number;  // excludes paused time
  targetText: string;
  typedText: string;
  completed: boolean;
}
```

Primary key: `id`.

Required validation:
- `kind` is one of lesson/practice/test.
- timestamps parse and `completedAt >= startedAt` (elapsed duration can be lower due to pause accounting).
- `activeDurationSeconds >= 0`.
- numeric metrics are finite and non-negative.
- `completed` must be true before a record contributes to completed result summaries.
- `lessonId` is present for lesson sessions where applicable.
- `targetText` and `typedText` are strings; validate length before import to prevent oversized backups.

### 4.6 GameSessionRecord — IndexedDB `gameSessions`

```ts
export interface GameSessionRecord extends TypingMetrics {
  id: string; // UUID primary key
  gameId: GameId;
  startedAt: string;
  completedAt: string;
  activeDurationSeconds: number;
  score: number;
  completed: boolean;
  metrics: Record<string, number | string | boolean>;
}
```

Primary key: `id`.

Allowed game-specific metrics may include:
- Car Racing: `distanceTravelled`, `finishPosition`, `nitroActivations`, `laps`.
- Subway Runner: `distance`, `itemsCollected`, `obstaclesCleared`, `obstaclesMissed`, `livesRemaining`.
- Falling Words: `level`, `wordsCleared`, `wordsMissed`, `livesRemaining`.
- Space Shooter: `wave`, `enemiesCleared`, `enemiesMissed`, `shieldsRemaining`.
- Adventure: `stage`, `objectivesCompleted`, `itemsCollected`.
- Rhythm: `timingAccuracy`, `maxCombo`, `perfectHits`, `goodHits`, `misses`.
- 60-Second Challenge: `charactersProgressed`, `completedDurationSeconds`.

Only store keys that the corresponding game actually measures. Do not substitute score for distance or present game score as WPM.

### 4.7 LessonProgressRecord — IndexedDB `lessonProgress`

```ts
export interface LessonProgressRecord {
  lessonId: string; // primary key; references a real lesson config ID
  status: 'not-started' | 'in-progress' | 'completed';
  bestWpm?: number;
  bestAccuracy?: number;
  completedAt?: string;
  completedSteps: string[];
}
```

Primary key: `lessonId`.

The lesson configuration itself remains static, version-controlled content. User-specific progress is local.

### 4.8 AchievementRecord — IndexedDB `achievements`

```ts
export interface AchievementRecord {
  achievementId: string; // primary key; refers to static achievement definition
  unlockedAt: string;
}
```

Achievement names, descriptions, icons, criteria, and optional XP values live in static configuration. This store records only unlock state. If XP is implemented, use a separate idempotent reward ledger in a future schema version; do not silently invent XP totals.

### 4.9 Daily activity — IndexedDB `dailyActivity`

```ts
export interface DailyActivityRecord {
  date: string; // local date key YYYY-MM-DD; primary key
  minutes: number;
}
```

Current storage code aggregates active minutes into `dailyActivity`. Product reporting must distinguish practice minutes from game time; recommended next schema refinement is to add separate fields such as `practiceMinutes` and `gameMinutes` before using this record for both goal tracking and game summaries. Daily practice goals count lessons, practice, and tests only—not games or paused/idle time.

## 5. IndexedDB stores and indexes

### 5.1 Current database v1

Current source creates the following object stores with primary keys only:

| Store | Key path | Current indexes |
|---|---|---|
| `typingSessions` | `id` | None |
| `gameSessions` | `id` | None |
| `lessonProgress` | `lessonId` | None |
| `achievements` | `achievementId` | None |
| `dailyActivity` | `date` | None |

### 5.2 Recommended future indexes

Add indexes only in a controlled DB version migration after tests:

| Store | Recommended index | Use |
|---|---|---|
| `typingSessions` | `completedAt` | Date-sorted history |
| `typingSessions` | `kind` | Lesson/practice/test filters |
| `typingSessions` | `lessonId` | Lesson-specific history |
| `gameSessions` | `completedAt` | Date-sorted game history |
| `gameSessions` | `gameId` | Per-game records/history |

Do not update `DB_VERSION` without a tested `onupgradeneeded` migration and backup/import compatibility plan.

## 6. Export format

Current export envelope:

```json
{
  "schemaVersion": 1,
  "product": "GlobalType Academy",
  "exportedAt": "2026-12-14T00:00:00.000Z",
  "profile": null,
  "settings": {},
  "typingSessions": [],
  "gameSessions": [],
  "lessonProgress": [],
  "achievements": [],
  "dailyActivity": {}
}
```

The actual values are populated from the learner's local records. Export must not include unrelated browser data, external tokens, or hidden application secrets.

## 7. Import contract

1. Read the selected JSON file as text.
2. Parse JSON inside an error boundary.
3. Require `product === "GlobalType Academy"` and supported `schemaVersion`.
4. Validate top-level arrays/objects, record shapes, IDs, enums, numeric ranges, timestamp validity, and maximum string/file size.
5. Present import summary and an explicit merge/replace decision.
6. Write validated records in a transaction.
7. If any validation/write fails, preserve existing data and report the failure.
8. Apply profile/settings only after successful validation.

Current implementation merges records using primary-key `put` behavior. This policy must be made explicit in the UI before the final import flow is declared complete. If replace mode is added, perform it transactionally and only after user confirmation.

## 8. Derived values — do not store unless required

The following values should be derived from stored session data to avoid drift:

- Current and best WPM.
- Weighted average accuracy.
- Total practice time.
- Total game time.
- Games played.
- Lessons completed.
- Per-game best score.
- Weekly WPM/accuracy trends.
- Daily goal progress.
- Achievement eligibility.

Achievement unlock records are persisted once a criterion is actually met; derived eligibility alone is not an earned achievement.

## 9. Privacy, retention, and deletion

- Data is stored on the current browser/device only.
- Browser/site data clearing can remove it; do not promise durable backup.
- Do not collect unnecessary personal details.
- Show local-storage explanation in Help/Privacy.
- “Clear local data” removes only `globaltype:v1:*` app keys and the `globaltype-academy` IndexedDB database.
- Require explicit confirmation and offer export first.
- If browser storage quota is exceeded/unavailable, show a truthful notice and avoid displaying a successful save state.
- In-memory fallback is temporary and disappears when the page/session is lost.

## 10. Data lifecycle and failure cases

| Event | Expected handling |
|---|---|
| New session starts | Keep current attempt in memory; do not write every keystroke |
| Session completes | Await IndexedDB save before opening result route |
| Save fails | Keep result visible if possible, label as not saved, allow retry where safe |
| Refresh after completed save | Load session by ID and show result |
| Missing/corrupt local data | Use safe defaults and show appropriate empty state |
| Invalid import | Reject before writing any record |
| Clear data | Confirm; remove only app-owned keys and database |
| App version upgrade | Migrate through explicit DB/schema versioning; preserve old records |

## 11. Not part of this schema

No server-side users, passwords, roles, sessions, API keys, payment records, moderation records, public leaderboard records, multiplayer state, cloud backup tokens, or admin audit logs exist in this approved release. These must not be added by assumption.
