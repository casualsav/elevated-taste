---
slug: zenarate
url: https://www.zenarate.com
source: landbook
corpus: production
surface: site
captured: 2026-12-21
award_type: Gallery
score: null
tags: [b2b, saas, ai, enterprise, cx, editorial, light, warm]
when_to_use: [landing, product-marketing, feature-section, hero, interactive-showcase]
directions: [editorial, soft]
layout: [scroll-theater, center-stack]
a11y: [reduced-motion-respected, focus-visible, alt-coverage-high, tap-targets-ok]
provenance:
  gallery_url: https://land-book.com/websites/105304-zenarate
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [sticky-scrollytelling-tour, orbiting-logo-ring]
tokens_snapshot: ../tokens/zenarate.json
screenshots: ../screenshots/zenarate/
---

## What works
- **Editorial serif display + grotesk body + mono eyebrow — a three-voice type system.** A variable serif (upright for calm statements, italic for the emphasized word in every headline — "better than the last", "*customer experience* teams") carries all display type; Manrope carries body/UI; a Suisse-style mono sets 10px uppercase section labels at +1px tracking. Three roles, three typefaces, each doing one job — the italic cut is the ONLY emphasis device, so headlines feel authored rather than styled. Transfers to any brand that wants warmth without decoration.
- **Hierarchy from scale + a single italic accent, not weight.** Display runs ~4× body (64px over 16px) in a mostly-single-weight (500) page; the loudest signal on screen is a lone italicized word, not a bold or a color. Calm at high density — reusable anywhere you're tempted to bold things to create order.
- **Warm near-neutral ground with muted "earth" accents reserved for product moments.** The whole page sits on beige `#f6f6f4` with charcoal `#202121` ink; saturated color appears only inside product mockups (dusty blue, sage green, oxblood) and as one signal yellow for the logo mark, selection highlight, and glow. Color is rationed to mean something. Transfers to any product-marketing page that wants to feel premium and quiet.
- **Sticky scrollytelling instead of a feature grid.** The four-product story ("Perform / Analyze / Evolve / Orchestrate") is told by pinning one mockup card on the left while the reader scrolls a stepped list on the right; the active item inks up, the card's accent color and screenshot crossfade in sync. One region does the work of four feature cards — denser and more guided than the generic three-card row. See `sticky-scrollytelling-tour`.
- **Social proof as a composed object, not a logo strip.** "Trusted by 200+ enterprise CX teams" places customer logos as individually-rotated chips on concentric rings that rotate slowly on scroll — proof becomes a centerpiece with motion, not a muted grey bar. See `orbiting-logo-ring`.
- **Soft, almost-flat elevation.** Cards lean on large radii (16–20px) and faint `0 0 10 rgba(0,0,0,.05)` shadows plus hairline `rgba(208,208,206,.2)` borders rather than drop shadows; depth reads from layering and whitespace. Keeps a busy page restful.

## Design-system read
- **Type:** Three families. **Recital** (variable serif) for display — upright variant for statements, italic variant for the one emphasized word per headline; **Manrope** (grotesk) 400/500 for body + UI; a **Suisse-style mono** for 10px uppercase eyebrows. Scale ≈ 10 / 16 / 20 / 32 / 40 / 48 / 64px; display tracking −1px, body leading ~1.2–1.5, mono tracking +1px. Hierarchy = scale contrast + italic accent, not weight.
- **Color:** Ground beige `#f6f6f4` / `#f2f1ee`, paper white. Ink charcoal `#202121`; muted silver `#8b8b8b`; hairline alloy `#d0d0ce` (mostly at 20–30% alpha). One brand accent: signal yellow `#fde173` (mark, `::selection`, glow). A separate muted "secondary" family — blue `#677fa8`, sage green `#6d7f5e`, oxblood `#6d3139`, sienna `#973f1f`, opal `#e4f1f0` — used only as per-product mockup backdrops, never as UI chrome.
- **Spacing rhythm:** 8px base; section padding steps 32 / 64 / 80 / 120 / 180px (responsive scale). Generous vertical air between sections is the primary separator — few dividers, lots of whitespace.
- **Layout system:** Webflow 12-col (collapses 12→8→2 at breakpoints 479/767/991/1200). Content centered in ~1296px max; prose measures capped ~500–800px. Mostly flex (750 flex vs 25 grid nodes) — a stack of centered sections, not a rigid grid.
- **Layering / page architecture:** Single flat scroll on beige — **no** static backdrop or blend overlay (`has_static_backdrop:false`, `has_blend_overlay:false`). Depth instead comes from **sticky pinning**: a `100vh` `cc_sticky` section pins the product tour, `position:sticky` rails hold the mockup and the stepping nav, and the closing CTA reveals a full-bleed background video as its headline pins. The pinned header is a transparent 56px bar; a `mega-nav__backdrop` dims the page when a menu opens. The z-story is "content pins and flows," not "scroll over a fixed world."
- **Motion / easing intent:** GSAP ScrollTrigger + Lenis smooth scroll. Durations 200/300/500/600/1400ms; easings `ease`, `cubic-bezier(.25,.1,.25,1)` (soft), `cubic-bezier(.625,.05,0,1)` (strong in-out), `cubic-bezier(.16,1,.3,1)` (expo-out). Motion communicates **progression** (list steps, counters, accent crossfades) and **arrival** (gentle fade-rise reveals), never spectacle.
- **Density:** Moderate-to-high information, kept legible by capped measures, big section gaps, and rationed color.
- **Hierarchy:** Scale is the dominant ordering device; the italic serif accent is the secondary one; color/weight are deliberately quiet.
- **Restraint:** No gradients as decoration (one yellow radial glow only), no heavy shadows, no second UI accent color, no bold-weight shouting. Saturated hues are quarantined to product imagery.

## Interaction & motion
- **Sticky scrollytelling product tour** — *Trigger:* scroll-progress inside a pinned `100vh` section. *Mechanism:* a `position:sticky` mockup card stays fixed while a stepped list scrolls past; GSAP/ScrollTrigger inks the active step (silver→charcoal `color` shift on `.bullet`/`h5`), swaps the card screenshot, and crossfades the card's accent background (blue→green→oxblood). *Reads as:* a guided walkthrough — one surface, four chapters. *Transfers to:* multi-product or multi-step feature explainers. *Safety:* **production-safe** (color/opacity + sticky; cheap). See `sticky-scrollytelling-tour`.
- **Orbiting logo ring** — *Trigger:* scroll-progress. *Mechanism:* logo chips are placed polar-style — `rotate(--angle) translateX(--orbit-radius) rotate(90deg)` — on three concentric rings whose `--ring-rotation` is driven slowly by scroll; chips counter-rotate so logos stay upright-ish. *Reads as:* proof-as-constellation, alive but calm. *Transfers to:* logo walls, testimonials, award clouds. *Safety:* **production-safe** if transform-only and reduced-motion-gated; mild spectacle. See `orbiting-logo-ring`.
- **In-view fade-rise reveals** — *Trigger:* in-view (IntersectionObserver, thresholds 0.1/0.5, 200px rootMargin). *Mechanism:* `[data-page-fade]` starts `opacity:0; translateY(16px)` and settles in on intersect. *Reads as:* content arriving, not flying. *Safety:* **production-safe**.
- **Pinned closing CTA over background video** — *Trigger:* scroll-progress. *Mechanism:* the final section pins while the headline `color` shifts charcoal→white and a muted autoplay landscape video + yellow radial glow rise behind it. *Reads as:* a cinematic sign-off. *Safety:* **production-safe** (muted, `pointer-events:none`, `data-video-failed` fallback); keep video lightweight.
- **Typed-custom-property gradient glow on hover** — *Trigger:* hover. *Mechanism:* `@property --stat-gradient-color` animates inside a `radial-gradient` so the glow brightens (yellow→sage) smoothly — not possible with plain variable transitions. *Safety:* **production-safe**, modern-CSS flourish.
- **Image zoom-on-reveal** — cards hold imagery at `scale(1.1)` and ease to `1` (transform-only, `will-change`), a quiet "settle." *Safety:* **production-safe**.

Reduced motion: **respected** — view-transitions are clamped under `prefers-reduced-motion:reduce`, and the pre-animation visibility guard is lifted so pinned/faded content stays visible rather than hidden.

## Production-safety note
Every technique here is production-safe. The only two to watch: the orbiting ring and the pinned video should be `transform`/`opacity`-only, reduced-motion-gated, and the video muted + lazy — otherwise they drift toward spectacle-cost (main-thread, bandwidth).

## Extracted patterns
- `sticky-scrollytelling-tour` — pin one mockup, step a list beside it, sync accent color + screenshot to the active step. Reuse for multi-product/feature stories.
- `orbiting-logo-ring` — polar-placed logo chips on concentric rings with scroll-driven slow rotation. Reuse for logo walls and social proof.
