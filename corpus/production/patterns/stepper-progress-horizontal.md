---
pattern: stepper-progress-horizontal
from: mui-checkout
corpus: production
safety: production-safe
trigger: hover
tags: [forms, onboarding, navigation, stepper]
---

## What it is
A horizontal progress stepper for a multi-step flow: numbered dots joined by connector lines, with each step's label centered *below* its dot (the "alternative-label" layout). The current step's dot is filled with the accent; completed and upcoming steps are hollow/outlined. It tells the user both *how many steps there are* and *which one they're on* in one glance — strictly more information than a percentage bar.

## Why it works
Discrete, numbered steps give a multi-step form a spatial model: the user can see the whole journey and locate themselves in it, which lowers abandonment anxiety ("two more screens, not infinite"). Putting the label under the dot keeps the row short and lets labels wrap on mobile without breaking the connector rhythm. Using the single reserved accent only for the active dot means "where am I" reads instantly and never collides with the page's primary CTA. It's pure CSS structure — a flex row of equal columns with connector lines drawn by pseudo-elements — so it carries no runtime cost.

## Reference implementation
```html
<ol class="stepper" aria-label="Checkout progress">
  <li class="step" aria-current="step">
    <span class="step__dot">1</span>
    <span class="step__label">Shipping address</span>
  </li>
  <li class="step">
    <span class="step__dot">2</span>
    <span class="step__label">Payment details</span>
  </li>
  <li class="step">
    <span class="step__dot">3</span>
    <span class="step__label">Review your order</span>
  </li>
</ol>

<style>
  .stepper {
    display: flex;
    list-style: none;
    margin: 0 0 var(--space-7);
    padding: 0;
    font-family: var(--font-sans, Inter, system-ui, sans-serif);
  }
  .step {
    flex: 1 1 0;                       /* equal columns keep connectors even */
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    position: relative;
    gap: var(--space-2);
  }
  /* connector line between dots: drawn from each step toward the previous one */
  .step:not(:first-child)::before {
    content: "";
    position: absolute;
    top: 14px;                         /* half the dot height */
    right: 50%;
    left: -50%;
    height: 1px;
    background: var(--color-border);
  }
  .step__dot {
    position: relative;                /* above the connector */
    z-index: 1;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-full);
    border: 1px solid var(--color-border-strong);
    background: var(--color-bg);
    color: var(--color-muted);
    font-size: var(--text-xs);
    font-weight: var(--weight-semibold);
    transition: background var(--duration-fast) var(--ease-standard),
                border-color var(--duration-fast) var(--ease-standard);
  }
  .step__label {
    font-size: var(--text-sm);
    color: var(--color-muted);
    max-width: 10ch;                   /* allow labels to wrap on mobile */
  }

  /* Active step: accent-filled dot + emphasized label */
  .step[aria-current="step"] .step__dot {
    background: var(--color-accent);
    border-color: var(--color-accent);
    color: var(--color-accent-fg, #fff);
  }
  .step[aria-current="step"] .step__label {
    color: var(--color-fg);
    font-weight: var(--weight-semibold);
  }

  /* Completed steps: tint the connector that leads into them */
  .step.is-complete::before { background: var(--color-accent); }
  .step.is-complete .step__dot {
    background: var(--color-accent);
    border-color: var(--color-accent);
    color: var(--color-accent-fg, #fff);
  }

  /* Hover affordance when a step is clickable (e.g. go back) */
  .step[role="button"] .step__dot:hover { border-color: var(--color-accent); }

  @media (prefers-reduced-motion: reduce) {
    .step__dot { transition: none; }
  }
</style>
```
