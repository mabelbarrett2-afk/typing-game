# GlobalType Academy — UI/UX Design Brief

| Field | Value |
|---|---|
| Document | UI/UX Design Brief |
| Version | 1.0 |
| Visual source of truth | Approved Google Stitch ZIP and `globaltype_academy_design_system.md` |
| Unique screens | 30 |
| Required variants | Desktop and Mobile for every screen |
| Product tone | Calm, focused education + immersive but controlled 3D games |

## 1. Design objective

Create a polished, trustworthy learning product with a motivating gaming layer. Education surfaces should feel calm and easy to understand; games should feel immersive and energetic while retaining the same brand identity, typography, spacing logic, and component language.

The design is not a children's arcade, a generic admin dashboard, or a template landing page. Avoid neon overload, excessive gradients, glassmorphism on every surface, dense charts, tiny text, fake social proof, and unapproved backend-dependent controls.

## 2. Design principles

1. **Clarity first:** A learner should understand the page goal and primary action quickly.
2. **Consistent metrics:** WPM, accuracy, time, score, combo, and progress always have the same meanings and labels.
3. **Focus during typing:** The prompt/input and current task remain visually dominant.
4. **Immersive games, readable HUD:** 3D effects never obscure prompts or controls.
5. **Responsive by composition:** Mobile layouts are reorganized, not simply shrunk desktop pages.
6. **Accessible by default:** Keyboard, touch, text size, focus, contrast, reduced motion, and RTL are design requirements.
7. **Honest states:** No fake learner statistics, placeholder buttons that look functional, or unconfigured ads.
8. **Local-first language:** Say “Saved on this device” only after a successful local write; never imply cloud sync.

## 3. Brand and color tokens

Use the approved exact tokens consistently. High-chroma accents are purposeful, not competing primary colors.

| Token | Hex | Primary use |
|---|---|---|
| Brand Navy | `#101B3D` | Brand, strong headings, navigation |
| Deep Navy | `#0B1228` | Gaming backgrounds |
| Royal Blue | `#3157D5` | Primary actions, links, active states |
| Electric Cyan | `#26C6DA` | Game accents, focus highlights |
| Mint | `#35C99A` | Success, accuracy, completed lessons |
| Warm Amber | `#FFB547` | XP, rewards, streak emphasis |
| Soft Lavender | `#8B83F6` | Secondary game accent/data |
| Main Background | `#F5F7FC` | Light education pages |
| Surface | `#FFFFFF` | Cards, dialogs, panels |
| Border | `#E4E9F2` | Borders and dividers |
| Main Text | `#18233F` | Primary text |
| Muted Text | `#68738A` | Secondary labels |
| Danger | `#E45B68` | Errors and destructive states |
| Dark Surface | `#172344` | Dark HUD/card panels |

Use the design-system on-colors/container colors where needed to preserve contrast. Do not use accent colors as large backgrounds with low-contrast text.

## 4. Typography

- Headings: Manrope, semibold/bold.
- Body text and controls: Inter, regular/medium.
- Numeric readouts, WPM, timers, and keycaps: Spline Sans Mono with tabular numerals.
- Urdu/Arabic: readable Arabic-capable font such as Noto Sans Arabic; consider Noto Nastaliq Urdu only where line layout and readability remain reliable.
- Hindi: Noto Sans Devanagari.
- Chinese: Noto Sans SC.
- Japanese: Noto Sans JP.
- Use readable system fallbacks if web fonts fail.
- Headings above 32 px require mobile counterparts; do not let long translations clip.
- Body text/helper text must remain comfortably readable; do not encode important information only in small labels.

## 5. Layout, spacing, and components

- Base spacing rhythm: 8 px.
- Desktop content maximum width: approximately 1200–1320 px; implementation target is 1280 px.
- Reference desktop viewport: 1440 × 900.
- Reference mobile viewport: 390 × 844.
- Mobile minimum test width: 320 px.
- Card radius: 16–20 px.
- Large feature panels: 20–24 px.
- Inputs/buttons: 10–14 px.
- Use subtle soft shadows and clear borders.
- Responsive grids should collapse naturally and preserve hierarchy.
- Primary actions should remain visible without unnecessary scrolling.
- Focus rings, hover, pressed, disabled, and loading states must be designed for every interactive control.

### 5.1 Buttons

- Primary: Royal Blue fill, white text.
- Secondary: white/transparent with border.
- Tertiary: text button with visible hover/focus states.
- Destructive: Danger color and explicit confirmation for irreversible actions.
- Game actions may use Cyan or Amber accents but retain shared geometry.
- Do not use icon-only controls for critical actions without an accessible label.

### 5.2 Cards, panels, and dialogs

- Light pages: white cards on cool background, soft border/shadow.
- Game cards: Deep Navy/Dark Surface with controlled accents.
- Game cards include artwork, title, concise description, skill focus/difficulty when known, and a clear Play action.
- Dialogs are accessible, focused, and do not hide essential context.
- Empty states explain what is missing and offer a relevant action.

### 5.3 Icons and artwork

Use one modern outline icon family (Lucide-like). Do not randomly mix outline, filled, emoji, and 3D icons. Use original 3D-style artwork/concepts for games and minimal education illustrations. Never reproduce third-party game characters, logos, maps, or branded design.

## 6. Responsive behavior

| Breakpoint | Width | Requirements |
|---|---:|---|
| Small mobile | 320–374 px | Single-column layouts, compact labels, no horizontal page overflow |
| Mobile | 375–767 px | Recompose cards/forms, compact header, bottom navigation where approved |
| Tablet | 768–1023 px | Adapt grid density and navigation without squeezing typing tasks |
| Desktop | 1024 px+ | Full desktop navigation and multi-column layouts where useful |

Responsive acceptance:
- Desktop/mobile Stitch exports are visual references for each of the 30 screens.
- Mobile navigation never covers input fields, timers, dialogs, or game controls.
- On-screen keyboard appearance must not hide prompt and critical actions.
- Game HUD retains readable prompts and useful controls on mobile.
- Respect mobile browser safe areas.
- Charts simplify when necessary instead of shrinking labels to unreadable sizes.

## 7. Internationalization and RTL

The ten interface languages are English, Urdu, Arabic, Spanish, French, German, Chinese, Japanese, Hindi, and Portuguese.

- Urdu and Arabic use RTL; all other approved languages use LTR.
- Set document `lang` and `dir` dynamically.
- Use logical layout properties (`margin-inline-start`, `padding-inline-end`, etc.) so layout mirrors reliably.
- Mirror directional arrows where meaningful; do not mirror play/pause, media, keyboard, or numeric indicators unnecessarily.
- Interface language and typing content language are separate selections.
- The typing prompt direction follows the content pack even when the outer UI uses a different direction.
- Check longer German/French/Portuguese labels and non-Latin scripts for clipping.
- Do not label incomplete or placeholder strings as fully translated.

## 8. Screen-by-screen UI requirements

| # | Screen / Route | Desktop composition | Mobile-specific requirements |
|---:|---|---|---|
| 01 Home `/` | Brand hero, product explanation, entry actions, feature sections, restrained lower content | Stacked hero and clear Start Learning / Explore Games actions |
| 02 Language `/language` | Searchable/selectable language list with native names and direction indicators | Single-column selectable rows; selected state clear and accessible |
| 03 Setup `/welcome` | Simple local profile form and learning preference choices | Short form with optional name, skip action, large controls |
| 04 Dashboard `/dashboard` | Greeting, real progress summaries, continue learning, recent activity, games entry | Prioritize next action and key metrics; stack summaries |
| 05 Lessons `/lessons` | Lesson cards, search/filter, level and skill focus | Filter controls collapse cleanly; lesson cards stack |
| 06 Lesson Overview `/lessons/:lessonId` | Lesson objective, focus keys, estimate, steps, start CTA | Objective and Start CTA prominent; readable lesson metadata |
| 07 Practice `/practice` | Mode/difficulty selectors, typing target/input, live metrics, pause/reset | Typing area must remain dominant; compact metrics and native keyboard safe area |
| 08 Test Setup `/tests` | Duration, level, text mode selection and summary | Vertical option controls; explicit Start action |
| 09 Active Test `/tests/active` | Distraction-free prompt, input, timer and metrics | No bottom nav overlay; large timer and focus-safe typing area |
| 10 Test Results `/tests/results` | Metric hierarchy, WPM/accuracy, character counts, next actions | Stack results with WPM/accuracy first; clear next action |
| 11 Games Hub `/games` | Seven game cards with original artwork, focus and Play actions | One-column/compact grid with readable artwork and Play controls |
| 12 Car Racing `/games/car-racing` | 3D track/cars, target prompt, score, timer, speed/Nitro and controls | Canvas adapts to portrait; prompt and Nitro accessible outside canvas |
| 13 Subway Runner `/games/subway-runner` | 3D runner, lanes/obstacles, command prompt, lives and score | Large touch lane/action controls; preserve prompt visibility |
| 14 Falling Words `/games/falling-words` | 3D playfield, falling word targets, danger line, prompt/input, lives | Limit visible targets; keep keyboard/input from covering playfield |
| 15 Space Shooter `/games/space-shooter` | 3D ship/enemies/projectiles, target lock, word prompt, shields | Tap-to-select targets and clear input area |
| 16 Adventure `/games/adventure` | Original 3D path, gate/objective, prompt, stage and collectible HUD | Simplify HUD, preserve objective text and touch controls |
| 17 Rhythm `/games/rhythm` | Beat visual, prompt, timing rating, combo and score | Visual beat cue remains visible; silent play supported |
| 18 60-Second `/games/60-second` | Large 60-second timer, passage, input, WPM/accuracy/score | Typing field and timer remain above keyboard; minimal distractions |
| 19 Game Results `/games/results` | Score, WPM, accuracy, actual game metrics, replay/exit | Results stack; clear Play Again / Games actions |
| 20 Progress `/progress` | Learning/game summaries separated, progress cards and activity | Vertical summaries with clear distinctions |
| 21 Analytics `/progress/analytics` | WPM/accuracy trends, activity breakdown, time ranges | Simplified charts and scrollable detail; no illegible axis labels |
| 22 Achievements `/achievements` | Earned/locked achievement grid and criteria | Single-column/two-column cards; status not color-only |
| 23 Daily Goals `/daily-goals` | Daily minute goal, actual completion, separate challenges | Large progress indicator and concise goal detail |
| 24 History `/history` | Filterable/sortable session table or list, personal bests | Convert rows to cards; filters accessible and collapsible |
| 25 Settings `/settings` | Grouped local profile and preference controls | Sectioned form layout; destructive actions separated |
| 26 Language `/settings/language` | Interface/content language, direction and keyboard settings | Searchable list and direction explanation |
| 27 Accessibility `/settings/accessibility` | Text size, contrast, motion, sound/music, graphics quality | Clear setting descriptions and immediate result indication |
| 28 Help `/help` | Search, topic categories, expandable FAQ | Search and accordion first; readable long answers |
| 29 About `/about` | Mission, free/local-first explanation, product areas | Stacked editorial layout |
| 30 Privacy `/privacy` | Explain local data, export/import, clear-data action | Explain impact before destructive action; buttons full-width where useful |

## 9. Shared game HUD and interaction states

Every game design must visually define:

- Ready/instructions overlay.
- Active state with stable prompt and essential HUD.
- Paused overlay with Resume, Restart, Exit to Games.
- Completed/game-over transition.
- Sound effects and music as separate settings if both are offered.
- Graphics quality control or setting reference.
- Desktop keyboard instructions.
- Mobile touch alternatives.
- Loading/error feedback for scene initialization.

The 3D canvas must be visually dominant but not own all critical controls. Use accessible HTML for prompt input, pause, resume, restart, sound, and navigation. Keep game text readable and avoid excessive particles/camera motion.

## 10. Accessibility requirements

- Semantic heading hierarchy and labelled form controls.
- Visible keyboard focus indicators.
- All primary functions available by keyboard; mobile action alternatives where needed.
- State changes use label/icon/shape plus color.
- Touch targets are comfortably sized.
- High contrast applies to text, fields, focus, and game prompts.
- Large text setting does not clip or overlap content.
- Reduced motion suppresses nonessential animation, shake, flashing, and parallax.
- Respect browser `prefers-reduced-motion`.
- Sound is never required to understand game timing or feedback.
- Dialogs trap/restore focus appropriately and can be dismissed with keyboard where safe.

## 11. Advertising layout rules

Only reserved, labelled “Advertisement” design placeholders may appear on suitable non-game screens such as lower Home content, Lessons/lesson detail, lower Dashboard, Progress, and Help. Ads must be controlled by a feature flag and disabled until valid configuration exists.

Never place advertising:
- Inside or beside a typing input.
- Over an active test timer.
- Inside a 3D game canvas/HUD or anywhere in the Gaming Zone experience.
- Inside a pause dialog or near result-critical actions.
- Where it can be mistaken for navigation or a primary CTA.

## 12. Content tone and UI copy

Use clear, encouraging, direct language. Avoid exaggerated promises, fake competition, or shaming language. Prefer practical guidance such as “Keep a steady rhythm” and “Your completed sessions will appear here.” Use neutral copy for empty/error states. Explain local storage plainly: “Your progress is saved on this device” only after a successful save.

## 13. Source handoff and review

The existing ZIP contains 60 HTML screen exports (30 desktop + 30 mobile), a design-system document, correction report, component sheets, and local assets. Keep those files as the visual reference. Do not regenerate the UI from scratch or change the core design tokens without approval.

For every screen, review:
1. Correct route/title/content hierarchy.
2. Desktop parity with Stitch reference.
3. Mobile composition and safe areas.
4. All interactive control states.
5. Empty, loading, error, disabled, paused, and completed states where applicable.
6. RTL and long-string behavior.
7. Keyboard, touch, focus, and contrast behavior.

## 14. UI/UX acceptance checklist

- [ ] All 30 screens have desktop and mobile implementations.
- [ ] Design tokens, typography, spacing, radii, and icon style remain consistent.
- [ ] Education pages are focused and light; gaming screens use controlled dark surfaces.
- [ ] All game screens show real 3D scenes with readable HUD and HTML controls.
- [ ] Mobile is recomposed, not merely scaled down.
- [ ] Urdu/Arabic RTL works, and content direction is independent.
- [ ] Long translations do not clip or break buttons.
- [ ] High contrast, large text, reduced motion, keyboard focus, and touch controls work.
- [ ] Empty/error/loading states are designed and honest.
- [ ] Ads are absent from active typing tests and all game experiences.
- [ ] No login, admin, cloud sync, multiplayer, or online leaderboard UI appears.
