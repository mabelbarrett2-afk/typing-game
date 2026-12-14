# GlobalType Academy — Implementation Plan

| Field | Value |
|---|---|
| Document | Implementation Plan |
| Version | 1.0 |
| Status | Delivery roadmap and acceptance baseline |
| Implementation style | Incremental, feature-based, testable releases |
| Product scope | 30 screens, shared typing system, seven 3D games, local-first data |

## 1. Delivery approach

Implement the application in dependency order. Preserve the approved Stitch UI and design tokens; build real behavior behind those screens rather than redesigning them. The platform must remain local-first with no login, backend, cloud sync, online leaderboard, multiplayer, or admin panel.

Each phase must end with a runnable checkpoint, documented known issues, and acceptance checks. Do not mark a feature complete because the route or visual mockup exists; it must pass its behavior tests.

## 2. Workstream overview

| Workstream | Main outcome | Depends on |
|---|---|---|
| A. Foundation | Stable Vite/React/TypeScript project, routes, design tokens | None |
| B. Shared UI and screens | All 30 responsive screen shells and navigation | A |
| C. Typing domain | Shared typing engine, lessons, practice, tests, metrics | A, B |
| D. 3D games | Shared Babylon engine and seven playable game loops | A, B, typing metric contract |
| E. Local data | IndexedDB/localStorage repositories, progress, import/export | A, C, D |
| F. Localization/accessibility | Ten UI locales, RTL, IME, accessible controls | B, C, D |
| G. QA and release | Automated tests, browser/device verification, deployment | A–F |

## 3. Phase 0 — Scope lock and repository baseline

### Tasks
- Confirm the approved 30-screen inventory and all 60 desktop/mobile HTML references.
- Keep original design system, asset folder, correction report, and Stitch prompts in the repository.
- Confirm product boundaries: guest learner only; no backend/admin/login/online features.
- Confirm Babylon.js as the single 3D engine.
- Commit package lock and pin the tested dependency graph.
- Add lint/typecheck/build scripts and environment/setup instructions.
- Set up issue tracking with requirement IDs from PRD and TRD.

### Deliverables
- Approved source ZIP retained under design references.
- Project README with install/build commands.
- Route and requirement traceability list.
- Dependency lockfile.

### Acceptance
- Fresh clone/install works on a supported development machine.
- `npm run typecheck` and `npm run build` run from a clean install.
- No new account/backend/admin functionality appears in scope.

## 4. Phase 1 — App shell, routes, and responsive UI

### Tasks
- Build React app shell and centralized React Router route definitions.
- Implement the 30 route components using the existing Stitch screens as visual references.
- Create shared buttons, cards, badges, inputs, navigation, modal/dialog, empty-state, loading, and error components.
- Implement desktop/mobile navigation, active states, back behavior, focused test/game layout, and not-found route.
- Connect supplied local artwork and design assets.
- Add responsive behavior for 320/390/tablet/desktop widths.
- Implement first-use language selection and optional local profile form UI.

### Deliverables
- All 30 routes render in a consistent shell.
- Navigation works on desktop and mobile.
- Visual parity review checklist per screen.
- Shared component library based on approved tokens.

### Acceptance
- Each route opens by direct URL and refresh.
- No placeholder button appears interactive without an action.
- No unintended horizontal page overflow at 320 px.
- Active typing/game screens do not have navigation covering controls.

## 5. Phase 2 — Typing engine, lessons, practice, and tests

### Tasks
- Implement one shared typing session state machine: ready, active, paused, completed.
- Implement correct/incorrect character comparison, caret/current position, backspace recomputation, and IME-safe input handling.
- Implement canonical WPM and accuracy formulas.
- Implement active-time timer that excludes paused intervals.
- Author/structure data-driven lesson definitions and completion rules.
- Implement Words/Sentences/Paragraph practice modes and Easy/Medium/Hard settings.
- Implement test setup with exact 1/3/5 minute durations, Beginner/Standard/Advanced difficulty, and Words/Paragraph text modes.
- Implement result records and save-before-navigation behavior.
- Add unit tests for formulas, timer, pause/resume, backspace, completion, and zero-value behavior.

### Deliverables
- Shared typing domain service.
- Lessons library/detail and completed lesson progress.
- Free practice workflow.
- Timed test setup, active test, and results.
- Initial reviewed English lesson/practice content pack.

### Acceptance
- WPM and accuracy match the canonical formulas.
- Paused time is excluded.
- Backspace updates current result metrics correctly.
- IME composition is not scored before commit.
- Completed records remain available after refresh.
- A lesson is not completed merely by opening it.

## 6. Phase 3 — Babylon.js game foundation and seven playable games

### Tasks
- Lazy-load Babylon.js only when a game route is opened.
- Build a shared engine adapter with canvas creation, scene lifecycle, camera, lighting, render loop, resizing, quality settings, reduced-motion behavior, pause, resume, and disposal.
- Build shared prompt/HUD/session adapters in React; preserve accessibility by keeping essential controls in HTML.
- Implement game state machine and one-shot completion save guard.
- Implement each game scene and connect typing input to a meaningful 3D world response.
- Add mobile touch controls to games whose controls are not practical through the native keyboard.
- Add silent-play support and optional sound/music controls.
- Configure game scoring, timings, spawn rates, lives, beat windows, and difficulty centrally.
- Add game-result persistence and game-specific stats.

### Game implementation checklist

| Game | 3D scene | Typed interaction | Acceptance focus |
|---|---|---|---|
| Car Racing | Track, cars, rival, scenery | Correct prompts accelerate; Nitro charges and activates | Actual simulated distance and Nitro use are measured; score is not substituted for distance |
| Subway Runner | 3 lanes, runner, obstacles | Lane/action commands or mobile touch controls | Lane, jump/slide/boost work; visible fair penalties; collision/life behavior verified |
| Falling Words | Floating labelled targets, danger line | Full word clears matching target | Selected word is clear; missed words cost lives; multiple targets behave correctly |
| Space Shooter | Ship, labelled enemies, projectiles | Target selection + word prompt | Projectile/target relationship is visible; enemy breach penalty works |
| Adventure | Path, gates, collectibles | Objective prompt unlocks/advances | Objective progression is real and measurable |
| Rhythm | 3D beat stage/rings | Prompt timed against beat timestamp | Configurable timing windows, visible beat, silent mode works |
| 60-Second | Animated environment | Continuous text/character input | Exactly 60 active seconds; pause/resume preserves remaining time |

### Deliverables
- Shared Babylon game engine.
- Seven separate game modes with actual gameplay loops.
- Common ready/active/paused/completed/results lifecycle.
- Mobile control affordances and WebGL failure fallback.

### Acceptance
- Every typed action changes the expected game world state.
- Pause stops timer, spawning, moving obstacles/enemies, scoring, and game progress.
- Resume continues the same attempt.
- Restart starts a clean attempt without overwriting previous completed records.
- Leaving a game disposes engine resources and event listeners.
- No game route contains advertising.

## 7. Phase 4 — Local data, progress, analytics, achievements, and privacy

### Tasks
- Finalize localStorage keys and IndexedDB v1 store contracts.
- Add repository/service layer and safe fallback messaging.
- Persist completed typing/game sessions and lesson checkpoints.
- Derive Dashboard, Progress, Analytics, History, and personal bests from real records.
- Implement weighted accuracy and separate learning/game time.
- Implement daily goals of 5, 10, 15, or 20 practice minutes; game time must be separate.
- Define data-driven achievement criteria and idempotent unlock behavior.
- Implement versioned JSON export, import validation, transaction writes, summary, and explicit merge/replace behavior.
- Implement confirmed clear-data behavior scoped only to GlobalType Academy storage.

### Deliverables
- Local data layer and schema documentation.
- Working dashboard/progress/analytics/history pages.
- Achievement and daily goal rules.
- Export/import/clear local data flow.

### Acceptance
- Data persists after reload.
- All displayed values derive from local records.
- Invalid import leaves existing data untouched.
- Valid import restores profile/settings/history.
- Clear-data affects only app-owned localStorage keys and IndexedDB.
- Save failure never shows a false saved confirmation.

## 8. Phase 5 — Localization, RTL, accessibility, and responsive hardening

### Tasks
- Complete reviewed UI dictionaries for all 10 locales.
- Complete typing content packs only for languages that have been authored and reviewed.
- Separate interface direction from content direction.
- Test Urdu and Arabic RTL in navigation, cards, forms, charts, dialogs, and typing prompt.
- Test Chinese/Japanese/Hindi IME composition and appropriate fonts.
- Remove remaining hard-coded visible UI strings from components.
- Implement/verify text size, high contrast, reduced motion, keyboard focus, sound/music, and actual graphics-quality differences.
- Review screen reader names/labels and keyboard-only use.
- Retest game control layouts on touch/mobile devices.

### Deliverables
- Completed locale dictionaries and language QA report.
- RTL and IME test report.
- Accessibility settings behavior report.
- Responsive review for 320, 390, 768, 1024, and 1440 px.

### Acceptance
- No language is marked complete with fallback English strings left in required UI copy.
- Urdu/Arabic layout direction and independent content direction are correct.
- Long translations do not overflow or clip.
- Accessibility controls cause real behavior changes.
- Keyboard-only and touch interaction complete core journeys.

## 9. Phase 6 — QA, deployment, and release readiness

### Tasks
- Run clean package install with committed lockfile.
- Run typecheck, production build, and static preview.
- Run all 30-route browser checks.
- Run end-to-end flows: onboarding, lesson, practice, test, all seven games, progress, settings, export/import/clear.
- Test browsers with and without WebGL.
- Test desktop/tablet/mobile devices and browser native keyboard behavior.
- Run accessibility checks and manual keyboard/screen-reader review.
- Profile game scene performance and memory disposal.
- Verify static hosting SPA fallback, HTTPS, cache policy, and asset MIME types.
- Confirm advertisements are disabled unless valid account/configuration and applicable consent implementation are approved.
- Publish release notes and known limitations.

### Deliverables
- Passing build and QA report.
- Deployment configuration.
- Release checklist and known-issue log.

### Acceptance
- All P0 blockers are closed.
- Definition of Done is met.
- No claim of full language support, high-detail game art, online sync, or admin functionality unless that capability is implemented and approved.

## 10. Priority model

| Priority | Meaning | Examples |
|---|---|---|
| P0 — Release blocker | Required for safe/core usage | Build passes, routes work, metrics correct, game loops playable, local saves truthful, data export/import/clear safe, no broken mobile controls |
| P1 — Required product quality | Required to meet approved experience | Full translations, robust empty/error states, analytics correctness, accessibility, quality settings, performance tuning |
| P2 — Future enhancement | Not in approved baseline | Higher-detail rigged 3D character art, additional lesson packs, additional languages beyond the ten, content authoring tooling, optional approved ad integration |

## 11. Current source status snapshot

This is an implementation snapshot, not a declaration of release completion.

| Area | Source currently present | Remaining verification/work |
|---|---|---|
| React + TypeScript + Vite | Yes | Clean install, typecheck and production build on release machine |
| 30 route/page definitions | Yes in `src/App.tsx` | Direct-refresh E2E and page-by-page functionality/visual parity |
| Stitch reference exports | Included in `public/design-reference/` | Visual QA against every responsive screen |
| Shared typing service | `src/services/typing.ts` | Edge-case/unit/IME tests and all content modes |
| Seven Babylon.js scenes | `src/features/games/BabylonGameEngine.ts` | Gameplay QA, collision/difficulty balance, browser/device performance |
| React game flow | `src/features/games/GameExperience.tsx` | QA of pause/finish/save races, mobile controls, each game-specific metric |
| Browser storage | `src/services/storage.ts` | Quota/blocked DB tests, migration tests, import atomicity and privacy review |
| Local analytics/progress | Page code in `src/App.tsx` and storage service | Validate all definitions with varied test data |
| Ten language selections | `src/data/config.ts` | Complete translated UI copy; currently translations are partial |
| Typing content | Six English lesson records and English prompt samples | Complete and review curriculum/content packs before claiming broader language support |
| Audio | Synthesized optional ambient sound | User testing and accessibility controls; no professional licensed track assets |
| Admin/backend | Not present by approved scope | Do not add in this release |

## 12. Release test matrix

| ID | Scenario | Expected result |
|---|---|---|
| QA-001 | Open every route directly | Correct page renders; refresh remains on route |
| QA-002 | First-time user skips display name | Dashboard works without a named profile |
| QA-003 | Complete a lesson | Progress is saved and lesson marked complete only after its rule passes |
| QA-004 | Practice with backspace | Live correctness and metrics update correctly |
| QA-005 | Pause/resume a timed test | Active duration excludes pause |
| QA-006 | Finish each supported test duration | Timer ends at selected duration and result persists |
| QA-007 | Play and pause every game | Scene and game timer freeze completely |
| QA-008 | Complete every game | Correct game-specific metrics and typing metrics persist |
| QA-009 | Restart a game | New attempt starts; previous completed record remains |
| QA-010 | WebGL unavailable | Clear fallback, retry/help/back controls; no false playable state |
| QA-011 | IndexedDB unavailable | Clear warning; no false saved indicator |
| QA-012 | Export then import | Valid export restores records and preferences |
| QA-013 | Invalid backup | No existing records are modified |
| QA-014 | Clear local data | Only application-owned keys/database are removed after confirmation |
| QA-015 | Switch to Urdu/Arabic | UI is RTL; English typing content remains independently LTR when selected |
| QA-016 | Use non-Latin IME | Composed characters are not scored prematurely |
| QA-017 | Enable reduced motion | Nonessential motion is reduced while gameplay remains usable |
| QA-018 | Use 320 px viewport | No unintended horizontal page overflow |
| QA-019 | Navigate away from a 3D game | Babylon resources/listeners are disposed; no continuing render loop |
| QA-020 | Inspect ad placement | No ads in game zone or active typing tests |

## 13. Risks and mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| Browser does not support WebGL or GPU resources are limited | 3D games cannot start or perform well | Capability detection, low-quality mode, clear fallback, profile on real devices |
| Package/dependency install fails | Build cannot be verified | Commit lockfile, CI install, pin compatible versions, document reproducible steps |
| Partial translations are presented as full language support | Confusing or inaccessible experience | Locale completeness checklist and review status per language/content pack |
| Typing metrics vary across features | Misleading learner feedback | Single shared calculator and tests against reference fixtures |
| Storage is cleared or quota is reached | Learner progress loss | Honest local-only disclosure, save status, export backup, failure messaging |
| Game logic and 3D scene become tightly coupled | Difficult maintenance and testing | Shared engine adapter; game rules/config separate from React UI |
| Mobile typing keyboard covers game controls | Unusable gameplay | HTML HUD layout tests, safe-area handling, touch alternatives |
| Accidental pause/exit/restart | Lost active attempt | Confirmation where destructive; save only completed session unless checkpoint support is added |

## 14. Definition of Done

A feature is done only when:
- It is connected to the correct route and shared components.
- It follows the approved visual design on desktop and mobile.
- Its real behavior is implemented; no inert primary control remains.
- Loading, empty, error, disabled, paused, and completed states are handled where relevant.
- Data is persisted/derived according to the local schema.
- Keyboard/touch/accessibility behavior is tested.
- Automated checks and manual acceptance tests pass.
- Known limitations are documented honestly.

The project as a whole is release-ready only after Phase 6 passes. Code generation, a screenshot, a syntax-only check, or an archive being created does not replace build and browser/device verification.
