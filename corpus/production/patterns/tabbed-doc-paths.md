---
pattern: tabbed-doc-paths
from: stripe-docs
corpus: production
safety: production-safe
trigger: hover
tags: [docs, navigation, forms]
---

## What it is
An accessible tab strip that swaps one instructional region between alternative paths — e.g. integration approaches (Checkout / Elements / Mobile) at the top of a guide, or Client-side / Server-side targets inside a code block. The same task is documented once per audience, in place, so a single page serves everyone instead of forking into near-duplicate pages or ballooning the scroll length. The selected tab is marked only by an accent underline; the panel content changes, nothing else moves.

## Why it works
It compresses several parallel reader journeys into one URL. Built on real `role="tablist"` / `role="tab"` / `aria-selected` semantics with arrow-key roving focus, it is keyboard- and screen-reader-accessible by construction, not as an afterthought — the thing that usually gets dropped when tabs are faked with buttons. Keeping the frame fixed and swapping only the panel means the reader's eye never re-anchors; attention stays on the content. Distinct from a marketing screenshot-swap: here the tabs carry *instructional substance* (prose, steps, code), so correctness of state and focus order matters more than motion.

## Reference implementation
```html
<div class="paths">
  <div class="paths__tabs" role="tablist" aria-label="Integration path">
    <button role="tab" id="t-checkout" aria-controls="p-checkout" aria-selected="true"  class="paths__tab">Checkout</button>
    <button role="tab" id="t-elements" aria-controls="p-elements" aria-selected="false" class="paths__tab" tabindex="-1">Elements</button>
    <button role="tab" id="t-mobile"   aria-controls="p-mobile"   aria-selected="false" class="paths__tab" tabindex="-1">Mobile</button>
  </div>

  <div role="tabpanel" id="p-checkout" aria-labelledby="t-checkout" class="paths__panel">Redirect to a Stripe-hosted page…</div>
  <div role="tabpanel" id="p-elements" aria-labelledby="t-elements" class="paths__panel" hidden>Embed Elements in your form…</div>
  <div role="tabpanel" id="p-mobile"   aria-labelledby="t-mobile"   class="paths__panel" hidden>Use the mobile SDK…</div>
</div>

<style>
  .paths { font-family: var(--font-sans); color: var(--color-fg); }
  .paths__tabs {
    display: flex;
    gap: var(--space-5);
    border-bottom: 1px solid var(--color-hairline);
  }
  .paths__tab {
    appearance: none;
    background: none;
    border: 0;
    padding: var(--space-2) 0;
    margin-bottom: -1px;                       /* underline sits on the hairline */
    font: inherit;
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    color: var(--color-muted);
    border-bottom: 2px solid transparent;
    cursor: pointer;
    transition: color var(--duration-fast) var(--ease-standard),
                border-color var(--duration-fast) var(--ease-standard);
  }
  .paths__tab:hover { color: var(--color-fg); }
  .paths__tab[aria-selected="true"] {
    color: var(--color-accent);
    border-bottom-color: var(--color-accent);   /* one accent marks the active path */
  }
  .paths__tab:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--color-focus-ring, rgba(1,150,237,0.36));
    border-radius: var(--radius-sm);
  }
  .paths__panel { padding-top: var(--space-4); font-size: var(--text-sm); line-height: var(--leading-normal); }
  .paths__panel[hidden] { display: none; }
</style>

<script>
  document.querySelectorAll('.paths__tabs').forEach((strip) => {
    const tabs = [...strip.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    strip.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) select(tab);
    });
    strip.addEventListener('keydown', (e) => {          // roving arrow-key focus
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft')  n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); n.focus(); select(n); }
    });
  });
  // No motion beyond a color/underline transition, so no reduced-motion branch is needed;
  // if you add a sliding underline, gate it behind @media (prefers-reduced-motion: reduce).
</script>
```
