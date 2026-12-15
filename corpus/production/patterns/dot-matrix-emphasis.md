---
pattern: dot-matrix-emphasis
from: lightsprint
corpus: production
safety: production-safe
tags: [type, hero, feature-section, branding]
---

## What it is
A flat-weight headline (everything at `font-weight: 400`) where exactly one word is set in a **dot-matrix / dotted** typeface — LightSprint puts "work­space" in Doto inside an otherwise Suisse Int'l hero, and reuses the same dotted font for metrics (`92/100`) and machine tokens (`SANDBOX-70FH`). One swapped typeface, on a handful of glyphs, signals "software / agents / data" without an icon, badge, or color change.

Reach for it when you want a product's *subject* legible at a glance and your brand is about machines, code, data, or automation. It is the restrained alternative to coloring a word, underlining it, or dropping in an emoji.

## Why it works
The emphasis comes from a **texture contrast**, not a weight or color jump, so it stays calm — the dotted glyphs read as "rendered by a machine" because that is literally what a dot-matrix face evokes (receipts, terminals, LED signage). Because the accent lives in the typeface rather than in bold or a second hue, it composes with a hierarchy already built on scale (big/clean), and it doesn't fight an all-weight-400 system. Keep it to **one target per headline**: two dotted words cancel each other out and the line turns into a ransom note. Ship the real text in the DOM (not an image) so it stays selectable and accessible; if the display font fails to load, the word simply falls back to the body sans and the sentence still reads.

## Reference implementation
```html
<h1 class="headline">
  One <span class="dot">workspace</span> for your team's agents.
</h1>

<p class="metric"><span class="dot">92</span><span class="metric__total">/100</span> merge readiness</p>

<style>
  /* load a dot-matrix display face; Doto (Google Fonts, variable) is one option */
  /* @font-face or <link> for the dotted family → referenced as --font-dot */

  .headline {
    font-family: var(--font-sans);
    font-weight: 400;                 /* emphasis is texture, never weight */
    font-size: var(--text-4xl);
    line-height: 1.05;
    letter-spacing: -0.03em;          /* tighten clean type as it scales up */
    color: var(--color-fg-on-dark);
    max-width: 18ch;
  }

  .dot {
    /* graceful fallback to the body sans if the dotted face isn't ready */
    font-family: var(--font-dot, "Doto"), var(--font-sans);
    font-weight: 600;                 /* dot-matrix faces need weight to stay legible */
    letter-spacing: 0.02em;           /* open the dotted glyphs up a touch */
  }

  .metric { font-family: var(--font-sans); color: var(--color-muted-on-dark);
            font-size: var(--text-sm); }
  .metric .dot { font-size: var(--text-2xl); color: var(--color-fg-on-dark); }
  .metric__total { color: var(--color-muted-on-dark); }
</style>
```

No motion; nothing to disable for reduced-motion. The only cost is one extra web font — subset it to the glyphs you actually set in the dotted face (digits plus the few emphasis words) so it stays tiny.
