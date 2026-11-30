---
pattern: stretched-row-link
from: catalyst-orders
corpus: production
safety: production-safe
trigger: hover
tags: [data-table, navigation, a11y]
---

## What it is
The accessible way to make an entire table row (or list item / card) navigate to one destination: a single real `<a>` is stretched to fill the row with `position:absolute; inset:0`, turning the whole row into one large click target and keyboard tab-stop — while cell text stays selectable and any other interactive controls in the row still work by layering above the link.

## Why it works
You cannot legally wrap a `<tr>` in an `<a>`, and a JS `onclick` on the row is invisible to keyboards, screen readers, middle-click, and "open in new tab." The stretched-link solves all of it with markup: one anchor carries the href and the accessible name (`aria-label`), the row's cells sit in normal flow above it, and because the row is `position:relative` the anchor stretches to exactly its bounds — so a click anywhere unoccupied by another control follows the link. Crucially, focus is surfaced on the *row*, not the invisible anchor: a `:has()` selector paints an inset ring on the `<tr>` when the link is focused, giving keyboard users an obvious, correctly-placed focus indicator. Any genuinely interactive cell (a button, a second link) just needs `position:relative; z-index:1` to float above the stretched anchor and stay independently clickable.

## Reference implementation
```html
<style>
  .row-link-host { position: relative; }                 /* the <tr> (or <li>/.card) */
  .row-link {                                             /* the stretched anchor */
    position: absolute; inset: 0;
    outline: none;                                        /* ring is drawn on the host, below */
  }
  .row-link-host:hover { background: var(--color-row-hover, rgba(9,9,11,0.025)); }
  /* focus ring on the ROW when the hidden link is focused — keyboard wayfinding */
  .row-link-host:has(.row-link:focus-visible) {
    outline: 2px solid var(--color-focus, #3080ff);
    outline-offset: -2px;                                 /* inset so it hugs the row */
  }
  /* real controls inside a cell must float above the stretched link */
  .row-link-host .cell-control { position: relative; z-index: 1; }
</style>

<table style="width:100%;border-collapse:collapse">
  <tbody>
    <tr class="row-link-host">
      <td style="position:relative;padding:var(--space-4,1rem)">
        <!-- one stretched link per row: carries href + accessible name -->
        <a class="row-link" href="/orders/3000" aria-label="Order #3000"></a>
        3000
      </td>
      <td style="position:relative;padding:var(--space-4,1rem);color:var(--color-muted,#71717b)">May 9, 2024</td>
      <td style="position:relative;padding:var(--space-4,1rem)">Leslie Alexander</td>
      <td style="position:relative;padding:var(--space-4,1rem);text-align:right">
        US$80.00
        <!-- example of a control that must stay independently clickable -->
        <!-- <button class="cell-control">⋯</button> -->
      </td>
    </tr>
  </tbody>
</table>
```

Notes: give exactly **one** `row-link` per row. Cell `<td>`s are `position:relative` so their text/controls paint above the absolutely-positioned anchor (text stays selectable; the anchor only receives clicks on otherwise-empty space). No JavaScript, no motion — the only animated thing is the optional hover tint, which carries its own `prefers-reduced-motion` fallback in `hairline-row-data-table`.
