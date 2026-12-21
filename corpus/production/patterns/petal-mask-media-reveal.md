---
pattern: petal-mask-media-reveal
from: belliwelli
corpus: production
safety: production-safe
trigger: in-view
tags: [hero, feature-section, media, motion]
---

## What it is
A product or feature photo clipped into an **organic silhouette** (a scalloped flower, a blob, a fat squircle) with a CSS `mask`, that **scale-opens as it enters view** — the mask grows from ~0.8 to full size while the photo settles from a slight zoom. It replaces the default rectangular hero shot with a branded cut-out that reads as an *object* floating on the page, and gives it a reveal that belongs to the brand instead of a generic fade.

## Why it works
A rectangle gives an image four hard edges that compete with your text columns for alignment; an irregular mask removes all four, so the only strong verticals left are the ones you meant. Masking (rather than exporting a pre-cut PNG) keeps the shape responsive and lets you animate it. The reveal is driven by an **`@property`-typed custom property** (`--mask-scale`) so the mask *size* can be transitioned/animated — plain custom properties can't tween, typed ones can, and it stays on the compositor. Gating on an `.in-view` class (set by `IntersectionObserver`) means it fires once, when seen, not on a scroll handler. The whole thing costs one SVG path and no extra DOM, and degrades to a plain visible image under reduced motion.

## Reference implementation
```html
<figure class="petal-media" aria-label="Product">
  <img src="product.jpg" alt="Daily fiber gummies jar" />
</figure>

<style>
  /* typed custom prop so the mask size can animate */
  @property --mask-scale {
    syntax: "<number>";
    inherits: false;
    initial-value: 1;
  }

  .petal-media {
    position: relative;
    aspect-ratio: 1 / 1;
    /* brand silhouette: swap the SVG path for your own shape */
    --petal: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3E%3Cpath fill='black' d='M19.26 2.68a4.6 4.6 0 0 1 8.07 6.62 4.6 4.6 0 0 1 0 10.4 4.6 4.6 0 0 1-8.07 6.62 4.6 4.6 0 0 1-8.52 0 4.6 4.6 0 0 1-8.07-6.62 4.6 4.6 0 0 1 0-10.4 4.6 4.6 0 0 1 8.07-6.62 4.6 4.6 0 0 1 8.52 0Z'/%3E%3C/svg%3E");
    -webkit-mask: var(--petal) center / calc(100% * var(--mask-scale)) auto no-repeat;
            mask: var(--petal) center / calc(100% * var(--mask-scale)) auto no-repeat;
    background: var(--color-surface-2, #fff0fa);
  }
  .petal-media img {
    width: 100%; height: 100%;
    object-fit: cover;
    transform: scale(1);
  }

  @media (prefers-reduced-motion: no-preference) {
    .petal-media { --mask-scale: 0.8; }
    .petal-media img { transform: scale(1.1); }
    .petal-media.in-view {
      --mask-scale: 1;
      transition: --mask-scale 1.1s var(--ease-entrance, cubic-bezier(0.76, 0, 0.24, 1));
    }
    .petal-media.in-view img {
      transform: scale(1);
      transition: transform 1.4s var(--ease-entrance, cubic-bezier(0.76, 0, 0.24, 1));
    }
  }
  /* reduced motion: no reveal, image simply shown at rest in its silhouette */
  @media (prefers-reduced-motion: reduce) {
    .petal-media { --mask-scale: 1; }
  }
</style>

<script>
  // fire once, when the figure is ~20% visible
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    }
  }, { threshold: 0.2 });
  document.querySelectorAll('.petal-media').forEach((el) => io.observe(el));
</script>
```
Notes: the `@property` tween is the whole trick — without the typed declaration the `--mask-scale` transition is ignored and the mask jumps. If you need Safari < 16.4 support, animate a wrapper `transform: scale()` instead and keep the mask size fixed; the silhouette reveal is slightly less clean but still compositor-only.
