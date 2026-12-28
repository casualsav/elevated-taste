---
pattern: scannable-message-row
from: mui-email
corpus: production
safety: production-safe
tags: [messaging, data-table, list]
---

## What it is
One row in an inbox / notification / conversation list: a leading avatar, the sender name with an optional unread status dot, a right-aligned timestamp, the subject, and a single truncated line of preview text. Read and unread states differ by **type weight and the presence of the dot** — never by a background color swap — so a column of fifty rows stays calm while the eye still finds what's new. A selected row carries a soft tint plus a left accent bar to show which message is open in the detail pane.

## Why it works
Triage is a scanning task, so the design spends its one unit of contrast where triage happens: unread subjects are bold (600), read subjects drop to medium (500), and metadata (sender, date) holds constant. That single weight step is pre-attentive — you see the unread rows without reading them. Keeping the row background neutral (reserving tint for hover and selection only) means the *state* colors aren't competing with *content*, so the list reads as one quiet field. Truncating the preview to a single `text-overflow: ellipsis` line fixes row height, which keeps the list rhythm on the 8px grid and makes the whole column skimmable.

## Reference implementation
```html
<style>
  .msg {
    display: grid;
    grid-template-columns: auto 1fr auto;   /* avatar · text · (date rides text's top row) */
    gap: var(--space-3, .75rem);
    padding: var(--space-3, .75rem) var(--space-4, 1rem);
    border-bottom: 1px solid var(--color-border, rgba(99,107,116,.2));
    cursor: pointer;
    color: var(--color-fg, #171a1c);
  }
  .msg__avatar {
    grid-row: span 2;
    width: 40px; height: 40px; border-radius: var(--radius-full, 9999px);
    object-fit: cover;
  }

  .msg__head {
    grid-column: 2 / 4;
    display: flex; align-items: center; gap: var(--space-2, .5rem);
  }
  .msg__sender { font-weight: var(--weight-semibold, 600); }
  .msg__dot {                                  /* unread marker; map color to the tag/sender */
    width: 8px; height: 8px; border-radius: var(--radius-full, 9999px);
    background: var(--color-accent, #0b6bcb);
  }
  .msg__date {
    margin-left: auto;
    font-size: var(--text-xs, .75rem);
    color: var(--color-muted, #555e68);
  }

  .msg__subject {
    grid-column: 2 / 4;
    font-weight: var(--weight-medium, 500);    /* read state */
  }
  .msg__preview {
    grid-column: 2 / 4;
    color: var(--color-muted, #555e68);
    /* single-line clamp keeps every row the same height */
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }

  /* Unread: step the subject up one weight + show the dot. No bg change. */
  .msg[data-unread="true"] .msg__subject { font-weight: var(--weight-semibold, 600); }
  .msg[data-unread="false"] .msg__dot    { display: none; }

  /* Hover tint — gated so touch devices don't get sticky hovers */
  @media (hover: hover) {
    .msg:hover { background: var(--color-surface-2, #f0f4f8); }
  }

  /* Selected: soft tint + left accent bar (this row is open in the detail pane) */
  .msg[aria-selected="true"] {
    background: var(--color-selected, #dde7ee);
    box-shadow: inset 2px 0 0 var(--color-accent, #0b6bcb);
  }
</style>

<ul role="listbox" aria-label="Messages" style="list-style:none;margin:0;padding:0">
  <li class="msg" role="option" aria-selected="true" data-unread="true">
    <img class="msg__avatar" src="…" alt="Alex Jonnold">
    <div class="msg__head">
      <span class="msg__sender">Alex Jonnold</span>
      <span class="msg__dot" aria-label="Unread"></span>
      <time class="msg__date">21 Oct 2022</time>
    </div>
    <div class="msg__subject">Details for our Yosemite Park hike</div>
    <div class="msg__preview">Hello, my friend! So, it seems that we are getting there…</div>
  </li>
</ul>
```
