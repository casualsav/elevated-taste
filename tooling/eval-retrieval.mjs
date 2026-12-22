#!/usr/bin/env node
/**
 * Does query.mjs bring back the right exemplars for real briefs? Runs tooling/eval/retrieval-cases.json
 * with the brief alone, as a person asks. Exits 1 below `min_hit3` or `min_app_first`.
 * A real app screen covering a job the brief implies also counts as right: otherwise each new one that
 * outranks the listed sites would read as retrieval getting worse.
 *
 * node tooling/eval-retrieval.mjs [--json]
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rankEntries, tokenizeBrief, inferWhen } from './query.mjs';
import { SURFACE_FOR } from './coverage.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const index = JSON.parse(readFileSync(join(ROOT, 'corpus', 'index.json'), 'utf8'));
const spec = JSON.parse(readFileSync(join(ROOT, 'tooling', 'eval', 'retrieval-cases.json'), 'utf8'));
const asJson = process.argv.includes('--json');

const known = new Set(index.exemplars.map((e) => e.slug));
const rows = [];
for (const c of spec.cases) {
  const missing = c.relevant.filter((s) => !known.has(s));
  if (missing.length) { console.error(`eval case "${c.brief}" names exemplars not in the corpus: ${missing.join(', ')}`); process.exit(2); }
  const briefTokens = tokenizeBrief(c.brief);
  const implied = inferWhen(briefTokens);
  const appJobs = implied.filter((w) => SURFACE_FOR[w] === 'app');
  const right = (e) => c.relevant.includes(e.slug) || (e.surface === 'app' && appJobs.some((w) => (e.when_to_use || []).includes(w)));
  const ranked = rankEntries(index.exemplars, { corpus: c.corpus || 'production', briefTokens, inferredWhen: implied });
  const slugs = ranked.map((r) => r.e.slug);
  const first = ranked.findIndex((r) => right(r.e));
  const appCase = appJobs.length > 0 && index.exemplars.some((e) => e.surface === 'app' && appJobs.some((w) => (e.when_to_use || []).includes(w)));
  rows.push({ brief: c.brief, hit3: first > -1 && first < 3, rank: first + 1 || null, rr: first > -1 ? 1 / (first + 1) : 0, top3: slugs.slice(0, 3),
    appCase, appFirst: appCase && ranked[0]?.e.surface === 'app' });
}

const hits = rows.filter((r) => r.hit3).length;
const mrr = rows.reduce((a, r) => a + r.rr, 0) / rows.length;
const min = spec.min_hit3 ?? 0;
const appCases = rows.filter((r) => r.appCase);
const appFirst = appCases.filter((r) => r.appFirst).length;
const minApp = spec.min_app_first ?? 0;
if (asJson) console.log(JSON.stringify({ hit3: hits, cases: rows.length, mrr: +mrr.toFixed(3), min_hit3: min, app_first: appFirst, app_cases: appCases.length, min_app_first: minApp, rows }, null, 2));
else {
  for (const r of rows) console.log(`${r.hit3 ? 'PASS' : 'MISS'}  rank ${String(r.rank ?? '-').padStart(3)}  ${r.appCase ? (r.appFirst ? 'app' : '---') : '   '}  ${r.brief.padEnd(54)} top3: ${r.top3.join(', ')}`);
  console.log(`\nhit@3 ${hits}/${rows.length} · MRR ${mrr.toFixed(3)} · floor ${min}`);
  console.log(`app screen first ${appFirst}/${appCases.length} app-job briefs · floor ${minApp}`);
}
if (hits < min) { console.error(`retrieval got worse: ${hits} case(s) hit in the top 3, floor is ${min}`); process.exit(1); }
if (appFirst < minApp) { console.error(`app briefs got worse: ${appFirst} ranked a real app screen first, floor is ${minApp}`); process.exit(1); }
