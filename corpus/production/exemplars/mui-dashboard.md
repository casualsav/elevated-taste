---
slug: mui-dashboard
url: https://mui.com/material-ui/getting-started/templates/dashboard/
source: manual
corpus: production
surface: app
captured: 2026-11-30
award_type: null
score: null
tags: [dashboard, saas, b2b, data-table, admin, app-shell, analytics, light, dark, material]
when_to_use: [dashboard, data-table, navigation, settings]
directions: [minimalist, soft]
layout: [app-shell, dense-grid]
a11y: [focus-visible, alt-coverage-high, tap-targets-ok, reduced-motion-ignored]
provenance:
  gallery_url: null
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [sparkline-stat-card, sticky-data-grid-header]
tokens_snapshot: ../tokens/mui-dashboard.json
screenshots: ../screenshots/mui-dashboard/
---

## What works (transferable principles)
- **A KPI is a number *and its shape over time* in one tile.** Each overview card is label → oversized figure + delta chip → period caption → a full-width 30-day sparkline. The micro-chart turns a point value ("14k") into a trend you read at a glance, without spending a whole chart panel on it. This is the signature move for exec/analytics boards: pair every headline number with a thumbnail of its trajectory. See `patterns/sparkline-stat-card.md`.
- **Chromatic deltas — the deliberate opposite of the neutral-pill school.** The change pills are *colored*: a green `+25%` on a pale green fill, a red `−25%` on a pale red fill, and the matching sparkline inherits that hue (green line/fill for up, red for down, muted grey when flat). When a metric's "good vs bad" direction is unambiguous (users up = good, conversions down = bad), color is a second, pre-attentive channel the reader doesn't have to decode. Use it *only* when direction is unambiguous; fall back to a neutral arrow pill when it isn't (cf. `shadcn-dashboard`, which chose the neutral path).
- **Elevation is an inset hairline ring, not a drop shadow.** Cards sit on the canvas with `box-shadow: inset 0 0 0 1.5px rgba(0,0,0,0.04)` plus a translucent `rgba(194,201,214,0.4)` border — a faint recessed bevel rather than a floating shadow. Drop-shadows are rationed to *transient* layers (the cookie dialog, menus). Flat, print-calm surfaces stay legible at high density where stacked shadows turn to mud. Transfers to any information-dense tool.
- **A faintly tinted cool canvas does the figure/ground work.** The page ground is not pure white but a desaturated blue-grey (`hsl(220,35%,97%)`); white cards lift off it by a lightness step you can barely name, with no hue and almost no border weight needed. Grouping by a ~3% tint instead of borders-everywhere keeps the board quiet. Transfers to any monochrome admin surface.
- **Hierarchy from scale at the KPI, from weight+color everywhere else.** The screen is overwhelmingly 14px body with a tiny 12/13/16/20px range; a single 2.25rem (36px) jump is spent only on the KPI figures — a ~2.5× range, not the 4–6× of a marketing page. Section titles lead with weight (600) and the foreground/muted pair, not size. Density reads as calm *because* type isn't shouting except where a number must dominate its tile.
- **One persistent shell, one scrolling canvas.** A fixed ~240px drawer (z-1200) + a pinned app bar (z-1100) frame a single scrolling `main` whose content is a 12-column responsive grid inside a 1700px max container. The z-ladder is explicit and shallow; depth is fixed frames + hairlines, never parallax or glass (`has_static_backdrop:false`, no `backdrop-filter`). Collapses to one column + a temporary slide-in drawer on mobile.

## Design-system read
- **Type:** Inter throughout (the MUI docs chrome is IBM Plex; the template itself is Inter). A compressed, utilitarian ramp from the template tokens: 12px caption, 14px body (dominant, ~1800 uses), 16/18/20px titles, and `600 2.25rem/1.2` for the h2 / KPI figures. Weight does most of the sorting (400 body, 500 controls, 600 headings); 600 at 2.25rem is the only place scale dominates. Numbers want `tabular-nums`.
- **Color:** near-monochrome blue-neutral. Light — ground `hsl(220,35%,97%)` (≈`#f4f6fa`), cards `#ffffff`, fg `#0b0e14`, muted `#47536b`, caption `#566481`, border `rgba(194,201,214,0.4)`. Single accent blue `#026bd4` / theme `hsl(210,100%,42%)`. Functional color rationed to the deltas and status: success text `#1f7a1f` on `#f6fef6`, danger `#c20a0a` on `#fff0f0`. Re-themes to a true dark: ground `#05070a`, surface `#0b0e14`, fg `#fff`, muted `#94a0b8`, accent `#66b3ff`, border `#333c4d`.
- **Spacing rhythm:** 8px base (`--template-spacing: 8px`). Card/section gaps 8 and 16px; inner control padding 4/8/10px; 24px opens the major blocks. Tight and consistent — appropriate for a tool.
- **Layout system:** fixed-drawer app-shell. ~240px (17vw) permanent drawer, pinned app bar, one scrolling `main`. Content is MUI's 12-column responsive `Grid` (seen as flex fractions 8/4, 6/6, 2) inside a `1700px` max container; the KPI row is a 4-up that reflows 4→2→1. Mostly flex (312 flex vs 3 grid containers).
- **Layering / page architecture:** flat, honest z-story. Three `fixed` (drawer z-1200, app bar z-1100, cookie dialog z-1400) + two `sticky` (the DataGrid top/bottom containers, z-40). No blend modes, no backdrop-filter, no static backdrop — the canvas simply scrolls under fixed chrome. Depth = fixed frames + inset-ring cards.
- **Motion / easing intent:** near-static and utilitarian. Material-standard `cubic-bezier(0.4,0,0.2,1)` at 120–300ms carries hover/focus; the one layout animation is the mobile drawer slide (`in-right` keyframe). Only cheap properties move (bg, box-shadow, border-color). No scroll-reveals, no IntersectionObserver.
- **Density:** high — ~64 interactive elements, four charts, a full DataGrid — kept legible by the 8px grid, the tiny type range, the tinted ground, and reserving color for signal.
- **Hierarchy:** dominant device is **weight + the foreground/muted color pair**, with scale participating only at the KPI numbers and position (shell) third.
- **Restraint:** no card drop-shadows, no decorative gradient in chrome (one dark CTA button aside), no oversized hero, no illustration. An inset hairline, a 3% tint, and one accent hue carry the whole structure.

## Interaction & motion (largely static UI)
- **Direction-colored sparkline** — *Trigger:* static (data-driven). *Mechanism:* each KPI's mini area-chart takes its stroke + gradient-fade fill from the metric's delta sign — green up, red down, neutral flat — the same hue as its chip. *Reads as:* a glanceable second encoding of "which way is this going." *Transfers to:* any stat tile, finance/analytics board. *Safety:* **production-safe** (SVG, no animation). See `patterns/sparkline-stat-card.md`.
- **Sticky data-grid header + pinned footer** — *Trigger:* scroll within the table container. *Mechanism:* the column-header row is `position: sticky; top: 0` (z-40) and the summary/pagination row sticks to the bottom, so labels and totals stay visible while rows scroll. *Reads as:* you never lose the column meaning in a long table. *Transfers to:* every data-table. *Safety:* **production-safe** — pure sticky, no animation. See `patterns/sticky-data-grid-header.md`.
- **Mobile drawer slide-in** — *Trigger:* hamburger tap. *Mechanism:* a temporary drawer translates in via the `in-right` keyframe (`cubic-bezier(0.66,0,0.34,1)`, ~300ms) over a scrim. *Reads as:* nav arriving, not slamming. *Transfers to:* any responsive shell. *Safety:* **production-safe**, but note reduced-motion is **not** gated (see below).
- **Hover/focus affordances** — *Trigger:* hover / `:focus-visible`. *Mechanism:* nav items tint bg (transparent → `rgba(218,222,231,0.2)`), buttons shift bg + box-shadow + border; focus draws a 3px `rgba(2,122,242,0.5)` ring, keyboard-only. *Reads as:* "clickable / here's your keyboard focus." *Safety:* **production-safe**, a11y-positive — only paint properties move.

## Production-safety note
Everything here is production-safe; all motion is confined to paint properties plus one user-triggered drawer slide. The one caveat is accessibility: `prefers-reduced-motion` is **not** respected (0 PRM rules) — MUI's default transitions and the drawer slide still run for motion-sensitive users, so wrap them in a reduced-motion guard when you reuse this (the patterns below do). Tap targets pass the WCAG 2.2 24px rule, though many dense controls are small on touch.

## Extracted patterns
- sparkline-stat-card — KPI tile pairing an oversized figure + chromatic delta chip with an inline, direction-colored area sparkline; inset-ring elevation.
- sticky-data-grid-header — sticky column header (and pinned footer) inside a scroll-contained data table, so labels/totals stay put through long tables.
