---
name: "GlobalType Academy — Design System"
description: "A calm, focused blue-led learning platform paired with an immersive deep-navy 3D gaming layer for international typing education."
---

## Overview

GlobalType Academy is a free, international typing-learning platform for students and self-learners across 10 languages (including RTL support for Urdu and Arabic) with zero login or backend dependency.

The visual identity blends a **Corporate / Modern** educational foundation—calm, focused, and trustworthy—with a restrained **immersive gaming layer** for the 3D Typing Games Zone. Light-mode education surfaces use crisp white cards over a cool `#F5F7FC` canvas with generous whitespace and clear typographic hierarchy. Gaming surfaces shift deliberately to Deep Navy (`#0B1228`) and Dark Surface (`#172344`), using Electric Cyan, Mint, Warm Amber, and Soft Lavender as controlled accents rather than neon overload.

## Colors

The palette is led by Brand Navy (`#101B3D`) and Royal Blue (`#3157D5`) for primary actions, links, and active navigation states. Electric Cyan (`#26C6DA`), Mint (`#35C99A`), Warm Amber (`#FFB547`), and Soft Lavender (`#8B83F6`) serve as purposeful accents for game highlights, accuracy/completion, XP/streaks, and secondary game data.

- **Brand & Accent Tokens:** Preserved verbatim across both light learning views and dark gaming HUDs. High-chroma accents (`electric-cyan`, `mint`, `warm-amber`) are paired with dark `on-*` ink or soft `-container` tints so all text clears WCAG AA 4.5:1 contrast.
- **Light Mode (Education & Marketing):** Main Background `#F5F7FC`, White Surface `#FFFFFF`, Border `#E4E9F2`, Main Text `#18233F`, and Muted Text `#68738A`.
- **Dark Mode (Gaming Zone & HUDs):** Deep Navy `#0B1228` canvas with Dark Surface `#172344` cards and crisp white/cool-slate text.

```yaml
colors:
  brand-navy: "#101B3D"
  deep-navy: "#0B1228"
  royal-blue: "#3157D5"
  electric-cyan: "#26C6DA"
  mint: "#35C99A"
  warm-amber: "#FFB547"
  soft-lavender: "#8B83F6"
  danger: "#E45B68"
  on-danger: "#222222"
  primary-container: "#DDE1FF"
  on-primary-container: "#001452"
  cyan-container: "#D0F8FF"
  on-cyan-container: "#001F24"
  mint-container: "#BCFFE1"
  on-mint-container: "#002116"
  amber-container: "#FFEEDD"
  on-amber-container: "#291800"
  lavender-container: "#F3EEFF"
  on-lavender-container: "#130067"
  danger-container: "#FFEDEC"
  on-danger-container: "#40000C"
  light:
    primary: "#3157D5"
    on-primary: "#FFFFFF"
    background: "#F5F7FC"
    on-background: "#18233F"
    surface: "#FFFFFF"
    on-surface: "#18233F"
    surface-subtle: "#EEF0FF"
    on-surface-muted: "#5B657C"
    border: "#E4E9F2"
  dark:
    primary: "#6A89FF"
    on-primary: "#001452"
    background: "#0B1228"
    on-background: "#FFFFFF"
    surface: "#172344"
    on-surface: "#FFFFFF"
    surface-subtle: "#242F51"
    on-surface-muted: "#A4AAC7"
    border: "#3B4569"
```

## Typography

**Manrope** (semibold/bold) anchors display and section headings with geometric clarity, while **Inter** (regular/medium) handles all body copy, navigation, and UI controls for effortless long-form reading. **Spline Sans Mono** is used for WPM readouts, countdown timers, and keyboard keycaps with `tabular-nums`.

For international learners, RTL languages (Urdu, Arabic) and non-Latin scripts (Hindi, Chinese, Japanese) fall back cleanly to script-capable system/Google fonts (`Noto Sans Arabic`, `Noto Sans Devanagari`, `Noto Sans SC`, `Noto Sans JP`) with `dir="rtl"` support. Every display and headline level above `32px` includes a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Internationalization & RTL Support

GlobalType Academy supports 10 interface languages: **English, Urdu (`ur`), Arabic (`ar`), Spanish (`es`), French (`fr`), German (`de`), Chinese (`zh`), Japanese (`ja`), Hindi (`hi`), and Portuguese (`pt`)**.

- **Dynamic `dir="rtl"` & `lang` Attributes:** When Urdu or Arabic is active, set `dir="rtl"` and `lang="ur"` or `lang="ar"` dynamically on the root `<html>` element (and `dir="ltr"` for the remaining 8 languages).
- **Logical Layout Properties:** Prefer logical spacing, alignment, and border utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) over physical `left`/`right` utilities so navigation bars, drawers, back/next icons, and progress indicators mirror cleanly in RTL mode.
- **Icon Mirroring:** Directional navigation icons (`arrow_back`, `arrow_forward`, `chevron_right`) flip horizontally in RTL, while keyboard keycaps, timers, WPM readouts (`tabular-nums`), and media/pause controls remain `dir="ltr"`.
- **Typing Workspace Directionality:** Set `dir="rtl"` on the typing prompt and input container when practicing Urdu or Arabic content, and keep `dir="ltr"` when practicing Latin-script content even if the UI shell is in Urdu/Arabic.
- **Script Font Fallbacks:** Load `Noto Sans Arabic` for Urdu/Arabic, `Noto Sans Devanagari` for Hindi, `Noto Sans SC` for Chinese, and `Noto Sans JP` for Japanese alongside `Manrope`, `Inter`, and `Spline Sans Mono`.

## Layout & Spacing

Desktop layouts use a **Fixed-Max-Width Grid** (`1280px` max-width container, 12-column CSS Grid on desktop, 24px horizontal page margin) with a clean top navigation bar. Mobile layouts (`390px` reference) recompose into a single-column fluid grid with `16px` page margins, a compact top bar, and a fixed bottom navigation bar for primary learner destinations.

All spacing follows a strict **8px rhythm** (with a `4px` half-step for tight icon-label pairs). Internal component padding stays separate from page section gaps (`48px`–`64px` between landing sections).

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
```

## Elevation & Depth

Light-mode surfaces rely on **Low-Contrast Outlines** (`1px solid #E4E9F2`) paired with subtle, soft ambient elevation (`0 4px 16px rgba(16, 27, 61, 0.04)`) so cards feel crisp without heavy drop shadows. Interactive cards lift gently on hover (`0 8px 24px rgba(16, 27, 61, 0.08)`). Dark-mode Gaming Zone cards use Deep Navy/Dark Surface tonal stepping with `1px solid #3B4569` borders and restrained cyan/blue focus rings—no excessive glassmorphism or heavy neon blurs.

## Shapes

The shape language balances friendly approachability with structured precision:

- **Buttons & Inputs:** `12px` (`md`) for tactile clarity.
- **Standard Cards:** `16px` (`lg`) for lesson cards, metric tiles, and game cards.
- **Feature Panels & Hero Visuals:** `20px`–`24px` (`xl`–`2xl`) for major containers.
- **Badges & Filter Chips:** `9999px` (`full`) pill shapes.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, restrained, and never interferes with active typing or test timers. Interactive hover and press states resolve in `120ms`, while panel or drawer transitions decelerate smoothly over `220ms`. All animations honor `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Encouraging, clear, and direct—like a calm typing coach. Never use exaggerated praise, fake user counts, fake testimonials, or arcade hype.
- **Capitalisation:** Title Case for primary navigation and major headings; Sentence case for descriptions, helper text, and empty states.
- **Action Labels:** Clear verb-object phrases (`Start Learning`, `Explore Games`, `Open Lesson`, `Try Again`).
- **Local-First Transparency:** Explicitly reassure learners that display names, preferences, and progress stay on their device—no account or cloud sync required.
- **Ad Boundaries:** Optional lower-page ad slots are clearly labeled `Advertisement`, visually separated from learning controls, and never placed near typing inputs, timers, or game canvases.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Local Asset Packaging & Preview Direction

- All screen preview HTML files declare the default English preview shell as `<html lang="en" dir="ltr">`. This is a static preview default, not a complete language switcher.
- In the React application, update the root `html` element's `lang` and `dir` whenever the selected interface language changes: `ur` and `ar` use RTL; `en`, `es`, `fr`, `de`, `zh`, `ja`, `hi`, and `pt` use LTR. Set typing-content direction independently based on the selected practice text script.
- Game and hero artwork used by these screen previews is bundled under `assets/images/`. References from each screen folder use `../assets/images/...`.
- `keyboard-hero.png` is the original embedded keyboard image extracted from the provided Stitch export.
- The seven game-scene SVGs are local, original vector fallbacks created for the same subjects as the missing AIDA-hosted source images. The source URL mapping and availability note are recorded in `assets/ASSET_MANIFEST.md`.
- The four canonical HTML component sticker sheets are in `components/`: `badge.html`, `button.html`, `card.html`, and `typography.html`. Each file includes the component markers referenced in this design system.
