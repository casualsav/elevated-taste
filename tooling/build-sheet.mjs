#!/usr/bin/env node
/**
 * build-sheet.mjs — the DONOR-SELECTION ENGINE. Kills the "same look every build" failure by
 * making layout-archetype + per-layer donor choice a deterministic ENGINE decision instead of
 * a model preference (which defaults to split-hero + whichever 2-3 exemplars it remembers).
 *
 * WHAT IT ENFORCES, AND WHY:
 *  - Deterministic, no randomness: same --brief + same recent-donors history ⇒ byte-identical
 *    output. Variety across builds comes from HISTORY PRESSURE — a hard ban on donors used in
 *    the last 6 builds, a heavy recency penalty on recently-used layout archetypes, split-hero
 *    rationed to at most once per 5 builds — never from a coin flip. A session re-running the
 *    same brief twice must get the same answer; the fifth build in a row must not look like
 *    the first four.
 *  - The job comes first. A brief for a working screen (sign-in, settings, a dashboard) draws
 *    every layer from real app screens, in a layout that job uses; a public page never gets an
 *    app shell. Rotation picks among what fits, it never overrides fit: when the ban would
 *    leave fewer than two fitting donors, the longest-unused ones come back.
 *  - Layout is chosen BEFORE donors, from the archetypes the best-matching exemplars really
 *    use, so the "layout" layer's donor always embodies the chosen archetype.
 *  - Bold-tilt (public pages only): unless the brief/--direction explicitly asks for
 *    quiet/minimalist, at least one donor must carry `brutalist` or `expressive` — counters
 *    the model's quiet-minimal default. An app screen stays calm, and needs no imagery donor.
 *  - Donor ranking reuses tooling/query.mjs's `scoreEntry`/`rankEntries` (imported, not
 *    forked) so "how a donor is scored" stays one rule shared by the human-facing query tool
 *    and this engine.
 *
 *   node tooling/build-sheet.mjs --brief "…" [--corpus production|expressive|both] \
 *     [--direction minimalist] [--when dashboard,pricing] [--tags dark,saas] \
 *     [--out <project-dir>] [--json]
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { briefSurface, has, inferWhen, rankEntries, tokenizeBrief } from './query.mjs';
import { readRecent } from './recent-donors.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// when_to_use term -> archetypes it fits. Anything not listed (landing, product-marketing,
// hero, footer, …) is intentionally an OPEN FIELD — no nudge, let recency/tie-break decide.
const WHEN_LAYOUT_FIT = {
  dashboard: ['app-shell', 'dense-grid'], 'data-table': ['dense-grid', 'app-shell'],
  settings: ['app-shell'], navigation: ['app-shell'], messaging: ['app-shell'],
  ecommerce: ['catalog', 'content-grid'], checkout: ['content-grid', 'center-stack'],
  pricing: ['content-grid', 'bento'], 'feature-section': ['bento', 'content-grid'],
  portfolio: ['canvas-immersive', 'collage'], agency: ['canvas-immersive', 'collage', 'scroll-theater'],
  'brand-experience': ['scroll-theater', 'canvas-immersive'],
  'interactive-showcase': ['os-metaphor', 'canvas-immersive'],
  'hero-spectacle': ['scroll-theater', 'full-bleed'],
  editorial: ['editorial-columns', 'text-only'], blog: ['editorial-columns', 'text-only'],
  docs: ['app-shell', 'content-grid', 'editorial-columns', 'text-only'],
  forms: ['center-stack'], auth: ['center-stack'], onboarding: ['center-stack'], 'empty-state': ['center-stack'],
};

const LAYERS = ['palette', 'type', 'motion', 'layout', 'imagery'];
// exemplar-preset.mjs token fields a layer maps onto; layout/imagery aren't token fields —
// layout is fed as --layout-donor, imagery is guidance-only (no token snapshot field exists).
const PRESET_FIELD = { palette: 'color', type: 'type', motion: 'motion' };
// repair-pass order: touch flavor layers (imagery, layout) before structural ones (type,
// palette) so a forced swap disturbs the strongest-scoring picks least.
const REPAIR_ORDER = ['imagery', 'layout', 'motion', 'type', 'palette'];

// ── args ─────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (!t.startsWith('--')) continue;
    const key = t.slice(2);
    if (key === 'json') { a[key] = true; continue; }
    a[key] = argv[i + 1]; i++;
  }
  return a;
}
const list = (v) => (v ? String(v).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean) : []);
const args = parseArgs(process.argv.slice(2));

if (!args.brief) {
  console.error('usage: node tooling/build-sheet.mjs --brief "…" [--corpus production|expressive|both] [--direction d] [--when a,b] [--tags a,b] [--out <project-dir>] [--json]');
  process.exit(1);
}

const wantWhen = list(args.when);
const wantDir = list(args.direction);
const wantTags = list(args.tags);
const briefTokens = tokenizeBrief(args.brief);
const outDir = args.out || null;
if (outDir && !existsSync(outDir)) { console.error(`--out dir not found: ${outDir}`); process.exit(1); }

const indexPath = join(ROOT, 'corpus', 'index.json');
if (!existsSync(indexPath)) { console.error(`build-sheet.mjs: cannot find ${indexPath} — run npm run index:build`); process.exit(1); }
const index = JSON.parse(readFileSync(indexPath, 'utf8'));

// ── a. what is being built ───────────────────────────────────────────────────
const named = [...new Set([...wantWhen, ...inferWhen(briefTokens)])];
const surface = briefSurface(briefTokens, named);
const appJob = surface === 'app';
// App screens and docs show their own content: no imagery donor, no bold tilt.
const ownContent = appJob || surface === 'docs';
const askedCorpus = (args.corpus || 'production').toLowerCase();
// Every real app screen lives in the production corpus.
const corpus = appJob && askedCorpus === 'expressive' ? 'production' : askedCorpus;
// Nothing named ("site for a bakery") → a public page, not an alphabetical draw.
const jobs = named.length ? named : [corpus === 'expressive' ? 'brand-experience' : 'landing'];

const inCorpus = index.exemplars.filter((e) => corpus === 'both' || e.corpus === corpus);
const pool = inCorpus.filter((e) => (e.surface === 'app') === appJob);
const scoreOpts = { corpus: 'both', wantWhen, wantDir, wantTags, briefTokens, inferredWhen: jobs };
const scored = rankEntries(pool, scoreOpts);
const fits = (r) => jobs.some((w) => has(r.e.when_to_use, w));

// ── b. recent-donors history ─────────────────────────────────────────────────
const rows = readRecent();
const lastUse = new Map(); // donor → how recently (higher = more recent), last 6 builds only
rows.slice(-6).forEach((r, i) => {
  for (const d of r.donors || []) lastUse.set(String(d).split(':')[0], i);
});
const bannedDonors = new Set(lastUse.keys());
// Two fitting donors is the least a build can lock (the Stop-gate asks for two). An app job has
// only a handful of real screens, so a few builds in a row can ban them all.
const reused = [];
for (const r of scored.filter((x) => fits(x) && lastUse.has(x.e.slug)).sort((x, y) => lastUse.get(x.e.slug) - lastUse.get(y.e.slug))) {
  if (scored.filter((x) => fits(x) && !bannedDonors.has(x.e.slug)).length >= 2) break;
  bannedDonors.delete(r.e.slug);
  reused.push(r.e.slug);
}
const recentArchetypes = rows.slice(-5).map((r) => r.layout).filter(Boolean);
function lastUsedIndex(archetype) {
  for (let i = rows.length - 1; i >= 0; i--) if (rows[i].layout === archetype) return i;
  return -1;
}
const ranked = scored.filter((r) => !bannedDonors.has(r.e.slug));
// `ranked` plus everything that scored nothing, for the MUST constraints below: "at least one
// bold donor" can't be limited to donors that happened to match this brief.
const rankedSlugs = new Set(ranked.map((r) => r.e.slug));
const rankedAll = [...ranked, ...pool.filter((e) => !rankedSlugs.has(e.slug) && !bannedDonors.has(e.slug))
  .sort((a, b) => a.slug.localeCompare(b.slug)).map((e) => ({ e, s: 0, why: ['no match in the brief'] }))];

// ── c. choose the layout archetype FIRST ─────────────────────────────────────
const EVIDENCE = 12; // how many best-matching exemplars vote on the layout
function pickArchetype() {
  const fitting = ranked.filter(fits);
  const best = fitting.filter((r) => r.s === fitting[0].s); // the two bakeries, not ten other landing pages
  const voters = (best.length >= 2 ? best : fitting.length ? fitting : rankedAll).slice(0, EVIDENCE);
  const votes = (arch) => voters.filter((r) => has(r.e.layout, arch)).length;
  const share = (arch) => votes(arch) / voters.length;
  const wanted = new Set(jobs.flatMap((w) => WHEN_LAYOUT_FIT[w] || []));
  const narrow = (from, keep) => (from.some(keep) ? from.filter(keep) : from);
  let archs = [...new Set(voters.flatMap((r) => r.e.layout || []))].filter((a) => ownContent || a !== 'app-shell');
  if (ownContent) archs = narrow(archs, (a) => wanted.has(a));
  else archs = narrow(archs, (a) => votes(a) > 1); // one exemplar's one-off is not evidence
  const rationed = recentArchetypes.includes('split-hero') && archs.includes('split-hero') && archs.length > 1;
  if (rationed) archs = archs.filter((a) => a !== 'split-hero');
  const options = archs.map((arch) => {
    const matched = jobs.filter((w) => (WHEN_LAYOUT_FIT[w] || []).includes(arch));
    const recentCount = recentArchetypes.filter((a) => a === arch).length;
    const s = 3 * matched.length + 3 * share(arch) - 4 * recentCount;
    return { arch, s, matched, recentCount, share: share(arch), lru: lastUsedIndex(arch) };
  }).sort((a, b) => b.s - a.s || a.lru - b.lru || a.arch.localeCompare(b.arch));
  const top = options[0];
  const why = [`used by ${Math.round(top.share * voters.length)} of the ${voters.length} best-matching exemplars`];
  if (top.matched.length) why.push(`fits ${top.matched.join(', ')}`);
  why.push(top.recentCount ? `used in ${top.recentCount} of the last 5 builds` : 'not used in the last 5 builds');
  if (rationed) why.push('split-hero rationed out (used within the last 5)');
  return { archetype: top.arch, why: why.join(' · ') };
}
const { archetype, why: archetypeWhy } = pickArchetype();

// ── d. pick a donor per layer ────────────────────────────────────────────────
/** The layout layer must carry the chosen archetype; the others draw on the whole pool. */
const narrowToLayer = (layer, from) => (layer === 'layout' ? from.filter((r) => has(r.e.layout, archetype)) : from);
const layerPool = (layer) => narrowToLayer(layer, ranked);
const layerPoolAll = (layer) => narrowToLayer(layer, rankedAll);

const eligible = (from, usedCount, excludeSlug) =>
  from.filter((r) => r.e.slug !== excludeSlug && (usedCount.get(r.e.slug) || 0) < 2);

function pickForLayer(layer, usedCount) {
  const from = [...eligible(layerPool(layer), usedCount, null), ...eligible(layerPoolAll(layer), usedCount, null)];
  // Leave the best match free for palette + type, which belong together, when another carries the layout.
  return (layer === 'layout' && from.find((r) => r.e.slug !== ranked[0]?.e.slug)) || from[0] || null;
}

const usedCount = new Map();
const picks = {};
for (const layer of ['layout', ...LAYERS.filter((l) => l !== 'layout')]) { // fewest donors can carry the layout
  if (ownContent && layer === 'imagery') { picks[layer] = null; continue; }
  const pick = pickForLayer(layer, usedCount);
  picks[layer] = pick;
  if (pick) usedCount.set(pick.e.slug, (usedCount.get(pick.e.slug) || 0) + 1);
}

function directionsUnion() {
  const s = new Set();
  for (const layer of LAYERS) for (const d of picks[layer]?.e.directions || []) s.add(d);
  return s;
}

/** Force-swap one layer's donor to the first candidate matching `want` that isn't already
 *  picked here, respecting the ≤2-layers-per-donor cap. Used by both repair passes below. */
function trySwap(layer, want) {
  const current = picks[layer];
  if (current) usedCount.set(current.e.slug, usedCount.get(current.e.slug) - 1);
  let cands = eligible(layerPool(layer).filter(want), usedCount, current?.e.slug);
  if (!cands.length) cands = eligible(layerPoolAll(layer).filter(want), usedCount, current?.e.slug); // MUST-constraint fallback — see rankedAll comment above
  if (cands.length) {
    picks[layer] = cands[0];
    usedCount.set(cands[0].e.slug, (usedCount.get(cands[0].e.slug) || 0) + 1);
    return true;
  }
  if (current) usedCount.set(current.e.slug, usedCount.get(current.e.slug) + 1);
  return false;
}

// donor set must span >=2 distinct directions
if (!ownContent && directionsUnion().size < 2) {
  for (const layer of REPAIR_ORDER) {
    const union = directionsUnion();
    if (trySwap(layer, (r) => (r.e.directions || []).some((d) => !union.has(d))) && directionsUnion().size >= 2) break;
  }
}

// bold-tilt: unless the brief explicitly wants quiet/minimalist, at least one donor must
// carry brutalist or expressive
const quietIntent = ownContent || wantDir.includes('minimalist') || /\bquiet\b|\bminimal(ist)?\b/i.test(args.brief || '');
if (!quietIntent) {
  const isBold = (r) => has(r.e.directions, 'brutalist') || has(r.e.directions, 'expressive');
  const alreadyBold = LAYERS.some((l) => picks[l] && isBold(picks[l]));
  if (!alreadyBold) {
    for (const layer of REPAIR_ORDER) if (trySwap(layer, isBold)) break;
  }
}

// ── e. output ────────────────────────────────────────────────────────────────
function patternPath(patSlug, donorCorpus) {
  for (const c of [donorCorpus, 'production', 'expressive']) {
    if (existsSync(join(ROOT, 'corpus', c, 'patterns', `${patSlug}.md`))) return `corpus/${c}/patterns/${patSlug}.md`;
  }
  return null;
}

function patternShortlist(cap = 6) {
  const seen = new Set();
  const out = [];
  for (const r of layerPool('layout').slice(0, 8)) {
    for (const p of r.e.patterns || []) {
      if (seen.has(p)) continue;
      seen.add(p);
      out.push({ slug: p, path: patternPath(p, r.e.corpus) });
      if (out.length >= cap) return out;
    }
  }
  return out;
}

function mergeSources() {
  const bySlug = new Map();
  for (const layer of ['palette', 'type', 'motion']) {
    const p = picks[layer];
    if (!p) continue;
    if (!bySlug.has(p.e.slug)) bySlug.set(p.e.slug, new Set());
    bySlug.get(p.e.slug).add(PRESET_FIELD[layer]);
  }
  return [...bySlug.entries()].map(([slug, fields]) => `${slug}:${[...fields].join(',')}`);
}

function slugifyName(s) {
  const base = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return base.slice(0, 40).replace(/-+$/, '') || 'sheet';
}
const presetName = `${slugifyName(args.brief)}-${archetype}`.slice(0, 60).replace(/-+$/, '');
const layoutDonorSlug = picks.layout?.e.slug || null;
const mergedSources = mergeSources();

const paletteDerivation = 'derive color from the client\'s brand assets / content imagery / cultural context first '
  + '(sample → converge in oklch: 2-3 chromatic + one neutral lightness ramp → one-line justification); '
  + 'the donor palette is the structural anchor, not the answer.';

const commandParts = ['node', 'tooling/exemplar-preset.mjs', '--name', presetName, '--out', outDir || '<project-dir>'];
if (layoutDonorSlug) commandParts.push('--layout', archetype, '--layout-donor', layoutDonorSlug);
commandParts.push(...mergedSources);
const command = commandParts.join(' ');

if (outDir) {
  const spawnArgs = ['--name', presetName, '--out', outDir];
  if (layoutDonorSlug) spawnArgs.push('--layout', archetype, '--layout-donor', layoutDonorSlug);
  spawnArgs.push(...mergedSources);
  const res = spawnSync('node', [join(ROOT, 'tooling', 'exemplar-preset.mjs'), ...spawnArgs], { cwd: ROOT, encoding: 'utf8' });
  if (res.status !== 0) {
    console.error(res.stderr || res.stdout || `exemplar-preset.mjs exited ${res.status}`);
    process.exit(res.status || 1);
  }
}

const layerOut = {};
for (const layer of LAYERS) {
  const p = picks[layer];
  layerOut[layer] = p ? {
    donor: p.e.slug, corpus: p.e.corpus, score: p.s, why: p.why,
    path: `corpus/${p.e.corpus}/exemplars/${p.e.slug}.md`,
    patterns: p.e.patterns || [],
  } : null;
}

if (args.json) {
  console.log(JSON.stringify({
    brief: args.brief, corpus, jobs, archetype, archetypeWhy, reused,
    layers: layerOut,
    paletteDerivation,
    patternShortlist: patternShortlist(),
    command,
    ranOut: !!outDir,
  }, null, 2));
  process.exit(0);
}

const out = [];
out.push(`# BUILD SHEET  (brief: "${args.brief}" · corpus:${corpus}${corpus === askedCorpus ? '' : `, not ${askedCorpus}: only production holds app screens`})`);
out.push(`\n▸ building: ${appJob ? 'an app screen' : surface === 'docs' ? 'documentation' : 'a public page'} (${jobs.join(', ')})`);
out.push(`\n▸ layout: ${archetype}`);
out.push(`  why: ${archetypeWhy}`);

out.push(`\n# DONORS (reuse one donor across at most 2 layers)`);
if (reused.length) out.push(`  back from the recent-builds ban: ${reused.join(', ')} (the library has too few other real ${jobs[0]} screens)`);
for (const layer of LAYERS) {
  const p = picks[layer];
  if (!p && ownContent && layer === 'imagery') { out.push('\n▸ imagery: none (this kind of page shows its own content)'); continue; }
  if (!p) { out.push(`\n▸ ${layer}: (no eligible donor — corpus too thin for this brief/filter combo)`); continue; }
  out.push(`\n▸ ${layer}: ${p.e.slug} [${p.e.corpus}]  score ${p.s}`);
  out.push(`  why: ${p.why.join(' ') || '(fallback pick)'}`);
  out.push(`  read: corpus/${p.e.corpus}/exemplars/${p.e.slug}.md`);
}

out.push(`\n# PALETTE DERIVATION`);
out.push(`  ${paletteDerivation}`);

out.push(`\n# PATTERN SHORTLIST (${archetype})`);
const pats = patternShortlist();
if (!pats.length) out.push('  (none found — read the layout donor\'s exemplar file directly)');
for (const p of pats) out.push(`  ▸ ${p.slug}${p.path ? `  read: ${p.path}` : '  (path unresolved)'}`);

out.push(`\n# RUN`);
out.push(`  ${command}`);
if (outDir) out.push(`  → ran: ${outDir}/taste.preset.json + taste.tokens.css + taste.lock.json`);

console.log(out.join('\n'));
