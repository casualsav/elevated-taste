---
slug: surbee
url: https://www.surbee.dev
source: landbook
corpus: production
surface: site
captured: 2026-12-15
award_type: Gallery
score: null
tags: [ai, saas, b2b, research, data-quality, monochrome, editorial]
when_to_use: [landing, product-marketing, feature-section, interactive-showcase]
directions: [minimalist, editorial]
layout: [scroll-theater, center-stack]
a11y: [reduced-motion-respected, focus-visible, alt-coverage-high, tap-targets-ok]
provenance:
  gallery_url: https://land-book.com/websites/104778-surbee-frontier-ai-quality-layer-for-survey-data
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [sticky-stacked-card-reveal, inview-two-tone-text-reveal]
tokens_snapshot: ../tokens/surbee.json
screenshots: ../screenshots/surbee/
---

## What works (transferable principles)
- **Hierarchy from scale + color, almost never weight.** The display face sits at ~400 weight everywhere (68px hero, 40px section heads, 22px card titles); size jumps 4×+ from 16px body and ink fades to muted (`#272626` → 62% → 40%) do all the ranking. A near-single-weight page reads calm and editorial even at high density — reusable anywhere you want authority without "bold-everything" shoutiness.
- **Tight negative tracking scaled to size.** Big type gets progressively tighter letter-spacing (−1.7px at 68px, −1px at 40px, −0.4px at 22px) while body stays neutral. This size-proportional ramp is what makes a plain grotesk read as a designed display face — port it as a `tracking` token ramp, not a per-heading guess.
- **Monochrome ink + one warm off-white, color reserved for data.** The whole chrome is `#272626` ink on `#fafafa`/`#f5f5f5` warm neutrals with `#ebebeb` hairlines; saturated color appears *only* inside the product demos (pastel category chips, an orange "flag" signal). Color becomes information, not decoration — a strong move for data/trust products.
- **1px inset rings instead of borders + shadows.** Cards and controls use `box-shadow: inset 0 0 0 1px rgba(0,0,0,.08)` and a single soft lift (`0 18px 40px -16px`) rather than solid borders or heavy elevation. The result is crisp edges that survive on any background and never muddy — a cleaner default than `border + drop-shadow`.
- **Product UI is the hero, art-directed like editorial.** Instead of a fake dashboard screenshot, each claim pairs a *working* animated micro-UI (verification table, waveform, simulated-participant counter) floated over a soft blurred photo plate, plus a scattered photo collage section. The page sells "authenticity" by *showing the mechanism animate* — avoids the generic three-feature-card template entirely.
- **A glass, pointer-transparent nav that frames rather than blocks.** The sticky header container is `pointer-events: none` with only its chips interactive, each a `backdrop-filter: blur(50px) saturate(1.4)` pill. It floats over content without a solid bar — lighter than a full nav band while staying legible over any scroll position.

## Design-system read
- **Type:** Custom grotesk display face ("Surbee Sans") for headings at weight 400 + Figtree for body + Geist Mono for tabular numbers/micro-labels. Scale is fluid (`clamp`/`calc`) spanning ~11px → 68px, roughly a 1.3–1.4 ratio but widened at the display end. Hierarchy = scale contrast + ink opacity, with size-proportional negative tracking.
- **Color:** Ground `#fafafa` / panels `#f5f5f5` (warm beige-grey) / surfaces `#ffffff`. One ink `#272626` expressed at 100/62/40% for text rank. Hairline `#ebebeb`→`#dedede`. The only hues live in demo data: category pastels (blue `#e3effd`/`#2a6fc4`, green/purple/red tints at ~20% alpha) and an orange signal `#fe805c`/`#e0652d` for "flagged" states. CTAs are near-black ink pills.
- **Spacing rhythm:** 4px base (`--spacing: .25rem`); tight control padding (8–10px) but very generous section rhythm (section margins ~100–130px, `padding: 61px 0 140px`). Whitespace, not rules, separates sections.
- **Layout system:** 1440 max shell, content measures of 900 / 620px; CSS grid + flex mix (88 grids / 126 flex). Collapses 4→3 columns on mobile, 6 nav links → hamburger. Demo cards use fixed internal grids (e.g. `340px minmax(0,1fr)`).
- **Layering / page architecture:** Mostly a single warm scroll, but the signature is a **pinned sticky "stage"** (`.jj-stk`, 96%×100vh, `position: sticky`) where z-stacked demo cards deal in as you scroll. A fixed `z-index:-1` beige plate sits under one band for a seam of depth; a fixed cookie card and a glass sticky nav float above. No blend/mix layers — depth comes from the pin + stack, not compositing.
- **Motion / easing intent:** House easing is `cubic-bezier(0.22, 1, 0.36, 1)` (soft overshoot-free settle) with `ease-out`; durations cluster 140–250ms for UI and 400–900ms for reveals; stagger ~500ms. Motion is custom rAF + IntersectionObserver (no GSAP/library). Everything communicates *verification happening*: counters tick, waveforms draw, rows settle.
- **Density:** High inside the demos (data tables, score meters) kept legible by hairlines, tabular-nums and muted labels; low in the surrounding editorial copy. The contrast between dense demo and airy frame is the rhythm.
- **Hierarchy:** Dominant ordering device is **scale**, backed by ink-opacity tiers; position (centered hero vs. offset collage) does secondary work.
- **Restraint:** No gradients-as-decoration, no bold weights, no colored hero, no stock-dashboard mockup, no drop-shadow stacks. Color and motion are spent only where they carry meaning.

## Interaction & motion (techniques)
- **Sticky-stacked card reveal (scroll-theater deck).** *Trigger:* scroll-progress inside a pinned sticky track. *Mechanism:* a tall spacer (`height: calc(var(--pin) + 100vh)`) holds a `position: sticky; height: 100vh` stage; absolutely-stacked cards each start `translateY(10%) scale(.95)` and are driven to `scale(1)`/opacity 1 by per-card scroll progress (rAF + IO `rootMargin: 100000px 0px -12% 0px`), newer cards overlaying older by z-index. *Reads as:* a deck being dealt — each proof point presented in turn without the viewport moving. *Transfers to:* feature walkthroughs, "how it works" sequences. *Safety:* **production-safe** (only `transform`/`opacity`, `will-change` scoped); collapses to a static stacked column on mobile. See `patterns/sticky-stacked-card-reveal.md`.
- **In-view two-tone / word-fade text reveal.** *Trigger:* in-view (IntersectionObserver). *Mechanism:* a heading's lead line sits at `--jj-m40` (40% ink) while the payoff line is full ink; body words animate `word-fade-in` (`opacity 0→1`, `translateY(4px)→0`, 0.4s ease-out, `forwards`) as the block enters. *Reads as:* a sentence resolving into focus — a reading pull toward the claim. *Transfers to:* any text-forward section headline. *Safety:* **production-safe**. See `patterns/inview-two-tone-text-reveal.md`.
- **Fade-rise entrance with stagger.** *Trigger:* in-view/load. *Mechanism:* section blocks fade + `translateY` on entry, ~500ms stagger via IO. *Reads as:* orderly settling. *Transfers to:* any section reveal. *Safety:* **production-safe**.
- **Editorial collage parallax.** *Trigger:* scroll-progress. *Mechanism:* ~6 absolutely-placed photo tiles translate at differing rates against the scroll, building depth around the "Every answer on earth" headline. *Reads as:* an art-directed spread, not a UI. *Transfers to:* brand/mission sections. *Safety:* **production-safe** if kept transform-only (hidden on mobile here); mild motion-sickness risk if rates are large — keep subtle and honor reduced-motion.
- **Glass nav chips with hover fill.** *Trigger:* hover. *Mechanism:* `backdrop-filter: blur(50px) saturate(1.4)` pills in a `pointer-events:none` header; on hover bg goes `rgba(255,255,255,.7)` and text muted→ink (0.15s). *Reads as:* a floating, non-blocking chrome. *Transfers to:* any over-content nav. *Safety:* **production-safe** (backdrop-filter cost is minor at this scale).
- **Self-contained demo micro-animations.** Waveforms draw, "Thinking" pulses, counters tick "0 of 12", rows settle (64 `@keyframes`, ~1362 rAF ticks). Canned and scoped to the demo cards. *Safety:* **production-safe** but rAF-heavy — gate off-screen and respect reduced-motion (this site does: 19 PRM rules, `respectsReducedMotion: true`).

## Production-safety note
All notable techniques are production-safe: the page animates only `transform`/`opacity` on the hot path, gates reveals with IntersectionObserver, and ships a genuine reduced-motion story (reveals jump to end-state, mobile drops the pin and the collage). The only thing to watch porting it is rAF density in the demo widgets — pause them when off-screen.

## Extracted patterns
- `sticky-stacked-card-reveal` — pin a stage and deal z-stacked cards in on scroll progress; reuse for feature walkthroughs.
- `inview-two-tone-text-reveal` — muted lead line + ink payoff with per-word fade-rise on enter; reuse for text-forward section heads.
