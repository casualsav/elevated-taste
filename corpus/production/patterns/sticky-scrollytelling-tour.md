---
pattern: sticky-scrollytelling-tour
from: zenarate
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [feature-section, interactive-showcase, motion]
---

## What it is
A multi-step product/feature story told in one pinned region instead of a row of feature cards. A visual (product mockup, screenshot, or illustration) is held by `position:sticky` on one side while a stepped list scrolls past on the other. As each step enters the viewport it "inks up" (muted → full-ink text), and the pinned visual swaps image and accent color to match the active step. One surface does the work of four cards — denser, guided, and harder to skim past.

## Why it works
Pinning turns scroll distance into a progress bar: the reader *earns* each step, so attention is sequenced rather than scattered across a grid. Anchoring the changing visual in a fixed spot (sticky, not JS-positioned) keeps the eye still while content updates — cheap and jank-free. The only animated properties are `color`, `opacity`, and `background` on the active item plus a crossfaded image, so it stays on the compositor-friendly path. Accent color carries meaning (each product owns a hue) instead of decorating. Transfers to any "N products / N steps / N benefits" section.

## Reference implementation
```html
<section class="tour">
  <!-- sticky visual: stays put while the list scrolls -->
  <div class="tour__stage">
    <div class="tour__card" data-stage>
      <img class="tour__shot" data-shot alt="Perform — guided practice session" src="/perform.webp">
    </div>
  </div>

  <!-- stepped list drives the stage -->
  <ol class="tour__steps">
    <li class="tour__step" data-step data-accent="var(--color-product-blue, #677fa8)" data-img="/perform.webp">
      <span class="tour__eyebrow">Perform</span>
      <p class="tour__lead">Build frontline skill through personalized practice and coaching.</p>
      <a class="tour__cta" href="#">Explore Perform</a>
    </li>
    <li class="tour__step" data-step data-accent="var(--color-product-green, #6d7f5e)" data-img="/analyze.webp">
      <span class="tour__eyebrow">Analyze</span>
      <p class="tour__lead">Understand what's driving your customer experience, then act on it.</p>
      <a class="tour__cta" href="#">Explore Analyze</a>
    </li>
    <li class="tour__step" data-step data-accent="var(--color-product-oxblood, #6d3139)" data-img="/evolve.webp">
      <span class="tour__eyebrow">Evolve</span>
      <p class="tour__lead">Close the loop between coaching and measurable outcomes.</p>
      <a class="tour__cta" href="#">Explore Evolve</a>
    </li>
  </ol>
</section>

<style>
.tour {
  display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-7, 3rem);
  max-width: var(--container-xl, 1280px); margin-inline: auto;
  padding-inline: var(--space-6, 2rem);
}
.tour__stage { position: relative; }
/* the visual is pinned for the length of the section */
.tour__card {
  position: sticky; top: 12%;
  aspect-ratio: 4 / 5; border-radius: var(--radius-xl, 16px);
  background: var(--color-product-blue, #677fa8);
  display: grid; place-items: center; overflow: hidden;
  transition: background var(--duration-slow, 320ms) var(--ease-standard, cubic-bezier(0.2,0,0,1));
}
.tour__shot {
  width: 86%; border-radius: var(--radius-lg, 12px);
  box-shadow: var(--shadow-lg, 0 12px 32px rgba(11,13,18,0.12));
  transition: opacity var(--duration-base, 200ms) var(--ease-standard, cubic-bezier(0.2,0,0,1));
}
.tour__steps { list-style: none; margin: 0; padding: 0; }
/* each step is roughly viewport-tall so one is active at a time */
.tour__step { min-height: 72vh; display: flex; flex-direction: column; justify-content: center; gap: var(--space-4, 1rem); }
.tour__eyebrow { font-size: var(--text-4xl, 3rem); line-height: var(--leading-tight, 1.1); color: var(--color-muted, #8b8b8b); transition: color var(--duration-slow, 320ms) var(--ease-standard, cubic-bezier(0.2,0,0,1)); }
.tour__lead, .tour__cta { opacity: 0.35; transition: opacity var(--duration-slow, 320ms) var(--ease-standard, cubic-bezier(0.2,0,0,1)); }
/* active step */
.tour__step[data-active] .tour__eyebrow { color: var(--color-fg, #202121); font-style: italic; }
.tour__step[data-active] .tour__lead,
.tour__step[data-active] .tour__cta { opacity: 1; }

@media (max-width: 768px) {
  .tour { grid-template-columns: 1fr; }
  .tour__card { position: static; }        /* no pinning on small screens */
  .tour__step { min-height: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .tour__card, .tour__shot, .tour__eyebrow, .tour__lead, .tour__cta { transition: none; }
  .tour__lead, .tour__cta { opacity: 1; }   /* reveal everything up front */
}
</style>

<script>
// Observe steps; the one most in view becomes active and drives the sticky stage.
const steps = [...document.querySelectorAll('[data-step]')];
const card  = document.querySelector('[data-stage]');
const shot  = document.querySelector('[data-shot]');
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    steps.forEach((s) => s.removeAttribute('data-active'));
    e.target.setAttribute('data-active', '');
    card.style.background = e.target.dataset.accent;
    const next = e.target.dataset.img;
    if (next && shot.getAttribute('src') !== next) {
      shot.style.opacity = '0';
      shot.addEventListener('transitionend', function once() {
        shot.src = next; shot.style.opacity = '1';
        shot.removeEventListener('transitionend', once);
      }, { once: true });
    }
  });
}, { threshold: 0.5, rootMargin: '-25% 0px -25% 0px' });
steps.forEach((s) => io.observe(s));
</script>
```
