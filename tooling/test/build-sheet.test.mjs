// The engine's picks, run the way a session runs it: one brief, no flags, against the real
// index, with a chosen build history (HOME points at a scratch dir so the log is ours).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

const ROOT = resolve(import.meta.dirname, '..', '..');
const index = JSON.parse(readFileSync(join(ROOT, 'corpus', 'index.json'), 'utf8'));
const entry = (slug) => index.exemplars.find((e) => e.slug === slug);

function sheet(brief, history = []) {
  const home = mkdtempSync(join(tmpdir(), 'sheet-test-'));
  mkdirSync(join(home, '.claude', 'taste-state'), { recursive: true });
  writeFileSync(join(home, '.claude', 'taste-state', 'recent-donors.json'), JSON.stringify(history));
  const r = spawnSync(process.execPath, [join(ROOT, 'tooling', 'build-sheet.mjs'), '--brief', brief, '--json'], { encoding: 'utf8', env: { ...process.env, HOME: home } });
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  const donors = Object.fromEntries(Object.entries(j.layers).filter(([, v]) => v).map(([k, v]) => [k, entry(v.donor)]));
  return { ...j, donors };
}
const built = (layout, ...donors) => ({ project: '/x', donors, patterns: [], layout });

test('an app screen draws every layer from real app screens, in a layout that job uses', () => {
  for (const [brief, layouts] of [
    ['sign in page for a saas', ['center-stack', 'split-hero']],
    ['settings screen for a messaging app', ['app-shell']],
    ['admin dashboard for orders', ['app-shell', 'dense-grid']],
    ['checkout page', ['center-stack', 'app-shell']],
  ]) {
    const s = sheet(brief);
    assert.ok(layouts.includes(s.archetype), `${brief}: ${s.archetype}`);
    for (const [layer, e] of Object.entries(s.donors)) assert.equal(e.surface, 'app', `${brief}: ${layer} from ${e.slug}`);
    assert.ok(new Set(Object.values(s.donors).map((e) => e.slug)).size >= 2, `${brief}: needs two donors`);
  }
});

test('a run of dashboards does not push the next app screen onto a marketing layout', () => {
  const s = sheet('settings screen for a messaging app', [
    built('app-shell', 'catalyst-settings:color,type', 'catalyst:motion'),
    built('app-shell', 'mui-crud:color,type', 'mui-dashboard:motion'),
    built('app-shell', 'shadcn-dashboard:color,type', 'grafana-play:motion'),
    built('app-shell', 'stripe-checkout:color,type', 'catalyst:motion'),
  ]);
  assert.equal(s.archetype, 'app-shell');
  for (const [layer, e] of Object.entries(s.donors)) assert.equal(e.surface, 'app', `${layer} from ${e.slug}`);
});

test('a marketing page never gets an app shell, and its layout is one its donor uses', () => {
  for (const brief of ['landing page for a perfume finder', 'pricing page', 'home page for a design studio']) {
    const s = sheet(brief);
    assert.notEqual(s.archetype, 'app-shell', brief);
    assert.ok(s.donors.layout.layout.includes(s.archetype), `${brief}: ${s.archetype} from ${s.donors.layout.slug}`);
  }
});

test('marketing layouts and donors still rotate with the build history', () => {
  const first = sheet('landing page for a payroll startup');
  const again = sheet('landing page for a payroll startup', [built(first.archetype, ...new Set(Object.values(first.donors).map((e) => e.slug)))]);
  assert.notEqual(again.archetype, first.archetype);
  const used = new Set(Object.values(first.donors).map((e) => e.slug));
  for (const e of Object.values(again.donors)) assert.ok(!used.has(e.slug), `${e.slug} repeated`);
});

test('a trade the vocabulary does not name still finds sites in that trade', () => {
  const s = sheet('site for a bakery');
  assert.ok(s.donors.palette.tags.some((t) => ['food', 'restaurant'].includes(t)), s.donors.palette.slug);
});
