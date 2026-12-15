---
pattern: sticky-stepper-bound-demo
from: lightsprint
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [motion, scrollytelling, feature-section, landing, interactive-showcase]
---

## What it is
A "how it works" section where a numbered step list **and** a product demo panel are pinned together, and scrolling walks an active index down the list. The active step brightens and gets an accent rail; in lockstep, the matching demo card crossfades into the panel. LightSprint uses it for a 5-step agent flow (request → agents build → shared preview → QA → engineer approves), swapping a different product mock per step.

Unlike `sticky-narrative-channel-list` (pins a *heading* while rows scroll past) or `pinned-panel-scrolling-index` (pins an *image* while a list scrolls over it), here **both** the list and the demo are pinned, and the active step is *bound* to demo state — the list is a controller, the panel is its display. Reach for it when each step deserves its own visual, not just a highlighted label.

## Why it works
A tall track gives the reader scroll distance to spend while the pinned pair stays on screen (`height: calc(100svh + steps * step-scroll)`), so native scroll is preserved — no scroll-jacking. One IntersectionObserver per step, with a `rootMargin` that collapses the viewport to a center band (`-50% 0px -50% 0px`), means "active" always equals "the step crossing the middle of the screen," so attention and scroll agree. Only `color` and `opacity` change per step — zero layout, zero reflow, cheap every frame. The honest resting state is the full list plus the first panel, so no-JS and reduced-motion readers get all the content with nothing hidden.

## Reference implementation
```html
<section class="stepper" data-sticky-track>
  <div class="stepper__inner">
    <ol class="stepper__list">
      <li class="step" data-step="0" data-active="true">Anyone requests a change</li>
      <li class="step" data-step="1">Cloud agents pick it up and build</li>
      <li class="step" data-step="2">Refine it in a shared preview</li>
      <li class="step" data-step="3">Automated QA and testing</li>
      <li class="step" data-step="4">Engineers approve the final PR</li>
    </ol>
    <div class="stepper__demo">
      <figure class="panel" data-panel="0" data-active="true"><!-- demo for step 0 --></figure>
      <figure class="panel" data-panel="1"><!-- demo for step 1 --></figure>
      <figure class="panel" data-panel="2"></figure>
      <figure class="panel" data-panel="3"></figure>
      <figure class="panel" data-panel="4"></figure>
    </div>
  </div>
  <!-- one sentinel per step; these flow (not pinned) so they cross the viewport center -->
  <div class="stepper__sentinels" aria-hidden="true">
    <span class="sentinel" data-step="0"></span>
    <span class="sentinel" data-step="1"></span>
    <span class="sentinel" data-step="2"></span>
    <span class="sentinel" data-step="3"></span>
    <span class="sentinel" data-step="4"></span>
  </div>
</section>

<style>
  .stepper { position: relative; }
  /* The sentinels give the section its scroll length: one viewport-ish band per step.
     The sticky inner pins on top of them while they scroll past underneath. */
  .stepper__sentinels { position: absolute; inset: 0; z-index: -1;
    display: grid; grid-auto-rows: 60svh; }
  .stepper__inner {
    position: sticky; top: var(--header-height, 4rem);
    min-height: calc(100svh - var(--header-height, 4rem));
    display: grid; grid-template-columns: minmax(0, 24rem) minmax(0, 40rem);
    gap: var(--space-6); align-items: center;
    max-width: var(--container-lg, 1120px); margin-inline: auto;
  }
  .stepper__list { list-style: none; margin: 0; padding: 0;
    display: flex; flex-direction: column; gap: var(--space-5); }

  /* steps rest muted, brighten + gain an accent rail when active */
  .step {
    font-size: var(--text-xl); font-weight: 400;
    color: var(--color-muted-on-dark);
    border-left: 2px solid transparent; padding-left: var(--space-4);
    transition: color var(--duration-base) var(--ease-standard),
                border-color var(--duration-base) var(--ease-standard);
  }
  .step[data-active="true"] {
    color: var(--color-fg-on-dark);
    border-left-color: var(--color-accent-warm, #ff5619);
  }

  .stepper__demo { position: relative; aspect-ratio: 16 / 10; }
  .panel {
    position: absolute; inset: 0; margin: 0; opacity: 0;
    border-radius: var(--radius-xl); overflow: hidden;
    background: var(--color-surface-dark);
    transition: opacity var(--duration-slow) var(--ease-entrance, cubic-bezier(.32,.06,.4,.9));
  }
  .panel[data-active="true"] { opacity: 1; }

  @media (max-width: 768px) {
    .stepper__inner { position: static; grid-template-columns: 1fr; }
    .stepper__sentinels { display: none; }  /* mobile: plain stacked list + static first panel */
  }

  /* Honest fallbacks: show everything, animate nothing */
  @media (prefers-reduced-motion: reduce) {
    .step { transition: none; }
    .panel { transition: none; }
  }
</style>

<script>
  (() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const steps = [...document.querySelectorAll('.step')];
    const panels = [...document.querySelectorAll('.panel')];
    const sentinels = [...document.querySelectorAll('.sentinel')];
    const setActive = (i) => {
      steps.forEach((s, n) => s.dataset.active = String(n === i));
      panels.forEach((p, n) => p.dataset.active = String(n === i));
    };
    // "active" = the sentinel band currently crossing the vertical center of the viewport
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(+e.target.dataset.step); });
    }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
    sentinels.forEach((s) => io.observe(s));
  })();
</script>
```
