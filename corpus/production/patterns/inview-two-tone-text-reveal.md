---
pattern: inview-two-tone-text-reveal
from: surbee
corpus: production
safety: production-safe
trigger: in-view
tags: [feature-section, hero, motion]
---

## What it is
A section headline that resolves into focus as it enters the viewport: the lead line sits in faint ink (a muted tier of the body color), the payoff line is full ink, and the supporting words fade-rise in sequence. It turns a static two-line heading into a sentence that "finishes" at the moment the reader arrives — authority without a bold weight or an accent color.

## Why it works
Two mechanisms, both cheap. (1) **Tone contrast** carries hierarchy from a single ink expressed at two opacities, so the eye is pulled from setup (muted) to claim (solid) with zero extra color. (2) A per-word `opacity 0→1` + `translateY(4px)→0` reveal, gated by one IntersectionObserver and staggered by a CSS custom-property delay, reads as a natural left-to-right settle. Because it animates only `opacity`/`transform` and fires once (`forwards`), it is compositor-cheap and never re-triggers. With reduced motion the words are simply shown — the tone contrast still does the hierarchy work.

## Reference implementation
```html
<h2 class="reveal" aria-label="A research team, in one system">
  <span class="reveal__lead">A research team,</span>
  <span class="reveal__pay">
    <span class="w" style="--d: 0ms">in</span>
    <span class="w" style="--d: 60ms">one</span>
    <span class="w" style="--d: 120ms">system</span>
  </span>
</h2>

<style>
  .reveal { font-weight: 400; letter-spacing: var(--tracking-heading, -0.015em); line-height: 1.2; }
  .reveal__lead { display: block; color: var(--color-muted, rgba(39,38,38,0.40)); }
  .reveal__pay  { display: block; color: var(--color-fg, #272626); }
  .reveal .w { display: inline-block; }

  /* resting state before the section is seen */
  .reveal:not(.is-in) .w { opacity: 0; transform: translateY(4px); }
  .reveal.is-in .w {
    animation: word-fade-in var(--duration-base, 400ms) var(--ease-out, cubic-bezier(0,0,0.2,1)) var(--d, 0ms) both;
  }
  @keyframes word-fade-in {
    from { opacity: 0; transform: translateY(4px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @media (prefers-reduced-motion: reduce) {
    .reveal .w, .reveal:not(.is-in) .w { opacity: 1 !important; transform: none !important; animation: none !important; }
  }
</style>

<script>
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -12% 0px' }); // fire a touch before fully in view
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
</script>
```

Notes: split the payoff line into `.w` spans at build time (or in JS) and set each `--d` as `index * 60ms`. Keep the lead/payoff tone gap large enough to read (≈40% vs 100% ink). The muted lead is the load-bearing idea — the per-word motion is garnish and is the first thing to drop on reduced motion.
