---
pattern: sticky-data-grid-header
from: mui-dashboard
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [data-table, dashboard, sticky]
---

## What it is
A scroll-contained data table whose column-header row stays pinned to the top (and, optionally, whose summary/pagination row stays pinned to the bottom) while the body rows scroll between them. The header is `position: sticky; top: 0` with its own opaque background and a hairline bottom border so rows slide *under* it cleanly; a bottom-pinned footer mirrors it for totals or paging controls.

## Why it works
In a long table the single most expensive thing to lose is the column meaning — once the header scrolls away, every cell becomes an unlabeled number. `position: sticky` keeps the labels present for the cost of two CSS declarations and no JavaScript or scroll listener, so it degrades gracefully and never jank the main thread. The trick that makes it look finished: give the sticky row a solid background (not transparent) and a bottom hairline, and a modest `z-index`, so body content passes beneath it instead of showing through. Pin the footer the same way to keep totals and pagination reachable without scrolling to the end. No animation, so it is inherently reduced-motion-safe.

## Reference implementation
```html
<!-- framework-neutral; var(--token) names from /tokens/tokens.json -->
<style>
  .grid-wrap {
    max-height: 420px;                      /* the scroll container */
    overflow: auto;
    border: 1px solid var(--color-border, #e3e6eb);
    border-radius: var(--radius-md, 8px);
    background: var(--color-surface, #fff);
  }
  .grid { width: 100%; border-collapse: separate; border-spacing: 0; }

  .grid thead th {
    position: sticky; top: 0; z-index: 2;
    background: var(--color-surface, #fff);            /* MUST be opaque */
    border-bottom: 1px solid var(--color-border, #e3e6eb);
    text-align: left;
    padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
    font-size: var(--text-xs, 0.75rem);
    font-weight: var(--weight-semibold, 600);
    color: var(--color-muted, #47536b);
  }
  .grid tbody td {
    padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
    font-size: var(--text-sm, 0.875rem);
    color: var(--color-fg, #0b0e14);
    border-bottom: 1px solid var(--color-hairline, rgba(11,13,18,0.08));
    font-variant-numeric: tabular-nums;
  }
  .grid tbody tr { transition: background var(--duration-fast, 120ms) var(--ease-standard, cubic-bezier(0.2,0,0,1)); }
  .grid tbody tr:hover { background: var(--color-surface-2, #fcfcfc); }

  .grid tfoot td {
    position: sticky; bottom: 0; z-index: 2;
    background: var(--color-surface, #fff);            /* pinned footer, same recipe */
    border-top: 1px solid var(--color-border, #e3e6eb);
    padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
    font-size: var(--text-xs, 0.75rem);
    color: var(--color-subtle, #566481);
  }
</style>

<div class="grid-wrap">
  <table class="grid">
    <thead>
      <tr><th scope="col">Page title</th><th scope="col">Status</th><th scope="col">Users</th><th scope="col">Views/user</th></tr>
    </thead>
    <tbody>
      <tr><td>Homepage Overview</td><td>Online</td><td>212,423</td><td>18.5</td></tr>
      <!-- …many rows… -->
    </tbody>
    <tfoot>
      <tr><td colspan="4">1–10 of 1,240</td></tr>
    </tfoot>
  </table>
</div>

<!-- Pure sticky positioning — no animation, nothing to gate under prefers-reduced-motion. -->
```
