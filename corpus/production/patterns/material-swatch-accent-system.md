---
pattern: material-swatch-accent-system
from: deepgram
corpus: production
safety: production-safe
tags: [design-system, color, tokens, brand]
---

## What it is
A way to run an *expressive, multi-hue* accent palette without it reading as a random rainbow. Instead of one brand color, you define a **set** of saturated hues — here named after physical materials (quartz magenta, led violet, bakelite orange, clay red, phosphor green, brass yellow, glass blue) — and then unify every one of them by pushing it through a **single shared gradient formula**: the hue holds for the first 55% of a vertical gradient, then fades to the warm page canvas. Each material gets a solid token, a canvas-fade variant, and a transparent-fade variant. Across a long page you rotate which material a section uses, but because the *structure* is identical, the whole thing reads as one coherent system.

## Why it works
Coherence in color comes from shared **structure**, not shared hue. By fixing the gradient angle (180deg), the stop (55%), and the destination (the warm neutral `limestone`), only the hue varies — so seven very different colors still feel like siblings. Pairing the accents with a *warm* near-black / near-white spine (`#1d1d1d` / `#fcfaf8` rather than `#000` / `#fff`) makes the saturated hues pop while keeping the page from feeling clinical. This transfers to any brand that wants variety (per-product, per-section, per-category color) without a design system that looks inconsistent: define the formula once, swap the hue per surface, and never place more than one material per view.

## Reference implementation
```html
<style>
  :root {
    /* warm neutral spine — not pure black/white */
    --canvas:  var(--color-bg,  #fcfaf8);
    --ink:     var(--color-fg,  #1d1d1d);

    /* the material set: one solid token per hue */
    --m-quartz:   var(--color-sticker-quartz,   #e042ff);
    --m-led:      var(--color-sticker-led,      #7f39ff);
    --m-bakelite: var(--color-sticker-bakelite, #fa8100);
    --m-clay:     var(--color-sticker-clay,     #eb2a2e);
    --m-phosphor: var(--color-sticker-phosphor, #7cd941);
    --m-brass:    var(--color-sticker-brass,    #f7f300);
    --m-glass:    var(--color-sticker-glass,    #00b2ff);
  }

  /* ONE formula; `--m` is the only thing a section overrides */
  .swatch {
    --m: var(--m-quartz);
    background-image: linear-gradient(180deg, var(--m) 55%, var(--canvas) 100%);
  }
  .swatch--fade {                 /* same hue, fades to transparent instead of canvas */
    background-image: linear-gradient(180deg, var(--m) 55%, transparent);
  }

  /* rotate the material per section — structure stays identical */
  .section--stt   { --m: var(--m-quartz); }
  .section--agent { --m: var(--m-led); }
  .section--voice { --m: var(--m-bakelite); }
  .section--data  { --m: var(--m-phosphor); }

  /* small accent chip reusing the same token, no new values */
  .chip {
    display: inline-flex; align-items: center; gap: var(--space-2, 8px);
    padding: var(--space-1, 6px) var(--space-3, 12px);
    border-radius: var(--radius-full, 9999px);
    background: var(--m, var(--m-quartz)); color: var(--ink);
    font-family: var(--font-mono, ui-monospace); font-size: var(--text-xs, 0.75rem);
    letter-spacing: 0.03em; text-transform: uppercase;
  }
</style>

<section class="section--stt">
  <span class="chip">Speech-to-text</span>
  <div class="swatch" style="height: 240px; border-radius: var(--radius-2xl, 16px);"></div>
</section>
```

> No magic colors in the formula — only the `--m` hue token changes per surface. Swap the seven material hex fallbacks for your own brand set; the formula and the warm spine are what make them cohere. Keep one material per viewport so the rotation reads as rhythm, not noise.
