---
slug: mui-email
url: https://v7.mui.com/joy-ui/getting-started/templates/email/
source: manual
corpus: production
surface: app
captured: 2026-12-28
award_type: null
score: null
tags: [saas, b2b, productivity, email, component-library, light, dark]
when_to_use: [messaging, navigation, dashboard]
directions: [minimalist, soft]
layout: [app-shell]
a11y: [focus-visible, alt-coverage-partial, tap-targets-ok, reduced-motion-ignored]
provenance:
  gallery_url: null
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [list-detail-three-pane, scannable-message-row]
tokens_snapshot: ../tokens/mui-email.json
screenshots: ../screenshots/mui-email/
---

## What works (transferable principles)
- **Master–detail as a `minmax()` grid, not a fixed layout.** The whole app is three columns — `minmax(160px,300px) minmax(300px,500px) minmax(500px,1fr)` (folders · message list · reading pane). Each pane has a floor AND a ceiling, so the list never gets uselessly narrow and never bloats on a wide monitor; the reading pane alone takes the slack (`1fr`). The same template ships a two-pane variant (`minmax(64px,200px) minmax(450px,1fr)`). Reusable rule for any inbox/console/file-browser: express the panes as bounded `minmax()` tracks and let exactly one absorb the remaining width. See `list-detail-three-pane`.
- **One accent does all the interactive work.** Links, the Compose button, the selected folder, email-address chips, and the "Personal" tag all resolve to a single blue (`#0b6bcb`), with a soft tint (`#e3effb`) for its low-emphasis states. Red (`#c41c1c`) is withheld for exactly one destructive action (Delete). Because the chrome is otherwise a near-monochrome neutral ramp, the reader's eye tracks *where to click* and *what is dangerous* with zero legend. Transfers to any dense productivity UI: pick one accent, one danger, keep everything else grey.
- **Three surface planes carry depth without shadows.** A faint panel ground (`#fbfcfe`), white raised cards, and a soft neutral tint (`#f0f4f8`) for hover / `#dde7ee` for the selected row — three steps on one neutral ramp plus hairline borders (20%-alpha neutral) do all the layering. Elevation shadows are tiny (`0 1px 2px / .08 alpha`) and reserved for the floating Compose modal. The lesson: in an information-dense app, separate regions with *tone + hairline*, not drop shadows, so the page stays flat and calm.
- **Read/unread is a weight-and-dot contrast, not a color swap.** Unread rows carry a bold subject plus a small colored status dot; read rows drop to medium weight and lose the dot. Metadata (sender, date) stays constant. One tier of weight change does the triage work the eye needs when scanning fifty rows. See `scannable-message-row`.
- **Body text defaults to medium (500), not regular.** The Joy system sets `--joy-fontWeight-md: 500` as the *body* weight, so UI labels and list text sit one notch firmer than web-default 400, and "bold" (600) still reads as a clear step up. On small 13–14px UI type this buys legibility and a deliberate, built feel without ever going heavy. Transferable default for product chrome.
- **Chrome pins, content scrolls — and the mobile layout re-homes the chrome.** The header is `position:sticky` (z 1100); on mobile the folder nav collapses into a `fixed` blurred drawer and a `fixed` bottom tab bar (Email/Team/Files) appears. Same information architecture, re-seated for thumbs. Transfers to any responsive app shell: don't shrink the desktop rail, relocate it.

## Design-system read
- **Type:** One humanist grotesque (rendered IBM Plex Sans; the template's own default is Inter — interchangeable). Modest scale, 0.75 / 0.875 / 1 / 1.125 / 1.25 / 1.5rem (12–24px) — this is UI, not marketing, so the range is narrow. Hierarchy comes from **weight + size in small steps**: body 500, labels/headings 600, section title ("My inbox") 1.125rem/600, reading-pane subject 1.25rem/600. Leading 1.25 (headings) → 1.5 (body).
- **Color:** Neutral-first. Panel ground `#fbfcfe`, white cards, text in a near-black `#171a1c` with secondary `#555e68` / tertiary `#636b74`. Single interactive accent blue `#0b6bcb` (+ soft `#e3effb`); danger red `#c41c1c` for Delete only. Tag dots map to a semantic ramp — personal/primary blue, work/danger red, travels/warning amber `#ea9a3e`, concert/success green `#51bc51`. Borders are 20%-alpha neutral hairlines; `#cdd7e1` for the stronger outlined-panel edge.
- **Spacing rhythm:** 8px base (`--joy-spacing: 8px`). Tight, consistent gaps — 8 / 10 / 16px between items, 8 / 12 / 16px inline padding, 3–4px block padding on chips. Density is high but every region breathes by a multiple of 8.
- **Layout system:** CSS Grid for the app skeleton (bounded `minmax()` tracks), flex for everything inside (161 flex nodes to 1 grid). Breakpoints at 600 / 900px (and rem equivalents 40 / 48 / 64 / 80 / 96rem): three-pane → single reading pane + drawer + bottom tabs on mobile.
- **Layering / page architecture:** Not a scroll-theater — a pinned app shell. `has_static_backdrop: false`, `has_blend_overlay: false`. A sticky header (z 1100) and, on mobile, a `fixed` bottom tab bar (z 999) plus a `fixed` nav drawer (z 1300) whose backdrop uses `backdrop-filter: blur(8px)` and a 25%-alpha scrim. The Compose window is a `fixed` modal sheet. Panes scroll independently under persistent chrome; depth is tone + hairline, not z-stacking theatrics.
- **Motion / easing intent:** Minimal and functional. One `@keyframes` (`in-right`, the drawer slide-in), `ease` at 300ms, a handful of hover transitions. No IntersectionObserver, no scroll-driven effects, no entrance reveals. Motion exists only to (a) slide the drawer in and (b) tint interactive targets on hover — it communicates affordance and state, nothing decorative.
- **Density:** High (an email client) yet legible — achieved by the 8px rhythm, the three-plane tone system, and reserving weight/color contrast for the two things that matter (what's clickable, what's unread).
- **Hierarchy:** Position first (three fixed-role panes), then weight (unread/headings), then color (the single accent). Scale barely moves.
- **Restraint:** No gradients, no big shadows, no illustration, no hero. Danger red appears exactly once. The accent is withheld from ~95% of the surface so the clickable 5% lands.

## Interaction & motion (evidence-backed)
- **Pinned chrome via sticky/fixed** — *Trigger:* scroll-progress. *Mechanism:* header is `position:sticky; top:0` (z 1100), mobile tab bar and nav drawer are `position:fixed` (z 999 / 1300); panes scroll under them. *Reads as:* navigation and context never leave. *Transfers to:* any app shell. *Safety:* **production-safe** (no scroll listener, no reflow). See `list-detail-three-pane`.
- **Fixed-drawer / compose-modal slide-in** — *Trigger:* tap/click (`in-right` keyframe, the one `@keyframes` in the build). *Mechanism:* off-canvas panel translates in from the edge; backdrop uses `backdrop-filter: blur(8px)` + 25%-alpha scrim. *Reads as:* a focused overlay task without leaving the inbox. *Transfers to:* mobile nav, compose/detail overlays. *Safety:* **production-safe**, but the source does NOT guard reduced-motion (prmRules 0) — the corpus pattern adds the guard.
- **Hover-tint affordance** — *Trigger:* hover (gated `@media (hover:hover)`, 20 rules). *Mechanism:* transparent → `#f0f4f8` background (and ink darkening) on nav items, folders, icon buttons, list rows, transitioned at 300ms. *Reads as:* "this is interactive." *Transfers to:* any list/nav of clickable rows. *Safety:* **production-safe** (background/color only).
- **Selected-row persistence** — *Trigger:* state (not motion). *Mechanism:* the active message gets a soft tint `#dde7ee` + a left accent bar; the active folder gets `#e3effb`. *Reads as:* "you are here / this is open in the detail pane." *Transfers to:* every master–detail list.

Reduced-motion is **not** respected in the source (`prefers-reduced-motion` rules = 0); motion is tiny so the risk is low, but the extracted patterns restore the guard.

## Production-safety note
Every technique here is production-safe — this is a reference application, not a showpiece. The only a11y gaps to fix on reuse: add the `prefers-reduced-motion` guard the source omits, and lift alt-text coverage (0.78 — several avatar/attachment images lack alt).

## Extracted patterns
- `list-detail-three-pane` — responsive master–detail app shell with bounded `minmax()` panes that collapse to a single pane + drawer + bottom tabs on mobile.
- `scannable-message-row` — an inbox/notification row (avatar · sender · unread dot · right-aligned date · subject · truncated preview) that signals read/unread by weight, not color.
