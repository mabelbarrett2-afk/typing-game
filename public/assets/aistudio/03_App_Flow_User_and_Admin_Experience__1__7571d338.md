# GlobalType Academy — App Flow (User and Admin Experience)

| Field | Value |
|---|---|
| Document | Application flow and experience map |
| Version | 1.0 |
| Status | Approved-scope flow specification |
| User role | Guest learner |
| Admin role | Not included in this release |

## 1. Roles and access model

### 1.1 Guest learner

The only in-product role is a guest learner. The learner can use the complete experience without signing in. A display name is optional and stored on the current device. Settings, practice history, test results, game results, achievements, and progress are local to the browser/device.

### 1.2 Admin/operator experience — explicitly out of scope

The approved product definition states:

- No admin panel.
- No admin login or elevated account.
- No user-management or moderation console.
- No remote lesson editor or translation CMS.
- No server dashboard or analytics console.

Therefore, there is **no admin route or admin journey** in this release. Content maintainers update lessons, translations, achievements, and game configuration as source-controlled project data before building/deploying the static website. This is an engineering/content workflow, not an admin user experience.

Do not add an Admin link, protected route, fake admin form, or hidden admin account to the application.

## 2. Navigation model

### 2.1 Primary navigation

- Dashboard
- Learn
- Practice
- Tests
- Games
- Progress
- Settings

Home is the public landing route. The desktop shell may use top navigation or the approved navigation rail. Mobile uses a compact menu/bottom navigation where appropriate. Active typing tests and game experiences use a focused layout that removes or reduces navigation so it does not obscure controls.

### 2.2 Global behavior

- Brand mark returns to Home.
- Dashboard remains the learner's central starting point after onboarding.
- Back actions return to the preceding meaningful screen where possible.
- Leaving a running test/game requires an explicit confirmation when it risks losing the active attempt.
- The app never requires login.
- Unknown route → Not Found recovery state → Dashboard.
- A result route with a missing/unknown ID displays “Result not available” and a return action.

## 3. First-time learner journey

```mermaid
flowchart TD
  A[Open Home /] --> B{Interface language saved?}
  B -- No --> C[Language Selection]
  B -- Yes --> D{Local onboarding complete?}
  C --> E[Confirm language]
  E --> F[Local Learner Setup]
  D -- No --> F
  D -- Yes --> G[Dashboard]
  F --> H[Optional display name and learning preference]
  H --> I[Save profile on this device]
  I --> G
  G --> J[Choose Lessons, Practice, Tests or Games]
```

Flow rules:
1. If no language has been confirmed, the learner sees Language Selection.
2. Learner Setup asks only for an optional display name and lightweight preferences.
3. Skip is valid. The app uses a neutral greeting if there is no display name.
4. Save the local profile and onboarding completion flag.
5. Navigate to Dashboard.
6. A returning learner goes directly to Dashboard or the selected entry point and can change preferences later in Settings.

## 4. Core learning journeys

### 4.1 Browse and complete a lesson

```mermaid
flowchart TD
  A[Dashboard] --> B[Typing Lessons Library]
  B --> C[Search or filter lessons]
  C --> D[Lesson Overview]
  D --> E[Review skill focus, level and estimated time]
  E --> F[Start lesson]
  F --> G[Typing activity using shared engine]
  G --> H{Step passed?}
  H -- No --> G
  H -- Yes --> I[Save lesson checkpoint]
  I --> J{More steps?}
  J -- Yes --> G
  J -- No --> K[Mark lesson complete]
  K --> L[Update Dashboard / Progress]
```

- Opening a lesson does not mark it completed.
- Lesson completion is based on configured learning steps/thresholds.
- Progress is checkpointed after a completed step.
- Lesson IDs must refer to real curriculum records.
- “Next lesson” must not point to a nonexistent item.

### 4.2 Free practice

```mermaid
flowchart TD
  A[Dashboard or Practice] --> B[Choose Words / Sentences / Paragraph]
  B --> C[Choose Easy / Medium / Hard]
  C --> D[Choose available content language and length]
  D --> E[Ready state]
  E --> F[Start typing]
  F --> G[Live correct / incorrect feedback and metrics]
  G --> H{Pause?}
  H -- Yes --> I[Paused state; freeze active timer]
  I --> F
  H -- No --> J{Target complete or learner ends?}
  J -- No --> G
  J -- Yes --> K[Save practice session]
  K --> L[Review result / choose another prompt]
```

- Practice uses the shared typing service.
- Paused time is excluded from active time.
- Open-ended practice may finish when the prompt ends or the learner explicitly ends the session.
- If a language content pack is unavailable, explain this and disable that combination rather than silently switching language.

### 4.3 Timed typing test

```mermaid
flowchart TD
  A[Tests] --> B[Select 1, 3, or 5 minutes]
  B --> C[Select Beginner / Standard / Advanced]
  C --> D[Select Words or Paragraph]
  D --> E[Review configuration]
  E --> F[Start Test]
  F --> G[Active timed typing]
  G --> H{Time reaches zero?}
  H -- No --> I{Pause or end?}
  I -- Pause --> J[Pause; freeze timer]
  J --> G
  I -- Continue --> G
  I -- End with confirmation --> K[Complete attempt]
  H -- Yes --> K
  K --> L[Persist session]
  L --> M[Typing Test Results]
  M --> N[Try Again / Dashboard / Practice]
```

The test timer starts on explicit Start. The screen is distraction-free and must not contain ads. The result record must be saved before result navigation.

## 5. Gaming Zone journeys

### 5.1 Game selection and shared lifecycle

```mermaid
flowchart TD
  A[Games Hub] --> B[Select one of seven games]
  B --> C[Load Babylon.js scene]
  C --> D{WebGL and scene ready?}
  D -- No --> E[Error fallback: Retry or Back to Games]
  D -- Yes --> F[Ready / instructions]
  F --> G[Start]
  G --> H[Active gameplay]
  H --> I{Pause requested?}
  I -- Yes --> J[Pause world and active timer]
  J --> K[Resume / Restart / Exit]
  K -- Resume --> H
  K -- Restart --> F
  K -- Exit --> A
  I -- No --> L{Complete, timeout or game-over?}
  L -- No --> H
  L -- Yes --> M[Freeze game world]
  M --> N[Save GameSessionRecord]
  N --> O[Game Results]
  O --> P[Play Again / Choose Another Game]
  P --> B
```

All games must have ready, active, paused, and completed/game-over states, plus pause/resume/restart/exit controls. Pause freezes the Babylon world and the active timer—not just a visual overlay. Completed results are saved before navigation.

### 5.2 Game-specific flows

**Typing Car Racing**
1. Show instructions, target word, race track, player car, and local rival.
2. Start a 120-second session or finish condition.
3. Correct prompts accelerate/progress the vehicle.
4. Accurate streaks charge Nitro; learner activates Nitro with a visible button.
5. End on configured finish/duration/manual completion; save actual simulated distance and race stats.

**Typing Subway Runner**
1. Show upcoming obstacle and next command.
2. Learner types LEFT, RIGHT, JUMP, SLIDE, or BOOST; mobile offers large touch controls.
3. Correct command triggers lane/action movement.
4. Incorrect or late action produces a visible configured penalty.
5. End on zero lives or session duration; save distance, obstacles, score, and typing metrics.

**Falling Words**
1. Spawn a manageable number of labelled 3D word targets.
2. Learner selects/types the target word.
3. Correct full word clears the matching object.
4. A word reaching danger line costs a life.
5. End on zero lives/session duration; save words cleared/missed and typing metrics.

**Typing Space Shooter**
1. Present labelled 3D enemies and a clear target lock.
2. Learner selects a target and types its word.
3. Correct word launches a projectile and clears/damages the target.
4. Enemy breach damages shields/lives.
5. End on zero lives/session duration; save waves, enemies, and typing metrics.

**Typing Adventure**
1. Load an original 3D environment and current objective.
2. Learner completes the prompt to open a gate, advance, or collect an item.
3. Show success/failure feedback and next objective.
4. Complete the stage/session and save objectives, items, score, and typing metrics.

**Typing Rhythm**
1. Show visible beat timing independent from audio.
2. Learner completes each prompt near its configured beat timestamp.
3. Rate Perfect/Good/Miss using central timing-window configuration.
4. Update combo and score; save timing accuracy, max combo, prompts hit/missed, and typing metrics.
5. Silent play remains possible.

**60-Second Typing Challenge**
1. Show text and explicit Start action.
2. Start exactly 60 active seconds on Start.
3. Learner types continuously; update progress and typing metrics.
4. Pause freezes countdown; Resume continues remaining seconds.
5. At zero, lock input, save result, and open Game Results.

## 6. Progress, analytics, and achievement flow

```mermaid
flowchart TD
  A[Completed lesson/practice/test/game] --> B[Persist local session]
  B --> C[Refresh local data provider]
  C --> D[Recalculate dashboard summaries]
  C --> E[Recalculate analytics]
  C --> F[Evaluate achievement definitions]
  C --> G[Update daily activity]
  D --> H[Dashboard / Progress]
  E --> I[Detailed Analytics]
  F --> J[Achievements & Rewards]
  G --> K[Daily Goals]
  B --> L[Personal Records & History]
```

Rules:
- Only completed and valid records contribute to completed-session summaries.
- Learning and game metrics remain separate.
- Accuracy aggregation is weighted by typed character count.
- Personal bests are derived from stored records, not manually typed values.
- Achievement awards must be deterministic and not duplicated for the same condition/session.
- First-use empty states guide the learner to a first lesson, practice, test, or game.

## 7. Settings, privacy, and data portability flows

### 7.1 Language and keyboard

Settings → Language & Keyboard → choose interface language → update `lang` and `dir` → separately choose available typing-content language → apply appropriate prompt direction and font → return to learning.

Example: Urdu interface + English content means the outer interface is RTL while the typing prompt/input remains LTR.

### 7.2 Accessibility and graphics

Settings → Accessibility & Game Graphics → change text size, high contrast, reduced motion, sound, music, or graphics quality → apply immediately or Save consistently → verify the actual UI/game behavior changes.

Do not show a setting as supported if it does not cause an observable behavior change.

### 7.3 Export/import/clear

```mermaid
flowchart TD
  A[Privacy & Local Data] --> B{Choose action}
  B -- Export --> C[Collect local profile/settings/history]
  C --> D[Generate versioned JSON download]
  B -- Import --> E[Select backup file]
  E --> F[Parse and validate entire payload]
  F --> G{Valid?}
  G -- No --> H[Show error; leave existing data unchanged]
  G -- Yes --> I[Show summary and merge/replace choice]
  I --> J[Write validated data transactionally]
  B -- Clear --> K[Explain impact and offer export]
  K --> L[Explicit destructive confirmation]
  L --> M[Delete only GlobalType Academy local data]
  M --> N[Return to first-use state]
```

## 8. Empty, loading, and error-state flows

| Situation | Required behavior |
|---|---|
| No profile | Neutral greeting and optional setup action |
| No lessons completed | Explain how to start the first lesson |
| No practice/test/game history | Offer a relevant activity; no fabricated numbers |
| No chart data | Use a clear empty chart state, not fake trends |
| Game bundle/scene loading | Show branded loading feedback and prevent double-start |
| WebGL unavailable | Explain that 3D cannot start in this browser/device; offer retry/help/back action |
| IndexedDB unavailable/full | Continue in memory where possible; clearly warn that activity could not be saved |
| Missing result ID | Explain result unavailable and link back to relevant hub |
| Invalid backup file | Reject it without changing existing data |
| Unknown route | Not Found state with Dashboard action |
| Browser storage cleared externally | Re-enter first-use state and explain local data may have been removed |

## 9. Route-to-screen map

| Route | Screen |
|---|---|
| `/` | Home / Landing |
| `/language` | Language Selection |
| `/welcome` | Local Learner Setup |
| `/dashboard` | Learner Dashboard |
| `/lessons` | Typing Lessons Library |
| `/lessons/:lessonId` | Lesson Overview |
| `/practice` | Typing Practice Workspace |
| `/tests` | Typing Test Setup |
| `/tests/active` | Active Typing Test |
| `/tests/results` | Typing Test Results |
| `/games` | Gaming Zone Hub |
| `/games/car-racing` | Typing Car Racing |
| `/games/subway-runner` | Typing Subway Runner |
| `/games/falling-words` | Falling Words |
| `/games/space-shooter` | Typing Space Shooter |
| `/games/adventure` | Typing Adventure |
| `/games/rhythm` | Typing Rhythm |
| `/games/60-second` | 60-Second Typing Challenge |
| `/games/results` | Game Results |
| `/progress` | Progress Overview |
| `/progress/analytics` | Detailed Analytics |
| `/achievements` | Achievements & Rewards |
| `/daily-goals` | Daily Goals & Challenges |
| `/history` | Personal Records & History |
| `/settings` | General Settings |
| `/settings/language` | Language & Keyboard Settings |
| `/settings/accessibility` | Accessibility & Game Graphics |
| `/help` | Help Center & FAQ |
| `/about` | About GlobalType Academy |
| `/privacy` | Privacy & Local Data |

## 10. Flow completion checklist

- [ ] First-time learner can skip optional profile name and still use the product.
- [ ] Returning learner is not forced through onboarding.
- [ ] All 30 routes are reachable and refresh correctly.
- [ ] Lesson progress is not marked complete merely by opening a lesson.
- [ ] Practice and tests use consistent typing metrics and pause logic.
- [ ] Each game has the common lifecycle and genuine world response.
- [ ] A game pause freezes the scene and timer.
- [ ] Game/test results persist before result screen navigation.
- [ ] Urdu/Arabic UI direction changes correctly and content direction is independent.
- [ ] Export/import/clear actions explain consequences and handle failure safely.
- [ ] No admin route, login flow, online leaderboard, multiplayer, or cloud-sync UI appears.
