---
pattern: labeled-field-stack
from: mui-sign-up
corpus: production
safety: production-safe
trigger: hover
tags: [forms, auth, inputs, buttons]
---

## What it is
The body of the form: a vertical stack of full-width fields where every input carries a persistent label *above* it (placeholder = example value, never the label), plus a three-tier button register below — a filled-dark primary, outlined secondary/provider buttons, and a text link. Inputs and secondary buttons get a subtle 1px inset bevel instead of a drop shadow; `:focus-visible` paints the reserved brand-blue ring.

## Why it works
Label-above-field is the accessible, non-regressing alternative to placeholder-as-label (which vanishes on focus and fails screen readers). Uniform full-width controls on an 8px rhythm read as one calm column. The button register encodes priority *without color* — filled-dark outranks outlined outranks link in a single glance — so the brand accent stays reserved for links/focus and selection meaning never gets muddy. Inset bevels give tactile "this is pressable" depth while keeping the page free of heavy shadowed boxes.

## Reference implementation
```html
<form class="field-stack" novalidate>
  <div class="field">
    <label for="name">Full name</label>
    <input id="name" name="name" type="text" placeholder="Jon Snow" autocomplete="name" />
  </div>
  <div class="field">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" placeholder="your@email.com" autocomplete="email" />
  </div>
  <div class="field">
    <label for="pw">Password</label>
    <input id="pw" name="password" type="password" placeholder="••••••" autocomplete="new-password" />
  </div>

  <label class="check"><input type="checkbox" /> I want to receive updates via email.</label>

  <button type="submit" class="btn btn--primary">Sign up</button>
</form>

<style>
  .field-stack { display: flex; flex-direction: column; gap: var(--space-4); }
  .field { display: flex; flex-direction: column; gap: var(--space-2); }
  .field > label {
    font: var(--weight-medium) var(--text-sm)/1.4 var(--font-sans);
    color: var(--color-fg);
  }

  /* Beveled input: hairline border + white top-inset + faint dark bottom-inset */
  .field > input {
    width: 100%;
    padding: 10px var(--space-3);
    font: var(--weight-regular) var(--text-sm)/1.5 var(--font-sans);
    color: var(--color-fg);
    background: var(--color-field-fill, rgba(232,235,237,0.1));
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow:
      0 1px 0 0 #fff inset,
      0 -1px 0 0 var(--color-field-bevel, rgba(223,226,231,0.4)) inset,
      0 1px 2px 0 var(--color-field-bevel, rgba(223,226,231,0.5));
    transition: border-color var(--duration-fast) var(--ease-standard),
                background var(--duration-fast) var(--ease-standard);
  }
  .field > input::placeholder { color: var(--color-subtle); }   /* example value, not a label */
  .field > input:hover { border-color: var(--color-border-strong); }
  .field > input:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 1px;
    border-color: var(--color-accent);
  }

  .check {
    display: flex; align-items: center; gap: var(--space-2);
    font-size: var(--text-sm); color: var(--color-fg);
  }

  /* Button register: filled-dark primary > outlined secondary > text link */
  .btn {
    width: 100%;
    padding: 10px var(--space-4);
    font: var(--weight-medium) var(--text-sm)/1.5 var(--font-sans);
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: background var(--duration-fast) var(--ease-standard),
                border-color var(--duration-fast) var(--ease-standard),
                box-shadow var(--duration-fast) var(--ease-standard);
  }
  .btn--primary {
    color: var(--color-fg-inverse);
    background: linear-gradient(var(--color-cta-top, #333c4d), var(--color-cta-bottom, #0b0e14));
    border: 1px solid var(--color-surface-inverse);
    box-shadow: 0 1px 0 0 rgba(71,83,107,1) inset, 0 -1px 0 1px #000 inset;
  }
  .btn--primary:hover { filter: brightness(1.25); }
  .btn--outline {                      /* provider / secondary actions */
    color: var(--color-fg);
    background: var(--color-provider-fill, rgba(245,246,250,0.3));
    border: 1px solid var(--color-border);
    display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
  }
  .btn--outline:hover { background: var(--color-surface); border-color: var(--color-border-strong); }
  .btn:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 2px; }

  /* Honour reduced motion — the shipped demo does not */
  @media (prefers-reduced-motion: reduce) {
    .field > input, .btn { transition: none; }
  }
</style>
```
