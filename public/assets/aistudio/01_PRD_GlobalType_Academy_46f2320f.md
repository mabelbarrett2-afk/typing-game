# GlobalType Academy — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Product | GlobalType Academy |
| Document | Product Requirements Document |
| Version | 1.0 |
| Status | Baseline for implementation |
| Product type | Free, local-first typing education website with browser-based 3D typing games |
| Primary audience | Students, self-learners, beginner-to-advanced typists |
| Platforms | Desktop, tablet, mobile web |
| Source of truth | Approved Stitch master prompt, 30-screen export, design system, and functional implementation specification |

## 1. Executive summary

GlobalType Academy is a free international typing-learning platform. It combines structured typing lessons, open practice, timed typing tests, personal progress, achievements, daily goals, history, and a dedicated zone containing seven original browser-based 3D typing games.

The product is intentionally **guest-only and local-first**. A learner may optionally create a lightweight profile on the current device, but there is no account registration, login, password, remote profile, backend, cloud sync, online multiplayer, social profile, or online leaderboard in this release. Learner preferences and activity records remain in the browser's local storage systems.

The website uses the approved 30-screen Google Stitch design set. Desktop and mobile exports are responsive variants of the same 30 screens; they do not increase the product screen count. The approved visual identity combines calm, focused education pages with a more immersive dark 3D gaming experience.

## 2. Product vision and value

### 2.1 Vision

Make typing skills easier to learn and improve through a clear learning path, measurable personal progress, and original game-based practice—without requiring an account or sending learner progress to a server.

### 2.2 Learner value

- Learn keyboard control through sequenced lessons.
- Practise freely with immediate character-level feedback.
- Measure speed and accuracy through consistent timed tests.
- Reinforce skills through seven distinct typing games with real 3D gameplay.
- Understand improvement using trustworthy statistics derived from the learner's own saved sessions.
- Use the experience in one of ten interface languages, including Urdu and Arabic RTL layouts.
- Keep local control of personal settings and progress with export/import and clear-data tools.

## 3. Problem statement

Learners often need several separate tools for lessons, practice, typing tests, and motivating exercises. Progress metrics may be inconsistent, and many education services require accounts or online storage. GlobalType Academy consolidates these activities in one responsive browser application and makes local data storage the default.

## 4. Goals and measurable outcomes

### 4.1 Product goals

1. Deliver all 30 approved screens as connected, responsive routes.
2. Provide one shared typing calculation model across lessons, practice, tests, games, charts, and results.
3. Provide seven distinct playable game loops rendered in 3D by Babylon.js—not static illustrations presented as games.
4. Save profile settings and completed learning/game activity locally and restore them after refresh.
5. Derive dashboard, analytics, daily goals, achievements, and records from actual local data.
6. Support the ten approved interface locales and correctly switch the document direction for Urdu and Arabic.
7. Provide accessible keyboard and touch interactions, responsive layouts, and reduced-motion options.
8. Avoid unapproved online, account-based, administrative, and advertising functionality.

### 4.2 Success criteria

The release is acceptable when:

- All 30 route definitions load directly and refresh correctly.
- Desktop, tablet, and mobile layouts remain usable without unintended overflow.
- Typing metrics match the canonical formulas in every feature.
- Each of the seven games can be started, played, paused, resumed, restarted, completed, and exited; the completed game record is saved before the result screen opens.
- Local data survives reload and can be exported, validated on import, and cleared without touching unrelated browser data.
- Empty states do not show fabricated learner statistics.
- Ten language selections are available; a locale is not described as fully translated until all required UI copy has been reviewed.
- A production build and browser/device QA pass. Source presence alone is not proof of release readiness.

No external DAU, retention, leaderboard, or advertising KPI is defined because the approved release has no analytics backend or account system.

## 5. Target audience and use cases

### 5.1 Primary personas

**New learner**
- Has little or no typing experience.
- Needs simple setup, beginner lessons, visible finger/keyboard guidance where content exists, and encouraging feedback.

**Practising learner**
- Understands basic typing and wants short repeatable practice sessions.
- Needs selectable text modes/difficulty, accurate WPM and accuracy, and visible history.

**Advanced typist**
- Wants to improve speed, precision, and consistency.
- Needs advanced passages, timed tests, personal records, and detailed trends.

**Multilingual learner**
- Uses an interface language other than English or types in a non-Latin script.
- Needs independent interface/content language settings, correct script fonts, Unicode handling, IME support, and RTL when applicable.

**Mobile learner**
- Uses a phone or tablet.
- Needs mobile-recomposed layouts, large touch controls, and game interaction that does not assume a physical keyboard.

### 5.2 Access model and roles

| Role | Included | Permissions |
|---|---:|---|
| Guest learner | Yes | Uses the application, optionally stores a local display name, learns, practises, tests, plays, and manages local data |
| Admin/operator | No | No in-product admin panel, account, moderation console, remote content editor, or user-management tools |
| Content maintainer | Build-time only | Maintains lesson, translation, and game configuration files in source control; this is not an application role |

**Admin experience decision:** The source product definition explicitly excludes an admin panel. The “User and Admin Experience” document must therefore describe the admin/operator experience as **not applicable/out of scope**, rather than inventing an admin user or backend.

## 6. Product scope

### 6.1 In scope

- Public landing page and first-use flow.
- Ten interface-language choices: English, Urdu, Arabic, Spanish, French, German, Chinese, Japanese, Hindi, Portuguese.
- Optional local learner profile and preferences.
- Learner dashboard and structured lessons.
- Free typing practice in Words, Sentences, and Paragraph modes.
- Timed typing tests at 1, 3, and 5 minutes.
- Seven original 3D typing games.
- Game results, learning results, progress overview, detailed analytics, achievements, daily goals, records, and history.
- Settings, language/keyboard preferences, accessibility/graphics settings, help, about, privacy, export/import, and local-data clearing.
- Optional AdSense-ready reserved layout areas on selected non-game content screens, behind configuration and only after appropriate ad setup.

### 6.2 Explicitly out of scope

- Login, registration, passwords, email/phone verification, account recovery.
- Remote user profiles, server database, API backend, cloud backup or sync.
- Online multiplayer, friends, chat, social profiles, global/public leaderboards.
- Admin dashboard or remote content management.
- Paid subscriptions, in-app purchases, real-money rewards, or a coin economy.
- Fabricated testimonials, ratings, user counts, rankings, or learner statistics.
- Ads inside game experiences, on active typing tests, or near typing inputs/timers/critical controls.
- Copying third-party game characters, logos, levels, tracks, or branded assets.

## 7. Approved screen inventory

There are exactly 30 unique screens. Each has desktop and mobile design variants.

| # | Screen | Route | Primary outcome |
|---:|---|---|---|
| 01 | Home / Landing | `/` | Understand the product and start learning or explore games |
| 02 | Language Selection | `/language` | Select interface language and direction |
| 03 | Local Learner Setup | `/welcome` | Optionally set a local display name and learning preference |
| 04 | Learner Dashboard | `/dashboard` | View saved progress and continue an activity |
| 05 | Typing Lessons Library | `/lessons` | Browse and filter available lessons |
| 06 | Lesson Overview | `/lessons/:lessonId` | Review lesson details and start it |
| 07 | Typing Practice Workspace | `/practice` | Practise with live feedback |
| 08 | Typing Test Setup | `/tests` | Select duration, difficulty, and text mode |
| 09 | Active Typing Test | `/tests/active` | Complete a focused timed test |
| 10 | Typing Test Results | `/tests/results` | Review saved test metrics and next steps |
| 11 | Gaming Zone Hub | `/games` | Browse all seven games |
| 12 | Typing Car Racing | `/games/car-racing` | Play the 3D racing game |
| 13 | Typing Subway Runner | `/games/subway-runner` | Play the 3D lane runner |
| 14 | Falling Words | `/games/falling-words` | Clear falling word targets |
| 15 | Typing Space Shooter | `/games/space-shooter` | Type target words to fire at 3D enemies |
| 16 | Typing Adventure | `/games/adventure` | Complete typing objectives in a 3D adventure |
| 17 | Typing Rhythm | `/games/rhythm` | Match typing completion to visual beats |
| 18 | 60-Second Typing Challenge | `/games/60-second` | Type for exactly one minute |
| 19 | Game Results | `/games/results` | Review score, typing metrics, and game-specific stats |
| 20 | Progress Overview | `/progress` | Review learning and game activity summaries |
| 21 | Detailed Analytics | `/progress/analytics` | Inspect trends derived from saved records |
| 22 | Achievements & Rewards | `/achievements` | Review earned and locked achievements |
| 23 | Daily Goals & Challenges | `/daily-goals` | Track the configured local practice goal |
| 24 | Personal Records & History | `/history` | Filter and review saved sessions |
| 25 | General Settings | `/settings` | Manage local profile and general preferences |
| 26 | Language & Keyboard Settings | `/settings/language` | Change interface/content language and keyboard preferences |
| 27 | Accessibility & Game Graphics | `/settings/accessibility` | Manage visual, motion, sound, and quality settings |
| 28 | Help Center & FAQ | `/help` | Find guidance for the platform |
| 29 | About GlobalType Academy | `/about` | Understand the platform and its local-first model |
| 30 | Privacy & Local Data | `/privacy` | Export, import, and clear local data |

## 8. Functional requirements

### 8.1 Onboarding and profile

- **PRD-ONB-001:** On first use, guide the learner to language selection before learner setup when no confirmed language exists.
- **PRD-ONB-002:** Display name is optional; the product must work with an anonymous profile.
- **PRD-ONB-003:** Do not request email, phone number, password, address, age, or unnecessary personal data.
- **PRD-ONB-004:** Save profile and onboarding state on the current device.
- **PRD-ONB-005:** Returning learners must not be forced through onboarding again.

### 8.2 Lessons, practice, and tests

- **PRD-TYP-001:** Use one shared typing engine for comparison, timers, metrics, and session records.
- **PRD-TYP-002:** Support Words, Sentences, and Paragraph practice modes.
- **PRD-TYP-003:** Support Easy, Medium, and Hard practice difficulty.
- **PRD-TYP-004:** Timed tests support 1, 3, and 5 minutes; difficulty options are Beginner, Standard, and Advanced; test text modes are Words and Paragraph.
- **PRD-TYP-005:** Support ready, active, paused, and completed states. Paused time is excluded from active duration.
- **PRD-TYP-006:** Character status is communicated using text/shape as well as color.
- **PRD-TYP-007:** Backspace updates current correctness. Do not silently trim or auto-correct typed text.
- **PRD-TYP-008:** Support Unicode text and IME composition; do not score uncommitted composition text.
- **PRD-TYP-009:** Save completed records before navigating to result screens.
- **PRD-TYP-010:** Results show WPM, accuracy, correct/incorrect/total typed characters, active duration, mode, and difficulty where applicable.

Canonical formulas:

```text
WPM = (correct characters / 5) / active elapsed minutes
Accuracy = (correct characters / total typed characters) * 100
```

Guard zero values. Show WPM as 0 when no characters are correct; display accuracy consistently as 0% or an em dash when no characters have been entered. Store full precision and round only for display.

### 8.3 Seven 3D games

All games must support ready/instructions, active, paused, completed/game-over, results, restart, exit to Games, sound settings, desktop keyboard guidance, and suitable mobile touch input.

| Game | Core loop | Required game-specific outcomes |
|---|---|---|
| Typing Car Racing | Type prompts to accelerate on an original 3D track; accurate streaks charge Nitro; learner activates Nitro using a visible control | Score, simulated distance/laps or finish state, WPM, accuracy, duration, Nitro use |
| Typing Subway Runner | Type LEFT/RIGHT/JUMP/SLIDE/BOOST commands before obstacles; mobile may use action buttons | Distance, score, items, obstacles cleared/missed, lives, WPM, accuracy |
| Falling Words | Type a complete falling word to clear its matching target before it reaches danger line | Score, level, words cleared/missed, remaining lives, WPM, accuracy |
| Typing Space Shooter | Select/lock a labelled enemy and type its word to fire a projectile | Score, wave, enemies cleared/missed, shields/lives, WPM, accuracy |
| Typing Adventure | Complete a prompt to open a gate, collect an item, or complete an objective in original 3D stages | Stage, objectives, items, score, WPM, accuracy |
| Typing Rhythm | Complete prompts relative to a visual beat; use configurable Perfect/Good/Miss windows | Score, timing rating, max combo, prompts hit/missed, WPM, accuracy |
| 60-Second Typing Challenge | Type continuously for exactly 60 seconds | WPM, accuracy, correct/incorrect characters, score, completed duration |

Game score, distance, lives, level, combo, and collectible counts are game metrics—not WPM. Only display game-specific metrics when they are genuinely measured by the game session.

### 8.4 Progress and rewards

- **PRD-PROG-001:** Dashboard values must derive from persisted local records.
- **PRD-PROG-002:** Learning time and game time remain separate.
- **PRD-PROG-003:** Average accuracy is weighted by character counts: total correct / total typed.
- **PRD-PROG-004:** Weekly charts use the learner's local calendar; missing activity remains a gap/zero only where the chart definition calls for zero.
- **PRD-PROG-005:** Empty states must guide a first action and must not show fake metrics.
- **PRD-PROG-006:** Achievement definitions and thresholds are data-driven. Locked achievements are never shown as earned.
- **PRD-PROG-007:** If XP is implemented, awards must be defined centrally and protected against duplicate awards. XP is not a currency with monetary value.
- **PRD-PROG-008:** Daily practice goals support 5, 10, 15, and 20 minutes. Count active lesson/practice/test time only; do not count games or paused/idle time toward practice minutes.

### 8.5 Privacy and data portability

- **PRD-DATA-001:** Profile/settings are stored locally; session history and progress use IndexedDB.
- **PRD-DATA-002:** Export produces a versioned JSON backup with product name and export timestamp.
- **PRD-DATA-003:** Import validates the complete payload before changing stored data and explains merge/replace behavior.
- **PRD-DATA-004:** Clear local data requires explicit confirmation and removes only GlobalType Academy data.
- **PRD-DATA-005:** The interface must not claim cloud backup or synchronization.
- **PRD-DATA-006:** Storage failure must be communicated truthfully; in-memory continuation may be offered but must not be called saved.

### 8.6 Advertising

- **PRD-ADS-001:** AdSense-ready placeholders are optional and controlled by configuration.
- **PRD-ADS-002:** Suitable areas may include lower Home content, lesson library/detail, lower Dashboard, Progress, and Help where the approved design reserves space.
- **PRD-ADS-003:** Never render an ad inside a game, over the game canvas/HUD, on an active typing test, or beside/over typing inputs, timers, pause dialogs, or critical actions.
- **PRD-ADS-004:** No fake advertisement creatives. Until real ad configuration and applicable consent work exist, keep ads disabled or show only clearly labelled development placeholders.

## 9. Non-functional requirements

- **NFR-001 Responsive:** Support small mobile (320–374 px), mobile (375–767 px), tablet (768–1023 px), desktop (1024 px+); reference sizes 390×844 and 1440×900.
- **NFR-002 Usability:** No unintended horizontal overflow at 320 px.
- **NFR-003 Accessibility:** Keyboard focus, semantic controls, labels, adequate contrast, reduced motion, usable touch targets, and state cues not based on color alone.
- **NFR-004 Performance:** Lazy-load 3D game code; dispose scene resources on route exit; quality settings change actual rendering workload.
- **NFR-005 Reliability:** Handle WebGL failure, storage failure, malformed imports, missing result IDs, and unknown routes without blank pages.
- **NFR-006 Privacy:** No application server or third-party learner-data transfer is part of the approved design.
- **NFR-007 Originality:** Use original procedural assets or properly licensed media; do not copy branded game IP.
- **NFR-008 Consistency:** All features use the same metric definitions, route conventions, design tokens, and local data rules.

## 10. Internationalization requirements

Interface language and typing-content language are separate. The ten approved interface language codes are `en`, `ur`, `ar`, `es`, `fr`, `de`, `zh`, `ja`, `hi`, and `pt`. Urdu and Arabic are RTL; the other listed languages are LTR. The document `lang` and `dir` attributes must update dynamically. Typing prompts follow the selected content pack direction independently from interface direction. A locale is only “fully supported” after full UI translation review, font fallback review, long-string layout checks, and keyboard/IME tests.

## 11. Assumptions and open content dependencies

The architecture and route inventory are fixed. The following remain content/configuration work and cannot be fabricated:

- Reviewed complete UI translations for all ten languages.
- Reviewed typing content packs for each language/mode/difficulty.
- A complete lesson curriculum and clear lesson completion rules.
- Achievement IDs, descriptions, thresholds, and optional XP values.
- Balanced game difficulty, spawn rates, scoring, and game progression values.
- Original or correctly licensed audio assets; silent play remains supported.
- Ad account, placement, and consent requirements if advertising is enabled.
- Deployment-specific legal/privacy wording; do not invent a legal entity or contact address.

## 12. Release definition of done

The product is ready only when all 30 responsive routes, the shared typing engine, seven playable 3D games, local save/restore, import/export/clear, language/RTL behavior, accessibility controls, empty/error states, and the acceptance checklist in the implementation plan have passed. A static UI render or successful TypeScript syntax pass alone is not sufficient.
