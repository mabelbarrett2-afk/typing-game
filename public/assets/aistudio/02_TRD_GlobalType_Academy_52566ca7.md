# GlobalType Academy — Technical Requirements Document (TRD)

| Field | Value |
|---|---|
| Document | Technical Requirements Document |
| Version | 1.0 |
| Status | Implementation baseline / engineering handoff |
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| 3D game engine | Babylon.js (`@babylonjs/core`) |
| Persistence | localStorage + IndexedDB |
| Deployment model | Static client-side website; no application backend |

## 1. Technical principles

1. Preserve the approved 30-screen Stitch design and product scope.
2. Keep the application client-side and local-first.
3. Use React for routes, layouts, accessible HTML UI, typing experiences, forms, and data visualization.
4. Use Babylon.js as the one shared 3D engine for the seven games.
5. Keep game rules, typing calculations, storage operations, and data configuration outside presentation components.
6. Do not add authentication, API services, cloud databases, or admin services without a separately approved product change.
7. Treat all browser storage as device-local and potentially clearable by the user/browser.

## 2. Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Application | React 19 + TypeScript | UI and typed component architecture |
| Build/development | Vite 7 | Dev server and static build |
| Styling | Tailwind CSS 4 + project CSS/tokens | Responsive UI and visual system |
| Navigation | React Router 7 | Client-side route map |
| 3D engine | Babylon.js `@babylonjs/core` 9.x | Scene graph, cameras, lighting, meshes, rendering, collisions/animation systems |
| Icons | lucide-react | Consistent outline icon family |
| Preferences | localStorage | Small settings/profile values |
| Activity database | IndexedDB | Session history, lesson progress, daily activity, achievements |
| Localization | Typed translation dictionaries in current source; dedicated i18n package may be introduced if needed | UI labels, locale and direction |

Current package versions are declared in `package.json` using compatible ranges. Lock the exact dependency graph with a committed package lock before release. Do not silently upgrade major versions during feature work.

## 3. Logical architecture

```text
Browser
└── React application
    ├── App shell / navigation / route views (30 approved routes)
    ├── Shared UI components and design tokens
    ├── Feature modules
    │   ├── onboarding / dashboard
    │   ├── lessons / practice / tests
    │   ├── progress / analytics / achievements / history
    │   ├── settings / help / about / privacy
    │   └── games
    │       ├── React HUD, input controls and lifecycle
    │       └── BabylonGameEngine
    │           ├── Babylon Engine and WebGL canvas
    │           ├── scene, camera, lighting and materials
    │           ├── procedural world meshes and text targets
    │           ├── per-game update and collision behavior
    │           └── render-quality / pause / resize / dispose
    ├── Domain services
    │   ├── typing metrics and session state
    │   ├── progress aggregation and achievements
    │   ├── local storage / migration / export-import
    │   └── audio and settings
    └── Browser persistence
        ├── localStorage: profile / settings / onboarding
        └── IndexedDB: typing / games / lessons / achievements / daily activity
```

## 4. Source-code organization

Current project code uses a compact prototype structure. The following feature-oriented structure is the recommended maintainable target; files may be reorganized without changing routes or domain contracts.

```text
src/
  app/                    # Providers, router, shared shell
  components/             # Buttons, cards, dialogs, inputs, feedback, HUD
  features/
    home/
    onboarding/
    dashboard/
    lessons/
    practice/
    tests/
    games/
      car-racing/
      subway-runner/
      falling-words/
      space-shooter/
      adventure/
      rhythm/
      sixty-second/
    progress/
    analytics/
    achievements/
    daily-goals/
    history/
    settings/
    help/
    about/
    privacy/
  services/
    typing/               # Shared state machine and metrics
    storage/              # IndexedDB and localStorage adapters
    export-import/
    analytics/             # Local aggregation only
  data/
    lessons/
    practice-content/
    games/
    achievements/
    translations/
  styles/
  types/
  utils/
public/
  design-reference/       # Original Stitch desktop/mobile exports and assets
```

## 5. Routing requirements

Use one centralized route declaration. The current implementation defines these 30 paths:

```text
/                         /language                    /welcome
/dashboard                /lessons                     /lessons/:lessonId
/practice                 /tests                       /tests/active
/tests/results            /games                       /games/car-racing
/games/subway-runner      /games/falling-words         /games/space-shooter
/games/adventure          /games/rhythm                /games/60-second
/games/results            /progress                    /progress/analytics
/achievements             /daily-goals                 /history
/settings                 /settings/language          /settings/accessibility
/help                     /about                       /privacy
```

Requirements:
- Every route loads by direct URL and refresh.
- Static deployment must rewrite application routes to `index.html` (SPA fallback).
- Unknown routes show an in-app recovery state with a Dashboard action.
- Result routes accept a stable result/session ID and reload saved records after refresh.
- Missing/expired IDs show a recoverable “result unavailable” state.
- No authentication guard is required. First-use redirection should remain gentle and must not trap a returning learner.

## 6. Shared typing engine

### 6.1 State model

```text
ready → active ↔ paused → completed
                 ↘ recoverable-error (optional)
```

The service owns active elapsed time, target text, committed input, correct/incorrect character counts, prompt completion, completion reason, and persistence handoff. UI components render that state and do not invent their own formulas.

### 6.2 Metric contract

```ts
interface TypingMetrics {
  correctCharacters: number;
  incorrectCharacters: number;
  totalTypedCharacters: number;
  wpm: number;
  accuracy: number;
}
```

```text
correctCharacters = committed characters matching target at the same index
incorrectCharacters = max(0, totalTypedCharacters - correctCharacters)
WPM = (correctCharacters / 5) / activeElapsedMinutes
Accuracy = (correctCharacters / totalTypedCharacters) * 100
```

- Exclude paused intervals from active duration.
- Do not count uncommitted IME composition text.
- Backspace updates current input-based correctness.
- Preserve punctuation and spaces; do not silently normalize target strings.
- Guard divisions by zero and handle unicode grapheme/display concerns.
- Internally retain precision; round in display components only.

### 6.3 Modes

- Practice: Words, Sentences, Paragraph; Easy, Medium, Hard.
- Tests: 1, 3, 5 minutes; Beginner, Standard, Advanced; Words or Paragraph.
- Lessons: data-driven sequence of exercises and completion rules.
- A selected interface language does not imply a typing-content pack exists for that language.

## 7. Babylon.js game-engine requirements

### 7.1 Engine ownership

React owns the application route, accessible HTML controls, prompt input, game HUD, session timer, sound/quality controls, and result persistence. Babylon.js owns the 3D canvas, scene graph, camera, lights, materials, geometry, moving meshes, world state, target presentation, render/update loop, and game-world response to commands.

### 7.2 Engine lifecycle

- Lazy-load game bundles so non-game routes do not load Babylon.js.
- Create a single engine and scene for the active game experience.
- Start the render/update loop only when the game is active; pause world simulation when ready, paused, completed, or leaving the route.
- Resume the same scene for Resume; create a clean game session/scene on Restart.
- Use `ResizeObserver` and a window-resize fallback.
- Dispose event handlers, observers, render-loop callbacks, scene resources, materials, textures, shadow generators, engine instance, and canvas when leaving/restarting.
- Prevent duplicate game completion/save calls with a one-shot completion guard.
- WebGL initialization failure must render a branded fallback with Retry and Back to Games; a static illustration is never a playable fallback.

### 7.3 Game world requirements

| Game ID | Required scene elements | Typed action → world response | End/failure behavior |
|---|---|---|---|
| `car-racing` | Track, lanes, player car, scenery, local rival | Correct prompt advances/accelerates; accuracy streak charges Nitro; visible Nitro button activates boost | Configured 120-second session or finish/manual end; track actual simulated distance |
| `subway-runner` | Three lanes, runner, obstacles | LEFT/RIGHT shifts lane; JUMP/SLIDE action; BOOST moves ahead; mobile touch buttons available | Collision/lost life; end on zero lives or configured duration |
| `falling-words` | Multiple labelled 3D targets and danger line | Complete target word removes matching orb | Missed target costs life; end on zero lives/time |
| `space-shooter` | Player ship, labelled enemies, projectiles | Select/lock target, type word, create projectile and remove/damage target | Enemy breach costs shield/life; end on zero lives/time |
| `adventure` | Original path/corridor, gates, collectibles | Correct objective prompt opens next gate and advances | Stage/objective completion or configured time/manual end |
| `rhythm` | Beat rings/visual timing marker | Prompt completion is measured against beat timestamp | Perfect/Good/Miss windows, combo/scoring and configured duration |
| `sixty-second` | Moving environment/pillars and typing focus | Correct characters advance challenge | Timer is exactly 60 active seconds |

All game-specific tuning—spawn frequency, obstacle timing, lives, score multipliers, prompt lists, beat windows, duration, and progression—must be centralized in configuration.

### 7.4 Quality and device behavior

- Low/Medium/High must materially change rendering workload (shadow resolution, render scaling, particles/effects).
- Reduced motion reduces camera shake, flashing, parallax, and nonessential animation but preserves required game movement and outcome feedback.
- Desktop instructions and key mappings must be visible.
- Mobile must provide touch alternatives wherever keyboard commands are not practical.
- Text targets must retain adequate contrast and legibility against the 3D scene.
- Sound and music are optional. The game remains fully playable in silent mode.
- No game route contains advertising.

## 8. Browser storage and domain services

### 8.1 Storage boundary

| Browser storage | Purpose | Data |
|---|---|---|
| localStorage | Small values with fast synchronous access | Profile, onboarding marker, settings |
| IndexedDB | Structured and append-heavy records | Typing sessions, game sessions, lesson progress, achievements, daily activity |
| In-memory state | Active session and temporary UI state | Current typed input, timer state, active game world and transient feedback |

Current database name: `globaltype-academy`. Current database version: `1`. Current object stores: `typingSessions`, `gameSessions`, `lessonProgress`, `achievements`, `dailyActivity`. Current local keys use the `globaltype:v1:` namespace.

### 8.2 Repository interface

Keep storage behind service functions, not direct calls inside page components. Expected operations include:

- `getSettings`, `saveSettings`, `getProfile`, `saveProfile`.
- `saveTypingSession`, `listTypingSessions`, `getTypingSession`.
- `saveGameSession`, `listGameSessions`, `getGameSession`.
- `saveLessonProgress`, `getLessonProgress`.
- `getAllAppData`, `exportAppData`, `importAppData`, `clearAllLocalData`.

Storage write completion must be awaited before the UI shows a saved state or navigates to a result page. If IndexedDB is unavailable, session UI may continue in memory, but it must state that the record was not saved.

### 8.3 Data aggregation

- Weighted accuracy = sum(correct characters) / sum(total typed characters).
- Best WPM is derived from completed typing records only.
- Current WPM means most recent completed typing record WPM.
- Learning practice minutes include lesson/practice/test active time only.
- Game minutes are displayed separately.
- Weekly boundaries use the browser's local calendar/timezone.
- Empty charts and records must use explicit empty states, not dummy values.

## 9. Internationalization and input

- Stable locale codes: `en`, `ur`, `ar`, `es`, `fr`, `de`, `zh`, `ja`, `hi`, `pt`.
- Interface language and content language are stored separately.
- `document.documentElement.lang` and `.dir` update when interface language changes.
- Urdu and Arabic use RTL; others are LTR.
- Prefer logical CSS properties for mirroring; only mirror directional icons where appropriate.
- Use suitable fonts/fallbacks: Manrope/Inter for Latin, Noto Sans Arabic for Urdu/Arabic, Noto Sans Devanagari for Hindi, Noto Sans SC for Chinese, Noto Sans JP for Japanese.
- Use `compositionstart` / `compositionend` awareness for IME input.
- Do not enable a typing-content language/mode until the reviewed content pack exists.

## 10. Security and privacy requirements

- No authentication secrets or server tokens are required.
- Do not collect or store unnecessary personal information.
- Validate JSON import fields, value types, allowed enums, string lengths, and record IDs before any write transaction.
- Import must not partially replace data if validation fails.
- Clear-data removes only the app's namespaced localStorage keys and its own IndexedDB database.
- Do not expose raw user records to an external service.
- Avoid `dangerouslySetInnerHTML` for user-entered/imported text.
- Use dependency auditing and a committed lock file before release.

## 11. Static deployment requirements

The app can be hosted as static assets. The hosting provider must support SPA history fallback to `index.html`, HTTPS, correct MIME types for JavaScript/CSS/SVG, and cache headers that do not trap users on stale HTML after deployment. No API server is required. If ad scripts are later introduced, handle them as optional third-party integrations, distinct from application data storage.

## 12. Testing requirements

| Test layer | Minimum coverage |
|---|---|
| Unit | Typing formulas, timer pause accounting, weighted aggregates, achievements thresholds, data validation |
| Component | Navigation controls, forms, dialogs, empty/error states, language/direction changes |
| Integration | Save/load sessions, result refresh, export/import round-trip, clear-data boundaries |
| Game logic | Typed actions cause the correct world transition; pause freezes timers/world; restart resets scene; duplicate save prevention |
| Browser E2E | All 30 routes, first-use flow, practice, timed test, each game, settings, privacy actions |
| Responsive | 320, 390, 768, 1024, 1440 px representative widths |
| Accessibility | Keyboard-only, visible focus, screen reader labels, reduced motion, contrast, touch target review |
| Compatibility | Current stable Chromium, Firefox, Safari/WebKit where supported; WebGL-capable and WebGL-unavailable behavior |

## 13. Current implementation mapping and known release status

| Area | Current source / state | Release note |
|---|---|---|
| App routes and page components | `src/App.tsx` | Route/page code exists; verify each page's depth and direct refresh behavior |
| Game engine | `src/features/games/BabylonGameEngine.ts` | Shared procedural Babylon.js scene engine |
| Game HUD/lifecycle | `src/features/games/GameExperience.tsx` | React controls, timer, prompt flow, result save |
| Game and lesson content | `src/data/config.ts` | Seven game definitions and six English lesson records; curriculum expansion remains content work |
| Typing metrics | `src/services/typing.ts` | Shared calculator exists; validate all editing/IME/pause edge cases |
| Local persistence | `src/services/storage.ts` | localStorage + IndexedDB v1 stores and export/import functions |
| Audio | `src/services/audio.ts` | Optional synthesized ambient sound; external licensed audio not bundled |
| Localization | `src/data/config.ts` | Ten locale entries and key UI strings exist; complete translation is not yet done |
| Build | `package.json` | TypeScript/Vite scripts defined; clean dependency install/build/browser QA still required |

The project source has been syntax-transpiled, but dependency installation timed out in the authoring environment. A successful production build, live browser WebGL smoke test, real device tests, performance benchmark, and accessibility audit remain release gates. Do not infer a successful build from source files existing.

## 14. Technical definition of done

- `npm ci` or the documented clean install completes with lockfile.
- `npm run typecheck` passes.
- `npm run build` passes and produces static assets.
- All 30 routes work on direct entry and refresh.
- Seven games run in real Babylon.js scenes with working game-world response, pause/resume/restart/dispose, and saved results.
- Local data round-trips through export/import and is deleted only on explicit confirmed action.
- The complete QA matrix in Section 12 passes for supported browsers/devices.
