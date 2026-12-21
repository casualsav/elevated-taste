---
pattern: shoppable-fullbleed-hero
from: belliwelli
corpus: production
safety: production-safe
tags: [hero, ecommerce, landing, full-bleed]
---

## What it is
A full-bleed lifestyle photo that *is* the hero — no split column, no card. The headline is anchored to one corner and one or two **product-shop CTAs (thumbnail + label)** are anchored to the opposite corner, with a thin trust line (star rating + review count) pinned along the top edge. It turns the single most expensive asset a DTC brand owns — a good photograph — into the whole first screen, and makes it shoppable without a form.

## Why it works
The generic hero template (oversized headline + subhead + button over a soft gradient, with a fake product mockup off to the side) spends the first screen on *words about* the product. A full-bleed photo spends it on the product in use, which is what actually converts for food/beauty/apparel. Corner-anchoring is the mechanism that keeps it legible: pushing the headline into one corner and the CTAs into the diagonally opposite corner leaves the photo's subject the clear center, and the two text blocks never fight. Each CTA pairing a **product thumbnail with a short label** ("Shop Gummies") lets you offer two entry points (two product lines, or shop/learn) without a menu, and reads as "pick one and go." A legibility scrim or a photo chosen with a dark quadrant keeps the corner text readable; the overlay header can start in white and crossfade to the brand color once it leaves the image.

## Reference implementation
```html
<section class="fb-hero">
  <img class="fb-hero__photo" src="hero.jpg" alt="Person enjoying the product outdoors" />

  <p class="fb-hero__trust">★★★★★ &nbsp;Over 4,500 5-star reviews</p>

  <h1 class="fb-hero__headline">Fiber you'll actually look forward to.</h1>

  <div class="fb-hero__ctas">
    <a class="fb-hero__cta" href="/gummies">
      <img src="gummies-thumb.jpg" alt="" />
      <span>Shop Fiber Gummies</span>
    </a>
    <a class="fb-hero__cta" href="/powder">
      <img src="powder-thumb.jpg" alt="" />
      <span>Shop Fiber Powder</span>
    </a>
  </div>
</section>

<style>
  .fb-hero {
    position: relative;
    min-height: 88svh;
    display: grid;
    /* three anchor rows: trust (top) / flexible middle / actions (bottom) */
    grid-template-rows: auto 1fr auto;
    padding: var(--space-5, 20px);
    overflow: hidden;
    isolation: isolate;
    color: var(--color-fg-on-dark, #ffffff);
  }
  .fb-hero__photo {
    position: absolute; inset: 0; z-index: -1;
    width: 100%; height: 100%;
    object-fit: cover;
  }
  /* keep corner text legible over a busy photo */
  .fb-hero::after {
    content: ""; position: absolute; inset: 0; z-index: -1;
    background: linear-gradient(
      200deg,
      color-mix(in srgb, #000 22%, transparent) 0%,
      transparent 42%,
      color-mix(in srgb, #000 28%, transparent) 100%
    );
  }

  .fb-hero__trust { margin: 0; font-size: var(--text-sm, 0.875rem); letter-spacing: -0.01em; }

  .fb-hero__headline {
    align-self: start;
    margin: 0;
    max-width: 14ch;
    font-weight: 400;                 /* scale, not weight, carries it */
    font-size: clamp(2.5rem, 6vw, 4.5rem);
    line-height: 0.95;
    letter-spacing: -0.04em;
    text-wrap: balance;
  }

  .fb-hero__ctas {
    align-self: end; justify-self: end;
    display: flex; flex-wrap: wrap; gap: var(--space-3, 12px);
  }
  .fb-hero__cta {
    display: inline-flex; align-items: center; gap: var(--space-2, 8px);
    padding: var(--space-2, 8px) var(--space-4, 16px) var(--space-2, 8px) var(--space-2, 8px);
    border-radius: var(--radius-full, 9999px);
    background: color-mix(in srgb, #fff 90%, transparent);
    color: var(--color-fg, #d2049b);
    font-weight: 600; text-decoration: none;
    transition: transform var(--duration-base, 200ms) var(--ease-standard, cubic-bezier(0.2, 0, 0, 1));
  }
  .fb-hero__cta img { width: 40px; height: 40px; border-radius: var(--radius-full, 9999px); object-fit: cover; }
  .fb-hero__cta:hover { transform: translateY(-2px); }

  @media (prefers-reduced-motion: reduce) {
    .fb-hero__cta { transition: none; }
  }

  /* mobile: headline above, CTAs stack full-width at the bottom */
  @media (max-width: 640px) {
    .fb-hero__ctas { justify-self: stretch; }
    .fb-hero__cta { flex: 1 1 100%; justify-content: center; }
  }
</style>
```
Notes: anchor with a 3-row grid (`auto 1fr auto`) rather than absolute positioning so the layout stays in flow and can't overlap on short viewports. The alt text lives on the `<h1>`-adjacent photo, not the CTA thumbnails (those are decorative beside their labels). Choose or art-direct the photo so the subject sits center and the two anchored corners fall on quieter areas; the scrim is insurance, not a substitute for a good frame.
