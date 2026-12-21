---
pattern: orbiting-logo-ring
from: zenarate
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [social-proof, logo-wall, motion]
---

## What it is
A social-proof section ("Trusted by 200+ teams") that arranges customer logos as individually-rotated chips on one or more concentric rings around a centered headline, then rotates the whole constellation slowly as the page scrolls. It replaces the flat grey logo strip with a composed, living centerpiece — proof you look *at*, not past.

## Why it works
Each chip is positioned by pure polar math — `rotate(angle) translateX(radius) rotate(-angle)` — so you distribute N items evenly on a circle with one CSS custom property per chip and zero per-item layout code. Driving a single ring-level `--ring-rotation` from scroll progress animates the entire ring by compositing one transform, keeping it cheap; a counter-rotation on each chip keeps logos legible. The ring radius is set in `vw` so the composition scales with the viewport, and inner rings can hold fewer, nearer logos for depth. Transfers to logo walls, award clouds, testimonial avatars, or any "many small proofs" moment.

## Reference implementation
```html
<section class="ring-proof">
  <p class="ring-proof__headline">Trusted by 200+ enterprise teams <em>globally.</em></p>

  <div class="ring" data-ring style="--orbit-radius: 32vw;">
    <!-- set --angle per chip: 360 / count * index -->
    <span class="chip" style="--angle: 0deg;"><img src="/logo1.svg" alt="Acme"></span>
    <span class="chip" style="--angle: 45deg;"><img src="/logo2.svg" alt="Globex"></span>
    <span class="chip" style="--angle: 90deg;"><img src="/logo3.svg" alt="Initech"></span>
    <span class="chip" style="--angle: 135deg;"><img src="/logo4.svg" alt="Umbrella"></span>
    <span class="chip" style="--angle: 180deg;"><img src="/logo5.svg" alt="Soylent"></span>
    <span class="chip" style="--angle: 225deg;"><img src="/logo6.svg" alt="Hooli"></span>
    <span class="chip" style="--angle: 270deg;"><img src="/logo7.svg" alt="Stark"></span>
    <span class="chip" style="--angle: 315deg;"><img src="/logo8.svg" alt="Wayne"></span>
  </div>
</section>

<style>
.ring-proof {
  position: relative; min-height: 80vh; display: grid; place-items: center;
  background: var(--color-bg, #f6f6f4); overflow: hidden;
}
.ring-proof__headline {
  position: relative; z-index: 1; max-width: 22ch; text-align: center;
  font-size: var(--text-3xl, 2.25rem); color: var(--color-fg, #202121);
}
.ring-proof__headline em { font-style: italic; }

.ring {
  position: absolute; inset: 0;
  /* scroll drives this; see script + reduced-motion fallback */
  --ring-rotation: 0deg;
}
.chip {
  position: absolute; top: 50%; left: 50%;
  width: 80px; height: 80px; margin: -40px 0 0 -40px;
  display: grid; place-items: center;
  background: var(--color-paper, #fff);
  border: 1px solid var(--color-hairline, rgba(208,208,206,0.2));
  border-radius: var(--radius-xl, 16px);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(11,13,18,0.06));
  /* place on the ring, then counter-rotate so the logo stays upright */
  transform:
    rotate(calc(var(--angle) + var(--ring-rotation)))
    translateX(var(--orbit-radius, 32vw))
    rotate(calc(-1 * (var(--angle) + var(--ring-rotation))));
}
.chip img { width: 56%; height: auto; opacity: 0.85; }

@media (max-width: 768px) {
  .ring { --orbit-radius: 46vw; }  /* pull logos in on narrow screens */
}
</style>

<script>
// Scroll-progress → ring rotation. Prefer CSS scroll-driven animation where supported;
// this rAF version is the portable fallback and is reduced-motion aware.
const ring = document.querySelector('[data-ring]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if (ring && !reduce.matches) {
  let ticking = false;
  const update = () => {
    const r = ring.getBoundingClientRect();
    // progress of the section through the viewport, roughly -1 → 1
    const p = (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight;
    ring.style.setProperty('--ring-rotation', (p * 24).toFixed(2) + 'deg'); // gentle
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}
// reduced motion: --ring-rotation stays 0deg; the ring renders as a static composition.
</script>
```
