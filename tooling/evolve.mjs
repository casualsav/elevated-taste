#!/usr/bin/env node
/**
 * The self-evolving loop: harvest → dedupe → resolve → dedupe → capture → distill → land or hold.
 * Each distilled site is gated and lands on main as its own commit; one that fails opens a PR
 * labelled `hold` (lib/land.mjs). Config is evolve.config.json, which the control bot edits.
 *
 * node tooling/evolve.mjs --dry-run --candidates cand.json   # plan only, offline, no writes
 * node tooling/evolve.mjs                                     # full live run (uses subscription)
 * node tooling/evolve.mjs --limit 2 --no-pr --no-report
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync, unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve as presolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadExistingKeys, filterNew } from './lib/dedupe.mjs';

const ROOT = presolve(dirname(fileURLToPath(import.meta.url)), '..');
const log = (...a) => console.log(...a);

const DEFAULTS = {
  paused: false, cadence: 'weekly', candidates_per_run: 4,
  corpora: ['production', 'expressive'], galleries: ['godly', 'landbook', 'awwwards'],
  directions_bias: [], min_score: null, capture_settle_ms: 7000, report: { telegram: true }, last_run: null,
};

function loadConfig() {
  try { return { ...DEFAULTS, ...JSON.parse(readFileSync(join(ROOT, 'evolve.config.json'), 'utf8')) }; }
  catch { return { ...DEFAULTS }; }
}

function parseArgs(argv) {
  const a = { dryRun: false };
  for (let i = 2; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--dry-run') a.dryRun = true;
    else if (t === '--force') a.force = true;
    else if (t === '--no-pr') a.noPr = true;
    else if (t === '--no-report') a.noReport = true;
    else if (t === '--candidates') a.candidatesFile = argv[++i];
    else if (t === '--limit') a.limit = parseInt(argv[++i], 10);
  }
  return a;
}

function slugFromUrl(url) {
  try {
    const host = new URL(/^[a-z]+:\/\//.test(url) ? url : 'https://' + url).hostname.replace(/^www\./, '');
    const labels = host.split('.');
    const name = labels.length >= 2 ? labels[labels.length - 2] : labels[0];
    return name.replace(/[^a-z0-9-]/gi, '').toLowerCase();
  } catch { return String(url).replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 24) || 'site'; }
}

function spawnNode(scriptRelPath, args, opts = {}) {
  return spawnSync('node', [join(ROOT, scriptRelPath), ...args], { cwd: ROOT, encoding: 'utf8', ...opts });
}

/**
 * Hand-queued sources, ingested before the gallery harvest to fill gaps coverage.mjs finds. Dedupe
 * drops what already landed, so the file needs no clean-up.
 */
function manualCandidates() {
  // Absent means nothing queued. Unparseable is a config error only a person can fix, so say it.
  const p = join(ROOT, 'tooling/manual-sources.json');
  if (!existsSync(p)) { log('manual-sources: none queued (tooling/manual-sources.json absent)'); return []; }
  let m;
  try { m = JSON.parse(readFileSync(p, 'utf8')); }
  catch (e) { throw new Error(`tooling/manual-sources.json is present but unparseable: ${e.message} — fix or remove it; refusing to run as if nothing were queued`); }
  const out = [];
  for (const corpus of ['production', 'expressive']) {
    for (const e of m[corpus] || []) {
      if (!e?.url) continue;
      out.push({ ...e, corpus, source: e.source || 'manual', needs_resolve: false, manual: true });
    }
  }
  log(`manual-sources: ${out.length} queued candidate(s)${out.length ? ' (ingested before gallery harvest)' : ''}`);
  return out;
}

async function getCandidates(cfg, args) {
  if (args.candidatesFile) {
    const arr = JSON.parse(readFileSync(presolve(args.candidatesFile), 'utf8'));
    return Array.isArray(arr) ? arr : [];
  }
  const manual = manualCandidates();
  const limit = Math.max(cfg.candidates_per_run * 3, 12); // over-harvest; dedupe trims
  const harvestArgs = ['--json', '--limit', String(limit)];
  const r = spawnNode('tooling/harvest.mjs', harvestArgs);
  if (r.status !== 0) { console.error('harvest failed:', r.stderr || r.error?.message); return manual; }
  try { return [...manual, ...JSON.parse(r.stdout.trim().split('\n').pop())]; }
  catch (e) {
    // Not fatal: the manual sources can still carry the run.
    console.error(`harvest emitted unparseable JSON despite exit 0: ${e.message} · stdout tail: ${(r.stdout || '').trim().slice(-200)}`);
    return manual;
  }
}

// The slug comes from the resolved site URL: one from the gallery's detail URL would name every
// candidate after the gallery and collide across weeks.
async function resolveCandidates(fresh, { dryRun }) {
  const out = [];
  let resolver = null;
  for (const c of fresh) {
    if (!c.needs_resolve) { out.push(c); continue; }
    if (dryRun) { out.push({ ...c, slug: c.slug || slugFromUrl(c.url), _resolve: 'would resolve detail page → external site' }); continue; }
    if (!resolver) { try { resolver = (await import(pathToFileURL(join(ROOT, 'tooling/lib/resolve.mjs')).href)).resolveExternalUrl; } catch { resolver = null; } }
    let real = null;
    try { real = resolver ? await resolver(c.url) : null; } catch { real = null; }
    if (real) out.push({ ...c, url: real, slug: slugFromUrl(real), gallery_url: c.url, needs_resolve: false });
    else log(`  · could not resolve ${c.url} — skipping (use godly/external galleries or manual-sources.json)`);
  }
  return out;
}

const degradedSites = []; // distilled on reduced evidence; shown in the run log and the digest
const LOCK = join(ROOT, '.cache', 'evolve.lock');
const LOCK_STALE_MS = 2 * 3600_000; // a run is capped well under 2h, so an older lock is a crash leftover
function acquireLock() {
  mkdirSync(join(ROOT, '.cache'), { recursive: true });
  try { writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); return true; }
  catch {
    try {
      if (Date.now() - statSync(LOCK).mtimeMs > LOCK_STALE_MS) { writeFileSync(LOCK, String(process.pid)); return true; }
    } catch { /* raced or unreadable — treat as held */ }
    return false;
  }
}
function releaseLock() { try { unlinkSync(LOCK); } catch { /* already gone */ } }

function printPlan(picked, skipped, cfg) {
  log(`\nPLAN — up to ${cfg.candidates_per_run} candidate(s)/run:`);
  if (!picked.length) log('  (no new candidates)');
  picked.forEach((c, i) => log(`  ${i + 1}. ${c.slug.padEnd(20)} ${c.corpus || '?'}  ${c.url}${c._resolve ? '  [' + c._resolve + ']' : ''}`));
  if (skipped.length) {
    log(`\n  skipped ${skipped.length} (dedupe):`);
    for (const s of skipped.slice(0, 12)) log(`    - ${(s.slug || slugFromUrl(s.url)).padEnd(20)} ${s.reason}`);
  }
}

function captureOne(c, cfg) {
  const r = spawnNode('tooling/capture.mjs', ['--url', c.url, '--slug', c.slug, '--corpus', c.corpus, '--settle', String(cfg.capture_settle_ms)]);
  if (r.status !== 0) { log(`  capture failed: ${c.slug} — ${(r.stderr || '').trim().split('\n').pop()}`); return false; }
  // A bot wall or blank page gives a tiny screenshot and thin HTML; distilling it would invent an
  // exemplar from an error page.
  try {
    const shot = statSync(join(ROOT, 'corpus', c.corpus, 'screenshots', c.slug, 'desktop.png'));
    if (shot.size < 25_000) { log(`  capture rejected: ${c.slug} — desktop.png only ${Math.round(shot.size / 1024)}KB (bot-wall/blank?)`); return false; }
    const html = statSync(join(ROOT, 'raw', `${c.slug}.html`));
    if (html.size < 10_000) { log(`  capture rejected: ${c.slug} — raw html only ${Math.round(html.size / 1024)}KB (bot-wall/blank?)`); return false; }
  } catch (e) { log(`  capture rejected: ${c.slug} — expected outputs missing (${e.message})`); return false; }

  // capture.mjs exits 0 even when a sub-capture failed. Without `code` (the rendered HTML/CSS) the
  // session would work from screenshots alone, so that one rejects the candidate; the others only
  // reduce the evidence.
  const prof = captureErrorsFor(c.slug);
  if (!prof.ok) { log(`  capture rejected: ${c.slug} — ${prof.reason}`); return false; }
  const fatal = prof.stages.filter((s) => s === 'code' || s === 'desktop');
  if (fatal.length) { log(`  capture rejected: ${c.slug} — ${fatal.join(' + ')} capture failed; distillation would run on screenshots alone`); return false; }
  if (prof.stages.length) {
    log(`  capture DEGRADED: ${c.slug} — ${prof.stages.join(', ')} failed; distilling on reduced evidence`);
    degradedSites.push(`${c.slug} (${prof.stages.join('/')})`);
  }
  return true;
}

/** Which sub-captures failed, per raw/<slug>.json. An unreadable profile rejects the candidate. */
function captureErrorsFor(slug) {
  const p = join(ROOT, 'raw', `${slug}.json`);
  try {
    const j = JSON.parse(readFileSync(p, 'utf8'));
    return { ok: true, stages: (j.capture_errors || []).map((e) => e.stage) };
  } catch (e) { return { ok: false, reason: `capture profile unreadable (${e.message})` }; }
}
async function distillOne(c) {
  const { distillCandidate } = await import(pathToFileURL(join(ROOT, 'tooling/distill.mjs')).href);
  return distillCandidate(c, { root: ROOT });
}
async function landSites(distilled, cfg) {
  const { landOrHold } = await import(pathToFileURL(join(ROOT, 'tooling/lib/land.mjs')).href);
  return landOrHold(distilled, { cfg });
}
/** Both secrets present means the run intends to send, so a miss is a failure. */
function digestConfigured() {
  return !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

async function sendReport(payload, cfg) {
  const { sendReport: send } = await import(pathToFileURL(join(ROOT, 'tooling/report.mjs')).href);
  let coverage = [];
  try { coverage = (await import(pathToFileURL(join(ROOT, 'tooling/coverage.mjs')).href)).coverageGaps(ROOT); }
  catch (e) { log(`coverage gaps unavailable: ${e.message}`); }
  const res = await send({ ...payload, coverage }, { cfg });
  if (digestConfigured() && !res?.sent) log('report FAILED: digest not sent although TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID are set (reason above).');
  return res;
}

/** Lets the monthly refresh tell when a site is redesigned. A miss never fails the run. */
async function recordFingerprints(landedSites, cfg = {}) {
  if (!landedSites.length) return;
  try {
    const fp = await import(pathToFileURL(join(ROOT, 'tooling/lib/fingerprints.mjs')).href);
    const today = new Date().toISOString().slice(0, 10);
    const updates = {};
    for (const r of landedSites) {
      const hash = fp.hashPng(join(ROOT, 'corpus', r.corpus, 'screenshots', r.slug, 'desktop.png'), ROOT);
      if (hash) updates[fp.keyFor(r.corpus, r.slug)] = { dhash: hash, checked: today };
      else log(`  fingerprint skipped: ${r.slug} (dhash unavailable)`);
    }
    const sha = fp.commitFingerprints(updates, { root: ROOT, base: cfg.pr_base || 'main' });
    log(`fingerprints: ${Object.keys(updates).length} recorded${sha && sha !== 'unchanged' ? ` (${sha})` : sha ? '' : ' — NOT committed (see above)'}`);
  } catch (e) { log(`fingerprints not recorded: ${e.message}`); }
}

function touchLastRun(extra = {}) {
  try {
    const p = join(ROOT, 'evolve.config.json');
    const cfg = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify({ ...cfg, last_run: new Date().toISOString(), ...extra }, null, 2) + '\n');
  } catch (e) { log(`last_run not recorded: ${e.message}`); }
}

async function main() {
  const args = parseArgs(process.argv);
  const cfg = loadConfig();
  const limit = args.limit || cfg.candidates_per_run;
  log(`evolve — ${args.dryRun ? 'DRY RUN' : 'live'} · cadence ${cfg.cadence} · cap ${limit}`);

  if (cfg.paused && !args.force) { log('paused (evolve.config.json) — set paused:false or pass --force. Exiting.'); return; }
  if (!args.dryRun && !acquireLock()) { log('another evolve run holds .cache/evolve.lock — exiting.'); return; }

  try {

  const raw = await getCandidates(cfg, args);
  // Detail-page candidates get their slug from the resolved URL in resolveCandidates.
  const candidates = raw.map((c) => (c.needs_resolve ? { ...c } : { ...c, slug: c.slug || slugFromUrl(c.url) }));
  log(`candidates in: ${candidates.length}`);

  const keys = loadExistingKeys(ROOT, cfg.corpora);
  const pass1 = filterNew(candidates, keys);
  const resolved = await resolveCandidates(pass1.fresh, args);
  // A gallery links the same site under a fresh detail URL every week, so the first pass misses it.
  // Skipped in dry-run: unresolved candidates still carry gallery URLs and would look like duplicates.
  const pass2 = args.dryRun ? { fresh: resolved, skipped: [] } : filterNew(resolved, keys);
  const skipped = [...pass1.skipped, ...pass2.skipped];
  const picked = pass2.fresh.slice(0, limit);
  printPlan(picked, skipped, cfg);

  if (args.dryRun) { log('\n[dry-run] stop before capture/distill/PR.'); return; }
  if (!picked.length) { log('nothing new to distill.'); if (!args.noReport) await sendReport({ results: [], skipped, degraded: degradedSites }, cfg).catch((e) => log(`report failed: ${e.message}`)); return; }

  log('\ncapturing…');
  const captured = picked.filter((c) => captureOne(c, cfg));
  log(`captured ${captured.length}/${picked.length}`);

  log('distilling (subscription claude -p)…');
  const distilled = [];
  for (const c of captured) { try { if (await distillOne(c)) distilled.push(c); } catch (e) { log(`  distill failed: ${c.slug} — ${e.message}`); } }
  log(`distilled ${distilled.length}/${captured.length}`);

  let results = [];
  if (distilled.length && !args.noPr) { try { results = await landSites(distilled, cfg); } catch (e) { log(`landing failed: ${e.message}`); } }
  const landed = results.filter((r) => r.landed).length;
  const held = results.filter((r) => r.pr?.url).length;
  log(`landed ${landed} on main, held ${held} for review (PR labelled hold)`);
  for (const r of results.filter((x) => x.error)) log(`  landing failed: ${r.slug} — ${r.error}`);
  await recordFingerprints(results.filter((r) => r.landed && r.landed.sha !== 'DRY'), cfg);
  if (!args.noReport) { try { await sendReport({ results, skipped, degraded: degradedSites }, cfg); } catch (e) { log(`report failed: ${e.message}`); } }
  touchLastRun();
  log('\ndone. Passing sites are on main (one commit each); failing ones wait in a hold PR.');

  // Captured sites but distilled none is a failure, not "nothing new". The exit code is set after the
  // digest sends, so the report that explains it still goes out.
  if (captured.length && !distilled.length) {
    log(`FAILED: captured ${captured.length} site(s) but distilled 0 — see the distill errors above.`);
    process.exitCode = 1;
  } else if (distilled.length && !args.noPr && !landed && !held) {
    log(`FAILED: distilled ${distilled.length} site(s) but landed or held none — see the errors above.`);
    process.exitCode = 1;
  }

  } finally { if (!args.dryRun) releaseLock(); }
}

main().catch((e) => { console.error(e); process.exit(1); });
