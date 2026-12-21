---
pattern: sticky-pipeline-scrollytelling
from: deepgram
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [feature-section, how-it-works, scroll-theater, motion]
---

## What it is
A two-column section that **pins** while the reader scrolls through its height. The left column is a vertical list of the stages of a process (a data pipeline, an onboarding flow, a set of product capabilities); the right column is a media panel. As scroll progress advances, one stage at a time becomes "active" — it recolors to full ink while the others dim to grey — and the right-hand image + caption crossfade to match. The section reads as a narrated walk through a sequence, using the scroll itself as the "next" button.

## Why it works
The mechanism is a single **active index driven by scroll progress inside a sticky track**, not per-item scroll-jacking. One `position: sticky` wrapper holds the pinned frame; an IntersectionObserver (or a `scroll()` timeline) maps progress to an index `0..n-1`; only `color`/`opacity` change on the list and a crossfade swaps the media. Because nothing animates layout — only paint-cheap properties — it stays smooth, and because the list items remain real text, it's accessible and scannable even with motion off. It transfers to any "how it works", capability tour, or step-by-step explainer: the content is honest static markup; the motion is a progressive highlight layered on top.

## Reference implementation
```html
<section class="pipeline" style="--steps: 6;">
  <div class="pipeline__track">
    <ol class="pipeline__list" aria-label="How it works">
      <li data-i="0" class="is-active">Audio input</li>
      <li data-i="1">Speech-to-text</li>
      <li data-i="2">LLM orchestration</li>
      <li data-i="3">Business logic</li>
      <li data-i="4">External systems</li>
      <li data-i="5">Text-to-speech</li>
    </ol>
    <div class="pipeline__media">
      <figure data-i="0" class="is-active"><img src="/stt.avif" alt="Natural speech converted to text in real time"><figcaption>Natural speech converted to text in real time</figcaption></figure>
      <figure data-i="1"><img src="/llm.avif" alt="Intent routed to the right model"><figcaption>Intent routed to the right model</figcaption></figure>
      <!-- …one figure per step… -->
    </div>
  </div>
  <!-- scroll spacers give the pin something to travel through -->
  <div class="pipeline__spacer" aria-hidden="true"></div>
</section>

<style>
  .pipeline { position: relative; }
  .pipeline__track {
    position: sticky; top: var(--navbar-height, 4.5rem);
    min-height: 80vh; display: grid; grid-template-columns: 1fr 1fr;
    gap: var(--space-8, 48px); align-items: center;
    padding-block: var(--space-8, 48px);
  }
  .pipeline__spacer { height: calc(var(--steps) * 60vh); } /* travel distance */

  .pipeline__list { list-style: none; margin: 0; padding: 0;
    font-size: clamp(2rem, 4vw, 3.5rem); line-height: 1.1; letter-spacing: -0.03em;
    font-weight: 500; }
  .pipeline__list li {
    color: var(--color-muted, #999);
    transition: color var(--duration-fast, 100ms) var(--ease-standard, cubic-bezier(0,0,0.2,1));
  }
  .pipeline__list li.is-active { color: var(--color-fg, #1d1d1d); }

  .pipeline__media { position: relative; aspect-ratio: 4 / 3; }
  .pipeline__media figure {
    position: absolute; inset: 0; margin: 0; opacity: 0;
    border-radius: var(--radius-2xl, 16px); overflow: hidden;
    transition: opacity var(--duration-base, 200ms) var(--ease-entrance, cubic-bezier(0,0,0.2,1));
  }
  .pipeline__media figure.is-active { opacity: 1; }
  .pipeline__media img { width: 100%; height: 100%; object-fit: cover; }
  .pipeline__media figcaption {
    position: absolute; left: var(--space-4, 16px); bottom: var(--space-4, 16px);
    color: var(--color-fg-on-dark, #fff);
  }

  @media (prefers-reduced-motion: reduce) {
    /* jump to a plain stacked list; no pin, no crossfade */
    .pipeline__track { position: static; min-height: 0; }
    .pipeline__spacer { display: none; }
    .pipeline__list li { color: var(--color-fg, #1d1d1d); }
    .pipeline__media figure { position: static; opacity: 1; margin-bottom: var(--space-4, 16px); }
    .pipeline__media figure *,
    .pipeline__list li { transition: none; }
  }
</style>

<script>
  const section = document.querySelector('.pipeline');
  const steps   = Number(getComputedStyle(section).getPropertyValue('--steps')) || 6;
  const lis     = section.querySelectorAll('.pipeline__list li');
  const figs    = section.querySelectorAll('.pipeline__media figure');
  const reduce  = matchMedia('(prefers-reduced-motion: reduce)');

  function setActive(i) {
    lis.forEach(el => el.classList.toggle('is-active', +el.dataset.i === i));
    figs.forEach(el => el.classList.toggle('is-active', +el.dataset.i === i));
  }

  // Scroll progress -> active index, rAF-throttled, no layout thrash.
  let ticking = false;
  function onScroll() {
    if (reduce.matches || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const r = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      setActive(Math.min(steps - 1, Math.floor(progress * steps)));
      ticking = false;
    });
  }
  if (!reduce.matches) {
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
</script>
```

> Prefer CSS scroll-driven animations (`animation-timeline: view()`) where supported to move the index off the main thread; the rAF scroll handler above is the portable fallback. Keep the list as real `<li>` text so it degrades to a scannable sequence with motion disabled.
