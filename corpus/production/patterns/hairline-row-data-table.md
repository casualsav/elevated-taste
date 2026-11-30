---
pattern: hairline-row-data-table
from: catalyst-orders
corpus: production
safety: production-safe
trigger: hover
tags: [data-table, dashboard, list]
---

## What it is
A records table stripped of every grid line and zebra stripe: columns are separated by whitespace only, rows by a single faint hairline, and hierarchy is carried by *ink level* and *alignment* rather than weight or size. Rows tint on hover and are clickable as a whole. This is the resting "orders / invoices / members / events" table of a professional admin UI.

## Why it works
A bordered, striped table spends a lot of ink telling the eye where cells are — but consistent row height plus one 1px rule at ~5% opacity already does that. Removing the rest lets the *data* be the only strong marks on the surface. Two decisions carry all the hierarchy: (1) per column, choose near-black (the thing) vs muted gray (metadata about it); (2) right-align numeric columns so magnitudes compare on the decimal and the table gains a clean trailing seam. Because the dividers are alpha-ink (`rgba` over the foreground), the same table drops onto a white panel or a dark surface without re-coloring borders. Hover tint and focus are plain `background-color` changes — compositor-cheap, no reflow.

## Reference implementation
```html
<style>
  .data-table { width: 100%; border-collapse: collapse; font: var(--weight-regular, 400) var(--text-sm, 0.875rem)/1.43 var(--font-sans, Inter, sans-serif); }
  .data-table th {
    text-align: left;
    padding: var(--space-2, 0.5rem) var(--space-4, 1rem);
    font-weight: var(--weight-medium, 500);
    color: var(--color-muted, #71717b);
    border-bottom: 1px solid var(--color-header-rule, rgba(9,9,11,0.10));
  }
  .data-table td {
    padding: var(--space-4, 1rem);
    color: var(--color-fg, #09090b);                 /* primary ink: the record */
    border-bottom: 1px solid var(--color-hairline, rgba(9,9,11,0.05));
  }
  /* demote metadata columns to one muted ink — hierarchy without bold or size */
  .data-table .col-meta { color: var(--color-muted, #71717b); }
  /* numerics: right-align header + cell so figures line up on the decimal */
  .data-table .col-num { text-align: right; font-variant-numeric: tabular-nums; }
  /* shed outer padding so the table bleeds to its panel's edge */
  .data-table th:first-child, .data-table td:first-child { padding-left: var(--space-1, 0.25rem); }
  .data-table th:last-child,  .data-table td:last-child  { padding-right: var(--space-1, 0.25rem); }
  /* whole-row interactivity: tint on hover/focus-within, ~2.5% ink */
  .data-table tbody tr {
    transition: background-color var(--duration-fast, 150ms) var(--ease-standard, cubic-bezier(0.4,0,0.2,1));
  }
  .data-table tbody tr:hover,
  .data-table tbody tr:focus-within { background: var(--color-row-hover, rgba(9,9,11,0.025)); }
  @media (prefers-reduced-motion: reduce) { .data-table tbody tr { transition: none; } }
</style>

<table class="data-table">
  <thead>
    <tr>
      <th>Order number</th>
      <th>Purchase date</th>
      <th>Customer</th>
      <th class="col-num">Amount</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>3000</td>
      <td class="col-meta">May 9, 2024</td>        <!-- muted: metadata about the record -->
      <td>Leslie Alexander</td>
      <td class="col-num">US$80.00</td>            <!-- right-aligned numeric -->
    </tr>
    <!-- …rows… -->
  </tbody>
</table>
```

Pair with `stretched-row-link` to make each row navigable while keeping cell text selectable. On narrow viewports let the table scroll horizontally inside its panel (`overflow-x:auto`) rather than reflowing columns — preserves comparability.
