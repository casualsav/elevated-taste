# Capture: dark, data-dense operator dashboard redesign

> Promoted: taste/owner.md (owner taste profile). This note keeps the full context.

**Context:** 2026-07-24, a private operator dashboard the owner works from on desktop
and phone (server-rendered page, inline CSS only, hard page-weight budget: zero
external requests). Goal: better hierarchy and readability without slowing the
page. The redesign ran in the production/minimalist lane, Preserve mode.

**Result:** Owner verbatim: "the new layout looks amazing." Approved in two
review rounds. One reversal: page-level data tables had been shrunk to content
width (per the stretched-columns concern); the owner asked for full page width
back: "was that to save room for more [columns]? If there's no concrete planned
use, restore it."

**Why it worked (hypothesis):** the validated moves were exactly the corpus
defaults: hierarchy from scale in one weight band with a sans-chrome /
mono-data role split, one rationed accent (the existing orange), hairline borders,
CSS-variable palette with a cheap prefers-color-scheme light scheme. The
rejected move suggests a boundary: "don't stretch tables" (an anti-slop rule
tuned for marketing pages) reads differently on a working data grid the owner
scans by column; there, full-width use beat column tightness. Wide
gaps between right-aligned numeric columns were the original complaint, so the
real fix may be column-count-aware (compact only when columns are few), not
width:auto across the board.

**Steal this:** on data-dense operator dashboards, apply the minimalist kit
(scale hierarchy, role-split type, one accent, hairlines) but leave full-bleed
data grids full-bleed unless the owner asks; compactness is for chrome, not
for the grid they work from.
