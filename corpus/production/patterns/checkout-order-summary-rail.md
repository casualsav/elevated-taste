---
pattern: checkout-order-summary-rail
from: mui-checkout
corpus: production
safety: production-safe
tags: [checkout, ecommerce, forms, layout]
---

## What it is
A two-pane checkout skeleton: a fixed-width **order-summary rail** on one side (tinted paper surface, leading with the total as the largest figure, then an itemized ledger) beside a **form pane** holding a centered, max-width column of fields. The rail is a persistent receipt — it stays in view while the form owns the scroll. On narrow screens the rail collapses to a single disclosure row at the top ("Selected products · View details") so it never eats the fold.

## Why it works
It separates the two jobs a checkout must do: *reassure* (what am I paying, how much — fixed, always visible) and *collect* (enter details — mutable, scrolls). Putting the summary on its own tinted surface with one dominant total answers the anxious question immediately and keeps it answered, while the form stays a calm single column that never competes with the receipt. The zones read as distinct from a 2–3% lightness tint plus whitespace, not from borders or shadows, so the page stays flat and quiet. The ledger's `1fr auto` rows keep every price on a clean right edge regardless of label length.

## Reference implementation
```html
<div class="checkout">
  <!-- Ledger rail: persistent receipt -->
  <aside class="summary" aria-label="Order summary">
    <p class="summary__eyebrow">Total</p>
    <p class="summary__total">$134.98</p>

    <!-- mobile-only disclosure toggle; the <ul> is always shown on wide screens -->
    <button class="summary__toggle" aria-expanded="false" aria-controls="ledger">
      Selected products · View details
    </button>

    <ul class="ledger" id="ledger">
      <li class="ledger__row">
        <span class="ledger__name">Professional plan
          <small class="ledger__desc">Monthly subscription</small>
        </span>
        <span class="ledger__price">$15.00</span>
      </li>
      <li class="ledger__row">
        <span class="ledger__name">Dedicated support
          <small class="ledger__desc">Included in the Professional plan</small>
        </span>
        <span class="ledger__price">Free</span>
      </li>
      <li class="ledger__row">
        <span class="ledger__name">Hardware
          <small class="ledger__desc">Devices needed for development</small>
        </span>
        <span class="ledger__price">$69.99</span>
      </li>
    </ul>
  </aside>

  <!-- Form pane: scrolls; content centered and capped -->
  <main class="pane">
    <div class="pane__col"><!-- stepper + fields go here --></div>
  </main>
</div>

<style>
  .checkout {
    display: flex;
    min-height: 100vh;
    font-family: var(--font-sans, Inter, system-ui, sans-serif);
    color: var(--color-fg);
    background: var(--color-bg);
  }

  /* Rail — fixed proportion, tinted paper, generous padding */
  .summary {
    flex: 0 0 38%;
    max-width: 480px;
    box-sizing: border-box;
    padding: var(--space-9) var(--space-8);        /* airy: ~6rem block / 4rem inline */
    background: var(--color-surface);
    border-right: 1px solid var(--color-hairline);
  }
  .summary__eyebrow {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-muted);
  }
  .summary__total {
    margin: var(--space-1) 0 var(--space-6);
    font-size: var(--text-3xl);                    /* the biggest number on the page */
    font-weight: var(--weight-semibold);
    line-height: var(--leading-snug, 1.2);
  }
  .summary__toggle { display: none; }              /* wide screens: ledger always visible */

  .ledger { list-style: none; margin: 0; padding: 0; }
  .ledger__row {
    display: grid;
    grid-template-columns: 1fr auto;               /* name grows, price pins right */
    align-items: baseline;
    gap: var(--space-4);
    padding: var(--space-4) 0;
    border-top: 1px solid var(--color-hairline);
  }
  .ledger__name {
    display: flex; flex-direction: column;
    font-weight: var(--weight-medium);
  }
  .ledger__desc { font-weight: var(--weight-regular); color: var(--color-muted); }
  .ledger__price { font-variant-numeric: tabular-nums; white-space: nowrap; }

  /* Form pane — scrolls, content capped and centered */
  .pane { flex: 1 1 auto; padding: var(--space-8) var(--space-6); }
  .pane__col { max-width: 600px; margin-inline: auto; }

  /* Collapse: rail becomes a top disclosure row */
  @media (max-width: 600px) {
    .checkout { flex-direction: column; }
    .summary {
      flex: none; max-width: none;
      padding: var(--space-4) var(--space-5);
      border-right: 0; border-bottom: 1px solid var(--color-hairline);
      border-radius: var(--radius-lg);
      margin: var(--space-4);
    }
    .summary__total { font-size: var(--text-xl); margin-bottom: var(--space-3); }
    .summary__toggle {
      display: inline-flex; gap: var(--space-2);
      background: none; border: 0; cursor: pointer;
      font-size: var(--text-md); color: var(--color-fg);
    }
    .ledger[hidden] { display: none; }             /* JS toggles [hidden] + aria-expanded */
  }
</style>
```
