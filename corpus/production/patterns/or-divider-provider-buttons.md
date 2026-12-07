---
pattern: or-divider-provider-buttons
from: mui-sign-up
corpus: production
safety: production-safe
tags: [auth, forms, navigation]
---

## What it is
The fork between credential sign-up and federated (OAuth/SSO) sign-up: a centered "or" sitting on a hairline rule, followed by a short stack of outlined provider buttons (Google, Facebook, …), each a brand icon + label. The one word does the information-architecture work a heading would otherwise need.

## Why it works
Users arriving at an auth screen split into "I'll make an account here" and "continue with a provider." A labeled divider names that split in the smallest possible footprint, and keeping the providers as *outlined* (not filled) buttons preserves the priority order set by the primary CTA above — the email path stays visually dominant, SSO stays an equal-but-quieter option. The rule is drawn with two flex-1 hairlines so the "or" always centers regardless of width.

## Reference implementation
```html
<div class="or-divider"><span>or</span></div>

<div class="providers">
  <button type="button" class="btn btn--outline">
    <svg width="18" height="18" aria-hidden="true"><!-- Google mark --></svg>
    Sign up with Google
  </button>
  <button type="button" class="btn btn--outline">
    <svg width="18" height="18" aria-hidden="true"><!-- Facebook mark --></svg>
    Sign up with Facebook
  </button>
</div>

<style>
  .or-divider {
    display: flex; align-items: center; gap: var(--space-3);
    font-size: var(--text-sm); color: var(--color-muted);
  }
  .or-divider::before,
  .or-divider::after {
    content: ""; flex: 1 1 0; height: 1px;
    background: var(--color-hairline);       /* faintest rule on a light ground */
  }

  .providers { display: flex; flex-direction: column; gap: var(--space-3); }
  /* .btn--outline is defined in labeled-field-stack — icon + label, outlined, quieter than the primary */
</style>
```
