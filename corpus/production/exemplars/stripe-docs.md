---
slug: stripe-docs
url: https://docs.stripe.com/payments/accept-a-payment
source: manual
corpus: production
surface: docs
captured: 2026-12-28
award_type: Reference
score: null
tags: [fintech, docs, developer, saas, code, light]
when_to_use: [docs, navigation]
directions: [minimalist, soft]
layout: [app-shell]
a11y: [focus-visible, alt-coverage-high, tap-targets-risky, reduced-motion-ignored]
provenance:
  gallery_url: null
  robots_ok: true
  license_note: "private reference; not redistributed"
patterns: [docs-three-column-scaffold, tabbed-doc-paths]
tokens_snapshot: ../tokens/stripe-docs.json
screenshots: ../screenshots/stripe-docs/
---

## What works
- **Three-column reading scaffold: nav rail + measure-capped prose + sticky on-page TOC.** The left rail carries the whole product tree (sectioned "ONLINE PAYMENTS" / "IN-PERSON PAYMENTS" with disclosure groups), the center column is the reading surface, and the right rail is a `position: sticky` "On this page" table of contents that scroll-spies the active heading. The reader always knows *where they are in the product*, *where they are on the page*, and *what's below* — without scrolling to find out. Transfers to any documentation, knowledge base, or long-form reference.
- **Prose column capped at a ~576px measure while the shell spans ~1175px.** Hierarchy and comfort come from line length, not from a wide hero. Body text holds ~70–80 characters per line even on a 1440px viewport; the extra width goes to the two navigation rails, not to stretched paragraphs. The single most reused docs mistake — full-bleed body text — is deliberately avoided.
- **System font stack for prose, dedicated monospace for code — zero webfont cost.** Body is `-apple-system`/Segoe/Roboto; code is Menlo/Consolas/"Source Code Pro". The page renders instantly with no FOUT, feels native to the OS, and spends its one real typographic decision on making *code* unambiguous. In a developer doc, code is the product — treating the monospace face as first-class (it is the single most frequent font on the page) is the correct priority.
- **One blue accent does all the signalling on a slate-grey page.** Links, the active nav item, the active TOC entry, focus rings, and the selected tab are all the same Stripe blurple (`#5469d4`); everything else is a restrained ramp of slate (`#1a1f36` headings → `#414552` body → `#697386` muted → `#a3acb9` subtle). Color, not weight, marks what is interactive. Reusable rule: pick one accent, reserve it exclusively for "you can act on this / you are here," and build the rest from a single neutral family.
- **Dark syntax-highlighted code blocks are the visual anchors of a light page.** Each example sits on a deep navy island (`#1a2147`) with semantic syntax colors tuned for that ground (green `#85d996`, cyan `#7fd3ed`, coral `#fbb5b2`, blue `#6c8eef`), line numbers, and a Client-side / Server-side tab header. The high-contrast blocks punctuate the flow of grey prose and give the eye obvious landing points when scanning for "the code." Transfers to any tutorial or API reference.
- **Tabs collapse multiple reader paths into one page instead of five.** The same task is offered as Checkout / Elements / Mobile integration paths and, inside code blocks, as Client-side / Server-side — built on real `role="tablist"`/`role="tab"`/`aria-selected` semantics. One URL serves every audience without ballooning scroll length or forking the doc.
- **Depth from hairlines and 1px rings, not drop shadows.** Cards, inputs, and the search field are defined by a single-pixel ring (`box-shadow: 0 0 0 1px`) plus a faint `rgba(16,17,26,0.16)` top shadow; dividers are hairline rules. The page reads as flat, precise, and information-first — the restraint reads as trustworthiness, which is the whole job of payments docs.

## Design-system read
- **Type:** Small, tight scale, not a dramatic one. Body 14px (0.875rem), UI/code 13px, lead/intro 16px, section headings 21px, H1 32px/40px. Ratio is modest (~1.5× body→H1) — this is a *density* system, not a *display* system; hierarchy is carried by weight steps (400 body → 500 UI → 600/700 headings) and color, with generous leading (19–20px on 14px body, 26px on the 16px lead) keeping dense text airy.
- **Color:** Neutral-dominant. Ground `#ffffff`; secondary surfaces `#f7fafc`/`#f4f7fa`; a signature pale-blue callout/aside tint `#f5fbff`. Text ramps slate `#1a1f36 → #414552 → #697386 → #a3acb9`. Single accent `#5469d4` (blurple) for all interactive signalling, with the deeper brand violet `#533afd` on hover underlines. Code-block navy `#1a2147` acts as an inverse surface. Semantic syntax + status colors (green/cyan/coral) appear only inside code.
- **Spacing rhythm:** 4px base. Tight control values (2/4/6/8/10px padding and gaps) for the dense UI chrome and nav; larger steps (16/24/32/64px) for section rhythm in the prose column. Gaps cluster at 8/6/4px — the small end does most of the work.
- **Layout system:** Flexbox shell (454 flex contexts vs 10 grid), three columns, content measure 576px inside a 1175px frame. Breakpoints at 768 / 800 / 1000 / 1200 / 1801; below ~1000 the rails collapse and the TOC becomes a mobile disclosure (nav drops from 11 links to a hamburger). Mostly single logical column on mobile.
- **Layering / page architecture:** Essentially a single flat scroll with sticky chrome — a pinned top header, a sticky right-pane TOC, and the left nav rail; no parallax, no blend layers, no static backdrop (`has_static_backdrop: false`, `has_blend_overlay: false`). The z-stack is shallow and purposeful: content `z:0–2`, sticky rails `z:9`, mobile TOC `z:250`, cookie banner `z:999`. (The profile's "fixed CodeBlock-highlightedRange" layers are capture-time highlight overlays, not a scroll effect.)
- **Motion / easing intent:** Micro-interactions only. 120–320ms transitions (`--sail-duration-fast: 120ms`, `--sail-duration-slow-out: 320ms`), dominant `0.15s ease`, on hover color/ring/shadow deltas for nav links, search, and buttons. Motion communicates *state*, never spectacle; nothing animates on scroll beyond the sticky TOC following along.
- **Density:** High — a full product tree, a long multi-step tutorial, an integration-effort sidebar, and multiple embedded code examples on one page. It stays legible because (a) the measure is capped, (b) whitespace and hairlines separate blocks, and (c) the two nav rails offload wayfinding so the prose column only has to hold prose.
- **Hierarchy:** Position + color first, weight second, scale last. The three-rail geometry tells you what each region is for before you read a word.
- **Restraint:** No webfonts, no gradients in the content (only a faint callout tint), no drop shadows, no hero image, no illustration, no scroll animation. Every pixel is doing navigational or instructional work.

## Interaction & motion
- **Sticky scroll-spy TOC** — *Trigger:* scroll-progress / in-view. *Mechanism:* a `position: sticky` right rail lists the page's headings; the entry matching the heading currently in view is colored with the accent. *Reads as:* "here's the map and your pin on it." *Transfers to:* any long doc or article. *Safety:* **production-safe** — sticky is compositor-driven; the active-section detection should use IntersectionObserver, not scroll handlers. See `patterns/docs-three-column-scaffold.md`.
- **ARIA tab switching** — *Trigger:* click / keyboard. *Mechanism:* a `role="tablist"` swaps the visible panel (integration path, or Client-side/Server-side code) with `aria-selected` tracking; selected tab underlined in the accent. *Reads as:* "pick your path; the page reshapes, not reloads." *Transfers to:* multi-audience docs, API references, pricing toggles. *Safety:* **production-safe**. See `patterns/tabbed-doc-paths.md`.
- **Hover state feedback** — *Trigger:* hover. *Mechanism:* nav links shift from muted slate to near-black / accent; search and buttons swap their 1px ring to a darker hairline over `0.15s ease`. *Reads as:* crisp affordance. *Safety:* **production-safe**, color/box-shadow only.
- **Focus rings** — *Trigger:* keyboard focus. *Mechanism:* a layered `box-shadow` focus ring in translucent blue (`rgba(1,150,237,0.36)`) on links, search, and buttons. Keyboard navigation is clearly indicated. *Safety:* **production-safe**.

Motion is minimal and purely state-driven; the page does not declare a `prefers-reduced-motion` block (`respectsReducedMotion: false`), but because it has no entrance/scroll animation there is little to suppress — reinstate the fallback in any reused pattern regardless.

## Production-safety note
- Everything here is production-safe. The only thing to port carefully is the scroll-spy: gate it with IntersectionObserver (not a scroll listener) and give any smooth-scroll a `prefers-reduced-motion` opt-out.

## Extracted patterns
- `docs-three-column-scaffold` — nav rail + measure-capped prose + sticky scroll-spy TOC; the signature documentation reading shell.
- `tabbed-doc-paths` — accessible ARIA tabs that swap one instructional region between alternative integration paths / code targets, so one page serves many readers.
