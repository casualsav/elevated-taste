---
pattern: docs-three-column-scaffold
from: stripe-docs
corpus: production
safety: production-safe
trigger: in-view
tags: [docs, navigation, layout, motion]
---

## What it is
The signature documentation reading shell: a three-column layout where a **left rail** holds the product/section tree, a **center column** holds the prose capped to a comfortable reading measure, and a **right rail** holds a `position: sticky` "On this page" table of contents that highlights the heading currently in view (scroll-spy). Below a tablet breakpoint the rails collapse — the left tree becomes a drawer, the right TOC becomes a disclosure.

## Why it works
It splits three different jobs into three stable regions so none of them competes: *where am I in the product* (left), *the content itself* (center, measure-capped so lines never exceed ~75 characters even on a wide viewport), and *where am I on this page / what's next* (right). The reader never has to scroll to orient. The sticky TOC is compositor-driven (no scroll handler for the pinning), and the active-section highlight is done with **IntersectionObserver** rather than a scroll listener, so wayfinding costs almost nothing on the main thread. Capping the prose column — not the shell — is the move that keeps a dense, wide page readable.

## Reference implementation
```html
<div class="docs">
  <aside class="docs__nav" aria-label="Documentation">
    <p class="docs__navlabel">Online payments</p>
    <a class="docs__navlink" href="#overview">Overview</a>
    <a class="docs__navlink is-active" aria-current="page" href="#accept">Accept a payment</a>
    <a class="docs__navlink" href="#recurring">Recurring payments</a>
  </aside>

  <main class="docs__main">
    <article class="docs__prose">
      <h1>Accept a payment</h1>
      <section id="redirect"><h2>Redirect your customer to Checkout</h2><p>…</p></section>
      <section id="success"><h2>Show a success page</h2><p>…</p></section>
      <section id="events"><h2>Handle post-payment events</h2><p>…</p></section>
    </article>
  </main>

  <nav class="docs__toc" aria-label="On this page">
    <p class="docs__navlabel">On this page</p>
    <a href="#redirect">Redirect your customer to Checkout</a>
    <a href="#success">Show a success page</a>
    <a href="#events">Handle post-payment events</a>
  </nav>
</div>

<style>
  .docs {
    display: flex;
    align-items: flex-start;
    gap: var(--space-8);
    max-width: var(--container-xl);
    margin-inline: auto;
    padding-inline: var(--space-5);
    color: var(--color-fg);
    font-family: var(--font-sans);
  }
  .docs__nav,
  .docs__toc {
    position: sticky;
    top: var(--space-6);
    flex: 0 0 15rem;              /* fixed-width rails */
    align-self: flex-start;
    max-height: calc(100vh - var(--space-6));
    overflow-y: auto;
    font-size: var(--text-sm);
  }
  .docs__toc { flex-basis: 13rem; }
  .docs__main { flex: 1 1 auto; min-width: 0; }
  .docs__prose {
    max-width: 36rem;            /* ~576px measure — the key constraint */
    line-height: var(--leading-normal);
  }
  .docs__navlabel {
    font-size: var(--text-xs, 0.75rem);
    font-weight: var(--weight-semibold);
    letter-spacing: var(--tracking-wide);
    text-transform: uppercase;
    color: var(--color-subtle, #a3acb9);
  }
  .docs__navlink,
  .docs__toc a {
    display: block;
    padding-block: var(--space-1);
    color: var(--color-muted);
    text-decoration: none;
    transition: color var(--duration-fast) var(--ease-standard);
  }
  .docs__navlink:hover,
  .docs__toc a:hover { color: var(--color-fg); }
  .docs__navlink.is-active,
  .docs__toc a.is-current { color: var(--color-accent); }   /* one accent = "you are here" */

  @media (max-width: 1000px) {
    .docs__nav, .docs__toc { position: static; flex-basis: auto; max-height: none; }
    .docs { flex-direction: column; }  /* rails collapse to disclosures at this breakpoint */
  }
</style>

<script>
  // Scroll-spy: highlight the TOC entry for the section in view. IntersectionObserver,
  // not a scroll handler — cheap, and nothing animates, so no reduced-motion concern here.
  const links = new Map(
    [...document.querySelectorAll('.docs__toc a')].map(a => [a.getAttribute('href').slice(1), a])
  );
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.remove('is-current'));
        links.get(e.target.id)?.classList.add('is-current');
      }
    }
  }, { rootMargin: '0px 0px -70% 0px', threshold: 0 });
  document.querySelectorAll('.docs__prose section[id]').forEach(s => io.observe(s));

  // Smooth in-page jumps, but respect reduced-motion.
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.docs__toc a[href^="#"]').forEach(a =>
    a.addEventListener('click', (ev) => {
      const t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      ev.preventDefault();
      t.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    })
  );
</script>
```
