---
slug: catalyst-orders
url: https://catalyst-demo.tailwindui.com/orders
source: manual
corpus: production
surface: app
captured: 2026-11-30
award_type: Curated
score: null
tags: [saas, dashboard, data-table, b2b, tailwind, zinc, light, dark, admin]
when_to_use: [data-table, dashboard, navigation]
directions: [minimalist, soft]
layout: [app-shell, dense-grid]
a11y: [focus-visible, alt-coverage-high, tap-targets-ok, reduced-motion-ignored]
provenance:
  gallery_url: null
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [hairline-row-data-table, stretched-row-link]
tokens_snapshot: ../tokens/catalyst-orders.json
screenshots: ../screenshots/catalyst-orders/
---

> Companion capture to [[catalyst]] (the dashboard/KPI shell). That entry distills the app shell, two-ink system, and floating panel; **this one distills the data table living inside it** — the borderless hairline-divided list, whole-row linking, and column-level hierarchy. Reach for this when the job is specifically a *records table*.

## What works (transferable principles)
- **A table with no vertical rules and no zebra — just one hairline per row.** Columns are separated by whitespace alone; rows by a single `1px` bottom border at ~5% ink (`border-b border-zinc-950/5`), with the header carried on a slightly darker `/10` rule. Dropping every grid line and background stripe removes enormous visual weight while the eye still tracks rows cleanly, because consistent row height + one faint rule is all scanning actually needs. Transfers to any records list, admin table, or settings grid — the default "bordered table" is almost always over-drawn.
- **Column hierarchy is encoded in ink, not weight or size.** Every cell is the same `text-sm`/400, but the *identifier* column (order number) and the human-named columns sit in near-black `zinc-950`, while the secondary metadata column (purchase date) is demoted to `zinc-500`. One decision per column — "is this the thing or is this about the thing?" — does all the hierarchy work. Reuse to keep dense tables calm: pick which columns recede, don't bold the ones that matter.
- **Numerics are right-aligned and everything else is left-aligned.** The Amount column header and cells are `text-right`; money lines up on the decimal so magnitudes are comparable at a glance, and the ragged-left edge becomes a clean vertical seam against the row's end. A one-line rule (`text-right` on numeric columns) that instantly separates a professional data table from an amateur one. Transfers to any column of money, counts, dates-as-figures, or percentages.
- **The whole row is the link, accessibly.** Each row carries exactly one real `<a>` stretched to fill it (`absolute inset-0`), so the entire row is a 44px+ click target and keyboard tab-stop, yet the cell text stays selectable and other in-cell controls can layer above it. Focus is surfaced on the *row* (`has-[a[data-focus]]:outline` → a `blue-500` inset ring), not the invisible link, so keyboard wayfinding is obvious. This is the correct way to make a clickable table row — never wrap `<tr>` in an anchor (invalid) or attach JS `onclick` (inaccessible).
- **The primary action is a single near-black solid; the chrome is silent.** The only filled, high-contrast element on the screen is the "Create order" button top-right (`bg-zinc-900`, white text, `rounded-lg`). On a page that is otherwise two grays on white, one dark pill unambiguously names the primary action without a color system. Transfers to any list/index screen: give it exactly one solid button and let hierarchy come from contrast, not hue.
- **Touch targets expand only where touch exists.** Compact `sm:text-sm` nav rows and the account menu each mount an invisible centered overlay sized `max(100%, 2.75rem)` that is `pointer-fine:hidden` — so coarse (finger) pointers get a guaranteed 44px hit area while fine (mouse) pointers keep the tight visual density. A clean way to satisfy WCAG 2.5.8 without inflating a dense desktop UI. Transfers to any compact list or toolbar.

## Design-system read
- **Type:** One family — Inter (rsms.me, `cv11` feature). Flat UI scale: body/table `text-sm` (14px / 20px lh) dominates, page `h1` `text-2xl` (24px / 32px) semibold, labels `text-xs` (12px). Three weights: 400 body, 500 column headers + nav, 600 heading + button. Hierarchy comes from color + alignment + whitespace; scale contrast is deliberately tiny (heading only ~1.7× body).
- **Color:** Neutral zinc ramp. Ground `zinc-100` canvas, `white` panel. Text `zinc-950` primary / `zinc-500` muted — two inks carry the table. Borders are alpha-ink hairlines (`zinc-950/5` cells, `/10` header, `/2.5` hover) not solid grays. Chroma appears only as semantics: a `blue-500` focus ring, small event avatars, the near-black `zinc-900` action button. The full Tailwind rainbow ships in tokens, unused by design.
- **Spacing rhythm:** 4px base (`--spacing: .25rem`). Cells are `px-4 py-4` (16px) for a comfortable row height; header cells `py-2`. First/last cells shed outer padding (`first:pl-1 last:pr-1`) so the table bleeds to the panel edge. Panel inset `p-6` mobile → `p-10` desktop. Whitespace is the only column separator.
- **Layout system:** App shell — `fixed w-64` (256px) sidebar + scrolling main, content capped ~1152px. The table is a plain semantic `<table>` (thead/tbody/tr/td) at `w-full`; below `lg` the sidebar collapses to a hamburger top bar and the table scrolls horizontally rather than reflowing (desktop columns preserved). See [[catalyst]] for the shell detail.
- **Layering / page architecture:** Near-flat, two planes. Plane 1 = fixed sidebar + tinted canvas (pinned chrome). Plane 2 = the white content panel that scrolls, lifted by `ring-1 ring-zinc-950/5` + `shadow-xs`. Within the table, the stretched row-link sits at `inset-0` beneath the cell content — a micro z-layer, not depth. No blend/glass, single `position:fixed` element (the rail).
- **Motion / easing intent:** Utilitarian. House transition 150ms / `cubic-bezier(.4,0,.2,1)` on interactive-state color changes only. Motion = affordance (hover tint, focus ring), never spectacle.
- **Density:** High — a 25+ row table on one screen — kept legible by the two-ink column rule, 16px row rhythm, muted secondary column, right-aligned amounts, and single hairlines.
- **Hierarchy:** Dominant ordering device is **color (ink level) + alignment**, with position (top-right action) and whitespace secondary. Weight and scale barely participate.
- **Restraint:** No column rules, no zebra striping, no row shadows, no colored chrome, no bold emphasis inside the table. The table earns "premium" by withholding, not adding.

## Interaction & motion (mostly static — honest read)
This is a resting application screen: **0 entrance reveals, 0 keyframes, 0 animation libraries**. The probe's single `position:fixed` "scroll effect" is the pinned sidebar, and the IntersectionObserver with ~140 targets (rootMargin 200px) is Next.js link **prefetch**, not reveal animation — do not read it as choreography.

- **Interactive-row tint** — *Trigger:* hover/focus. *Mechanism:* a row's background crossfades transparent → `zinc-950/2.5` (~2.5% ink) over the 150ms house transition; nav rows use a stronger `/5`. *Reads as:* "this whole row is one target." *Transfers to:* data-table rows, nav rails, list items. *Safety:* **production-safe** (compositor-friendly color change, no layout). See `patterns/hairline-row-data-table.md`.
- **Stretched row-link + row-level focus ring** — *Trigger:* hover/click/keyboard. *Mechanism:* one `<a class="absolute inset-0">` per row makes the row clickable; `<tr>` uses `has-[a[data-focus]]:outline-2 outline-blue-500` so keyboard focus paints an inset ring on the *row*, not the invisible anchor. *Reads as:* every row is a navigable record. *Transfers to:* any clickable table/list row. *Safety:* **production-safe**; this is the accessible pattern. See `patterns/stretched-row-link.md`.
- **Touch-target overlay** — *Trigger:* pointer type (media query, not motion). *Mechanism:* an invisible `max(100%,2.75rem)` box, `pointer-fine:hidden`, enlarges the hit area on coarse pointers only. *Reads as:* nothing visible; it just makes finger taps forgiving. *Safety:* **production-safe** (WCAG 2.5.8).

Reduced-motion: no `prefers-reduced-motion` rule ships (`reduced-motion-ignored`), but there is effectively nothing to reduce — no transforms, autoplay, or parallax. Any motion you *add* to a screen like this must still carry the PRM fallback.

## Production-safety note
Every technique here is production-safe; there is no spectacle. The lesson is the restraint — a records table that reads as premium from one hairline per row, two inks, right-aligned numerics, and an accessible whole-row link, with zero decoration.

## Extracted patterns
- `hairline-row-data-table` — borderless, zebra-free table: one hairline per row, ink-level column hierarchy, right-aligned numerics, hover-tinted clickable rows.
- `stretched-row-link` — accessible whole-row link: one stretched `<a>` per row + row-level focus ring, text stays selectable, nested controls still clickable.
