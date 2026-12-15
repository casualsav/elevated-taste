---
pattern: ring-elevated-card-on-tint
from: catalyst-settings
corpus: production
safety: production-safe
tags: [dashboard, forms, surface]
---

## What it is
A white (or `surface`) content panel lifted off a faintly **tinted** page ground using exactly two cues: a 1px hairline **ring** and one micro drop-**shadow**. No border on the box, no heavy card shadow — just enough separation to read as its own surface. The page itself is not pure white but a near-white tint, so the card's whiteness is what reads as "raised."

## Why it works
Three cheap decisions compound. (1) Tinting the page (`zinc-100` ≈ `#f4f4f5`) rather than leaving it white means the white card gains figure/ground contrast for free — elevation without ink. (2) A `box-shadow`-based *ring* (or `outline`) instead of a `border` means the edge costs **zero layout** — the card doesn't grow by 2px and inner content keeps its measure — and the ring sits at ~5% alpha so it never looks drawn-on. (3) A single `0 1px 2px rgba(0,0,0,.05)` shadow adds the faintest lift; stacking a heavy shadow here would make a utilitarian surface look like a marketing card. The whole effect inverts cleanly: on dark, the ground goes `zinc-900`, the "card" becomes `white/5`, and the ring becomes `white/10`. Reuse for any dashboard panel, settings card, table container, or modal body that should feel distinct but quiet.

## Why it works — the knobs
- Ground tint carries the contrast; the card stays the lightest thing on screen.
- Ring (not border) = no layout shift; keep it at 5–8% ink.
- One micro-shadow, not a stack. Depth is suggested, not staged.

## Reference implementation
```html
<div class="page">
  <div class="panel">
    <!-- settings form, table, or any content -->
    <h1 class="panel__title">Settings</h1>
  </div>
</div>

<style>
  .page {
    background: var(--color-surface, #f4f4f5); /* tinted ground, not pure white */
    min-height: 100vh;
    padding: var(--space-6, 24px);
  }

  .panel {
    background: var(--color-bg, #ffffff);           /* lightest surface on screen */
    border-radius: var(--radius-lg, 8px);
    padding: var(--space-6, 24px);
    /* ring + micro-shadow, NOT a border: */
    box-shadow:
      0 0 0 1px var(--color-hairline, rgba(9,9,11,0.05)),   /* the ring */
      0 1px 2px 0 rgba(0,0,0,0.05);                         /* the lift  */
  }
  @media (min-width: 64rem) { .panel { padding: var(--space-10, 40px); } }

  .panel__title {
    font: 600 var(--text-xl, 1.25rem) var(--font-sans, Inter, sans-serif);
    color: var(--color-fg, #09090b);
    margin: 0;
  }

  /* Dark theme: swap the ground/surface/ring; same structure. */
  @media (prefers-color-scheme: dark) {
    .page  { background: var(--color-bg-dark, #18181b); }
    .panel {
      background: var(--color-surface-dark, rgba(255,255,255,0.05));
      box-shadow:
        0 0 0 1px var(--color-border-on-dark, rgba(255,255,255,0.10)),
        0 1px 2px 0 rgba(0,0,0,0.30);
    }
    .panel__title { color: var(--color-fg-on-dark, #ffffff); }
  }
</style>
```
