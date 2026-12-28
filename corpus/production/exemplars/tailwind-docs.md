---
slug: tailwind-docs
url: https://tailwindcss.com/docs/installation/using-vite
source: manual
corpus: production
surface: docs
captured: 2026-12-28
award_type: Reference
score: null
tags: [docs, developer-tools, technical, reference, code, dark, light-and-dark]
when_to_use: [docs, onboarding, changelog, navigation]
directions: [minimalist, editorial]
layout: [app-shell, editorial-columns]
a11y: [focus-visible, tap-targets-ok, reduced-motion-ignored]
provenance:
  gallery_url: null
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [numbered-step-list, scrollspy-toc]
tokens_snapshot: ../tokens/tailwind-docs.json
screenshots: ../screenshots/tailwind-docs/
---

## What works (transferable principles)
- **Instruction and its proof sit side by side, numbered.** Each install step is a three-part row — a small mono number badge, a short prose instruction, and the exact code panel it produces. The reader never has to hold "which command goes with which sentence" in their head; the pairing is spatial. Transfers to any sequential how-to: setup guides, migration steps, API walkthroughs, recipe cards.
- **Hierarchy is built from scale + role contrast, not weight.** The page runs on essentially three weights (400/500/600) and a tight type scale (10→30px); separation comes from *where* text sits and *what family/color role* it wears — mono uppercase eyebrows, near-black headings, gray-700 body, sky links — so dense reference material still reads calm. Reusable anywhere information density is high and shouting is not an option.
- **Code panels stay dark in both themes.** The terminal/file panels are `gray-950` regardless of light or dark page chrome, each with a labeled title bar (`Terminal`, `vite.config.ts`, `CSS`) and a copy affordance. A permanently-dark code surface gives syntax highlighting a stable, high-contrast ground and visually brackets "this is literal input" from "this is prose." Transfers to any docs/console/log surface embedded in a light page.
- **The three-zone app shell: fixed header, sticky nav rail, flowing content.** A CSS grid of `[sidebar | 40px gutter | content | 40px gutter]` with a fixed top bar and an independently-scrolling sticky sidebar. Content is capped at `max-w-3xl` (~48rem) for line length while the shell spans the viewport. The canonical documentation skeleton — robust, keyboard-friendly, and cheap.
- **Hairline framing instead of boxes.** Structure is drawn with 1px `gray-950/5` rules, a left-border that thickens on the active/hover sidebar link, and a faint 315° diagonal hatch filling the gutter columns — all near-invisible until you look. Depth and grid legibility without a single heavy divider or drop shadow. Transfers to editorial and reference layouts that want order without clutter.
- **Switcher tabs over duplicated pages.** "Using Vite / PostCSS / CLI / Framework Guides / CDN" are an underline tab-row that swaps the step list in place, so one URL family covers every install path without forking the prose. Reusable for any "same goal, N toolchains" doc.

## Design-system read
- **Type:** Inter (UI/prose) + IBM Plex Mono (code, eyebrows, step numbers). Compact scale — 10px step badge · 12px mono uppercase eyebrow (tracking `.1em`) · 14px sidebar/code · 16px prose body (leading 1.5) · 30px h1 (leading 1.2, tracking `-0.75px`). Hierarchy = family + size + color role, not boldness; heaviest common weight is 600.
- **Color:** Near-monochrome gray ramp doing 90% of the work — `#030712` headings, `#364153` body, `#6a7282`/`#99a1af` muted, white bg. One accent: sky blue for links (`sky-800` light / `sky-300` dark). Code panels are fixed `gray-950`; inside them a full syntax palette (pink keywords, sky identifiers, etc.) is the only place color runs hot. Borders are alpha-on-ink hairlines (`gray-950/5`) so they adapt across surfaces.
- **Spacing rhythm:** 4px base (`--spacing: .25rem`). Dominant gaps 8/12/16, section rhythm 24/32/40. Generous vertical air between steps (`mb-16`) keeps the dense grid breathing.
- **Layout system:** Outer grid `[18rem | 2.5rem | minmax(0,1fr) | 2.5rem]` at `lg`. Step rows are their own grid `[auto | repeat(5, 1fr)]`: on `xl` the number takes `auto`, prose spans 2, code spans 3; below `xl` the code panel drops to full width under the prose. Content column capped `max-w-3xl`. Mobile collapses to a single column with a hamburger. Container widths observed: 1024 / 768px.
- **Layering / page architecture:** Single flat light scroll — no parallax, no blend layers (`has_static_backdrop: false`, `has_blend_overlay: false`). The only z-story is a `z-10` fixed header (100% × ~6% viewport, transparent-to-white) over a sticky sidebar rail and a sticky breadcrumb. Depth is purely hairlines + the dark code panels against white; everything else is in-flow.
- **Motion / easing intent:** Deliberately minimal. One standard curve `cubic-bezier(.4,0,.2,1)` at 150ms/300ms, used only for hover color/border fades and the theme toggle. Motion communicates "nothing is moving that you didn't touch" — correct for reference material.
- **Density:** High (a scannable nav of ~200 links, six code panels, numbered steps) yet legible because whitespace and the gray ramp separate everything; no borders needed to fence regions.
- **Hierarchy:** Position + color role first, scale second, weight last.
- **Restraint:** No hero, no gradient spectacle, no illustration, no card shadows, no animated entrances. The install steps *are* the hero.

## Interaction & motion (techniques)
- **Scroll-spy active link via IntersectionObserver** — *Trigger:* in-view. *Mechanism:* ~216 heading/section anchors are observed by a single IO with `rootMargin: 200px`; whichever is in the active band toggles the matching sidebar/TOC link's state (color + left-border). No scroll-event handler, no rAF. *Reads as:* "you are here" in a long document. *Transfers to:* any docs/long-form page with a persistent nav or "On this page" rail. *Safety:* **production-safe** — IO is off the main thread; one observer covers all targets. See `patterns/scrollspy-toc.md`.
- **Sticky rail + fixed header composition** — *Trigger:* scroll-progress. *Mechanism:* header `position: fixed` (z-10); sidebar `position: sticky; top: 14.25` with its own `overflow-y-auto` so it scrolls independently and pins within the content column. *Reads as:* persistent orientation while content flows. *Transfers to:* every app-shell doc/dashboard. *Safety:* **production-safe**, pure CSS, no listeners.
- **Hover/active affordance on nav links** — *Trigger:* hover. *Mechanism:* 150ms color crossfade (`gray-500 → gray-950`) plus a left-border that fades from transparent to `ink/25`. *Reads as:* lightweight, non-shouty targeting. *Transfers to:* any vertical nav list. *Safety:* **production-safe**.
- **Copy-to-clipboard on code panels** — *Trigger:* tap/click. *Mechanism:* each panel's title bar carries a copy button; the `flash-code` keyframe briefly confirms. *Transfers to:* any embedded code/console block. *Safety:* **production-safe**.

Reduced motion is **not** explicitly respected (`respectsReducedMotion: false`), but the only motion is sub-300ms opacity/color fades on interaction, so real-world risk is low. A production clone should still wrap transitions in a `prefers-reduced-motion` guard — the patterns below do.

## Production-safety note
- Everything here is production-safe; there is no spectacle technique. The one gap to fix on reuse is the missing explicit reduced-motion guard — included in both pattern snippets.

## Extracted patterns
- `numbered-step-list` — number badge · instruction · paired code panel, reflowing from side-by-side (xl) to stacked; the backbone of a good install/how-to doc.
- `scrollspy-toc` — IntersectionObserver-driven active link in a sticky nav/TOC rail, reduced-motion-aware.
