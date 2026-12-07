---
slug: mui-sign-up
url: https://mui.com/material-ui/getting-started/templates/sign-up/
source: manual
corpus: production
surface: app
captured: 2026-12-07
award_type: Template (live demo)
score: null
tags: [auth, forms, saas, b2b, dark, onboarding]
when_to_use: [auth, onboarding, forms]
directions: [minimalist, soft]
layout: [center-stack]
a11y: [focus-visible, tap-targets-ok, reduced-motion-ignored]
provenance:
  gallery_url: https://mui.com/material-ui/getting-started/templates/
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [auth-card-centered, labeled-field-stack, or-divider-provider-buttons]
tokens_snapshot: ../tokens/mui-sign-up.json
screenshots: ../screenshots/mui-sign-up/
---

## What works (transferable principles)
- **One task, one centered column, zero distraction.** The entire viewport is a soft radial ground with a single ~450px card locked to the vertical/horizontal center; there is no nav, no hero, no marketing. For a focused task (sign-up, sign-in, checkout, a single-step form) the layout *is* the funnel — constraining width and removing every competing target is what keeps completion high. Transfers to any auth/onboarding/one-action screen.
- **Priority is encoded in button *register*, not color.** The primary action ("Sign up") is a high-contrast near-black filled button; the provider buttons below ("Google", "Facebook") are low-contrast *outlined* buttons; the brand blue is spent only on links and focus rings. Three visually distinct tiers (filled-dark → outlined → text-link) let the eye rank the actions in one pass without reading a word. Reusable wherever a screen offers one primary + several secondary paths.
- **Labels live above the field, placeholders are examples not labels.** Each input carries a persistent `<label>` ("Full name", "Email") stacked above it, and the placeholder shows a *sample value* ("Jon Snow", "your@email.com") that vanishes on type. This is the accessible, non-regressing alternative to placeholder-as-label (which disappears the moment you focus and fails screen readers). Transfers to every form field, everywhere.
- **Depth from layered inset bevels, not drop shadows.** Inputs and the secondary buttons render a hairline border plus a *white top-inset* highlight and a faint *dark bottom-inset* — a 1px simulated bevel that reads as a physical, pressable control on an otherwise flat page. The card itself gets one soft two-layer shadow; everything smaller gets bevels. This keeps the page calm (no field of heavy shadowed boxes) while still signalling "this is an input." Reusable for inputs, toggles, segmented controls, toolbar buttons.
- **A labeled "or" divider forks primary vs. federated sign-up.** A centered "or" sits on a hairline rule between the email form and the OAuth provider buttons, explicitly separating "create an account here" from "continue with a provider." The single word does the IA work that a heading would otherwise need. Transfers to any auth screen combining credential + SSO paths.
- **Uniform full-width controls on an 8px rhythm = a calm vertical scan.** Every field, checkbox row, and button spans the same width and sits on consistent 8px-derived vertical gaps, so the column reads as one tidy stack rather than a ragged form. Width uniformity is doing as much calming work as the whitespace.
- **One structure, two themes via channel tokens.** Colors are stored as `R G B` channels and composed with `rgb(var(--x) / α)`; a single `data-mui-color-scheme` flip swaps the whole palette (light radial ground → near-black `#05070a`) with byte-identical layout/type. The right way to ship light+dark auth without maintaining two skins.

## Design-system read
- **Type:** Single sans (Inter in the applied "Custom Theme"; IBM Plex Sans is the surrounding docs chrome). Hierarchy is scale + weight in one family: the "Sign up" h1 is ~2.15rem/600 (34px) — a deliberately restrained ~2.5× jump over the 14px body, big enough to title the card but not shout. Field labels are 14px; helper/body text 14px. No display type — this is a tool, not a billboard.
- **Color:** Light radial ground `radial-gradient(#f0f7ff, #fff)`; card is pure white. Ink is near-black `rgb(11,14,20)` (`hsl(220,30%,6%)`). One blue accent `hsl(210,98%,48%)` ≈ `rgb(2,122,242)` owns the logo, links, and focus — and nothing else. The primary CTA is intentionally *not* blue: a near-black gradient fill (`linear-gradient(#333c4d, #0b0e14)`) on `#05070a`. Provider buttons sit on a ~0.1-alpha grey wash with hairline borders. Semantic hues reserved for status.
- **Spacing rhythm:** 8px base grid (`--spacing: 8px`). Field→label gaps, inter-control gaps, and card padding all resolve to 8/12/16/32px multiples. Tight and consistent.
- **Layout system:** `center-stack` — a flex column, `min-height: 100vh`, `justify/align: center`, holding one `max-width: 450px` card. 37 flex contexts, zero grid. Thin top chrome ("Back to templates" left, theme controls right) floats over the ground. Collapses gracefully: on mobile the card goes near-full-width, type and controls unchanged.
- **Layering / page architecture:** Essentially single flat scroll — the form fits one viewport. The only true z-layers are the theme/back chrome and a `position: fixed` cookie-preferences card (z 1400) that fades in bottom-right over the page. No parallax, no backdrop, no blend. Depth is entirely the card's soft elevation + the small inset bevels.
- **Motion / easing intent:** MUI's standard curve `cubic-bezier(0.4,0,0.2,1)` at ~120–300ms for all hover/focus feedback. Motion is strictly state feedback (hover tint, bevel flatten, focus ring) plus one entrance (cookie card opacity 0→1). No narrative motion. Reduced-motion is **not** respected in the shipped build — a gap to fix in any adaptation.
- **Density:** Low — one card, seven controls, lots of air. Appropriate: a sign-up screen should feel effortless, not dense.
- **Hierarchy:** Button *register* + position dominate; scale sets the title; color is a reserved secondary signal (accent = link/focus only).
- **Restraint:** No hero, no imagery, no decorative gradient beyond the faint ground, no multi-column split, no social-proof clutter. The deliberate emptiness around the card is the design.

## Interaction & motion (production-safe, feedback-only)
- **Beveled control press-state** — *Trigger:* hover/active. *Mechanism:* inputs and secondary buttons carry a layered inset shadow (white top-inset highlight + faint dark bottom-inset + hairline border); hover lightens the fill and the border, active flattens the bevel toward `~0px` inset. *Reads as:* a tactile, physical control. *Transfers to:* inputs, toggles, toolbar/segmented buttons. *Safety:* **production-safe** (animates bg/border/shadow only). See `patterns/labeled-field-stack.md`.
- **Reserved-accent focus ring** — *Trigger:* keyboard focus. *Mechanism:* `:focus-visible` paints a 2–3px semi-transparent brand-blue outline (and, on the primary CTA, an extra soft shadow). Because blue is spent nowhere else, the ring is unambiguous. *Reads as:* "this is where your keyboard is." *Transfers to:* every interactive element. *Safety:* **production-safe**; keep it — don't suppress the outline.
- **Hover-tint affordance** — *Trigger:* hover. *Mechanism:* text links and provider buttons transition `background` to a faint blue/grey wash over ~150ms on the standard curve. *Reads as:* "interactive." *Transfers to:* any link/button. *Safety:* **production-safe**.
- **Fixed slide/fade-in notice** — *Trigger:* load. *Mechanism:* the cookie-preference card is `position: fixed` bottom-right and fades opacity 0→1 (keyframe family `in-right`) on mount. *Reads as:* "a non-blocking notice arrived." *Transfers to:* toasts, consent banners. *Safety:* **production-safe**, but **gate behind `prefers-reduced-motion`** — the live build does not.

## Production-safety note
Everything here is production-safe feedback motion; there is no spectacle. The one caveat: the shipped demo **ignores `prefers-reduced-motion`** — any adaptation should gate the notice fade/slide (and ripple) behind a reduced-motion query, as the patterns below do.

## Extracted patterns
- `auth-card-centered` — the whole-viewport centered auth shell: soft radial ground + one constrained card holding logo, title, form, and footer link. The reusable skeleton for sign-up / sign-in / reset screens.
- `labeled-field-stack` — a label-above-field input stack with beveled inputs on an 8px rhythm, plus the three-tier button register (filled-dark primary → outlined provider → text link).
- `or-divider-provider-buttons` — the centered "or" hairline divider forking the credential form from federated/OAuth provider buttons.
