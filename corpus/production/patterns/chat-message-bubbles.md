---
pattern: chat-message-bubbles
from: mui-messages
corpus: production
safety: production-safe
tags: [messaging, chat, thread, layout]
---

## What it is
A conversation thread: a sticky partner header, a scrolling stack of **speaker-coded message bubbles**, date/time dividers, an inline file-attachment card, and a pinned bottom composer. Incoming messages are left-aligned white cards with a hairline, the avatar, and sender meta; outgoing messages are right-aligned **solid-accent** bubbles with white text and no avatar. The whole stack sits on a neutral gray canvas so both bubble types read as foreground.

## Why it works
Turn-taking is legible at a glance because **two independent signals agree**: side (left vs right) *and* treatment (neutral card vs accent fill). Accent is spent only on *your own* messages, so it never competes with content — the one saturated thing in view is always "me." Depth is tonal, not shadowed: the canvas drops to `surface-2`, incoming bubbles lift back to `bg`/white, so a bubble looks raised because it is lighter than its field (a real shadow is kept for the composer only). The header pins so you always know who you're talking to; the composer pins so the reply box is always reachable — only the message body scrolls.

## Reference implementation
```html
<style>
  .thread {
    display: flex; flex-direction: column; height: 100%;
    background: var(--color-surface-2, #F0F4F8);
    color: var(--color-fg, #171A1C);
    font-family: var(--font-sans);
    font-size: var(--text-sm, .875rem);
    line-height: var(--leading-normal, 1.5);
  }

  /* Pinned partner header */
  .thread__head {
    position: sticky; top: 0; z-index: 2;
    display: flex; align-items: center; gap: var(--space-3, .75rem);
    padding: var(--space-3, .75rem) var(--space-4, 1rem);
    background: var(--color-bg, #fff);
    border-bottom: 1px solid var(--color-divider, rgba(99,107,116,.2));
  }
  .thread__name { font-weight: var(--weight-semibold, 600); font-size: var(--text-md, 1.125rem); }

  /* Scrolling message body */
  .thread__body {
    flex: 1; min-height: 0; overflow-y: auto;
    display: flex; flex-direction: column; gap: var(--space-4, 1rem);
    padding: var(--space-5, 1.5rem) var(--space-4, 1rem);
  }

  .msg { display: flex; flex-direction: column; gap: var(--space-1, .25rem); max-width: 68%; }
  .msg__meta {
    display: flex; gap: var(--space-3, .75rem); align-items: baseline;
    font-size: var(--text-xs, .75rem); color: var(--color-muted, #555E68);
  }
  .msg__meta time { margin-left: auto; }

  /* Incoming: left, white card + hairline, with avatar */
  .msg--in { align-self: flex-start; }
  .msg--in .bubble {
    background: var(--color-bg, #fff);
    border: 1px solid var(--color-divider, rgba(99,107,116,.2));
    color: var(--color-fg, #171A1C);
    border-radius: var(--radius-lg, 12px);
    border-top-left-radius: var(--radius-sm, 6px);   /* tail notch toward sender */
    padding: var(--space-3, .75rem) var(--space-4, 1rem);
  }

  /* Outgoing: right, solid accent, no avatar */
  .msg--out { align-self: flex-end; text-align: right; }
  .msg--out .bubble {
    background: var(--color-accent, #0B6BCB);
    color: var(--color-accent-fg, #fff);
    border-radius: var(--radius-lg, 12px);
    border-bottom-right-radius: var(--radius-sm, 6px);
    padding: var(--space-3, .75rem) var(--space-4, 1rem);
    text-align: left;
  }

  /* Date/time divider between bursts */
  .thread__divider {
    align-self: center; font-size: var(--text-xs, .75rem);
    color: var(--color-muted, #555E68);
  }

  /* Inline file-attachment card bubble */
  .attachment {
    display: flex; align-items: center; gap: var(--space-3, .75rem);
    padding: var(--space-3, .75rem);
    background: var(--color-bg, #fff);
    border: 1px solid var(--color-divider, rgba(99,107,116,.2));
    border-radius: var(--radius-md, 8px);
  }
  .attachment__icon {
    display: grid; place-items: center; width: 2.5rem; height: 2.5rem;
    border-radius: var(--radius-sm, 6px);
    background: var(--color-surface-2, #F0F4F8); color: var(--color-muted, #555E68);
  }
  .attachment__size { font-size: var(--text-xs, .75rem); color: var(--color-muted, #555E68); }

  /* Pinned composer — the only element that carries a shadow */
  .composer {
    position: sticky; bottom: 0;
    margin: var(--space-4, 1rem);
    background: var(--color-bg, #fff);
    border: 1px solid var(--color-border, #CDD7E1);
    border-radius: var(--radius-md, 8px);
    box-shadow: var(--shadow-sm, 0 1px 2px rgba(21,21,21,.08));
  }
  .composer textarea {
    display: block; width: 100%; box-sizing: border-box; resize: none; border: 0;
    background: transparent; color: inherit; font: inherit;
    padding: var(--space-3, .75rem) var(--space-4, 1rem); min-height: 4rem; outline: 0;
  }
  .composer__bar {
    display: flex; align-items: center; gap: var(--space-2, .5rem);
    padding: var(--space-2, .5rem) var(--space-3, .75rem);
    border-top: 1px solid var(--color-divider, rgba(99,107,116,.2));
  }
  .composer__send {
    margin-left: auto; display: inline-flex; align-items: center; gap: var(--space-2, .5rem);
    padding: var(--space-2, .5rem) var(--space-4, 1rem);
    background: var(--color-accent, #0B6BCB); color: var(--color-accent-fg, #fff);
    border: 0; border-radius: var(--radius-sm, 6px); cursor: pointer; font: inherit;
    transition: background var(--duration-base, 200ms) var(--ease-standard, cubic-bezier(.2,0,0,1));
  }
  .composer__send:hover { background: color-mix(in srgb, var(--color-accent, #0B6BCB) 86%, #000); }

  /* Strong, accessible focus ring (from the exemplar) */
  .composer textarea:focus-visible,
  .composer__send:focus-visible {
    outline: 2px solid var(--color-accent, #0B6BCB); outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .composer__send { transition: none; }
  }
</style>

<section class="thread">
  <header class="thread__head">
    <img class="avatar" src="" alt="Steve E.">
    <span class="thread__name">Steve E.</span>
    <!-- online chip, call / profile / more actions -->
  </header>

  <div class="thread__body">
    <div class="msg msg--in">
      <div class="msg__meta"><span>Steve E.</span><time>Thu 11:40am</time></div>
      <div class="bubble">Hey Olivia, I've finished the requirements doc.</div>
    </div>

    <div class="msg msg--in">
      <div class="attachment">
        <span class="attachment__icon">PDF</span>
        <span>Tech requirements.pdf<br><span class="attachment__size">1.2 MB</span></span>
      </div>
    </div>

    <div class="thread__divider">Thursday 11:41am</div>

    <div class="msg msg--out">
      <div class="msg__meta"><time>Just now</time><span>You</span></div>
      <div class="bubble">Awesome! Thanks — I'll look at this today.</div>
    </div>
  </div>

  <form class="composer">
    <textarea placeholder="Type something here…"></textarea>
    <div class="composer__bar">
      <!-- B / I / S / list formatting buttons -->
      <button class="composer__send" type="submit">Send</button>
    </div>
  </form>
</section>
```
