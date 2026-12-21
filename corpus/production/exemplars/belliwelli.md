---
slug: belliwelli
url: https://belliwelli.com
source: landbook
corpus: production
surface: site
captured: 2026-12-21
award_type: Gallery
score: null
tags: [ecommerce, cpg, wellness, dtc, pink, playful, monochrome, brand]
when_to_use: [ecommerce, landing, hero, product-marketing, feature-section]
directions: [expressive, editorial]
layout: [full-bleed, editorial-columns]
a11y: [reduced-motion-respected, focus-visible, alt-coverage-high, tap-targets-ok]
provenance:
  gallery_url: https://land-book.com/websites/101153-belliwelli
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [petal-mask-media-reveal, shoppable-fullbleed-hero]
tokens_snapshot: ../tokens/belliwelli.json
screenshots: ../screenshots/belliwelli/
---

## What works
- **One hue, carried all the way into the type.** The whole page runs on a single magenta (`#ff47c2` accent, `#d2049b` as the *copy* color) over a warm off-white tint (`#fff9fd`). The transferable move is that **body text is colored, not neutral gray** — paragraphs are set in pink-dark, borders and icons in the bright accent, backgrounds in two near-white pinks. A near-monochrome palette this committed turns brand recognition into a structural property of the page instead of a logo in the corner; it works because the two pinks are far enough apart in lightness to keep contrast, and one saturated accent does all the pointing. Reusable for any brand confident enough to theme the text itself.
- **Hierarchy from scale, not weight.** Display headings are set at *regular* weight (`400`) at 48–72px with line-height 0.9 and tight `-0.04em` tracking (`--t-h-1: 400 72px/0.9`). Nothing is bold-for-emphasis; size alone does the ordering, so the page reads calm and editorial even though it is loud in color. Transfers to any type system that wants presence without shouting — pick a grotesk with enough character to hold up at one weight.
- **A rounded, slightly-imperfect grotesk sets the entire tone.** Alte Haas Grotesk (humanist, softened terminals) does both headings and body; a single idiosyncratic face is cheaper and more coherent than a display/body pairing and lets the brand personality come from the letterforms rather than from decoration. The only second face (OT Neue Montreal) is reserved for oversized wordmark lockups.
- **Organic petal masks replace rectangular product shots.** The hero product photo is clipped into a scalloped flower silhouette via a CSS `mask` (SVG `url()`), not a rectangle or plain circle. The irregular edge removes a competing alignment line and makes the product read as a cut-out *object* floating on the tint rather than a photo pasted into a frame — a signature that costs one SVG path and no extra DOM. See `petal-mask-media-reveal`.
- **Social proof is motion, not a wall of cards.** Press logos, star-review quotes and UGC run in horizontal **marquee bands** (45 marquee tracks) and an alternating fade carousel, so a huge volume of trust signal occupies a fixed, calm strip instead of ballooning the page. The continuous drift also reads as "lots of people," which is the point for a DTC store.
- **Sticker chrome instead of elevation.** Buttons are full pills; category tags and badges carry a hard 4-corner 1px black offset outline (`1px 1px 0 0 #000, -1px -1px 0 0 #000, …`) that reads as a die-cut sticker. Flat, playful, printable-feeling depth — no drop shadows doing the lifting.

## Design-system read
- **Type:** Two families, one doing almost all the work. Scale ~0.75→4.5rem for UI/headings (a ~6× range) plus an 8.25rem (132px) display lockup. Weights 400/600/700, but headings live at **400** — contrast comes from size and tight negative tracking (`-0.04em` on headings, up to `-0.02em` on the largest display). Body 1rem–1.125rem at leading 1.2–1.3.
- **Color:** Monochrome magenta. Roles: bg = warm off-white `#fff9fd`; surfaces = white / blush `#fff0fa` / subtle `#ffedf9`; **fg/copy = pink-dark `#d2049b`**; accent = `#ff47c2` (fills, borders, icons, links); hairlines = `#ffdcf3`; occasional lilac `#f5b7ff` panels. Semantic pops only on small badges (green `#1eb050`, orange `#ffc56e`). One brand gradient (`#ff2ecd → #ffd1ed`) for sweep fills.
- **Spacing rhythm:** 4px base (`--spacing:.25rem`); common steps 8/12/16/24/32/40/48; section rhythm `--s-section: 100px`. Page gutter is fluid `min(2.5vw, 20px)`, and every container width is expressed as `min(100vw - gutter*2, <max>)` — one formula from 600px to 2000px.
- **Layout system:** Centered content column on a tiered container scale (600/900/1024/1200/1368/1600/1800/2000). Mostly flex (224 flex vs 29 grid); benefit grids are 1/2/3 columns that collapse on mobile. The hero is `full-bleed`; the recurring editorial blocks are 2-up `editorial-columns` with a **sticky** media side. Breakpoints 360→1536, primary jumps at 768/1024.
- **Layering / page architecture:** Essentially a **single flat scroll** — `has_blend_overlay: false`, every content section is transparent over the same tint ground (`transparent_height_pct: 100`), so there is no parallax world behind the page. Depth is purely *sticky chrome*: a sticky announcement bar + sticky header stacked at the top, and per-section `position: sticky` product media that pins while its copy scrolls (the `static-backdrop` flag is just the dimming scrim behind the mobile nav drawer, `opacity:0` until opened). The z-stack above ~1000 is all third-party widgets (cart flyout, accessibility, Alia modal), not design.
- **Motion / easing intent:** Quiet, confident entrances. Base transitions 200–400ms on `cubic-bezier(0,0,.2,1)` / `(.4,0,.2,1)`; signature reveals run 1.1–1.4s on a quart-in-out (`cubic-bezier(.76,0,.24,1)`); one springy `(.34,1.34,.64,1)` for playful pops. Motion communicates *settling into place* (scale-open, rise) rather than spectacle. Reduced-motion is fully respected (marquees pause, scroll-fades disable).
- **Density:** Information-dense (long landing page, lots of proof) but legible because whitespace does the separating and color is uniform — the eye isn't asked to parse new palettes section to section.
- **Hierarchy:** Scale first, color-emphasis second (accent vs copy pink), position third. Weight is deliberately *not* a hierarchy lever.
- **Restraint:** No drop-shadow elevation, no second accent hue competing with the magenta, no bold display weights, no dark mode, no parallax backdrop. The spectacle is all in the color commitment and the organic masks.

## Interaction & motion
- **Petal-mask scale-open** — *Trigger:* in-view (`.is-visible` via IntersectionObserver). *Mechanism:* an SVG flower `mask` on the product photo whose size is driven by an `@property`-typed `--flower-scale` custom property, animated from 0.8→1 (`hero-product-flower-open 1.1s`), paired with a `scale:1.1→1` photo settle. *Reads as:* the product "blooming" into its sticker silhouette. *Transfers to:* any hero/feature image that wants a branded reveal instead of a fade. *Safety:* **production-safe** — animates `transform`/typed-custom-prop, gated behind `prefers-reduced-motion: no-preference`. See `petal-mask-media-reveal`.
- **Scroll-timeline edge fade** — *Trigger:* scroll-progress. *Mechanism:* native CSS scroll-driven animation (`animation-timeline: scroll(self)`) animates a `@property --scroll-fade-t/b/s/e` length that feeds a `mask-image` gradient, fading the leading/trailing edges of scroll containers; `@supports not (animation-timeline: scroll())` falls back to a static mask. *Reads as:* content melting in/out at container edges. *Transfers to:* carousels, overflow rows, any horizontally/vertically scrolled strip. *Safety:* **production-safe** — compositor-only mask, graceful fallback.
- **CSS marquee loop** — *Trigger:* load (continuous). *Mechanism:* duplicated track translated 0→-100% via `@keyframes marquee`; 45 instances carry press logos, reviews and UGC. *Reads as:* volume of social proof. *Transfers to:* logo walls, testimonial strips. *Safety:* **production-safe** — `animation-play-state: paused` under reduced-motion.
- **Sticky-pinned media column** — *Trigger:* scroll-progress. *Mechanism:* the image side of each editorial 2-up is `position: sticky; top: header-space` so it holds in view while the text column scrolls past. *Reads as:* "keep looking at this while I tell you about it." *Transfers to:* feature walkthroughs, spec sections. *Safety:* **production-safe**, pure layout.
- **Header color-crossfade** — *Trigger:* in-view. *Mechanism:* nav text/icons start white over the dark hero photo and crossfade to pink on a pink-tint background once the header leaves the hero. *Reads as:* the chrome "joining" the page. *Transfers to:* any overlay header that sits on imagery then flat ground. *Safety:* **production-safe** (color transition only).
- **Word-stagger headline** — *Trigger:* load. *Mechanism:* hero headline words fade 0→1 at a ~150ms beat (per-word opacity). *Reads as:* the sentence assembling. *Transfers to:* any hero headline. *Safety:* **production-safe**, reduced-motion falls to full opacity.

## Production-safety note
Everything here is production-safe: all signature motion is gated behind `prefers-reduced-motion: no-preference`, marquees pause and scroll-fades disable under reduce, animations stay on `transform`/`opacity`/typed-custom-props, and the scroll-driven effects use native `animation-timeline` with a static `@supports` fallback. The only cost worth flagging is the heavy third-party widget stack (Rebuy, Klaviyo, Alia, accessibility overlay) typical of a Shopify DTC store — a performance/chrome concern, not a design one.

## Extracted patterns
- petal-mask-media-reveal — product/feature image clipped into an organic SVG silhouette that scale-opens in-view; branded reveal that replaces the rectangular hero shot.
- shoppable-fullbleed-hero — full-bleed lifestyle photo with headline anchored to one corner and thumbnail+label product CTAs anchored to the opposite corner.
