---
pattern: dashboard-page-header-actions
from: mui-crud
corpus: production
safety: production-safe
tags: [dashboard, navigation, forms, header]
---

## What it is
The content-area header for an admin / CRUD screen: a small **eyebrow label** (the object or breadcrumb context) over a **bold page title** on the left, and a right-aligned **action cluster** — one or more secondary icon/ghost buttons plus a single emphasized primary CTA — on the right. It sits above the data card and answers "what am I looking at / what can I do here" in one scan line, without a marketing hero.

## Why it works
It gives every screen in a multi-view tool the *same* anchor: title top-left, primary verb top-right, always. Hierarchy is built from position + a modest size/weight jump (a ~14px eyebrow to a ~2.25rem/600 title — a restrained 3–4× ramp suited to a tool, not a landing page), so it stays quiet under dense content. The key move is **registering the primary CTA differently from the accent**: links and selection own the one accent hue, so the main action is given a distinct solid/near-black fill instead — the two never compete, and selection state stays unambiguous. Secondary actions are low-emphasis ghost/icon buttons so there is exactly one obvious next step.

## Reference implementation
```html
<style>
  .page-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-5);
    padding-block: var(--space-5);
  }
  .page-header .eyebrow {
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    color: var(--color-muted);
    margin: 0 0 var(--space-1);
  }
  .page-header h1 {
    font-size: var(--text-3xl);        /* ~2.25rem */
    font-weight: var(--weight-bold);
    line-height: var(--leading-tight);
    letter-spacing: var(--tracking-heading);
    color: var(--color-fg);
    margin: 0;
  }
  .page-actions { display: flex; align-items: center; gap: var(--space-3); }

  /* secondary: low-emphasis ghost/icon button */
  .btn-ghost {
    display: grid; place-items: center;
    min-width: 40px; height: 40px; padding-inline: var(--space-3);
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    color: var(--color-muted);
    cursor: pointer;
    transition: background var(--duration-fast) var(--ease-standard),
                border-color var(--duration-fast) var(--ease-standard);
  }
  .btn-ghost:hover { background: var(--color-surface-2); border-color: var(--color-border-strong); }

  /* primary: NOT the accent — a solid/near-black contained CTA */
  .btn-primary {
    display: inline-flex; align-items: center; gap: var(--space-2);
    height: 40px; padding-inline: var(--space-4);
    background: var(--color-fg);
    color: var(--color-bg);
    border: 0; border-radius: var(--radius-md);
    font-weight: var(--weight-semibold, 600);
    cursor: pointer;
    box-shadow: var(--shadow-sm);
    transition: filter var(--duration-fast) var(--ease-standard);
  }
  .btn-primary:hover { filter: brightness(1.25); }
  .btn-ghost:focus-visible, .btn-primary:focus-visible {
    outline: 2px solid var(--color-focus); outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .btn-ghost, .btn-primary { transition: none; }
  }
</style>

<header class="page-header">
  <div>
    <p class="eyebrow">Employees</p>
    <h1>Employees</h1>
  </div>
  <div class="page-actions">
    <button class="btn-ghost" aria-label="Refresh">⟳</button>
    <button class="btn-primary">+ Create</button>
  </div>
</header>
```

Dark mode: the primary CTA inverts cleanly (`--color-fg-on-dark` fill / dark ink) and ghost buttons move to `--color-surface-dark` + `--color-border-on-dark`; the accent is still spent only on links and selection, never on these buttons.
