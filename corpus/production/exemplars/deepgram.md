---
slug: deepgram
url: https://deepgram.com
source: landbook
corpus: production
surface: site
captured: 2026-12-21
award_type: Gallery
score: null
tags: [ai, voice, developer-tools, b2b, saas, collage, halftone, warm]
when_to_use: [landing, product-marketing, hero, feature-section, pricing]
directions: [editorial, expressive]
layout: [collage, scroll-theater]
a11y: [reduced-motion-respected, focus-visible, alt-coverage-high]
provenance:
  gallery_url: https://land-book.com/websites/105290-enterprise-voice-ai-stt-tts-and-agent-apis-deepgram
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [sticky-pipeline-scrollytelling, material-swatch-accent-system]
tokens_snapshot: ../tokens/deepgram.json
screenshots: ../screenshots/deepgram/
---

## What works
- **A material-named accent system beats a single brand color.** The site defines ~7 saturated hues (magenta, violet, orange, red, green, yellow, blue) each named after a physical material (`quartz`, `led`, `bakelite`, `clay`, `phosphor`, `brass`, `glass`) and pipes every one through a *single* gradient formula — `linear-gradient(180deg, <hue> 55%, #fcfaf8 100%)`. The result reads as one family instead of a rainbow, because the structure (same angle, same stop, same fade to canvas) is shared and only the hue rotates. Transfers to any brand that wants expressive color variety without looking inconsistent. See `material-swatch-accent-system`.
- **A warm near-black / near-white pair instead of pure #000/#fff.** Ink is `#1d1d1d` (vinyl), canvas is `#fcfaf8` (limestone) — both pulled off the extremes. The page feels analog and printed rather than clinical, and the saturated accents pop harder against warm neutral than they would against stark white. Cheap, universal upgrade: desaturate your black and warm your white.
- **Three fonts assigned to three *voices*, not three decorations.** Mono (Azeret Mono) is the technical voice — uppercase eyebrows, captions, data labels. Serif (perfektta) is the human/editorial voice — big section headlines ("We're building over here", "Talk shop with people who get it"). Sans (Work Sans) is the workhorse — body plus the giant hero line. Each typeface earns its place by carrying a distinct role, so three families reads as intentional, not busy. Transfers to any brand wanting warmth + credibility at once.
- **Size-coupled tracking creates hierarchy without extra weights.** Letter-spacing is tied to size: tightening hard on display (−2px at 100px, −1.12px at 56px), ~0 on body, and the only *positive* tracking (+0.36px) on the tiny uppercase mono eyebrow. Scale + tracking do the hierarchy work, so the page stays in 400–600 weight and still reads with clear rank. Reusable as a type-scale rule anywhere.
- **Halftone-screened organic photography as the texture language.** Instead of product screenshots or 3D renders, hero and section art are tactile objects — clay sculptures, a waveform carved in stone, a globe — run through a dot-screen / `mix-blend-mode: multiply` overlay and floated as collage tiles. It's the anti-generic-SaaS move: it makes an abstract voice-AI product feel physical and ownable. Transfers to any category drowning in the same gradient-blob template.
- **One tonal flip carries the whole page.** A single dark `vinyl` hero sits inside an otherwise warm-light page (plus one more dark band near the CTA). Depth comes from collage layering and parallax, not from constant theme switching — restraint that keeps a texture-heavy page calm.

## Design-system read
- **Type:** Work Sans / perfektta (serif) / Azeret Mono. Display scale runs to 100px (h1, −2px tracking, 0.9 line-height) with section heads at 56–72px; body is a generous 20px. Hierarchy is built from **scale + tracking + font-role**, not weight (only 400/500/600 exist). Fluid type, `calt`/`liga` disabled on the mono for stable tabular glyphs.
- **Color:** warm neutral spine — `#fcfaf8` canvas, `#1d1d1d` ink, `rgba(29,29,29,0.7)` soft ink, `rgba(29,29,29,0.1)` hairlines. Primary CTA is magenta `#e042ff` (quartz). The accent layer is a *set* of material hues, each unified by the shared swatch-gradient formula. White cards sit on the warm canvas; dark sections invert to white-on-vinyl.
- **Spacing rhythm:** 8px base; dominant steps 8/12/16/24, section padding 48/64/80/128. 24px grid gap. Dense small type labels, roomy section rhythm — whitespace does the separating.
- **Layout system:** 12-col grid, 1440px container, 48px gutters (`--content-max: calc(1440px - 96px)`). Collapses to 4 columns on mobile. Mostly flex (383) with grid (24) for the structural moments; collage tiles are absolutely positioned within section bounds. Breakpoints ~601/760/1201.
- **Layering / page architecture:** largely a flat scroll (`has_static_backdrop: false`, `has_blend_overlay: false`) with 84% of section height transparent over the warm canvas. Depth is *local*: collage tiles parallax at different rates, `mix-blend-mode: multiply` texture layers at `-z-1`, and `backdrop-filter: blur(7.5px)` glass captions over photos. One sticky pinned header (z-99) that recolors across the dark hero → light body boundary. The only true z-choreography is the pinned scrollytelling track.
- **Motion / easing intent:** micro-interactions at 100–150ms on `cubic-bezier(0,0,0.2,1)` (ease-out); a 40s linear logo marquee. Motion communicates *process* (the pipeline reveals stage by stage) and *tactility* (tiles drift on parallax), never spectacle. `prefers-reduced-motion` respected (6 PRM rules, `motion-reduce:` utilities).
- **Density:** high label/metadata density (mono eyebrows, captions, stat row 200K+/650K+/5,000+/99.99%) kept legible by scale contrast and generous section padding.
- **Hierarchy:** dominant device is **scale contrast**, reinforced by font-role (mono eyebrow → serif/sans headline → body).
- **Restraint:** no 3D hero render, no constant dark/light flipping, one accent per surface (the rainbow is distributed across the page, never crowded into one view), weights capped at 600.

## Interaction & motion
- **Sticky pipeline scrollytelling** — *Trigger:* scroll-progress. *Mechanism:* a two-column section pins while scroll progress advances an active index; the left vertical list of stack stages ("Audio input → Speech-to-text → LLM orchestration → … → Text-to-speech") recolors the active item to ink and dims the rest to grey, while the right media panel + caption crossfade to match. Gated by IntersectionObserver (`threshold:[0,1]`, band `rootMargin:"-72px 0px -827px 0px"`). *Reads as:* the product *is* a pipeline — the UI narrates the data flow. *Transfers to:* any "how it works" / multi-stage feature section. *Safety:* **production-safe** (color + opacity swaps, one pinned element). See `sticky-pipeline-scrollytelling`.
- **Collage-tile parallax** — *Trigger:* scroll-progress. *Mechanism:* floating image tiles (`mosaic-motion`) translate on `transform` at rates offset from the scroll, so the composition reshuffles as you pass. *Reads as:* depth and playfulness without a full canvas scene. *Transfers to:* editorial/brand sections with layered imagery. *Safety:* **production-safe** (transform-only; respects reduced motion).
- **Edge-masked logo marquee** — *Trigger:* load. *Mechanism:* `@keyframes marquee` translates a tripled track at 40s linear infinite; a `mask-image` linear-gradient fades both edges to transparent so logos dissolve rather than clip. *Reads as:* a continuous, premium social-proof strip. *Transfers to:* any logo wall / press strip. *Safety:* **production-safe** (transform + mask; pause under reduced motion).
- **Hover tint overlay** — *Trigger:* hover. *Mechanism:* a `bg-vinyl/5` span fades opacity 0 → ~0.95 over a card on hover (100ms). *Reads as:* lightweight affordance on compare/feature tiles. *Transfers to:* any card grid. *Safety:* **production-safe** (opacity only).
- **Scroll-linked navbar recolor** — *Trigger:* scroll-progress. *Mechanism:* the sticky header `transition-colors duration-100` flips text/background as it crosses the dark hero into the light body. *Reads as:* the chrome belongs to whatever surface is behind it. *Transfers to:* any site with alternating dark/light bands. *Safety:* **production-safe** (`motion-reduce:transition-none`).

## Production-safety note
Every technique here is production-safe: motion is confined to `transform`, `opacity`, `color`, and `mask`, there is one pinned element (not a long scroll-jacked theater), and reduced motion is honored throughout. The only cost to watch is the parallax/marquee main-thread work on low-end devices — keep the tile count modest and prefer CSS scroll-driven animations where available.

## Extracted patterns
- `sticky-pipeline-scrollytelling` — pin a section and reveal a multi-stage process step by step as scroll advances, recoloring the active list item and crossfading the paired media.
- `material-swatch-accent-system` — a rotating set of saturated accent hues unified by one shared gradient formula over a warm neutral, so expressive color stays coherent.
