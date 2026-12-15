---
pattern: sticky-stacked-card-reveal
from: surbee
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [scroll-theater, feature-section, motion]
---

## What it is
A pinned "stage" that deals a deck of cards: as the reader scrolls through a tall track, the viewport stays still and a series of z-stacked panels each scale + fade into place in turn, newer ones overlaying older. Each card carries a product demo (or image) plus a short side caption. It replaces a vertical list of feature blocks with a single held frame that presents proof points one at a time.

## Why it works
The scroll distance is spent *advancing content*, not scrolling past it, so attention lands on exactly one claim at a time. The pin is a plain `position: sticky; height: 100vh` child inside a taller spacer; progress is read once per frame and mapped to each card's `scale`/`opacity`. Because only `transform` and `opacity` animate (compositor-only), it stays smooth, and the whole thing degrades to a static stacked column when sticky/motion isn't wanted — the content is identical, only the choreography drops.

## Reference implementation
```html
<section class="stack" aria-label="How it works">
  <!-- spacer height = one extra viewport per card, so each card gets a scroll "slot" -->
  <div class="stack__track" style="--cards: 3; height: calc((var(--cards) + 1) * 100vh);">
    <div class="stack__pin">
      <div class="stack__stage">
        <article class="stack__card" style="--i: 0;"><!-- demo/image 0 --></article>
        <article class="stack__card" style="--i: 1;"><!-- demo/image 1 --></article>
        <article class="stack__card" style="--i: 2;"><!-- demo/image 2 --></article>
      </div>
    </div>
  </div>
</section>

<style>
  .stack__pin   { position: sticky; top: 0; height: 100vh; display: grid; place-items: center; overflow: clip; }
  .stack__stage { position: relative; width: min(100vw - 690px, 1000px); aspect-ratio: 1100 / 693; }
  .stack__card {
    position: absolute; inset: 0; z-index: var(--i);
    background: var(--color-surface-2, #f5f5f5);
    border-radius: var(--radius-sm, 4px);
    box-shadow: var(--shadow-sm, inset 0 0 0 1px rgba(0,0,0,0.08));
    overflow: hidden;
    /* resting (JS sets --p: 0..1 as the card enters its slot) */
    --p: 0;
    opacity: var(--p);
    transform: translateY(calc((1 - var(--p)) * 10%)) scale(calc(0.95 + 0.05 * var(--p)));
    will-change: transform, opacity;
    transition: none; /* driven per-frame */
  }

  /* reduced motion OR no-JS: flat stacked column, everything shown */
  @media (prefers-reduced-motion: reduce) {
    .stack__track { height: auto; }
    .stack__pin   { position: static; height: auto; }
    .stack__stage { width: 100%; aspect-ratio: auto; display: grid; gap: var(--space-7, 3rem); }
    .stack__card  { position: relative; inset: auto; opacity: 1; transform: none; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.querySelector('.stack__stage');
  const cards = [...document.querySelectorAll('.stack__card')];
  if (!reduce && stage) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = innerHeight;
      cards.forEach((card, i) => {
        const r = card.closest('.stack__track').getBoundingClientRect();
        const total = r.height - vh;                 // scrollable distance in the track
        const scrolled = Math.min(Math.max(-r.top, 0), total);
        const per = total / cards.length;            // each card owns one slot
        const p = Math.min(Math.max((scrolled - i * per) / per, 0), 1);
        card.style.setProperty('--p', p.toFixed(3));
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    update();
  } else {
    cards.forEach(c => c.style.setProperty('--p', 1)); // show end-state
  }
</script>
```

Notes: the card art/caption markup is yours — keep captions short and let one card ≈ one claim. Prefer CSS scroll-driven animations (`animation-timeline: view()`) where supported and keep this rAF path as the fallback. Pause any inner rAF demo animations when their card's `--p` is 0 (off-screen) to hold the main thread.
