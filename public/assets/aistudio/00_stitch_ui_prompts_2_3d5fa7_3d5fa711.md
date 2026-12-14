# GlobalType Academy — Google Stitch UI Prompts
**File:** `00_Stitch_UI_Prompts.md`  
**Workflow:** Website Builder Master Prompt v6  
**Purpose:** Design the complete GlobalType Academy website in Google Stitch before implementation.  
**Screen limit:** 30 unique screens maximum  
**Required variants:** Desktop and Mobile for every screen  
**Language launch set:** English, Urdu, Arabic, Spanish, French, German, Chinese, Japanese, Hindi, Portuguese  
**Product model:** Free typing education + typing games, with carefully placed Google AdSense-ready ad slots  
**Architecture decision:** No login, no backend, no online multiplayer, no online leaderboard. Save user progress locally.

---

# A. Project Overview

## A1. Product summary

GlobalType Academy is a free, international typing-learning platform for students and general learners. It combines structured typing lessons, free practice, timed typing tests, progress tracking, achievements, daily goals, and a dedicated 3D Typing Games Zone.

The experience must feel like a polished education product with an engaging gaming layer—not like a children’s arcade, not like a generic admin dashboard, and not like a template website.

## A2. Audience

- International students and self-learners.
- Beginners learning keyboard typing.
- Intermediate and advanced typists improving speed and accuracy.
- Users on desktop, tablet, and mobile devices.
- Users who may prefer a right-to-left language such as Urdu or Arabic.

## A3. Roles and access

- **Guest learner only:** No account creation, login, password, or cloud profile.
- A lightweight local profile can store a display name and preferences on the current device.
- No admin panel is included in this release because the product is local-only and has no backend.
- Do not show fake login, cloud-sync, online-ranking, or multiplayer controls.

## A4. Languages

Launch with exactly these 10 interface languages:
1. English
2. Urdu
3. Arabic
4. Spanish
5. French
6. German
7. Chinese
8. Japanese
9. Hindi
10. Portuguese

Language selector must clearly indicate text direction. Urdu and Arabic use RTL layouts. All other languages use LTR. Provide a language-ready layout that can accommodate longer translated labels without clipping. Use appropriate script fonts with readable UI sizing.

## A5. Product areas

- Public home and product introduction.
- Language selection and local learner setup.
- Learner dashboard.
- Typing lessons and lesson practice.
- Free typing practice.
- Timed typing tests and results.
- Gaming Zone with all seven games.
- Progress analytics, achievements, daily goals, and personal history.
- Settings, accessibility, help, about, and privacy preferences.

## A6. Confirmed technical/product constraints that affect UI

- Front-end target: React + TypeScript + Vite + Tailwind.
- UI is designed in Google Stitch first. The final Stitch export ZIP will be the visual source of truth for later implementation.
- No backend or Supabase in this release.
- No login or account system.
- Use local device storage concepts only. Small preferences and profile values can be stored locally; larger activity history can use browser local database storage.
- Do not design cloud sync, global leaderboards, online multiplayer, friend lists, public profiles, or server-managed accounts.
- Games use full 3D browser-based presentation. Show clear 3D game scenes and HUD layouts in the game screens.
- Game controls must work on keyboard and touch where suitable. Include pause, resume, restart, sound, and graphics-quality affordances.
- The seven games are:
  1. Typing Car Racing
  2. Typing Subway Runner
  3. Falling Words
  4. Typing Space Shooter
  5. Typing Adventure
  6. Typing Rhythm
  7. 60-Second Typing Challenge
- Use original visual concepts and generic assets. Do not copy third-party game characters, logos, maps, UI, or branded assets.
- Music and sound should be represented as original/royalty-free placeholders.
- AdSense-ready ad placeholders may appear on suitable non-game content pages. Never place ads over active typing input, gameplay controls, test timers, or critical actions.

---

# B. Global Design Direction

Apply this same design system to every screen and every batch. Do not redesign the visual language between batches.

## B1. Design concept

**Premium modern learning platform + immersive gaming layer.**

The education areas should feel focused, calm, clear, and trustworthy. The Gaming Zone should feel more energetic and immersive while retaining the same brand identity, typography, spacing logic, buttons, and component language.

Avoid:
- Cheap-looking neon overload.
- Excessive gradients on every card.
- Cartoonish children’s graphics.
- Dense dashboard clutter.
- Tiny text.
- Excessive glassmorphism.
- Unnecessary decorative charts.
- Fake social proof, fake user counts, or fake ratings.
- Fake backend-dependent features.

## B2. Color palette

Use these exact base colors consistently:

| Token | Hex | Usage |
|---|---|---|
| Brand Navy | `#101B3D` | Primary brand, dark navigation, strong headings |
| Deep Navy | `#0B1228` | Dark game backgrounds and immersive panels |
| Royal Blue | `#3157D5` | Primary actions, links, active states |
| Electric Cyan | `#26C6DA` | Game accents, focus highlights, secondary emphasis |
| Mint | `#35C99A` | Success, accuracy, completed lessons |
| Warm Amber | `#FFB547` | XP, coins, streaks, rewards |
| Soft Lavender | `#8B83F6` | Secondary game accent and selected data |
| Main Background | `#F5F7FC` | Main light page background |
| Surface | `#FFFFFF` | Cards, panels, dialogs |
| Border | `#E4E9F2` | Dividers, outlines, input borders |
| Main Text | `#18233F` | Primary text |
| Muted Text | `#68738A` | Secondary labels and helper text |
| Danger | `#E45B68` | Errors, lost life, destructive confirmation |
| Dark Surface | `#172344` | Dark cards and game HUD surfaces |

Use a restrained blue-led brand. Cyan, mint, amber, and lavender are accents, not competing primary colors. Ensure text contrast is accessible.

## B3. Typography

- Primary Latin UI font: **Inter** or **Manrope**.
- Headings: Manrope, semibold/bold.
- Body and controls: Inter, regular/medium.
- Urdu: use a readable Urdu-capable font such as Noto Sans Arabic or Noto Nastaliq Urdu where suitable; do not force Latin typography onto Urdu text.
- Arabic: use a readable Arabic-capable font such as Noto Sans Arabic.
- Chinese, Japanese, and Hindi must use script-capable fallbacks.
- Keep body text comfortably readable. Avoid overly small helper text.
- Use consistent heading scale and line-height.

## B4. Layout and spacing

- Use a consistent 8px spacing rhythm.
- Desktop content max-width: approximately 1200–1320px.
- Desktop navigation: compact top navigation or a clean left navigation rail where appropriate; avoid mixing navigation patterns arbitrarily.
- Mobile: compact top bar and bottom navigation for primary learner destinations where appropriate.
- Cards: 16–20px radius.
- Large feature panels: 20–24px radius.
- Inputs and buttons: 10–14px radius.
- Use subtle, soft shadows and clear borders.
- Keep generous whitespace and strong visual hierarchy.
- Use responsive grids that collapse naturally on mobile.
- Keep primary actions visible without excessive scrolling.

## B5. Buttons and controls

- Primary: royal blue filled button, white label, clear hover/focus/pressed states.
- Secondary: white or transparent button with border.
- Tertiary: text button with clear hover state.
- Destructive: danger color and confirmation for irreversible actions.
- Game actions may use cyan or amber accents while retaining consistent button geometry.
- All controls need visible focus states and disabled/loading states where relevant.
- Use clear labels; do not rely on icons alone for important actions.

## B6. Cards, panels, dialogs

- White cards on light pages with subtle border and soft shadow.
- Dark game cards use Deep Navy / Dark Surface with carefully controlled cyan/blue accents.
- Game cards should have strong artwork, game title, short description, difficulty or skill focus, and a clear Play action.
- Dialogs should be simple, accessible, and not cover essential context unnecessarily.
- Empty states should explain what to do next and provide a relevant action.

## B7. Icon and illustration style

- Use one consistent modern outline icon family (Lucide-like).
- Avoid mixing outline, filled, emoji, and 3D icons randomly.
- Use custom 3D-style game artwork for the seven games, with original generic designs.
- Keep education illustrations minimal and premium.
- Use clear visual indicators for WPM, accuracy, time, XP, coins, streak, and completion.

## B8. Motion and interaction feel

- Smooth, restrained transitions for cards, menus, tabs, and progress indicators.
- Game screens may use richer animated 3D scenes, but keep text and controls stable and readable.
- Provide reduced-motion-friendly states.
- Do not use motion that blocks typing or makes text hard to read.

## B9. Ad placement rules

Design optional, clearly bounded ad placeholders only on appropriate content pages:
- Home page lower content area.
- Lesson library or lesson detail below primary content.
- Dashboard lower section.
- Progress or help pages where layout allows.

Do **not** place ads:
- Inside typing input fields.
- Beside or over active test timers.
- Over game canvas or game controls.
- In pause dialogs or result-critical actions.
- In a way that resembles navigation or a primary button.

Label placeholders as “Advertisement” in the design only. Do not fabricate ad content.

## B10. Responsive requirements

For **every one of the 30 screens**, generate:
- A complete Desktop version (recommended reference viewport 1440 × 900).
- A complete Mobile version (recommended reference viewport 390 × 844).
- Tablet adaptation may be inferred from the responsive system, but Desktop and Mobile are mandatory.

Do not merely shrink the desktop design. Recompose mobile layouts:
- Stack cards and metrics.
- Keep key actions reachable.
- Use touch-friendly targets.
- Avoid horizontal overflow.
- Keep game HUD readable.
- Provide mobile game controls where keyboard-only interaction is unsuitable.
- Keep RTL behavior correct for Urdu and Arabic.

---

# C. Screen Inventory — 30 Screens Maximum

Create exactly these 30 unique screens. Each screen must have both Desktop and Mobile variants. Keep the screen names and route suggestions stable.

| # | Screen name | Suggested route | Main purpose | Batch |
|---:|---|---|---|---:|
| 01 | Home / Landing | `/` | Introduce GlobalType Academy and guide users to start | 1 |
| 02 | Language Selection | `/language` | Choose one of 10 interface languages | 1 |
| 03 | Local Learner Setup | `/welcome` | Optional local display name and learning preference setup | 1 |
| 04 | Learner Dashboard | `/dashboard` | Central learning overview and quick actions | 1 |
| 05 | Typing Lessons Library | `/lessons` | Browse structured lessons by level and topic | 1 |
| 06 | Lesson Overview | `/lessons/:lessonId` | Explain a lesson and start it | 2 |
| 07 | Typing Practice Workspace | `/practice` | Open-ended typing practice with live feedback | 2 |
| 08 | Typing Test Setup | `/tests` | Choose duration, difficulty, and text mode | 2 |
| 09 | Active Typing Test | `/tests/active` | Distraction-free timed typing test | 2 |
| 10 | Typing Test Results | `/tests/results` | Review WPM, accuracy, errors, and next steps | 2 |
| 11 | Gaming Zone Hub | `/games` | Browse and launch all seven games | 3 |
| 12 | Typing Car Racing | `/games/car-racing` | 3D typing-controlled racing game | 3 |
| 13 | Typing Subway Runner | `/games/subway-runner` | Original 3D three-lane typing runner | 3 |
| 14 | Falling Words | `/games/falling-words` | Type falling words before they reach the bottom | 3 |
| 15 | Typing Space Shooter | `/games/space-shooter` | Type enemy words to fire at targets | 3 |
| 16 | Typing Adventure | `/games/adventure` | Type to explore, unlock, collect, and overcome obstacles | 4 |
| 17 | Typing Rhythm | `/games/rhythm` | Beat-based typing with timing and combo feedback | 4 |
| 18 | 60-Second Typing Challenge | `/games/60-second` | Fast one-minute typing challenge | 4 |
| 19 | Game Results | `/games/results` | Show game score, typing metrics, rewards, and replay | 4 |
| 20 | Progress Overview | `/progress` | Show learner growth and summary metrics | 4 |
| 21 | Detailed Analytics | `/progress/analytics` | Show WPM, accuracy, practice time, and trends | 5 |
| 22 | Achievements & Rewards | `/achievements` | Show earned and locked achievements | 5 |
| 23 | Daily Goals & Challenges | `/daily-goals` | Show daily practice targets and missions | 5 |
| 24 | Personal Records & History | `/history` | Show local personal bests and recent activity | 5 |
| 25 | General Settings | `/settings` | Manage local preferences and reset options | 6 |
| 26 | Language & Keyboard Settings | `/settings/language` | Change UI language, layout direction, and keyboard preferences | 6 |
| 27 | Accessibility & Game Graphics | `/settings/accessibility` | Manage motion, contrast, sound, and graphics quality | 6 |
| 28 | Help Center & FAQ | `/help` | Explain how lessons, tests, games, and local saving work | 6 |
| 29 | About GlobalType Academy | `/about` | Explain the platform, mission, and free learning model | 6 |
| 30 | Privacy & Local Data | `/privacy` | Explain local storage and manage privacy preferences | 6 |

**Important:** These are 30 screens total, not 30 desktop plus 30 mobile screens. Each screen has two responsive variants of the same screen.

---

# D. Google Stitch Batch Prompts

## How to use these prompts

1. Start a new Google Stitch project named **GlobalType Academy**.
2. Paste the **Global Design Direction** from Section B into the project’s design context if Stitch supports a shared project context.
3. Generate Batch 1 first, then Batch 2, and continue in order.
4. Each batch contains five unique screens. Generate Desktop and Mobile variants for every screen.
5. Keep the same design system, components, typography, spacing, navigation, and visual identity across all batches.
6. If Stitch generates inconsistent screens, correct the existing screens using a targeted fix prompt instead of accepting a new unrelated design.
7. Use the exact screen names and suggested routes in Section C.
8. Export all screen UI code and assets together as one ZIP when all 30 screens are complete.

---

## Batch 1 — Brand, Entry, and Main Learning Shell
**Screens:** 01–05

### Copy-paste prompt for Google Stitch

Design Batch 1 of **GlobalType Academy**, a premium international typing education website. Create the following five unique screens, and create both Desktop (1440 × 900 reference) and Mobile (390 × 844 reference) variants for every screen:

1. Home / Landing (`/`)
2. Language Selection (`/language`)
3. Local Learner Setup (`/welcome`)
4. Learner Dashboard (`/dashboard`)
5. Typing Lessons Library (`/lessons`)

### Mandatory global design system

Use the GlobalType Academy design direction consistently:
- Premium modern education + gaming visual identity.
- Brand Navy `#101B3D`, Deep Navy `#0B1228`, Royal Blue `#3157D5`, Electric Cyan `#26C6DA`, Mint `#35C99A`, Warm Amber `#FFB547`, Soft Lavender `#8B83F6`.
- Main background `#F5F7FC`, white surfaces, border `#E4E9F2`, text `#18233F`, muted text `#68738A`.
- Inter or Manrope typography; script-capable fonts for all supported languages.
- 8px spacing rhythm, 16–20px card radius, subtle shadows, clean borders, premium whitespace.
- Consistent outline icon family and consistent button styles.
- Build responsive Desktop and Mobile layouts for each screen. Mobile must be intentionally recomposed, not merely scaled down.
- Include clear hover, active, focus, selected, disabled, and empty states where appropriate.
- Keep the product free. Use only subtle, clearly labeled “Advertisement” placeholder areas where suitable; never make ads look like navigation or actions.

### Shared navigation

Create a consistent site shell:
- Desktop: premium top navigation with GlobalType Academy logo/wordmark, links for Learn, Practice, Tests, Games, Progress, and a language/settings control.
- Mobile: compact header and a clear bottom navigation for the most important learner destinations (Home/Dashboard, Learn, Practice, Games, Progress). Secondary destinations can be reached through a More/settings entry.
- Use active navigation states consistently.
- The Home screen may use a lighter public landing header, but it must visually connect to the learner shell.
- No login, signup, admin, or cloud-sync buttons.

### Screen 01 — Home / Landing (`/`)

Purpose: Explain the product quickly and convert visitors into learners.

Desktop sections:
- Header with logo, navigation, language selector, and “Start Learning” primary CTA.
- Hero with headline such as “Build Typing Speed. Unlock Your Potential.” and concise supporting copy explaining free lessons, typing tests, and typing games.
- Hero visual: premium 3D-inspired keyboard/typing illustration with subtle game accents; do not make it childish.
- Primary CTA “Start Learning”; secondary CTA “Explore Games”.
- Three or four benefit cards: Learn Step by Step, Measure Your Speed, Play to Improve, Track Your Progress.
- Featured learning path preview.
- Featured Gaming Zone preview with original 3D game artwork tiles.
- Short “How it works” three-step section.
- Trustworthy free-learning statement. Do not invent user counts, testimonials, ratings, or awards.
- Footer with About, Help, Privacy, and language access.
- Optional ad placeholder only in a lower content area.

Mobile:
- Compact header, stacked hero, large CTA buttons, horizontally scrollable or stacked feature cards, compact game previews, footer.
- Keep hero copy and primary CTA visible early.

States:
- Default first visit.
- Language already selected.
- CTA hover/focus.
- Loading-free static presentation; do not fabricate a loading screen.

### Screen 02 — Language Selection (`/language`)

Purpose: Let the learner choose the interface language.

Show exactly these 10 choices:
English, Urdu, Arabic, Spanish, French, German, Chinese, Japanese, Hindi, Portuguese.

Requirements:
- Premium language-selection panel with clear language names in their native script where possible.
- Search/filter input.
- Selected language state with checkmark and clear focus ring.
- Show direction labels for RTL languages (Urdu and Arabic) and LTR languages.
- Primary action “Continue”.
- Secondary action “Use English”.
- Make clear that language can be changed later in Settings.
- Do not show flags as the only language identifier.
- Create an RTL preview state for Urdu or Arabic to demonstrate correct mirroring.
- Mobile: easy-to-tap list/grid with no cramped two-column text.

### Screen 03 — Local Learner Setup (`/welcome`)

Purpose: Optional lightweight setup without account creation.

Include:
- Friendly welcome heading.
- Optional display-name field with helper text: “Your name stays on this device.”
- Skill level selection: Beginner, Intermediate, Advanced.
- Optional daily practice goal: 5, 10, 15, or 20 minutes.
- Clear “Continue to Dashboard” CTA.
- “Skip for now” secondary action.
- Privacy reassurance: no account required; progress is saved on this device.
- Do not request email, phone, password, date of birth, or personal data.
- Show sensible defaults if user skips.

Mobile: single-column, large input and selection controls.

### Screen 04 — Learner Dashboard (`/dashboard`)

Purpose: Central starting point for returning learners.

Include:
- Greeting using optional local display name, with a generic fallback.
- Compact summary cards: current WPM, accuracy, practice time, XP/coins, and current streak. Use neutral sample placeholders only, clearly illustrative—not fake real-user claims.
- Main “Continue Learning” card with next lesson or “Start a lesson” empty state.
- Quick actions: Start Practice, Take a Test, Play a Game.
- Weekly activity mini chart with empty state for a new learner.
- Daily goal progress.
- Recommended next step card.
- Recently played games/lessons section with a proper first-use empty state.
- Optional lower-page ad placeholder, visually separated from learning controls.
- Do not include online leaderboard, friends, social feed, cloud sync, or account avatar implying a server profile.

Mobile: metrics become a compact swipeable row or stacked cards; quick actions remain prominent; charts simplify.

### Screen 05 — Typing Lessons Library (`/lessons`)

Purpose: Browse structured lessons.

Include:
- Page title and short description.
- Search lessons field.
- Filter chips/tabs: All, Beginner, Intermediate, Advanced.
- Category groups such as Home Row, Top Row, Bottom Row, Capital Letters, Numbers, Punctuation, Common Words, Sentences.
- Lesson cards with title, short skill description, level, estimated duration, completion indicator, and “Open Lesson” action.
- Clear locked/unlocked treatment only if a real learning sequence requires it; do not use fake paywalls.
- First-time empty state and no-results search state.
- Optional ad placeholder only after a content group, never between search and lesson actions.

Mobile: filters become horizontally scrollable; cards stack; search remains easy to reach.

### Batch 1 consistency checks

- Keep logo, navigation, card style, buttons, and typography consistent.
- All five screens must have Desktop and Mobile variants.
- Ensure the language list has exactly 10 entries.
- No login or backend-dependent UI.
- Do not add extra screens beyond the five specified.

---

## Batch 2 — Lessons, Practice, and Typing Tests
**Screens:** 06–10

### Copy-paste prompt for Google Stitch

Continue the existing **GlobalType Academy** Stitch project. Do not create a new brand or redesign the global system. Design these five screens with both Desktop (1440 × 900) and Mobile (390 × 844) variants:

6. Lesson Overview (`/lessons/:lessonId`)
7. Typing Practice Workspace (`/practice`)
8. Typing Test Setup (`/tests`)
9. Active Typing Test (`/tests/active`)
10. Typing Test Results (`/tests/results`)

### Reuse the existing design system exactly

Use Brand Navy `#101B3D`, Royal Blue `#3157D5`, Electric Cyan `#26C6DA`, Mint `#35C99A`, Warm Amber `#FFB547`, light background `#F5F7FC`, white cards, `#E4E9F2` borders, and the typography, spacing, radii, shadows, and navigation established in Batch 1.

Keep the same desktop top navigation and mobile bottom navigation. Keep all controls consistent. The typing experience must be calm, focused, and readable.

### Screen 06 — Lesson Overview (`/lessons/:lessonId`)

Include:
- Breadcrumb: Learn / Lessons / Current Lesson.
- Lesson title, level, estimated duration, and concise learning objective.
- Skill preview: keys/letters/words covered in the lesson.
- Small keyboard visualization highlighting the relevant keys.
- Lesson steps or progression preview.
- “Start Lesson” primary CTA.
- “Back to Lessons” secondary action.
- Completion status if already completed.
- Related next lesson card.
- Optional advertisement placeholder below the main lesson content, not near the CTA.

Mobile: stack the keyboard visualization and lesson details; keep Start Lesson easy to reach.

### Screen 07 — Typing Practice Workspace (`/practice`)

Purpose: Open-ended practice with live typing feedback.

Include:
- Focused practice layout with a large readable prompt/text area.
- Prominent typing input area with visible caret/focus state.
- Live WPM, accuracy, correct characters, errors, and elapsed time.
- Practice mode selector: Words, Sentences, Paragraph.
- Difficulty selector: Easy, Medium, Hard.
- Text length selector or target selector.
- Start/Pause/Restart controls.
- Clear instructions for keyboard input.
- Results summary when a practice session ends.
- Error highlighting that is readable and not visually noisy.
- Keyboard shortcuts hint where useful.
- No ad inside or adjacent to the typing input area.

Mobile:
- Use a simplified, touch-friendly layout.
- Keep text and input readable without horizontal scrolling.
- Show metrics in a compact row.
- Do not force a virtual keyboard mockup to consume the screen.

### Screen 08 — Typing Test Setup (`/tests`)

Include:
- Page heading and explanation.
- Duration options: 1 minute, 3 minutes, 5 minutes.
- Difficulty/text type options: Beginner, Standard, Advanced.
- Text mode: Words or Paragraph.
- Optional language selector using the currently supported interface/content languages where appropriate.
- Clear summary of selected test settings.
- Primary CTA “Start Test”.
- Secondary CTA “Practice First”.
- Explain that results are stored locally on this device.
- No account or online ranking promise.

Mobile: use stacked option cards or segmented controls, with Start Test prominent.

### Screen 09 — Active Typing Test (`/tests/active`)

Purpose: A distraction-free, timed test.

Include:
- Large countdown timer with clear visual hierarchy.
- Current WPM and accuracy indicators, but keep timer and typing task primary.
- Large prompt text with correct/incorrect character feedback.
- Large focused typing input.
- Progress indicator for remaining time or text.
- Pause and end-test actions with confirmation where needed.
- Keyboard focus state and accessible instructions.
- Test mode and difficulty labels.
- On completion, transition to results.
- Absolutely no ads, navigation clutter, unrelated cards, or promotional banners inside this screen.

Mobile:
- Timer at top.
- Compact metrics.
- Prompt and input in a single-column layout.
- Touch-friendly pause/end controls.
- Prevent accidental navigation and horizontal overflow.

### Screen 10 — Typing Test Results (`/tests/results`)

Include:
- Clear completion state and test summary.
- WPM as the primary result.
- Accuracy, correct characters, incorrect characters, total characters, and duration.
- A simple visual comparison of speed and accuracy; avoid misleading charts.
- Personal best indicator only if a local record exists.
- “Try Again”, “Practice Weak Keys”, and “Back to Dashboard” actions.
- Short, constructive feedback based on performance; avoid exaggerated praise.
- Local-save indicator.
- Optional lower-page ad placeholder only after results and primary actions.

Mobile: result metrics in compact cards; actions stack vertically.

### Calculation consistency notes for labels

Use these definitions in supporting UI labels/tooltips:
- WPM = (correct characters ÷ 5) ÷ elapsed minutes.
- Accuracy = correct characters ÷ total typed characters × 100.
Do not show conflicting definitions in different screens.

### Batch 2 consistency checks

- Typing input is the visual priority on practice and active test screens.
- The active test is ad-free.
- Provide empty, paused, active, completed, and error-feedback states where relevant.
- All five screens have Desktop and Mobile variants.
- Do not add extra screens.

---

## Batch 3 — Gaming Zone Hub and First Four Games
**Screens:** 11–15

### Copy-paste prompt for Google Stitch

Continue the existing GlobalType Academy design. Create five screens with Desktop (1440 × 900) and Mobile (390 × 844) variants:

11. Gaming Zone Hub (`/games`)
12. Typing Car Racing (`/games/car-racing`)
13. Typing Subway Runner (`/games/subway-runner`)
14. Falling Words (`/games/falling-words`)
15. Typing Space Shooter (`/games/space-shooter`)

### Global visual direction

Keep the same brand identity and component system, but allow the Gaming Zone to use a deeper, more immersive presentation:
- Deep Navy `#0B1228` and Dark Surface `#172344` for game canvases and HUD panels.
- Royal Blue `#3157D5`, Electric Cyan `#26C6DA`, Mint `#35C99A`, Warm Amber `#FFB547`, and Soft Lavender `#8B83F6` as controlled game accents.
- Premium 3D game artwork, clean typography, readable HUD, subtle glow only for important interactive states.
- Do not imitate any specific commercial game’s branding, characters, maps, icons, or exact interface.
- Use original generic 3D environments and placeholder characters/vehicles.
- The 3D scene must not make typing prompts or HUD controls hard to read.
- Every game screen must include a pre-game/ready state and an in-game state in the same screen design, plus a pause overlay state.
- Include a responsive mobile layout with touch controls where needed.
- Provide a low/medium/high graphics setting access point or a clear route to settings.
- No ads inside game screens.

### Shared game HUD system

Use a consistent structure across all seven games:
- Top: game title, back-to-games action, sound toggle, pause button.
- Main: 3D game scene or game playfield.
- Typing task: highly readable, high-contrast word/command prompt.
- HUD metrics: score, WPM or typing speed, accuracy, combo/streak, time/lives as appropriate.
- Pause overlay: Resume, Restart, Exit to Games.
- End state leads to the shared Game Results screen.
- Show keyboard controls on desktop and touch controls on mobile.
- Do not require a physical keyboard on mobile; provide appropriate on-screen controls or simplified touch interaction.

### Screen 11 — Gaming Zone Hub (`/games`)

Include:
- Title “Gaming Zone” and subtitle explaining that typing skills power the games.
- Featured 3D game banner with “Play Featured Game”.
- Seven game cards:
  1. Typing Car Racing
  2. Typing Subway Runner
  3. Falling Words
  4. Typing Space Shooter
  5. Typing Adventure
  6. Typing Rhythm
  7. 60-Second Typing Challenge
- Each card includes original game artwork, short description, skill focus, difficulty label, and Play action.
- Filters: All Games, Speed, Accuracy, Reflexes, Challenge.
- Small local stats summary: games played, best score, total game time, XP earned; use first-time empty state.
- A short note: scores and progress stay on this device.
- No global leaderboard, multiplayer, or online player counts.

Mobile: featured banner stacks; game cards form a single-column or compact two-column layout without cramped text.

### Screen 12 — Typing Car Racing (`/games/car-racing`)

Create an original 3D arcade racing scene:
- 3D road/track with a generic customizable car, distant scenery, and simple AI rival vehicles.
- No recognizable branded cars, real racing logos, or copied track designs.
- Typing prompt displays a word or short phrase to type to accelerate.
- Correct typing increases acceleration; accuracy affects performance.
- Nitro meter can fill through accurate typing and be activated with a clear command/button.
- HUD: position, speed, lap/progress, score, WPM, accuracy, nitro.
- Ready state: short controls guide and “Start Race”.
- In-game state: road scene remains visually clear; prompt remains central and readable.
- Pause overlay with Resume, Restart Race, Exit.
- Desktop: keyboard-first controls.
- Mobile: large touch-friendly typing/command panel and simplified driving controls.
- Keep the 3D view performant and uncluttered.

### Screen 13 — Typing Subway Runner (`/games/subway-runner`)

Create an original 3D three-lane endless runner:
- Generic runner character, original city/parkour environment, obstacles, coins, and lane-based movement.
- Do not use Subway Surfers characters, logo, exact map, or copied assets.
- Typing commands trigger actions such as LEFT, RIGHT, JUMP, SLIDE, and BOOST.
- Show the next command prominently before the obstacle.
- HUD: distance, score, coins, combo, WPM, accuracy, lives/attempts.
- Ready/tutorial state explains command typing.
- In-game scene with readable command prompts and clear lane/obstacle visibility.
- Pause overlay and restart state.
- Mobile: touch-friendly command/action controls and readable prompt area.

### Screen 14 — Falling Words (`/games/falling-words`)

Create a polished 3D-inspired playfield with words descending toward a bottom danger line:
- Words appear at different vertical positions and fall at controlled speeds.
- User types a displayed word to clear it before it reaches the bottom.
- HUD: score, remaining lives, combo, WPM, accuracy, level.
- Highlight the currently targeted word.
- Correct word clears with a satisfying visual effect; missed word reduces a life.
- Ready state with “Start Game”.
- In-game state with multiple falling words, but never overcrowd the typing area.
- Pause overlay, game-over state, and retry action.
- Mobile: stack metrics above the playfield; ensure the target input remains usable.

### Screen 15 — Typing Space Shooter (`/games/space-shooter`)

Create an original 3D space-shooter environment:
- Generic spaceship, distant planets/stars, and original enemy shapes.
- Each enemy displays a word; typing the word targets/fires at that enemy.
- Use a clear target lock indicator.
- HUD: score, shields/lives, wave, combo, WPM, accuracy.
- Ready state with short instructions and Start.
- In-game scene with clear enemy-word labels and a focused typing prompt.
- Visual laser/fire effects should be restrained and not obscure text.
- Pause overlay and retry state.
- Mobile: simplified touch targeting plus typing input; do not make tiny word labels.

### Batch 3 consistency checks

- All seven games must eventually appear in the hub.
- First four game screens must share one HUD language.
- Use original art only.
- No ads in any game.
- All five screens have Desktop and Mobile variants.

---

## Batch 4 — Remaining Games, Game Results, and Progress Overview
**Screens:** 16–20

### Copy-paste prompt for Google Stitch

Continue the existing GlobalType Academy project. Reuse the same premium education + 3D gaming design system and the game HUD created in Batch 3. Create these five screens with Desktop (1440 × 900) and Mobile (390 × 844) variants:

16. Typing Adventure (`/games/adventure`)
17. Typing Rhythm (`/games/rhythm`)
18. 60-Second Typing Challenge (`/games/60-second`)
19. Game Results (`/games/results`)
20. Progress Overview (`/progress`)

### Screen 16 — Typing Adventure (`/games/adventure`)

Create an original 3D exploration/adventure game:
- Generic explorer character in an original fantasy/ancient-world environment.
- Typing words or short commands opens doors, activates bridges, defeats generic obstacles/enemies, and collects treasure.
- Show the current objective and a clear typing prompt.
- HUD: level/area, score, collected items, health/energy, WPM, accuracy.
- Ready/tutorial state explains how typing controls actions.
- In-game state with 3D environment, objective marker, and readable prompt.
- Pause overlay: Resume, Restart Area, Exit to Games.
- Use original generic visual assets; no copyrighted characters or franchise styling.
- Mobile: simplify scene composition and provide touch-friendly interaction.

### Screen 17 — Typing Rhythm (`/games/rhythm`)

Create a premium rhythm-typing experience:
- Abstract original music stage with moving beat markers and a clear typing lane.
- Words/letters appear in time with beats; typing in rhythm increases combo.
- Use original/royalty-free music placeholders only; do not reference copyrighted songs or artists.
- HUD: score, timing accuracy, combo, WPM, song/stage duration.
- Music/stage selection panel with generic tracks such as “Pulse”, “Focus”, and “Momentum”.
- Ready state with sound check and Start.
- In-game state with beat timing indicators and a readable word prompt.
- Pause overlay and retry.
- Include sound toggle and note that sound can be disabled.
- Mobile: larger timing lane and accessible touch/typing controls.

### Screen 18 — 60-Second Typing Challenge (`/games/60-second`)

Create a high-energy but clean one-minute challenge:
- Large 60-second countdown.
- Prompt text and typing input are the main focus.
- Live WPM, accuracy, score, combo, and time remaining.
- Progress ring or timeline.
- Start, pause, and restart controls.
- At completion, show a compact summary preview and link to shared Game Results.
- No ad, no distracting animation, no clutter near the typing field.
- Mobile: timer and metrics compact at top, large prompt/input, touch-friendly controls.

### Screen 19 — Game Results (`/games/results`)

Shared results screen for all seven games.

Include:
- Game name and clear completion state.
- Main score and game-specific result.
- WPM, accuracy, correct/incorrect typed characters, combo or streak, duration.
- XP and coins earned, if applicable.
- Personal best marker only when a local best exists.
- Skill insight such as “Your accuracy was strongest” or “Try slowing down to improve precision”, based on actual displayed metrics; avoid unsupported claims.
- Actions: Play Again, Choose Another Game, View Progress.
- Local-save confirmation/indicator.
- Responsive layout that accommodates game-specific metrics without breaking.

### Screen 20 — Progress Overview (`/progress`)

Include:
- Page title and short explanation that progress is saved locally.
- Summary cards: current WPM, average accuracy, total practice time, lessons completed, games played, XP.
- Weekly activity chart with empty state for new users.
- WPM and accuracy trend preview.
- Learning progress by category.
- Recent achievements preview.
- “Continue Learning” and “Play a Game” actions.
- Clear first-time state with instructions for generating data by practicing.
- Do not invent cloud comparisons or online rankings.
- Optional ad placeholder at the lower page only.

Mobile: metrics stack or swipe horizontally; charts simplify and remain readable.

### Batch 4 consistency checks

- The remaining three games must match Batch 3 game HUD.
- Game Results must support all seven games.
- Progress Overview must clearly distinguish typing practice from game activity.
- No ads inside game screens or active challenge.
- All five screens have Desktop and Mobile variants.

---

## Batch 5 — Analytics, Achievements, Goals, and History
**Screens:** 21–24

### Copy-paste prompt for Google Stitch

Continue the existing GlobalType Academy project. Reuse its established typography, colors, navigation, cards, charts, buttons, and responsive rules. Create these four screens with Desktop (1440 × 900) and Mobile (390 × 844) variants:

21. Detailed Analytics (`/progress/analytics`)
22. Achievements & Rewards (`/achievements`)
23. Daily Goals & Challenges (`/daily-goals`)
24. Personal Records & History (`/history`)

This is intentionally a four-screen batch. Do not invent an extra screen; keep the total website inventory at exactly 30.

### Screen 21 — Detailed Analytics (`/progress/analytics`)

Include:
- Page heading and date-range selector: 7 days, 30 days, All Time.
- WPM trend chart.
- Accuracy trend chart.
- Practice time by day.
- Lesson completion breakdown.
- Game activity breakdown.
- Most improved typing category or weak-key insights, only when enough local data exists.
- Clear empty states for new users with “Start a practice session” CTA.
- Tooltips/labels for chart values.
- Do not create fake data that appears to be actual learner history; use clearly illustrative placeholders in the design preview.
- Mobile charts must simplify, stack, and remain legible.

### Screen 22 — Achievements & Rewards (`/achievements`)

Include:
- XP and coin balance summary.
- Achievement categories: Learning, Accuracy, Speed, Consistency, Gaming.
- Earned and locked achievement cards.
- Each card includes icon, title, requirement, progress, and earned state.
- Example achievement concepts: First Practice, Accuracy Builder, Speed Starter, Seven-Day Learner, Game Explorer.
- Do not claim an achievement is earned unless shown as a sample state.
- Reward details panel or dialog.
- Local-only progress note.
- Mobile: category filters horizontally scroll; cards stack cleanly.

### Screen 23 — Daily Goals & Challenges (`/daily-goals`)

Include:
- Today’s practice goal with progress ring/bar.
- Goal options that can be configured in Settings: 5, 10, 15, 20 minutes.
- Daily missions such as complete one lesson, practice for five minutes, or play one game.
- Progress and completion states.
- Streak indicator based on local activity only.
- Gentle reminder copy; no push notification promises.
- “Start Practice” and “Play a Game” CTAs.
- First-use state before any activity.
- Mobile: clear vertical layout with prominent daily goal.

### Screen 24 — Personal Records & History (`/history`)

Include:
- Personal best cards: highest WPM, best accuracy, longest practice session, highest game score.
- Tabs/filters: All Activity, Lessons, Practice, Tests, Games.
- Chronological local activity list with date, activity type, duration, and key result.
- Search/filter by activity type where appropriate.
- Empty state for new users.
- “Clear History” action with a confirmation dialog explaining that local history will be deleted from this device.
- Do not show global ranking or other people’s scores.
- Mobile: compact activity cards instead of a wide table.

### Batch 5 consistency checks

- Analytics and history must communicate local-only data.
- Avoid fake claims, fake rankings, and misleading charts.
- Make empty states useful.
- All four screens have Desktop and Mobile variants.
- Do not exceed the 30-screen inventory.

---

## Batch 6 — Settings, Accessibility, Help, About, and Privacy
**Screens:** 25–30

### Copy-paste prompt for Google Stitch

Finish the GlobalType Academy design system. Create the final six screens with Desktop (1440 × 900) and Mobile (390 × 844) variants:

25. General Settings (`/settings`)
26. Language & Keyboard Settings (`/settings/language`)
27. Accessibility & Game Graphics (`/settings/accessibility`)
28. Help Center & FAQ (`/help`)
29. About GlobalType Academy (`/about`)
30. Privacy & Local Data (`/privacy`)

### Screen 25 — General Settings (`/settings`)

Include:
- Settings page with grouped sections.
- Learner display name (optional local value).
- Daily practice goal selector: 5, 10, 15, 20 minutes.
- Sound preference.
- Theme preference: Light, Dark, System (if supported by the visual system).
- Default practice mode.
- Data management section with export local progress and clear local data actions.
- Clear warning/confirmation before destructive reset.
- Explain that preferences are stored on this device.
- No password, email, account, cloud-sync, or billing controls.

### Screen 26 — Language & Keyboard Settings (`/settings/language`)

Include:
- Interface language selector with exactly 10 languages: English, Urdu, Arabic, Spanish, French, German, Chinese, Japanese, Hindi, Portuguese.
- Show current language and text direction.
- RTL preview option for Urdu/Arabic.
- Keyboard layout preference where relevant (e.g. QWERTY and other available layouts as UI choices; do not claim unsupported hardware detection).
- Practice content language selection if supported.
- Font readability preview.
- Save/apply action and clear selected state.
- Mobile: ensure long native-language labels wrap cleanly.

### Screen 27 — Accessibility & Game Graphics (`/settings/accessibility`)

Include:
- Text size: Standard / Large.
- High contrast toggle.
- Reduced motion toggle.
- Sound effects toggle.
- Music toggle.
- Game graphics quality: Low / Medium / High.
- Performance helper text explaining that Low may improve performance on older devices.
- Keyboard focus visibility option if applicable.
- Preview panel showing contrast/text-size effects.
- Do not promise settings that cannot be represented or implemented.
- Mobile controls must be touch-friendly.

### Screen 28 — Help Center & FAQ (`/help`)

Include:
- Help heading and short supportive copy.
- Search help articles.
- FAQ accordion categories:
  - Getting Started
  - Typing Lessons
  - Practice and Tests
  - Gaming Zone
  - Progress and Achievements
  - Language and Accessibility
  - Local Data and Privacy
- Example questions: “How is WPM calculated?”, “Where is my progress saved?”, “Can I use GlobalType Academy without an account?”, “How do I change language?”, “How do I pause a game?”
- Contact/support area should not invent an email address or promise a support service that has not been configured. Use a neutral feedback placeholder if needed.
- Optional ad placeholder only below help content.

### Screen 29 — About GlobalType Academy (`/about`)

Include:
- Brand introduction and mission.
- Explain the free typing-learning approach.
- Explain the combination of lessons, practice, tests, and typing games.
- Values: accessible learning, measurable improvement, focused practice, learner privacy.
- Feature overview cards.
- CTA to Start Learning and Explore Games.
- Do not invent company registration, founder biography, awards, partners, user counts, or testimonials.
- Keep the page concise and trustworthy.

### Screen 30 — Privacy & Local Data (`/privacy`)

Include:
- Clear privacy-first page with readable sections.
- Explain that the current release does not require login and does not use a backend account.
- Explain that learner preferences, progress, scores, and history are stored locally on the user’s device/browser.
- Explain that clearing browser/site data may remove locally stored progress.
- Provide controls/links to export local progress and clear local data (visual affordances only; actual behavior will be implemented later).
- Include a separate section for advertising: the website may display Google AdSense ads if configured; distinguish advertising cookies/consent from local learning data. Do not make unsupported legal claims.
- Privacy preference controls for optional analytics/advertising consent only if applicable to the eventual jurisdiction and implementation; otherwise show a neutral “Privacy preferences” entry point.
- Do not fabricate legal company details, postal address, or legal contact email.
- Use clear headings, readable line length, and mobile-friendly accordions where useful.

### Batch 6 consistency checks

- No account or cloud settings.
- Privacy copy must match local-only architecture.
- All six screens have Desktop and Mobile variants.
- This completes exactly 30 unique screens.

---

# E. Cross-Screen Interaction and State Requirements

These requirements guide the visual design. They do not authorize adding screens beyond the 30 listed.

## E1. Global navigation

- Home/Dashboard, Learn, Practice, Tests, Games, Progress, Settings.
- Clearly indicate active section.
- Mobile navigation must not obscure important controls.
- Use consistent back navigation on lesson, test, game, and detail screens.

## E2. Local-only experience

- Show a small, consistent local-save indicator where relevant, such as “Saved on this device”.
- No login or sign-up flow.
- No account recovery.
- No cloud-sync badge.
- No online leaderboard.
- No multiplayer invitation.
- No social profile.
- No admin panel.

## E3. Typing metrics

Use consistent metric labels:
- WPM.
- Accuracy.
- Correct characters.
- Incorrect characters.
- Time elapsed / time remaining.
- Score.
- Combo/streak where applicable.

WPM definition:
`WPM = (correct characters / 5) / elapsed minutes`

Accuracy definition:
`Accuracy = correct characters / total typed characters × 100`

Do not show a different formula on another screen. Make clear when a metric is a game score rather than typing speed.

## E4. Game controls and states

For every game screen, design:
- Ready/instructions state.
- Active gameplay state.
- Paused overlay.
- Game-over/completed transition to Game Results.
- Restart action.
- Exit to Games action.
- Sound toggle.
- Desktop keyboard hints.
- Mobile touch-friendly controls.
- Clear disabled/loading states if a game scene is loading.
- No ad placement inside the game experience.

## E5. Empty and first-use states

The first-time user may have no progress. Provide designed empty states for:
- Dashboard activity.
- Lessons completed.
- Test history.
- Game history.
- Analytics charts.
- Achievements.
- Daily goal progress.
- Personal records.

Empty states should guide the learner to a useful first action. Do not fill empty screens with fake statistics presented as real.

## E6. Accessibility

- High contrast between text and background.
- Keyboard focus indicators.
- Clear labels and accessible control sizes.
- Avoid color-only meaning; pair color with text/icon.
- Reduced-motion support.
- Text resizing without clipping.
- RTL layout support for Urdu and Arabic.
- Mobile touch targets should be comfortably sized.

## E7. AdSense-ready layout

- Use reserved ad containers only where specified.
- Keep ads visually distinct from site controls.
- Never use deceptive placement or accidental-click layouts.
- Never place ads on active typing tests or inside game screens.
- Do not generate fake ad creatives.

---

# F. Stitch Export and Review Instructions

## F1. Naming convention

Use these exact screen names in the Stitch project and exported files where possible:

- `01-home-landing`
- `02-language-selection`
- `03-local-learner-setup`
- `04-learner-dashboard`
- `05-typing-lessons-library`
- `06-lesson-overview`
- `07-typing-practice-workspace`
- `08-typing-test-setup`
- `09-active-typing-test`
- `10-typing-test-results`
- `11-gaming-zone-hub`
- `12-typing-car-racing`
- `13-typing-subway-runner`
- `14-falling-words`
- `15-typing-space-shooter`
- `16-typing-adventure`
- `17-typing-rhythm`
- `18-60-second-typing-challenge`
- `19-game-results`
- `20-progress-overview`
- `21-detailed-analytics`
- `22-achievements-rewards`
- `23-daily-goals-challenges`
- `24-personal-records-history`
- `25-general-settings`
- `26-language-keyboard-settings`
- `27-accessibility-game-graphics`
- `28-help-center-faq`
- `29-about-globaltype-academy`
- `30-privacy-local-data`

For each screen, keep Desktop and Mobile variants grouped under the same screen identity.

## F2. Before exporting

Check:
- Exactly 30 unique screens exist.
- Every screen has Desktop and Mobile variants.
- All seven games are included.
- All ten languages appear in the language selector.
- Urdu and Arabic have correct RTL examples.
- Navigation is consistent.
- Game HUD is consistent.
- No login, admin, backend, cloud-sync, or online leaderboard screens have been added.
- No ads appear inside active tests or games.
- Empty states and key overlays are represented.
- No screen is clipped or horizontally overflowing on mobile.

## F3. Export

Export the complete Stitch project UI code and all related assets as one ZIP file.

Recommended filename:

`GlobalType_Academy_UI_Stitch.zip`

Include:
- All 30 screen designs.
- Desktop and Mobile variants.
- Shared components and design tokens if export supports them.
- All images, illustrations, icons, and 3D placeholder assets used by the screens.
- Any generated code or style files Stitch provides.

Do not manually rename or remove shared assets unless necessary. Keep the export structure intact.

## F4. What happens after the ZIP is ready

Upload the ZIP in the next ChatGPT conversation step and ask for a full UI ZIP review. The review should check:
- Screen count and naming.
- Desktop/Mobile completeness.
- Design consistency.
- Route/navigation coverage.
- Missing states and overlays.
- Asset availability and broken references.
- Whether the exported code can be reused in the React + TypeScript + Vite project.

If issues are found, fix the existing Stitch screens with targeted prompts and export a corrected ZIP. Do not create the six project documents until the UI ZIP has been reviewed and the user confirms the UI is approved.

---

# G. Final Instruction to Google Stitch

Create only the screens specified in this document. The maximum is 30 unique screens. Every screen must have a Desktop and a Mobile variant. Follow the global design direction exactly across all batches. Do not invent extra product features, backend flows, login screens, admin panels, online leaderboards, or multiplayer features. Prioritize clean hierarchy, usability, responsive behavior, accessibility, and a coherent premium GlobalType Academy identity.

The result should look like one complete, professionally art-directed product—not six unrelated batches of mockups.
