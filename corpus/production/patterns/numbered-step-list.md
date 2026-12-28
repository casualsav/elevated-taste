---
pattern: numbered-step-list
from: tailwind-docs
corpus: production
safety: production-safe
tags: [docs, onboarding, how-to, code]
---

## What it is
A sequential how-to where each step is one grid row with three zones: a small monospace **number badge**, a short **prose instruction**, and the **exact code/output panel** that instruction produces. Side-by-side on wide screens; the code panel drops to full width beneath the prose when space runs out. The pairing of "what to do" with "the literal thing to paste" is spatial, so the reader never loses the mapping.

## Why it works
The instruction and its proof share a row, so working memory stays empty — you read the sentence and the command it refers to is right there, numbered. A fixed, always-dark code surface with a labeled title bar brackets literal input from prose regardless of page theme, and the number badges give an at-a-glance sense of "how many steps, where am I." It degrades gracefully: the same row grid that puts code beside prose at `xl` simply reflows it below at narrow widths — no separate mobile markup. Transfers to install guides, migrations, API walkthroughs, recipes — anything ordered.

## Reference implementation
```html
<!-- framework-neutral; var(--token) names from /tokens/tokens.json, inline fallbacks for brand values -->
<style>
  .steps { display: grid; gap: 64px; max-width: 48rem; }
  .step {
    display: grid; align-items: start;
    gap: 16px;
    grid-template-columns: auto 1fr;      /* badge | everything */
  }
  @media (min-width: 80rem) {              /* xl: instruction beside its code */
    .step { grid-template-columns: auto minmax(0, 2fr) minmax(0, 3fr); column-gap: 24px; }
  }
  .step__num {
    display: grid; place-content: center;
    width: 28px; height: 28px;
    font-family: var(--font-mono, "IBM Plex Mono", monospace);
    font-size: 10px; font-weight: 500;
    color: var(--color-fg, #030712);
    border: 1px solid color-mix(in oklab, var(--color-fg, #030712), transparent 50%);
  }
  .step__body { display: grid; gap: 4px; }
  .step__title { font-weight: 600; color: var(--color-fg, #030712); }
  .step__text  { color: var(--color-muted, #6a7282); line-height: 1.5; }
  .step__text code {
    font-family: var(--font-mono, "IBM Plex Mono", monospace);
    color: var(--color-fg, #030712);
  }

  /* Code panel — stays dark in light AND dark theme on purpose */
  .code {
    grid-column: 1 / -1;                   /* full width when stacked */
    margin-top: 16px;
    border-radius: var(--radius-lg, 12px);
    background: #030712;                    /* gray-950, fixed */
    color: #e5e7eb;
    overflow: hidden;
  }
  @media (min-width: 80rem) {
    .code { grid-column: 3; margin-top: 0; } /* sit beside the prose */
  }
  .code__bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 16px;
    font-family: var(--font-mono, "IBM Plex Mono", monospace);
    font-size: 12px; color: #99a1af;
    border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .code__copy {
    display: grid; place-items: center; width: 28px; height: 28px;
    border: 0; background: none; color: #99a1af; cursor: pointer;
    border-radius: var(--radius-sm, 6px);
    transition: background var(--duration-fast, 150ms) var(--ease-standard, cubic-bezier(.4,0,.2,1));
  }
  .code__copy:hover { background: rgba(255,255,255,0.1); }
  .code pre { margin: 0; padding: 16px; overflow-x: auto; font-size: 14px; line-height: 1.5; }
</style>

<ol class="steps">
  <li class="step">
    <span class="step__num">01</span>
    <div class="step__body">
      <p class="step__title">Create your project</p>
      <p class="step__text">Start a new project if you don’t have one — <code>npm create vite@latest</code>.</p>
    </div>
    <figure class="code">
      <figcaption class="code__bar">
        <span>Terminal</span>
        <button class="code__copy" aria-label="Copy code">⧉</button>
      </figcaption>
      <pre><code>npm create vite@latest my-project
cd my-project</code></pre>
    </figure>
  </li>
  <!-- repeat <li class="step"> … for 02, 03, … -->
</ol>
```
