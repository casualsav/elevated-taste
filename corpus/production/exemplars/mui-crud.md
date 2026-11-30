---
slug: mui-crud
url: https://mui.com/material-ui/getting-started/templates/crud-dashboard/
source: manual
corpus: production
surface: app
captured: 2026-11-30
award_type: Template (live demo)
score: null
tags: [dashboard, admin, data-table, saas, b2b, crud, dark]
when_to_use: [dashboard, data-table, navigation, settings]
directions: [minimalist, soft]
layout: [app-shell]
a11y: [focus-visible, reduced-motion-ignored]
provenance:
  gallery_url: https://mui.com/material-ui/getting-started/templates/
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [data-table-card-sticky-header, dashboard-page-header-actions]
tokens_snapshot: ../tokens/mui-crud.json
screenshots: ../screenshots/mui-crud/
---

## What works (transferable principles)
- **Chrome vs. content separation is the whole skeleton.** A persistent left drawer (~240px) + top app bar frame a single flex-1 main column that owns its own scroll. The nav and command bar never move; only data moves. This is the load-bearing move for any admin/SaaS tool — it gives the user a fixed spatial model (where am I / what can I do) while the dataset is free to be arbitrarily tall. Reusable as the default shell for dashboards, settings, inboxes.
- **Hierarchy by *surface tint*, not shadow.** The page ground is near-white (`hsl(0 0% 99%)`) while every piece of chrome — drawer, app bar, grid toolbar, pagination bar — sits on a faint cool tint (`hsl(220 35% 97%)`, ≈`#f5f6fa`) with a hairline border. Regions read as distinct from a 2–3% lightness shift plus a 1px rule, so the UI stays calm and flat instead of a field of drop-shadowed boxes. Transfers anywhere you want grouped zones without visual noise.
- **Reserve the accent; make the primary CTA a *different* register.** One blue (`hsl(210 98% 48%)`) owns links, selection, and focus — and nothing else. The most important action (the "Create" button) is deliberately *not* blue; it's a near-black gradient contained button. Because the accent is never spent on buttons, selection state stays unambiguous: blue always means "this is where you are / what you picked." A strong rule for keeping color meaningful in dense product UI.
- **The data grid is a self-contained card, not a bare `<table>`.** It's a bordered, rounded Paper that stacks four zones: a right-aligned toolbar (columns / filter / export / search), a sticky column-header row, scrolling body rows with a trailing action column (edit / delete), and a pinned pagination footer. Packaging the table this way means the controls and the data travel together and the header/footer pin independently of the page — the single most reusable dashboard component.
- **Dual light/dark from one structure via channel tokens.** Colors are stored as `R G B` channel triplets (`--…-mainChannel: 2 122 242`) so every alpha variant is composed with `rgb(var(--x) / α)`, and a single `data-color-scheme` attribute flips the entire palette. The layout, spacing, and type are byte-identical across modes; only surface/ink tokens swap. The right way to ship a themeable product rather than two hand-maintained skins.
- **Dense but legible: 14px base held open by tall rows.** UI/body text is `0.875rem` (14px) — compact for an information tool — but table rows are ~52px tall and gutters are generous, so tabular data stays scannable. Density comes from small *type*, not from cramped *space*.

## Design-system read
- **Type:** One sans (Inter in the applied theme) across the whole UI; hierarchy is by size + weight, not family. UI/body = 14px/400; the page title is a two-tier device — a small 14px eyebrow label over a ~2.25rem/600 heading. Headings use a size-proportional tightening (h-levels ride `line-height ≈1.2`). Modest 3–4× jump from body to page title — restrained, appropriate for a tool, not a landing page.
- **Color:** Cool blue-grey neutral ramp (hue ~220) from near-white ground through tinted paper to near-black ink (`hsl(220 30% 6%)`). Single blue accent `hsl(210 98% 48%)` for links/selection/focus. Semantic hues (success/warning/error) reserved for status only. The primary CTA is a near-black gradient (`linear-gradient(#333c4d, #0b0e14)`), keeping blue unspent.
- **Spacing rhythm:** 8px base grid (`--spacing: 8px`). Component padding in 2/4/8/10/12/24px steps; icon-button clusters gap 8px, inline chips gap 2px. Tight, consistent, 8px-derived.
- **Layout system:** App-shell — fixed drawer inset + app-bar height, content in a max-width container (~1200px). Mostly flex (166 flex contexts vs 1 grid); the data grid is its own internal scroll+sticky system. Collapses to an off-canvas hamburger drawer on mobile (desktop 4 nav links → mobile hamburger).
- **Layering / page architecture:** Single flat scroll — no parallax, no backdrop, no blend layers. Depth is purely *pinning*: the app bar and drawer are high z-index persistent chrome; inside the grid, the header row (`position:sticky; top:0; z≈40`) and pagination footer pin to the card's own scroll container; the drawer subheaders (`MuiListSubheader-sticky`) pin within the nav. Modals/snackbars sit at z 1300–1400. Nothing scrolls *over* anything — layers exist to keep labels and controls visible, not for spectacle.
- **Motion / easing intent:** MUI's standard curve `cubic-bezier(0.4,0,0.2,1)` at 150–300ms for all hovers and the drawer slide. Motion is strictly feedback (hover tint, ripple, slide-in drawer), never narrative. Note: reduced-motion is **not** respected in the applied build — a gap to fix in any adaptation.
- **Density:** High for a public page, moderate for a tool — compact 14px text, tall rows, a toolbar of 4 icon actions. Stays legible through whitespace and the tinted-zone grouping.
- **Hierarchy:** Position + weight dominate (eyebrow→title, chrome→content), color is a *secondary* signal reserved for the one accent.
- **Restraint:** No hero, no decorative gradient (the lone gradient is a button fill), no illustration or marketing imagery, no shadow-heavy cards. Pure utility chrome — the deliberate absence of spectacle is the point.

## Interaction & motion (production-safe, feedback-only)
- **Sticky-pin table header + footer** — *Trigger:* scroll-progress (within the grid's own scroll container). *Mechanism:* `position:sticky; top:0` on the header row and `bottom:0` on the pagination bar, so column labels and paging controls stay fixed while body rows scroll. *Reads as:* "you never lose your column context." *Transfers to:* any long table/list. *Safety:* **production-safe** — pinning is free (no scroll listener, no reflow). See `patterns/data-table-card-sticky-header.md`.
- **Hover-tint affordance** — *Trigger:* hover. *Mechanism:* nav items / icon buttons / rows transition `background` (and border/shadow on buttons) to a faint tint over ~150–300ms on the standard curve. *Reads as:* "this is interactive." *Transfers to:* any list/toolbar. *Safety:* **production-safe** (animates bg/border only).
- **Beveled button press-state** — *Trigger:* hover/active. *Mechanism:* secondary icon buttons carry a layered inset shadow (white top-inset highlight + dark bottom-inset); hover lightens the fill and flattens the bevel. *Reads as:* a tactile physical control. *Transfers to:* toolbars, segmented controls. *Safety:* **production-safe**. (Technique already in `patterns/acrylic-key-control.md`.)
- **Off-canvas drawer slide** — *Trigger:* tap (mobile menu). *Mechanism:* `@keyframes in-right` translateX with a scrim backdrop, ~225ms. *Reads as:* "nav slid in over content." *Transfers to:* mobile nav, filter panels. *Safety:* **production-safe**, but **wrap in `prefers-reduced-motion`** — the live build does not.

## Production-safety note
Everything here is production-safe feedback motion; there is no spectacle technique. The one caveat is that the shipped demo **ignores `prefers-reduced-motion`** — any adaptation should gate the drawer slide and ripple behind a reduced-motion query (the patterns below do).

## Extracted patterns
- `data-table-card-sticky-header` — a data grid packaged as a Paper card: toolbar + sticky header + scrolling rows with a trailing action column + pinned pagination footer. The core dashboard component.
- `dashboard-page-header-actions` — the content-area page header: eyebrow label + bold title left, a secondary + primary action cluster right, sitting above the data card.
