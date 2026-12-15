---
pattern: description-column-form-section
from: catalyst-settings
corpus: production
safety: production-safe
tags: [settings, forms, dashboard]
---

## What it is
A settings form built from repeated **two-column rows**: the left column holds the field label plus one line of helper text ("why / what this does"); the right column holds the control(s). Rows are separated by hairlines, and the form ends in a right-aligned action footer (filled primary + plain secondary) above a final hairline. Under a breakpoint the two columns collapse to a single stacked column (label → help → control).

## Why it works
Putting the guidance *beside* the control instead of above it lets the reader scan all the labels down one edge and all the inputs down the other — triage is one vertical sweep, not a zig-zag through stacked cards. The helper line lives exactly where the eye already is, so you rarely need a tooltip. Hairline separators (ink at ~8–10% alpha, not a solid gray) give each section its own band without boxing it, and because they're alpha-over-surface they invert to a dark theme for free. The footer encodes priority by *fill weight* alone — a filled primary outranks a text secondary at a glance — so no accent color is spent on chrome. Scales to any settings / account / billing / integration screen with more than a few fields.

## Reference implementation
```html
<form class="settings">
  <section class="row">
    <div class="row__desc">
      <h2 class="row__label">Organization Name</h2>
      <p class="row__help">This will be displayed on your public profile.</p>
    </div>
    <div class="row__control">
      <input class="input" type="text" value="Catalyst" aria-label="Organization Name" />
    </div>
  </section>

  <section class="row">
    <div class="row__desc">
      <h2 class="row__label">Organization Email</h2>
      <p class="row__help">This is how customers can contact you for support.</p>
    </div>
    <div class="row__control">
      <input class="input" type="email" value="info@example.com" aria-label="Organization Email" />
      <label class="check">
        <input type="checkbox" checked /> <span>Show email on public profile</span>
      </label>
    </div>
  </section>

  <footer class="settings__footer">
    <button type="reset" class="btn btn--ghost">Reset</button>
    <button type="submit" class="btn btn--primary">Save changes</button>
  </footer>
</form>

<style>
  .settings { max-width: 56rem; margin-inline: auto; }

  /* --- the row grid: description | controls, hairline-separated --- */
  .row {
    display: grid;
    gap: var(--space-4, 16px);
    padding-block: var(--space-6, 24px);
    border-top: 1px solid var(--color-hairline, rgba(9,9,11,0.08));
  }
  @media (min-width: 48rem) {
    .row { grid-template-columns: 1fr 2fr; gap: var(--space-8, 32px); }
  }

  .row__label {
    font: 600 var(--text-sm, 0.875rem)/1.43 var(--font-sans, Inter, sans-serif);
    color: var(--color-fg, #09090b);
    margin: 0;
  }
  .row__help {
    font: 400 var(--text-sm, 0.875rem)/1.43 var(--font-sans, Inter, sans-serif);
    color: var(--color-muted, #71717a);
    margin: var(--space-1, 4px) 0 0;
  }

  .row__control { display: grid; gap: var(--space-3, 12px); align-content: start; }

  /* --- controls: 16px text, hairline ring, faint inset top highlight --- */
  .input {
    width: 100%;
    padding: var(--space-2, 8px) var(--space-3, 12px);
    font: 400 var(--text-base, 1rem)/1.5 var(--font-sans, Inter, sans-serif);
    color: var(--color-fg, #09090b);
    background: var(--color-surface, #fff);
    border: 1px solid var(--color-border, rgba(9,9,11,0.10));
    border-radius: var(--radius-lg, 8px);
    box-shadow: inset 0 1px 0 0 var(--color-surface, #fff); /* subtle top bevel */
  }
  .input:focus-visible {
    outline: 2px solid var(--color-focus, #09090b);
    outline-offset: 0;
    border-color: transparent;
  }

  .check { display: flex; align-items: center; gap: var(--space-2, 8px);
           font: 400 var(--text-sm, 0.875rem) var(--font-sans, Inter, sans-serif);
           color: var(--color-fg, #09090b); }

  /* --- footer: priority by fill weight, not color --- */
  .settings__footer {
    display: flex; justify-content: flex-end; align-items: center;
    gap: var(--space-3, 12px);
    padding-top: var(--space-6, 24px);
    border-top: 1px solid var(--color-hairline, rgba(9,9,11,0.08));
  }
  .btn {
    font: 600 var(--text-sm, 0.875rem) var(--font-sans, Inter, sans-serif);
    padding: var(--space-2, 8px) var(--space-4, 16px);
    border-radius: var(--radius-md, 6px);
    cursor: pointer; border: 1px solid transparent;
  }
  .btn--primary { background: var(--color-accent, #18181b); color: var(--color-accent-fg, #fff); }
  .btn--ghost   { background: transparent; color: var(--color-fg, #09090b); }
  .btn:focus-visible { outline: 2px solid var(--color-focus, #09090b); outline-offset: 2px; }
</style>
```
