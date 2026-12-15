---
name: "Weight Journal"
description: "A calm, Swiss-inspired mobile design system for private, local-first weight loss tracking."
---

## Overview

**Weight Journal** is a focused, personal mobile fitness companion built for quiet daily check-ins. Every entry stays strictly on the user's device—no accounts, no cloud sync, no social noise. The interface pairs a crisp, cool-tinted light canvas with a confident cobalt primary and warm amber accents for milestones and positive momentum.

The visual language blends **Clean Swiss** typographic precision with **Sculpted Layer** surfaces: generous negative space around an oversized current-weight readout, smooth area trend visualization, and tactile controls with soft ambient depth.

## Colors

The palette uses a confident **Cobalt** primary (`#0037B0` / `#1D4ED8` container) for primary actions and trend lines, paired with a warm **Amber** secondary (`#904D00` / `#D97707` accent) for milestone highlights and progress badges. Surfaces step gently from cool off-white (`#FAF8FF`) to pure white elevated cards (`#FFFFFF`).

- **Primary:** Anchors the primary "Log weight" action, active timeframe states, and the weight history curve.
- **Secondary:** Highlights steady progress deltas and personal milestones.
- **Surface Hierarchy:** Cool-tinted canvas (`surface`) frames pure white (`surface-container-lowest`) hero and chart cards.

```yaml
colors:
  accent: "#D97707"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#FFFFFF"
    secondary: "#904D00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEDE3"
    on-secondary-container: "#663500"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#1A1B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E8E7F3"
    surface-container-highest: "#E2E1ED"
    on-surface: "#1A1B23"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#F0F0FB"
    inverse-primary: "#B7C4FF"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#FFB77D"
    on-secondary: "#4D2600"
    secondary-container: "#D97707"
    on-secondary-container: "#3C1C00"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11131B"
    on-background: "#E2E1ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#373942"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#1A1B23"
    surface-container: "#1E1F27"
    surface-container-high: "#282932"
    surface-container-highest: "#33343D"
    on-surface: "#E2E1ED"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#E2E1ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#2151DA"
```

## Typography

**Manrope** gives headlines and section titles clean geometric authority, **Inter** keeps body labels and timestamps effortless to scan, and **Roboto Mono** ensures weight readouts, deltas, and chart axis figures align cleanly with tabular numerals.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.8px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Roboto Mono"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "Roboto Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Roboto Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first single-column fluid layout designed for a `390px` viewport with `20px` horizontal page padding and generous vertical rhythm. All spacing values derive from a strict `4px` / `8px` grid so cards, inputs, and chart axes align cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

**Sculpted Layer** depth relies on clean tonal stepping from `light-surface` (`#FAF8FF`) to `light-surface-container-lowest` (`#FFFFFF`), paired with a single soft ambient shadow (`0 12px 32px -8px rgba(26, 27, 35, 0.08)`) reserved exclusively for the primary hero card and floating bottom CTA. Secondary containers stay flat with subtle `1px` `light-outline-variant` borders.

## Shapes

Generous `24px` (`xl`) rounding frames the hero weight card and chart container, while interactive controls—buttons, segmented toggles, and numeric inputs—use crisp `14px` (`md`) corners or full pills (`9999px`) for primary CTAs and status chips.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 18px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, responsive, and purposeful. Button presses and unit toggles respond in `120ms` with a crisp ease-out curve, while screen transitions and saved-entry confirmations settle in `240ms`. Decorative looping animations are avoided.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Reflective, encouraging, and grounded—like a personal morning journal ("Morning check-in", "Your journey", "Saved locally"). Avoid clinical jargon or aggressive fitness hype.
- **Capitalisation:** Sentence case for all headings, labels, and buttons ("Weight history", "Log new weight", "Save weight").
- **Terminology:** Use "weight", "check-in", and "history" consistently.
- **Button and action labels:** Clear verb-first actions ("Log new weight", "Save weight", "Back to history").
- **Numbers, dates, and units:** Display weights to one decimal place (`174.2 lbs`) using `tabular-nums`, and concise dates (`Dec 14`, `8 weeks`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
