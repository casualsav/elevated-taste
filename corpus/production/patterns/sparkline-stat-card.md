---
pattern: sparkline-stat-card
from: mui-dashboard
corpus: production
safety: production-safe
tags: [dashboard, stat-card, kpi, sparkline, data-viz]
---

## What it is
A KPI tile that pairs a headline figure with an inline 30-day trend: muted label → oversized value + a *chromatic* delta chip → period caption → a full-width area **sparkline** whose line and gradient fill take their color from the delta's sign (green up, red down, muted flat). Unlike the neutral-pill KPI card (`kpi-stat-card-grid`), this one leans into semantic color as a second, pre-attentive channel. Elevation is an inset hairline ring, not a drop shadow.

## Why it works
A point value ("14k") tells you *where*; the sparkline tells you *which way and how steadily* — in the same footprint, for the cost of one `<svg>`. Binding the chart hue to the delta sign means direction is encoded three times over (arrow/sign, chip color, line color) so a skimming reader never has to parse the axis. This is only safe when "good vs bad" is unambiguous for the metric; when it isn't, drop to a neutral arrow chip. The inset-ring elevation (`inset 0 0 0 1.5px rgba(0,0,0,0.04)` + translucent border) keeps a row of these flat and calm on a faintly tinted ground, where drop-shadows would turn a 4-up row into shadow soup. Use `tabular-nums` so live values don't reflow.

## Reference implementation
```html
<!-- framework-neutral; var(--token) names from /tokens/tokens.json, inline fallbacks from mui-dashboard palette -->
<style>
  .kpi-row {
    display: grid; grid-template-columns: repeat(4, 1fr);
    gap: var(--space-4, 1rem);
  }
  @media (max-width: 1100px) { .kpi-row { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 560px)  { .kpi-row { grid-template-columns: 1fr; } }

  .kpi {
    display: flex; flex-direction: column; gap: var(--space-2, 0.5rem);
    padding: var(--space-4, 1rem);
    background: var(--color-surface, #fff);
    border: 1px solid var(--color-border, #e3e6eb);
    border-radius: var(--radius-md, 8px);
    box-shadow: inset 0 0 0 1.5px rgba(0,0,0,0.04);   /* elevation = recessed hairline ring */
  }
  .kpi__label { font-size: var(--text-sm, 0.875rem); color: var(--color-muted, #47536b); }
  .kpi__figrow { display: flex; align-items: center; gap: var(--space-2, 0.5rem); }
  .kpi__value {
    font-size: var(--text-3xl, 2.25rem);
    font-weight: var(--weight-semibold, 600);
    line-height: var(--leading-snug, 1.2);
    font-variant-numeric: tabular-nums;               /* non-jittering figures */
    color: var(--color-fg, #0b0e14);
  }
  .kpi__caption { font-size: var(--text-xs, 0.75rem); color: var(--color-subtle, #566481); }

  /* chromatic delta chip — colored fill + saturated text, pill radius */
  .kpi__delta {
    font-size: var(--text-xs, 0.75rem); font-weight: var(--weight-medium, 500);
    padding: 2px var(--space-2, 0.5rem);
    border-radius: var(--radius-full, 999px);
  }
  .kpi--up   .kpi__delta { color: var(--color-success, #1f7a1f); background: var(--color-success-wash, #f6fef6); }
  .kpi--down .kpi__delta { color: var(--color-danger,  #c20a0a); background: var(--color-danger-wash,  #fff0f0); }
  .kpi--flat .kpi__delta { color: var(--color-muted,   #47536b); background: var(--color-chip-neutral, rgba(218,222,231,0.5)); }

  .kpi__spark { width: 100%; height: 48px; display: block; }
  /* line + fill inherit the trend hue via currentColor on the group */
  .kpi--up   .kpi__spark { color: var(--color-success, #1f7a1f); }
  .kpi--down .kpi__spark { color: var(--color-danger,  #c20a0a); }
  .kpi--flat .kpi__spark { color: var(--color-muted,   #47536b); }
  .kpi__spark .line { fill: none; stroke: currentColor; stroke-width: 2; }
  .kpi__spark .area { fill: currentColor; opacity: 0.12; }
</style>

<div class="kpi-row">
  <div class="kpi kpi--up">
    <span class="kpi__label">Users</span>
    <div class="kpi__figrow">
      <span class="kpi__value">14k</span>
      <span class="kpi__delta">+25%</span>
    </div>
    <span class="kpi__caption">Last 30 days</span>
    <svg class="kpi__spark" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label="Users, up 25% over 30 days">
      <path class="area" d="M0,26 L14,22 L28,24 L42,18 L56,19 L70,12 L84,14 L100,4 L100,32 L0,32 Z" />
      <path class="line" d="M0,26 L14,22 L28,24 L42,18 L56,19 L70,12 L84,14 L100,4" />
    </svg>
  </div>
  <!-- repeat .kpi (use .kpi--down for a declining metric) ×4 -->
</div>
```
