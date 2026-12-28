---
pattern: list-detail-pane-shell
from: mui-messages
corpus: production
safety: production-safe
trigger: tap
tags: [app-shell, messaging, navigation, layout]
---

## What it is
The skeleton for an inbox / mail / chat / triage app: a full-height **navigation rail**, a scrollable **item index** (conversation list, mail list, file list), and a **detail pane** (the open thread). Each column is its own independent scroll region with its chrome — the index header + search, the detail header, any composer — pinned, so only the list rows and the detail body actually move. On narrow screens it collapses to a single stacked column and the rail becomes an off-canvas drawer.

## Why it works
Three persistent zones map to the user's three questions — *where am I* (rail), *what's waiting* (index), *what am I doing* (detail) — and none of them ever scrolls out from under the others. Pinning is free: the rail is `position: fixed/sticky` and every header is `position: sticky`, so there's no scroll listener and no reflow. Making **each pane its own `overflow:auto` container** (rather than one page scroll) keeps the list's position and the thread's position independent, and keeps focus order sane. Depth is a flat z-order carried by surface-tint steps and hairlines — rail/panels on `surface`, the detail canvas one step lighter/darker — not stacked shadows.

## Why it works for responsive
Because the three zones are siblings in one grid, the mobile collapse is a grid-template change plus one transform: columns become a single stack, and the rail lifts out as a `translateX` drawer with a fade-in backdrop. **Guard that transform with `prefers-reduced-motion`** — the source template animates the drawer unconditionally; a reduced-motion user should get the end state with no slide.

## Reference implementation
```html
<style>
  .shell {
    --rail: 240px;
    --index: 320px;
    display: grid;
    grid-template-columns: var(--rail) var(--index) 1fr;
    min-height: 100dvh;
    background: var(--color-bg, #fff);
    color: var(--color-fg, #171A1C);
    font-family: var(--font-sans);
    font-size: var(--text-sm, .875rem);
  }

  /* Navigation rail — sticky, full height */
  .shell__rail {
    position: sticky; top: 0; align-self: start; height: 100dvh;
    display: flex; flex-direction: column; gap: var(--space-4, 1rem);
    padding: var(--space-4, 1rem);
    background: var(--color-surface, #FBFCFE);
    border-right: 1px solid var(--color-divider, rgba(99,107,116,.2));
    overflow-y: auto; z-index: 3;
  }
  .shell__rail a {
    display: flex; align-items: center; gap: var(--space-3, .75rem);
    padding: var(--space-2, .5rem) var(--space-3, .75rem);
    color: var(--color-fg, #171A1C); text-decoration: none;
    border-radius: var(--radius-sm, 6px);
    transition: background var(--duration-fast, 120ms) var(--ease-standard, cubic-bezier(.2,0,0,1));
  }
  .shell__rail a:hover { background: var(--color-surface-2, #F0F4F8); }

  /* Item index — its own scroll region, sticky header */
  .shell__index {
    display: flex; flex-direction: column; min-height: 0; height: 100dvh;
    background: var(--color-surface, #FBFCFE);
    border-right: 1px solid var(--color-divider, rgba(99,107,116,.2));
  }
  .shell__index-head {
    position: sticky; top: 0;
    padding: var(--space-4, 1rem);
    background: var(--color-surface, #FBFCFE);
    border-bottom: 1px solid var(--color-divider, rgba(99,107,116,.2));
  }
  .shell__list { flex: 1; min-height: 0; overflow-y: auto; }
  .row {
    display: grid; grid-template-columns: auto 1fr auto; gap: var(--space-3, .75rem);
    padding: var(--space-3, .75rem) var(--space-4, 1rem);
    border-bottom: 1px solid var(--color-divider, rgba(99,107,116,.2)); cursor: pointer;
  }
  .row[aria-current="true"] { background: var(--color-surface-2, #F0F4F8); }
  .row__name { font-weight: var(--weight-medium, 500); }
  .row[data-unread] .row__name { font-weight: var(--weight-semibold, 600); }
  .row__dot {                               /* unread marker: one accent dot, no count */
    align-self: center; width: .5rem; height: .5rem; border-radius: var(--radius-full, 9999px);
    background: var(--color-accent, #0B6BCB);
  }

  /* Detail pane — its own scroll region (host the chat-message-bubbles thread here) */
  .shell__detail {
    display: flex; flex-direction: column; min-height: 0; height: 100dvh;
    background: var(--color-surface-2, #F0F4F8);
  }

  /* Off-canvas backdrop for the mobile drawer */
  .shell__scrim {
    position: fixed; inset: 0; z-index: 2; opacity: 0; pointer-events: none;
    background: var(--color-overlay, rgba(50,56,62,.25));
    transition: opacity var(--duration-slow, 320ms) var(--ease-standard, cubic-bezier(.2,0,0,1));
  }

  @media (max-width: 900px) {
    .shell { grid-template-columns: 1fr; }           /* stack: index, then detail */
    .shell__rail {
      position: fixed; inset: 0 auto 0 0; width: var(--rail);
      transform: translateX(-100%);
      transition: transform var(--duration-slow, 320ms) var(--ease-standard, cubic-bezier(.2,0,0,1));
    }
    .shell[data-nav-open] .shell__rail { transform: none; }
    .shell[data-nav-open] .shell__scrim { opacity: 1; pointer-events: auto; }
    .shell__detail { display: none; }                /* list-first; show detail when a row is opened */
    .shell[data-detail-open] .shell__index { display: none; }
    .shell[data-detail-open] .shell__detail { display: flex; }
  }

  @media (prefers-reduced-motion: reduce) {
    .shell__rail, .shell__scrim { transition: none; }   /* drawer jumps to end state */
  }
</style>

<div class="shell">
  <aside class="shell__rail"><!-- logo · search · nav items · promo card · profile --></aside>

  <section class="shell__index">
    <div class="shell__index-head"><!-- title + count · search --></div>
    <div class="shell__list">
      <div class="row" aria-current="true" data-unread>
        <img class="avatar" src="" alt="Steve E.">
        <div><div class="row__name">Steve E.</div><div>Hi Olivia, working on the project.</div></div>
        <span class="row__dot" aria-label="unread"></span>
      </div>
      <!-- more rows… -->
    </div>
  </section>

  <section class="shell__detail"><!-- chat-message-bubbles thread goes here --></section>
  <div class="shell__scrim"></div>
</div>
```
