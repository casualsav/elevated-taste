---
slug: catalyst-settings
url: https://catalyst-demo.tailwindui.com/settings
source: manual
corpus: production
surface: app
captured: 2026-12-15
award_type: null
score: null
tags: [saas, b2b, dashboard, monochrome, tailwind]
when_to_use: [settings, forms, dashboard]
directions: [minimalist, soft]
layout: [app-shell]
a11y: [focus-visible, alt-coverage-high, tap-targets-ok]
provenance:
  gallery_url: null
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [description-column-form-section, ring-elevated-card-on-tint]
tokens_snapshot: ../tokens/catalyst-settings.json
screenshots: ../screenshots/catalyst-settings/
---

## What works
- **Two-column settings rows: guidance beside the control, not above it.** Each section is a grid where the left column holds the label + one line of helper text and the right column holds the input(s). The reader scans labels down the left edge while the controls align in a single right-hand gutter — far faster to triage than a stack of label-over-input cards, and the helper text sits where the eye already is. Transfers to any settings / preferences / account / billing screen with more than ~3 fields.
- **Hierarchy from weight + color, not size.** The whole page lives in a 12–24px type range: the H1 is only 20px, section labels 14px semibold, helper text 14px in zinc-500, inputs 16px. Nothing is big; importance is carried by *weight* (600 → 500 → 400) and *ink* (near-black `zinc-950` vs mid `zinc-500`). The result reads calm and dense at once — no shouting headers. Reusable wherever a dense utilitarian surface must stay quiet.
- **Hairline dividers at 5–10% ink instead of rules or boxes.** Rows are separated by a single `border-top` of black at ~10% alpha; the card's edge is a `ring` of black at ~5%. Because the separators are *alpha over the surface* (not a fixed gray), the same tokens invert cleanly to a dark theme — structure without added heaviness.
- **Monochrome chrome, color reserved for meaning.** The entire shell is zinc + white; the only "accent" is near-black, used once, for the single primary action (`Save changes`). No brand hue is spent on chrome, so when color does appear (a status, a flag emoji, selected text) it means something. Transfers to any product UI that wants the content, not the frame, to carry color.
- **One ring + one micro-shadow = barely-there elevation.** The content card floats off the tinted page via `shadow-xs` (a 1px/2px black-5% drop) plus a hairline ring — not a border (which would shift layout) and not a heavy shadow. Just enough depth to read as a distinct surface. See `ring-elevated-card-on-tint`.
- **Button register encodes priority without color.** The footer pairs one filled near-black primary with one plain text secondary (`Reset`), right-aligned above a hairline. Priority is legible in a glance from fill alone; the secondary carries no box at all, so it never competes.
- **Craft detail: Inter with `cv11`.** The font loads with the `cv11` feature set (single-story `a`/`g`) via Inter's own CDN — a quiet typographic choice that reads as "designed," not defaulted.

## Design-system read
- **Type:** Inter (variable), tight ~1.33× effective range. H1 20px/32 desktop → 24px mobile; body 16px/24; labels & helper text 14px/20; micro 12px. Weights 400/500/600. Hierarchy = weight + color, never scale. `font-feature-settings: "cv11"`.
- **Color:** zinc monochrome. Page `#f4f4f5` (zinc-100), card `#ffffff`, primary text `#09090b` (zinc-950), muted `#71717a` (zinc-500). Borders/rings are *black-alpha*: `rgba(9,9,11,.1)` (inputs, dividers), `rgba(9,9,11,.05)` (card ring). Primary action `#18181b` (near-black) on white. Supports a dark theme (zinc-900 ground, white/5 surfaces, white text, white-alpha hairlines).
- **Spacing rhythm:** 4px base (Tailwind `--spacing`). Field/control gaps on 8/12/16; section rhythm on 24/32; card padding 24px (mobile) → 40px (desktop). Generous vertical air between rows is what makes the dense grid read calm.
- **Layout system:** app-shell — fixed 256px left rail, scrolling content column centered in a ~896px measure inside a ~1152px max. Each form section is a 2-col grid (description | controls) that collapses to a single stacked column under `lg`; the rail becomes a hamburger on mobile.
- **Layering / page architecture:** single flat scroll. One fixed sidebar layer (18% width, full height) and a white content card on the tinted page; no backdrops, no blend/glass, no sticky content. Depth is one ring + one micro-shadow, nothing more. `has_static_backdrop:false`, `has_blend_overlay:false`.
- **Motion / easing intent:** near-static. House transition is 150ms `cubic-bezier(.4,0,.2,1)`, used only for a faint hover tint on rail/menu items. No scroll effects, no entrance reveals, no keyframes. Motion communicates "this is a tool," not a show.
- **Density:** high information density kept legible by whitespace, not shrinking — six labeled sections in one viewport, each breathing because the separators are hairlines and the gutters are wide.
- **Hierarchy:** dominant ordering device is **weight + color**, reinforced by the left-gutter label column (position).
- **Restraint:** no brand color on chrome, no heavy shadows, no oversized headings, no dividers above 10% ink, no decorative illustration — the primary action is the only saturated element.

## Interaction & motion
This surface is deliberately static; keep this short.
- **Hover tint wash** — *Trigger:* hover. *Mechanism:* nav-rail and menu items transition `background` to black-at-5% over 150ms; no transform. *Reads as:* "this row is targetable" without movement. *Transfers to:* any list/nav where you want affordance without bounce. *Safety:* **production-safe** (compositor-cheap, single property).
- **Focus outline** — *Trigger:* keyboard focus. *Mechanism:* a 1px solid near-black outline paints on focused controls/links (observed across rail + inputs). *Reads as:* clear keyboard position. *Safety:* **production-safe**; essential a11y, costs nothing.
- **Fixed rail** — the left sidebar is `position:fixed` (18%×100%); content scrolls past it. This is layout, not animation.
- No `prefers-reduced-motion` block exists, but with the only motion a 150ms background fade the exposure is negligible; still, teams reusing this should gate even that under reduced-motion for correctness.

## Production-safety note
Everything here is production-safe. There is no spectacle technique to flag; the value is in the restraint and the information architecture, not in effects.

## Extracted patterns
- `description-column-form-section` — settings section as a 2-col grid (label + helper left, controls right), hairline-separated, with a right-aligned action footer. Reuse for any settings/account/billing form.
- `ring-elevated-card-on-tint` — lift a white content surface off a tinted page with one hairline ring + one micro-shadow instead of a border or heavy shadow.
