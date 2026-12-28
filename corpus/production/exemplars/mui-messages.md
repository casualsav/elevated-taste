---
slug: mui-messages
url: https://v7.mui.com/joy-ui/getting-started/templates/messages/
source: manual
corpus: production
surface: app
captured: 2026-12-28
award_type: Component-library reference template (MUI Joy UI)
score: null
tags: [saas, b2b, light, chat, inbox, design-system, component-library, productivity]
when_to_use: [messaging, navigation, settings]
directions: [soft, minimalist]
layout: [app-shell]
a11y: [focus-visible, reduced-motion-ignored, alt-coverage-low, tap-targets-ok]
provenance:
  gallery_url: null
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [chat-message-bubbles, list-detail-pane-shell]
tokens_snapshot: ../tokens/mui-messages.json
screenshots: ../screenshots/mui-messages/
---

## What works (transferable principles)

- **Three-pane inbox shell: nav rail → conversation index → thread, each its own independent scroll region with its chrome pinned.** The global rail is `position: sticky/fixed` full-height; the conversation-list header and search are pinned at the top of the middle pane; the thread header and the composer are pinned top/bottom of the right pane — so only message bodies and the row list actually scroll. Separating *chrome from content* this way makes pinning free (no scroll listener, no reflow) and keeps the user's place, their identity context, and the reply box always on screen. Transfers to any inbox / chat / email / triage / ticketing UI.

- **Code the speaker by bubble treatment, not avatar side alone.** Outgoing messages are a **solid accent fill (`#0B6BCB`) with white text, right-aligned, no avatar**; incoming messages are a **white card with a hairline, left-aligned, carrying the avatar + name + timestamp**. Accent is rationed to *your own* turns, so the eye parses the conversation's back-and-forth instantly even when scanning fast. Because the field behind both is a neutral gray, each bubble type reads as foreground. Transfers to any chat, comment thread, or AI-assistant transcript.

- **Tonal elevation ladder on near-white — depth from lightness steps + hairlines, not shadow.** Page body is `#FFF`; the rail and conversation panels sit on `surface #FBFCFE`; the thread canvas drops to `#F0F4F8`; and the incoming bubble lifts *back up* to `#FFF`. A bubble looks "above" the canvas because it is **lighter than the canvas**, not because it casts a shadow — real shadows are reserved for the input and menus (`0 1px 2px` at 8% alpha). Transfers to any dense light-mode app that must feel layered without heavy drop shadows.

- **Presence dot with a background-colored ring.** The online indicator is a small success-green dot given a 2px ring in the **surface color** via `box-shadow` spread (`0 0 0 2px #FBFCFE`), so it punches a clean notch out of the avatar's edge regardless of what sits behind it. One cheap, reusable motif for avatars, status markers, and notification badges.

- **Signal unread with a single accent dot + a weight bump, not a loud fill or count.** Conversation rows stay calm; an unread one gets one small primary dot at the right edge and its name steps from 500 to 600. Restraint keeps a long list scannable — the only numeric badge is the *total* on the "Messages" nav item, where a count actually helps. Transfers to any list of items with a read/unread or seen/new state.

- **Raise the base UI weight to medium (500); reserve 600 for names/titles; never bold.** Hierarchy is carried by **scale + color + a two-step weight**, not by bolding: names 600 `#171A1C`, body/preview 400–500 in secondary gray, handles and timestamps 12px tertiary `#555E68`. On a bright white field, a 400 floor reads thin; nudging it to 500 gives the chrome a crisp, intentional density. Transfers to any calm light-mode product surface.

- **Ration one warm-tinted promo card into an otherwise cool-neutral rail.** The "Used space / Upgrade plan" block is the only saturated-warm element on the page — a soft amber surface (`#FDF0E1`, text `#492B08`, meter + filled CTA `#9A5B13`), parked at the bottom of the rail. Isolating it as the single warm object makes it read unmistakably as *the thing to act on*. Transfers to in-app upsell, quota nudges, onboarding prompts: give it one tint and keep it alone.

## Design-system read

- **Type:** Inter (Joy UI's body/display family; the computed profile's top "IBM Plex Sans" is the MUI docs chrome around the template, not the template itself). Compact UI scale — 12 / 14 / 16 / 18 / 20px (`0.75–1.25rem`) — with no big display step, because this is an app, not a page. Weights **400 / 500 (base) / 600 (names, titles)**; 700 effectively unused. Leading 1.33 (titles) / 1.43 (dense rows) / 1.5 (body). Hierarchy = scale + color + the 500→600 bump, never bold.
- **Color:** Joy UI neutral+primary. Grounds: `bg #FFF` → `surface #FBFCFE` (rail/panels) → `canvas #F0F4F8` (thread field). Text: primary `#171A1C`, secondary `#32383E`, tertiary `#555E68`, icon `#636B74`. Divider `rgba(99,107,116,0.2)`, solid border `#CDD7E1`. Accent `#0B6BCB` is spent only on **outgoing bubbles, the Send/primary buttons, unread dots, and focus rings**; its soft tint `#E3EFFB` backs the compose icon button. Decorative chroma is limited to presence-green `#1F7A1F` and the one amber promo. Re-themes to dark (body `#000`, surfaces `#0B0D0E`/`#171A1C`, text `#F0F4F8`).
- **Spacing rhythm:** 8px base (`--joy-spacing`). Tight component gaps cluster at 8 / 12 / 10 / 4px; list rows use `paddingY 3px / paddingX 8px` with a 2rem min-height; rail padding 16px. Whitespace and hairlines do the separating — no filled divider bands.
- **Layout system:** fixed-chrome app shell. Rail ~17–25% / 220–240px; middle conversation index ~25%; thread pane takes the rest. Three `display:grid` + heavy `flex` (156 nodes). At narrow widths the grid collapses to one column and the rail becomes a slide-in drawer.
- **Layering / page architecture:** app-shell z-stack, not a scroll-theater. Rail `z-10000` (sticky desktop / fixed drawer mobile), a full-viewport backdrop overlay `z-9998` (`rgba(50,56,62,0.25)`) that fades in with the mobile drawer, a mobile top bar `z-9995`, and the sticky conversation pane `z-100`; content is `z-1`. No blend modes, no backdrop-filter, no static backdrop — depth is pure surface-tint + hairline + a whisper shadow on inputs/menus.
- **Motion / easing intent:** minimal and functional. Drawer slides in over `0.4s ease` (keyframe `in-right`); hover/active states transition `~0.2s ease`. Everything else is **native sticky/fixed pinning** — zero JS motion. Reduced-motion is *not* honored (no `prefers-reduced-motion` rules), so the 0.4s drawer slide plays regardless — the one thing to fix on reuse.
- **Density:** high (three panes, a long row list, a full thread) yet legible — compact 12–14px type, generous row padding, cool hairlines, and a strictly rationed palette keep it from feeling busy.
- **Hierarchy:** dominant ordering device is **color + position** (accent own-messages right, neutral incoming left; unread dot), reinforced by the 500→600 weight step.
- **Restraint:** no gradients, no colored chrome, no heavy elevation, no second accent. Color means exactly four things — your message, the primary action, an unread item, and presence — plus one isolated promo.

## Interaction & motion

Functional only — this is a product UI, not a show. Evidence: `keyframeCount 1` (`in-right`), `transRules 14`, `0.4s`/`0.2s ease` transitions, **no IntersectionObserver, no rAF animation loops, no libraries**; the 3 "scroll effects" are all native `position: sticky/fixed` pins and the 13 mousemove listeners are framework noise. `respectsReducedMotion: false`.

- **Fixed/sticky pane pinning** — *Trigger:* scroll (native). *Mechanism:* rail `position:fixed/sticky`, pane headers + composer `position:sticky`, each pane its own `overflow:auto` scroll container, so only bodies move. *Reads as:* "my context never leaves." *Transfers to:* any list-detail / inbox / chat shell. *Safety:* **production-safe** (no JS, no reflow). → `list-detail-pane-shell`.
- **Drawer slide-in (mobile rail)** — *Trigger:* tap (menu button). *Mechanism:* a CSS var `--SideNavigation-slideIn` drives `transform: translateX()` on the rail plus `opacity` on a full-viewport backdrop, `transition 0.4s` (keyframe `in-right`). *Reads as:* a standard off-canvas nav. *Transfers to:* any mobile app-shell nav. *Safety:* **production-safe**, but **wrap it in `prefers-reduced-motion` — this exemplar does not**, so under reduced-motion it should jump straight to the end state.
- **Hover micro-states** — *Trigger:* hover. *Mechanism:* nav items gain a soft fill + darkened text; icon buttons get a soft-tint background; the Upgrade CTA darkens — all `~0.2s ease` on `background`/`color`/`border`. *Reads as:* responsive, intentional chrome. *Transfers to:* all interactive app chrome. *Safety:* **production-safe**.
- **Strong focus ring** — *Trigger:* keyboard focus. *Mechanism:* `2px solid #0B6BCB` outline with a `2px` offset on every interactive element (`focus_visible: true`). *Reads as:* confident, accessible keyboard affordance. *Transfers to:* every app. *Safety:* **production-safe** — keep it.

## Production-safety note

Shipping component-library template; techniques are production-safe with two caveats to fix on reuse:
- **Reduced-motion ignored** — add `@media (prefers-reduced-motion: reduce)` to disable/short-circuit the 0.4s drawer slide and hover transitions.
- **Avatar alt text missing** (`img_alt_ratio 0`) — give conversation/thread avatars a name-based `alt` or `aria-label`; don't rely on the image alone to identify the speaker.
- Tertiary grays (`#555E68`/`#636B74`) on `#F0F4F8` are fine at the sizes used; keep them ≥ 12px and verify 4.5:1 if you darken the canvas.
- Accent-on-white and white-on-accent bubbles both clear contrast; presence/unread are signaled by position + a dot, so they don't depend on hue alone.

## Extracted patterns
- **chat-message-bubbles** — speaker-coded thread: solid-accent outgoing bubbles (right, no avatar) vs white hairline incoming bubbles (left, avatar+meta), with date/time dividers, a file-attachment card bubble, and a pinned bottom composer. Reuse for any chat / DM / AI-transcript / comment thread. (layout)
- **list-detail-pane-shell** — nav rail + a scrollable item index + a detail pane, each an independent scroll region with pinned chrome, collapsing to a single stacked column (and an off-canvas rail) on mobile. Reuse for inbox, mail, chat, file browsers, admin triage. (layout)
