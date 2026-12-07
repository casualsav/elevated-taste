---
pattern: auth-card-centered
from: mui-sign-up
corpus: production
safety: production-safe
tags: [auth, onboarding, forms, center-stack]
---

## What it is
The whole-viewport shell for a single-task auth screen (sign-up / sign-in / password reset): a soft radial ground filling `100vh`, with one width-constrained card centered on both axes. The card holds a small brand mark, a title, the form, and a footer link to the alternate flow. No nav, no hero, no marketing — the layout is the funnel.

## Why it works
A focused conversion task benefits from the *removal* of every competing target. Constraining the card to ~450px keeps line-length and tap-targets comfortable, and centering it in an otherwise empty, gently-tinted field signals "do this one thing." The faint radial (not flat white) adds just enough depth that the white card reads as elevated without a heavy shadow. It re-themes to dark by swapping the ground + ink tokens — layout unchanged.

## Reference implementation
```html
<main class="auth-shell">
  <section class="auth-card" role="region" aria-labelledby="auth-title">
    <a class="auth-brand" href="/"><!-- logo svg --> Sitemark</a>
    <h1 id="auth-title" class="auth-title">Sign up</h1>
    <!-- labeled-field-stack form goes here -->
    <p class="auth-alt">Already have an account? <a href="/signin">Sign in</a></p>
  </section>
</main>

<style>
  .auth-shell {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-4);
    /* soft radial ground — swap the two stops for brand tints */
    background: radial-gradient(
      ellipse at 50% 30%,
      var(--color-ground-top, #f0f7ff),
      var(--color-bg)
    );
  }
  .auth-card {
    width: 100%;
    max-width: 450px;                 /* comfortable single column */
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6);
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);     /* one soft elevation, nothing more */
  }
  .auth-brand {
    display: inline-flex; align-items: center; gap: var(--space-2);
    font: var(--weight-semibold) var(--text-md)/1.2 var(--font-sans);
    color: var(--color-accent);
    text-decoration: none;
  }
  .auth-title {
    margin: 0;
    font-family: var(--font-sans);
    font-weight: var(--weight-semibold);
    font-size: clamp(1.875rem, 1rem + 3vw, 2.15rem);  /* titles the card, doesn't shout */
    line-height: var(--leading-tight);
    letter-spacing: var(--tracking-heading);
    color: var(--color-fg);
  }
  .auth-alt { margin: 0; text-align: center; font-size: var(--text-sm); color: var(--color-muted); }
  .auth-alt a { color: var(--color-fg); font-weight: var(--weight-medium); }

  /* Dark theme: flip ground + ink, keep the structure */
  [data-theme="dark"] .auth-shell {
    background: radial-gradient(ellipse at 50% 30%, rgba(0,41,82,0.5), var(--color-bg-dark, #090b11));
  }
  [data-theme="dark"] .auth-card {
    background: var(--color-surface-dark);
    border-color: var(--color-border-on-dark);
    color: var(--color-fg-on-dark);
  }

  @media (max-width: 480px) {
    .auth-card { padding: var(--space-5); border: none; box-shadow: none; }
  }
</style>
```
