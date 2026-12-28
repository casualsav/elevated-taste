---
pattern: list-detail-three-pane
from: mui-email
corpus: production
safety: production-safe
trigger: scroll-progress
tags: [app-shell, layout, messaging, navigation]
---

## What it is
The skeleton of an inbox / console / file browser: a narrow **folder rail**, a middle **item list**, and a wide **detail pane**, laid out as one CSS Grid whose tracks each have a floor and a ceiling. Chrome (header, and on mobile a bottom tab bar + nav drawer) stays pinned while the panes scroll independently. On small screens the three panes collapse to the detail pane alone, with the folder rail re-homed into a slide-in drawer and the primary sections into a bottom tab bar.

## Why it works
The move is `grid-template-columns: minmax(min, max) minmax(min, max) minmax(min, 1fr)`. Bounded tracks mean the list can't collapse to an unusable sliver on a laptop or balloon on an ultrawide — only the last track (`1fr`) absorbs slack, so reading width is what grows. Pinning costs nothing: the header is `position:sticky`, the mobile chrome is `position:fixed`, so there is no scroll listener and no reflow. Depth comes from three tones on one neutral ramp (panel ground → white card → selected tint) plus hairline borders, not shadows, so a dense app stays flat and calm. The responsive step doesn't *shrink* the desktop rail — it **relocates** the same information architecture to thumb reach.

## Reference implementation
```html
<style>
  .shell {
    --rail-min: 160px; --rail-max: 300px;
    --list-min: 300px; --list-max: 500px;
    --header-h: 3.25rem;
    min-height: 100vh;
    background: var(--color-bg, #fbfcfe);
    color: var(--color-fg, #171a1c);
    font-family: var(--font-sans);
    font-size: var(--text-sm, .875rem);
    font-weight: var(--weight-medium, 500);   /* body defaults to medium, a Joy signature */
    line-height: var(--leading-normal, 1.5);
  }

  /* Pinned top chrome — sticky costs nothing */
  .shell__header {
    position: sticky; top: 0; z-index: 1100;
    display: flex; align-items: center; gap: var(--space-4, 1rem);
    height: var(--header-h);
    padding-inline: var(--space-4, 1rem);
    background: var(--color-bg, #fbfcfe);
    border-bottom: 1px solid var(--color-border, rgba(99,107,116,.2));
  }

  /* The three-pane grid */
  .shell__body {
    display: grid;
    grid-template-columns:
      minmax(var(--rail-min), var(--rail-max))
      minmax(var(--list-min), var(--list-max))
      minmax(500px, 1fr);
    align-items: start;
  }
  .pane { min-width: 0; }                      /* let text truncate inside tracks */
  .pane--list   { border-inline: 1px solid var(--color-border, rgba(99,107,116,.2)); }
  .pane--detail { padding: var(--space-5, 1.5rem); }

  /* Each pane scrolls on its own under the pinned header */
  .pane--rail, .pane--list, .pane--detail {
    height: calc(100vh - var(--header-h));
    overflow-y: auto;
  }

  /* Folder rail items */
  .rail__item {
    display: flex; align-items: center; gap: var(--space-2, .5rem);
    padding: var(--space-2, .5rem) var(--space-3, .75rem);
    border-radius: var(--radius-md, 8px);
    color: inherit; text-decoration: none;
  }
  .rail__item[aria-current="page"] {
    background: var(--color-accent-soft, #e3effb);   /* low-emphasis accent tint */
    color: var(--color-accent, #0b6bcb);
  }

  /* Mobile: one pane + drawer + bottom tab bar */
  .shell__tabbar { display: none; }
  @media (max-width: 600px) {
    .shell__body { grid-template-columns: 1fr; }
    .pane--rail, .pane--list { display: none; }     /* rail moves into the drawer */
    .shell__tabbar {
      position: fixed; inset: auto 0 0 0; z-index: 999;
      display: flex; justify-content: space-around;
      padding: var(--space-2, .5rem);
      background: var(--color-bg, #fbfcfe);
      border-top: 1px solid var(--color-border, rgba(99,107,116,.2));
    }
  }

  /* Slide-in nav drawer (opened by a hamburger on mobile) */
  .drawer {
    position: fixed; inset: 0 auto 0 0; z-index: 1300;
    width: min(80vw, 300px);
    background: var(--color-bg, #fbfcfe);
    transform: translateX(-100%);
    transition: transform var(--duration-base, 200ms) var(--ease-standard, cubic-bezier(.2,0,0,1));
  }
  .drawer[data-open="true"] { transform: translateX(0); }
  .drawer__scrim {
    position: fixed; inset: 0; z-index: 1299;
    background: rgba(50,56,62,.25);
    backdrop-filter: blur(8px);
    opacity: 0; pointer-events: none;
    transition: opacity var(--duration-base, 200ms) var(--ease-standard, cubic-bezier(.2,0,0,1));
  }
  .drawer__scrim[data-open="true"] { opacity: 1; pointer-events: auto; }

  /* Hover affordance — gated so touch doesn't get stuck hovers */
  @media (hover: hover) {
    .rail__item:hover { background: var(--color-surface-2, #f0f4f8); }
  }

  /* The source ships NO reduced-motion guard — restore it. */
  @media (prefers-reduced-motion: reduce) {
    .drawer, .drawer__scrim { transition: none; }
  }
</style>

<div class="shell">
  <header class="shell__header"><!-- logo · primary nav · search · theme toggle --></header>

  <div class="shell__body">
    <nav class="pane pane--rail" aria-label="Folders">
      <a class="rail__item" href="#" aria-current="page">Inbox</a>
      <a class="rail__item" href="#">Sent</a>
    </nav>
    <section class="pane pane--list" aria-label="Messages"><!-- message rows --></section>
    <article class="pane pane--detail" aria-label="Reading pane"><!-- selected message --></article>
  </div>

  <nav class="shell__tabbar" aria-label="Sections"><!-- Email · Team · Files --></nav>

  <div class="drawer__scrim" data-open="false"></div>
  <nav class="drawer" data-open="false" aria-label="Folders"><!-- rail items, mobile --></nav>
</div>
```
