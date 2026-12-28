---
pattern: scrollspy-toc
from: tailwind-docs
corpus: production
safety: production-safe
trigger: in-view
tags: [docs, navigation, motion]
---

## What it is
A persistent navigation rail (sidebar or "On this page" table of contents) whose active entry tracks the section currently in view. As you scroll a long document, the matching link lights up — color plus a thickening left-border — so you always know where you are in the structure.

## Why it works
The naive version listens to `scroll` and recomputes offsets on every frame — jank and main-thread cost that scale with document length. Instead, a **single `IntersectionObserver`** watches every section anchor and fires only when one crosses the viewport band (`rootMargin` biases which band counts as "active"). It's off the main thread, O(1) in handlers no matter how many sections, and needs no `requestAnimationFrame`. The active state is a cheap color/border transition, so it never triggers layout. Transfers to any long-form page with a standing nav: docs, legal, changelogs, long settings pages.

## Reference implementation
```html
<!-- framework-neutral vanilla JS + CSS; var(--token) names from /tokens/tokens.json -->
<style>
  .toc { position: sticky; top: 56px; display: grid; gap: 8px; align-content: start; }
  .toc a {
    padding-left: 12px;
    border-left: 2px solid transparent;
    color: var(--color-muted, #6a7282);
    text-decoration: none;
    transition:
      color  var(--duration-fast, 150ms) var(--ease-standard, cubic-bezier(.4,0,.2,1)),
      border-color var(--duration-fast, 150ms) var(--ease-standard, cubic-bezier(.4,0,.2,1));
  }
  .toc a:hover { color: var(--color-fg, #030712); }
  .toc a[aria-current="true"] {
    color: var(--color-fg, #030712);
    border-left-color: color-mix(in oklab, var(--color-fg, #030712), transparent 75%);
  }
  /* Respect reduced motion: keep the state change, drop the tween */
  @media (prefers-reduced-motion: reduce) {
    .toc a { transition: none; }
  }
</style>

<nav class="toc" aria-label="On this page">
  <a href="#install"   data-spy>Installation</a>
  <a href="#configure" data-spy>Configure</a>
  <a href="#import"    data-spy>Import</a>
</nav>

<script>
  const links = [...document.querySelectorAll('.toc a[data-spy]')];
  const byId  = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const setActive = id => links.forEach(a =>
    a.setAttribute('aria-current', String(a.getAttribute('href').slice(1) === id)));

  // One observer for all sections. rootMargin shrinks the active band to a
  // line ~120px below the top, so the heading you're reading wins.
  const io = new IntersectionObserver((entries) => {
    const visible = entries.filter(e => e.isIntersecting)
                           .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (visible) setActive(visible.target.id);
  }, { rootMargin: '-120px 0px -70% 0px', threshold: 0 });

  byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
</script>
```
