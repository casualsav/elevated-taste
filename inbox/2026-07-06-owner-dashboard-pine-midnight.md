# Owner dashboard: a proven system beat a fresh taste-guided build

> Promoted: taste/owner.md (owner taste profile). This note keeps the full context.

**Context:** 2026-07-06, a dashboard the owner uses from a phone, inside a chat app.
Two versions built the same day, same data, same author-agent.

**Result:** v1, a fresh phone-first page built from this repo's patterns
(dark-bento-grid surface cards, inline-metric-chip, rationed accent), got
"It's okay, but the dashboard from [another of the owner's apps] is way better." v2,
that app's Pine/Midnight design system ported verbatim (serif display greeting,
Tile/Surface/Oculus primitives, bottom-tab mobile-app shell with five tabs), got
"Beautiful. It's working great." and was locked in.

**Why it worked (hypothesis):** the Pine/Midnight system is judgment the owner
already shaped over a real product, so it encodes the owner's taste directly;
a corpus-guided fresh build converges on competent-but-generic. Two mechanisms
seem separable: (a) the visual system itself (palette, serif display type,
surface primitives), and (b) the *shape*: a real app shell with bottom-nav
tabs read as "a product" while a single scrolling page read as "a report".

**Steal this:** for owner-facing dashboards and app UIs, start from the design
system the owner already shaped and a bottom-tab app shell; don't design fresh
from generic patterns when a proven owner-shaped system exists.
