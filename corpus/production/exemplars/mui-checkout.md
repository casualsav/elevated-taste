---
slug: mui-checkout
url: https://mui.com/material-ui/getting-started/templates/checkout/
source: manual
corpus: production
surface: app
captured: 2026-12-07
award_type: Template (live demo)
score: null
tags: [checkout, ecommerce, forms, wizard, stepper, saas, b2b]
when_to_use: [checkout, forms, onboarding]
directions: [minimalist, soft]
layout: [app-shell, center-stack]
a11y: [focus-visible, reduced-motion-ignored, tap-targets-ok]
provenance:
  gallery_url: https://mui.com/material-ui/getting-started/templates/
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [checkout-order-summary-rail, stepper-progress-horizontal]
tokens_snapshot: ../tokens/mui-checkout.json
screenshots: ../screenshots/mui-checkout/
---

## What works (transferable principles)
- **Split the screen into a ledger and a workspace.** A fixed-width order-summary rail (left, tinted paper `hsl(220 35% 97%)`) sits beside the white form pane (right). The rail is a *persistent receipt* — it answers "what am I paying for and how much" at all times while the user's attention and scroll live in the form. This two-zone split is the load-bearing move for any checkout / payment / booking confirmation: separate the thing-being-decided (mutable, scrolls) from the thing-being-committed-to (fixed, always visible). The rail never competes for the primary action; it just reassures.
- **Make the total the biggest number on the page, then itemize beneath it.** The rail leads with a small `Total` eyebrow over a ~2.25rem price, then an itemized list where each row is `name + sub-caption` on the left and the price right-aligned via a `1fr auto` grid. One dominant figure answers the anxious question immediately; the breakdown is available but secondary. Transfers to invoices, cart drawers, pricing confirmations, subscription summaries.
- **Orient a multi-step form with a labelled stepper, not a progress bar.** Three numbered dots (Shipping → Payment → Review) joined by connector lines, label centered *below* each dot (alternative-label layout); the current step is an accent-filled dot, the rest hollow. It communicates both *how many steps* and *which one you're on* in a single glance — a percentage bar gives neither. Reusable for any wizard: onboarding, multi-page forms, guided setup.
- **Give form fields tactile depth instead of flat outlines.** Inputs aren't bare boxes: a 1px white top-inset highlight + a hairline bottom-inset + a faint soft drop shadow make each field read as a slightly *raised, physical* surface (`box-shadow: #fff 0 1px 0 inset, rgba(223,226,231,.4) 0 -1px 0 inset, rgba(223,226,231,.5) 0 1px 2px`); on focus the border swaps to accent blue plus a ring. The same bevel formula scales up to the primary button (a glossy inset on the blue, or the near-black gradient CTA). It's the detail that makes a dense form feel *crafted* rather than wireframed — and it costs three shadow layers, no images.
- **Every field keeps a visible label; placeholders are examples, not labels.** Each control has a persistent label above it (`First name *`) with the required marker inline, and the placeholder shows a *sample value* ("John", "New York") rather than restating the label. Related fields pair into a two-column grid (First/Last, City/State, Zip/Country) that collapses to one column below the `sm` breakpoint. This is the accessible, low-regret default for any real form — labels never vanish on input, and the pairing halves vertical length without crowding.
- **Reserve the accent; the primary CTA is a different register.** One blue (`hsl(210 98% 48%)`) owns the active step, links, and focus rings — and nothing else. The committing action ("Next" / place-order) is a **near-black gradient** button (`linear-gradient(#333c4d,#0b0e14)`), not blue. Because the accent is never spent on buttons, "blue" stays unambiguous: it always means *where you are / what's selected*. Same discipline as the sibling CRUD template — a strong rule for keeping color meaningful.

## Design-system read
- **Type:** One sans (Inter in the applied theme) across the whole UI; hierarchy is size + weight, never family. Scale runs `0.75 / 0.875 / 1.125 / 1.25 / 1.5 / 1.875 / 2.25 / 3rem` at weights 400/500/600 — a tight ~1.2 progression. UI/body is 14px (`0.875rem`); the order total is the lone large figure. Headings ride `line-height ≈1.2`, body `1.5–1.75`. Restrained, tool-appropriate contrast, not a landing-page display jump.
- **Color:** Cool blue-grey neutral ramp (hue ~220, low saturation) from near-white ground `hsl(0 0% 99%)` → tinted paper `hsl(220 35% 97%)` → near-black ink `hsl(220 30% 6%)`. Single blue accent `hsl(210 98% 48%)` for active-step / links / focus. Divider is a translucent cool grey `hsla(220 20% 80% / .4)`. Semantic hues reserved for validation only. CTA is the near-black gradient, keeping blue unspent.
- **Spacing rhythm:** 8px base grid (`--spacing: 8px`). Component gaps in 2/8/16/24/32px steps; the order rail gets luxurious outer padding (~80px inline, ~128px block) so the receipt breathes while the form stays denser. Density differs by zone on purpose — rail = calm, form = efficient.
- **Layout system:** Two-pane split — a fixed-proportion summary rail beside the content pane; the form itself is a centered `max-width ~500–600px` column (center-stack within the pane). Mostly flex (66 flex contexts vs 2 grid; grid is used only for the `1fr auto` ledger rows and the paired fields). At the `sm` (600px) breakpoint the rail collapses to a top "Selected products / View details" disclosure and the paired fields stack to one column.
- **Layering / page architecture:** Single flat scroll — no parallax, no backdrop, no blend layers (`has_static_backdrop:false`, `has_blend_overlay:false`). The only fixed layers are the top app bar (`z 1201`) and the cookie-consent dialog (`z 1400`, slides in from the right). Depth is entirely *local*: the per-control inset bevels and the rail's surface tint, not a z-axis story.
- **Motion / easing intent:** MUI's standard curve `cubic-bezier(0.4,0,0.2,1)` at 120–300ms for every hover/focus transition. Motion is strictly feedback — hover tint on buttons/links, border-to-accent on focus, a disclosure toggle, and one load-time dialog slide (`@keyframes in-right`). No scroll-driven anything. Reduced-motion is **not** respected in the applied build — a gap to close in any adaptation.
- **Density:** Moderate. 14px type throughout keeps the form compact; generous field height and rail padding keep it legible. Two densities coexist (airy rail, efficient form) under one spacing system.
- **Hierarchy:** Position + scale dominate — total-as-largest-figure, eyebrow→value, active-step dot. Color is a *secondary* signal held to the single accent.
- **Restraint:** No hero, no marketing imagery, no decorative gradient (the lone gradient is the CTA fill), no drop-shadowed card soup. The craft budget goes entirely into the control bevels and the clean two-zone split.

## Interaction & motion (production-safe, feedback-only)
- **Focus-ring + border promotion on fields** — *Trigger:* focus. *Mechanism:* input border transitions from the idle hairline to accent blue plus a 1–3px outline ring over ~150ms on the standard curve; animates `border-color`/`outline` only. *Reads as:* "this field is live." *Transfers to:* every form control everywhere. *Safety:* **production-safe** — no reflow. See `patterns/stepper-progress-horizontal.md` for the sibling active-state treatment.
- **Hover-tint / bevel-settle on buttons** — *Trigger:* hover. *Mechanism:* buttons transition `background`, `box-shadow`, and `border` to a slightly pressed state (the glossy inset flattens, bg darkens one step) over 120–300ms. *Reads as:* "pressable, tactile." *Transfers to:* any button/toolbar. *Safety:* **production-safe** (bg/shadow/border only).
- **Disclosure toggle (mobile summary)** — *Trigger:* tap. *Mechanism:* the order rail collapses to a "Selected products / View details ⌄" row that expands the itemized ledger on small screens. *Reads as:* "receipt on demand without stealing the fold." *Transfers to:* any secondary panel on mobile checkout/forms. *Safety:* **production-safe**.
- **Dialog slide-in** — *Trigger:* load. *Mechanism:* the cookie-consent Paper animates in from the right (`@keyframes in-right`), `transform`-based. *Reads as:* "a non-blocking notice arrived." *Transfers to:* toasts/snackbars. *Safety:* **production-safe** on transform — but gate it behind `prefers-reduced-motion` (this build does not).

## Production-safety note
Everything here is production-safe feedback motion; nothing is spectacle. The one liability is that **reduced-motion is ignored** — the dialog slide and hover/focus transitions fire regardless. Any adaptation must wrap transitions in `@media (prefers-reduced-motion: reduce)`.

## Extracted patterns
- `checkout-order-summary-rail` — two-pane split: a fixed tinted order-summary rail (total + itemized ledger) beside a centered form pane; collapses to a top disclosure on mobile.
- `stepper-progress-horizontal` — numbered, connector-linked horizontal stepper with centered labels and an accent-filled active step, for any multi-step form/wizard.
