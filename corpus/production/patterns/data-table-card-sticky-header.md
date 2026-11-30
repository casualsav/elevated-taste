---
pattern: data-table-card-sticky-header
from: mui-crud
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [data-table, dashboard, table, card]
---

## What it is
A data table packaged as a self-contained card instead of a bare `<table>`. One rounded, hairline-bordered surface stacks four zones top-to-bottom: a right-aligned **toolbar** of icon actions (columns / filter / export / search), a **sticky column-header row**, scrolling **body rows** whose last column is a trailing action cluster (edit / delete), and a **pinned pagination footer**. The card owns its own scroll, so the header stays labelled and the paging controls stay reachable no matter how tall the dataset gets. It is the core reusable component of almost every admin / CRUD screen.

## Why it works
Pinning is the cheap, correct way to keep context: `position:sticky` on the header (`top:0`) and footer (`bottom:0`) costs no scroll listener and triggers no reflow — the browser does it on the compositor. Because the table scrolls *inside* the card rather than with the page, the toolbar and its data travel together and the pin is scoped to exactly the region that needs it. Separation reads through a 2–3% surface tint + a single hairline, not drop shadows, so a dense grid stays calm. The trailing action column keeps row verbs in one predictable place; reserving color (the accent is spent only on selection/focus, never on these buttons) keeps "where am I" unambiguous.

## Reference implementation
```html
<style>
  .grid-card {
    display: flex;
    flex-direction: column;
    max-height: 70vh;                /* card owns its scroll */
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    font-size: var(--text-sm);        /* 14px — compact but legible */
    color: var(--color-fg);
  }
  /* 1 — toolbar: right-aligned icon actions */
  .grid-toolbar {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-hairline);
  }
  .grid-toolbar button {
    display: grid;
    place-items: center;
    width: 36px; height: 36px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-bg);
    color: var(--color-muted);
    cursor: pointer;
    transition: background var(--duration-fast) var(--ease-standard),
                border-color var(--duration-fast) var(--ease-standard);
  }
  .grid-toolbar button:hover { background: var(--color-surface-2); border-color: var(--color-border-strong); }
  .grid-toolbar button:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }

  .grid-scroll { overflow: auto; }
  .grid-table { width: 100%; border-collapse: collapse; }

  /* 2 — sticky header row */
  .grid-table thead th {
    position: sticky; top: 0; z-index: 2;
    background: var(--color-surface);
    text-align: left;
    font-weight: var(--weight-semibold, 600);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-border);
    white-space: nowrap;
  }
  /* 3 — body rows with a trailing action column */
  .grid-table td {
    padding: var(--space-4);
    border-bottom: 1px solid var(--color-hairline);
  }
  .grid-table tbody tr { transition: background var(--duration-fast) var(--ease-standard); }
  .grid-table tbody tr:hover { background: var(--color-surface); }
  .row-actions { display: flex; justify-content: flex-end; gap: var(--space-2); }
  .row-actions button {
    width: 32px; height: 32px; display: grid; place-items: center;
    border: 0; border-radius: var(--radius-md); background: transparent;
    color: var(--color-muted); cursor: pointer;
    transition: background var(--duration-fast) var(--ease-standard);
  }
  .row-actions button:hover { background: var(--color-surface-2); color: var(--color-fg); }

  /* 4 — pinned pagination footer */
  .grid-footer {
    position: sticky; bottom: 0; z-index: 2;
    display: flex; justify-content: flex-end; align-items: center;
    gap: var(--space-4);
    padding: var(--space-2) var(--space-4);
    background: var(--color-surface);
    border-top: 1px solid var(--color-border);
    font-size: var(--text-xs);
    color: var(--color-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    .grid-toolbar button, .grid-table tbody tr, .row-actions button { transition: none; }
  }
</style>

<section class="grid-card" aria-label="Employees">
  <div class="grid-toolbar">
    <button aria-label="Columns">▚</button>
    <button aria-label="Filter">⥣</button>
    <button aria-label="Export">⭳</button>
    <button aria-label="Search">⌕</button>
  </div>
  <div class="grid-scroll">
    <table class="grid-table">
      <thead>
        <tr><th>ID</th><th>Name</th><th>Age</th><th>Department</th><th aria-label="Actions"></th></tr>
      </thead>
      <tbody>
        <tr>
          <td>1</td><td>Edward Perry</td><td>25</td><td>Finance</td>
          <td><div class="row-actions">
            <button aria-label="Edit">✎</button><button aria-label="Delete">🗑</button>
          </div></td>
        </tr>
        <!-- …more rows… -->
      </tbody>
    </table>
  </div>
  <div class="grid-footer">Rows per page: 10 &nbsp; 1–10 of 42 &nbsp; ‹ ›</div>
</section>
```

Dark mode: swap the card to `--color-bg-dark` / `--color-surface-dark` grounds, `--color-fg-on-dark` ink, and `--color-border-on-dark` hairlines — the structure is unchanged.
