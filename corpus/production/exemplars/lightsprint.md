---
slug: lightsprint
url: https://lightsprint.ai
source: landbook
corpus: production
surface: site
captured: 2026-12-15
award_type: Gallery
score: null
tags: [ai, saas, b2b, dark, developer-tools, agents, grain]
when_to_use: [landing, product-marketing, feature-section, hero, interactive-showcase]
directions: [minimalist, soft]
layout: [scroll-theater, split-hero]
a11y: [reduced-motion-respected, focus-visible, alt-coverage-high, tap-targets-ok]
provenance:
  gallery_url: https://land-book.com/websites/104664-lightsprint-software-factory-for-product-teams
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [sticky-stepper-bound-demo, dot-matrix-emphasis]
tokens_snapshot: ../tokens/lightsprint.json
screenshots: ../screenshots/lightsprint/
---

## What works
- **Hierarchy from scale + texture, not weight.** Every heading ships at `font-weight: 400` (`--font-heading-weight: 400`, confirmed on the h1/h2/h3) — the page never reaches for bold to rank things. A 48px display over a 16px body is a 3× scale jump, and tightening tracking as size grows (`-1.2px` at 48px, `-1.05px` at 42px, `0` at body) does the ranking that weight usually does. The result reads calm and editorial even on a dense product page. Transfers to any product-marketing site that wants to feel composed rather than shouty.
- **One warm accent against a near-black warm grey.** The whole UI is `#1c1c1b` ground + off-white text, and a single saturated orange (`#ff5619`, hover `#ff7847`) carries 100% of the emphasis — primary CTA, active link, focus ring, the duotone hero grain. Restricting color to one hue makes the accent an attention token: wherever orange appears, that is the thing to do. Reusable as a discipline (pick one accent, spend it only on action).
- **A grain-textured duotone backdrop makes flat mockups feel physical.** Product panels sit on a risograph-style orange/grey halftone image (`hero-vis-bg.avif`) instead of a flat fill or the usual soft gradient. The grain is the only "texture" on an otherwise clean page, so it reads as a deliberate brand surface rather than decoration — and it rescues the demos from the generic "fake dashboard floating on a gradient" cliché. Transfers wherever a hero needs warmth without a photograph.
- **The core feature story is a pinned stepper that drives a live demo.** Rather than three static feature cards, the "One workspace" section pins a 5-step list *and* a product panel together; scrolling walks the active step down (text brightens, an accent rail slides) and crossfades the matching demo card into the panel. The page teaches a sequence (request → agents build → shared preview → QA → engineer approves) in the reader's own scroll. See `sticky-stepper-bound-demo`.
- **Dot-matrix type spotlights the "machine" words.** A dotted variable font (Doto) is used for exactly one word in the headline ("work­space"), for metrics (`92/100`), and for machine tokens (`SANDBOX-70FH`) — a single typographic accent that says "software/agents" without an icon or illustration. One extra typeface, used on a handful of glyphs, carries the whole product metaphor. See `dot-matrix-emphasis`.
- **Restraint at the component layer.** Rounded cards (`~14px`), hairline `#303030` strokes, soft multi-layer shadows, 8px radii on buttons — nothing is loud. Depth comes from glass (`backdrop-filter: blur(12–32px)` on translucent surfaces) and shadow, not borders or color blocks, so stacked panels separate by elevation rather than outline.

## Design-system read
- **Type:** Suisse Int'l for display + body (one family does nearly everything), Inter for the in-mock app UI, Doto (dot-matrix variable) as an accent only. Scale ≈ 48 / 42 / 24 / 17 / 16 / 15 / 12px; the live ramp is `--font-size-*` (3rem → 0.75rem). Hierarchy is **scale + tracking**, not weight — all headings are 400. Tracking ramps negative with size (`-1.2px`→`0`).
- **Color:** warm near-black ground `#1c1c1b`; surfaces `#202022` / `#292929`; text off-white `#f4f4f4`→`#d8d7d7`→muted `#b9b8b6`→subtle `#7c7c7c`; one accent orange `#ff5619` (link `#c94508`); semantic chips green `#9cf087`, red `#f59366`, purple `#9d4dff`, blue `#8dc1eb` used only inside the demo UI. Strokes `#303030`/`#2b2b2c`, hairline `#272727`.
- **Spacing rhythm:** base `0.25rem` (`--spacing`); common gaps 6/12/40px; section rhythm is large and asymmetric (`py` 80px → 180px at lg), so sections breathe. Content column caps ~480–500px inside a 1120px (`70rem`) max width.
- **Layout system:** mostly flex (505 flex vs 1 grid node); 2- and 3-column feature grids collapse to 1 on mobile (breakpoints 767/768/991). Hero and feature rows are split (copy left, demo right). The defining skeleton is the sticky scroll-theater stepper, not a grid.
- **Layering / page architecture:** single flat dark scroll — **no fixed backdrop, no blend overlay** (`has_static_backdrop: false`, `has_blend_overlay: false`). Depth is built two ways: (1) `position: sticky` pins (header at z-50; the stepper's inner at `top: header-height`; the demo centered at `top: calc((100svh + header)/2)`), and (2) glass — translucent surfaces with `backdrop-filter: blur()` layered over the grain. Sections are transparent over the body ground, so the ground reads as one continuous world.
- **Motion / easing intent:** quiet and functional. UI transitions 150ms `cubic-bezier(.4,0,.2,1)`; reveals 300ms `cubic-bezier(.32,.06,.4,.9)`; panel items 420ms `cubic-bezier(.22,1,.36,1)` on a 70ms stagger. Motion exists to pace reading and to swap demo state — never to decorate.
- **Density:** high information (full product demos, a 5-step flow, logo wall, testimonials, FAQ) kept legible by whitespace and the single-active-item rule — only one step/panel is "lit" at a time, so the eye always has one target.
- **Hierarchy:** dominant ordering device is **scale**, backed by brightness (muted→bright text to mark the active/important line).
- **Restraint:** no bold headings, no second accent hue, no gradient-wash hero, no floating 3D, no autoplay spectacle. The one indulgence (grain + dotted font) is tightly rationed.

## Interaction & motion
- **Sticky-stepper-bound demo (scrollytelling).** *Trigger:* scroll-progress + in-view. *Mechanism:* a tall track (`height: calc(100svh + steps*60svh)`) holds a `position: sticky` inner that pins the step list and the demo panel together; an IntersectionObserver with `rootMargin: -50% 0 -50% 0` (fires at viewport center) sets the active step index, which drives both the step's brightness/accent rail and which `[data-stepper-panel][data-active]` crossfades in. *Reads as:* a guided product tour at the reader's own pace. *Transfers to:* any 3–6 step "how it works" with a demo per step. *Safety:* **production-safe** — only `opacity`/`color` animate (no reflow); native scroll is preserved (no scroll-jacking). Cost: one tall section and a few IOs. See `sticky-stepper-bound-demo`.
- **In-view fade-rise with staggered children.** *Trigger:* in-view. *Mechanism:* `[data-reveal]` toggles `opacity` 0→1 (300ms) and child `[data-reveal-item]`s inherit an index-based `transition-delay` (`--w-reveal-stagger: 45ms`), gated by IO (`rootMargin: 100px` / `-15%` bottom). *Reads as:* content arriving in order. *Transfers to:* card grids, feature lists. *Safety:* **production-safe**; opacity-only. (Corpus already has `inview-fade-rise-stagger`.)
- **Panel-stagger-rise.** *Trigger:* in-view (per active panel). *Mechanism:* when a demo panel activates, its `[data-stagger-item]`s play a tiny `translateY(10px)→0` + opacity on a 70ms interval. *Reads as:* the demo "assembling" itself. *Transfers to:* any mock that should look alive on reveal. *Safety:* **production-safe**; transform/opacity only.
- **Logo marquee + loader spin/pulse.** *Trigger:* load (infinite). *Mechanism:* `@keyframes marquee` translate loop for the trust strip; `spin`/`pulse` for the working-state loader. *Safety:* **production-safe**; small, off the critical path.
- **Hover affordances.** Nav links shift muted→bright (`#b9b8b6`→`#d8d7d7`) or dim to `opacity: .75`; buttons get a lighter gradient. Cheap, legible, no layout shift.
- **Reduced motion: fully respected.** Multiple `@media (prefers-reduced-motion: reduce)` blocks jump reveals/panels straight to their end state, kill transitions, disable the view-transition navigation, and clamp global `transition/animation-duration` to `0.01ms`. There's also a `@media (scripting: none)` fallback that shows all content. This is the model to copy.

## Production-safety note
- Everything here is **production-safe**. The scrollytelling never hijacks scroll (it's sticky + IO, not scroll-jacked), animates only compositor-friendly properties, and degrades to full static content under reduced-motion and no-JS. The only taste caution: the pinned stepper eats ~3× viewport of scroll height, so reserve it for the one story worth that real estate.

## Extracted patterns
- `sticky-stepper-bound-demo` — pin a step list and a demo panel together; scroll advances the active step and swaps the matching demo card. Use for a "how it works" flow with a live demo per step.
- `dot-matrix-emphasis` — spotlight one word / metric / machine-token in a flat-weight headline with a dotted (dot-matrix) typeface. Use to signal "software/agents/data" without an icon.
