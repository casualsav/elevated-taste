#!/usr/bin/env node
/**
 * How well the production corpus covers app UI against `category_targets` in evolve.config.json.
 * Galleries mostly supply marketing pages, so app categories starve unless someone queues sources in
 * tooling/manual-sources.json. An app job counts only real app screens, not a homepage picturing one.
 *
 * node tooling/coverage.mjs            # full histogram + gaps
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Production only: the expressive corpus has no app-UI mandate.
export const DEFAULT_TARGETS = {
  dashboard: 4, 'data-table': 3, forms: 3, settings: 2, onboarding: 2,
  auth: 2, 'empty-state': 2, checkout: 2, messaging: 2, pricing: 4, docs: 3,
};
// The surface a category must be captured from to count; absent means any.
export const SURFACE_FOR = {
  dashboard: 'app', 'data-table': 'app', forms: 'app', settings: 'app', onboarding: 'app',
  auth: 'app', 'empty-state': 'app', checkout: 'app', messaging: 'app', docs: 'docs',
};

function fmList(md, key) {
  const m = md.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return [];
  const line = m[1].match(new RegExp(`^${key}:\\s*\\[([^\\]]*)\\]`, 'm'));
  return line ? line[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
}

function fmScalar(md, key) {
  const m = md.match(/^---\n([\s\S]*?)\n---/);
  const line = m?.[1].match(new RegExp(`^${key}:\\s*(\\S+)`, 'm'));
  return line ? line[1] : null;
}

export function coverageHistogram(root = ROOT, corpus = 'production', { bySurface = false } = {}) {
  const counts = {};
  const dir = join(root, 'corpus', corpus, 'exemplars');
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const md = readFileSync(join(dir, f), 'utf8');
    const surface = fmScalar(md, 'surface');
    for (const w of fmList(md, 'when_to_use')) {
      if (bySurface && SURFACE_FOR[w] && SURFACE_FOR[w] !== surface) continue;
      counts[w] = (counts[w] || 0) + 1;
    }
  }
  return counts;
}

export function coverageGaps(root = ROOT) {
  let targets = DEFAULT_TARGETS;
  try {
    const cfg = JSON.parse(readFileSync(join(root, 'evolve.config.json'), 'utf8'));
    if (cfg.category_targets && Object.keys(cfg.category_targets).length) targets = cfg.category_targets;
  } catch { /* defaults */ }
  const counts = coverageHistogram(root, 'production', { bySurface: true });
  const gaps = [];
  for (const [cat, target] of Object.entries(targets)) {
    const have = counts[cat] || 0;
    if (have < target) gaps.push({ category: cat, have, target, surface: SURFACE_FOR[cat] || 'any' });
  }
  return gaps.sort((a, b) => (a.have / a.target) - (b.have / b.target));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const counts = coverageHistogram();
  const real = coverageHistogram(ROOT, 'production', { bySurface: true });
  console.log('production when_to_use histogram (tagged · from the right surface):');
  for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(v).padStart(3)} · ${String(real[k] || 0).padStart(3)}  ${k}${SURFACE_FOR[k] ? `  (${SURFACE_FOR[k]} only)` : ''}`);
  }
  const gaps = coverageGaps();
  if (gaps.length) {
    console.log('\ngaps vs category_targets (fill via tooling/manual-sources.json):');
    for (const g of gaps) console.log(`  ${g.category}: ${g.have}/${g.target}${g.surface !== 'any' ? ` (${g.surface} surfaces)` : ''}`);
  } else {
    console.log('\nno gaps — every category target met.');
  }
}
