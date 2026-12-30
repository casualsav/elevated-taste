import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { ANY_PAGE, findTrade, TRADES } from '../lib/trades.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');
const HOSTEL = 'website for hostel Buena Onda in Mizata, El Salvador: rooms, activities, booking';

function homeWith(rows) {
  const home = mkdtempSync(join(tmpdir(), 'direction-'));
  mkdirSync(join(home, '.claude', 'taste-state'), { recursive: true });
  const log = join(home, '.claude', 'taste-state', 'recent-donors.json');
  writeFileSync(log, JSON.stringify(rows));
  return { home, log };
}
const EMPTY = homeWith([]).home;
const run = (brief, where = 'site', home = EMPTY) => execFileSync(join(ROOT, 'bin', 'design-direction'), ['--brief', brief, '--for', where],
  { cwd: ROOT, encoding: 'utf8', env: { ...process.env, HOME: home, CLAUDE_PLUGIN_ROOT: ROOT } });
const donors = (out) => [...out.matchAll(/^## \w+ \((?:structure )?from ([\w-]+)\)/gm)].map((m) => m[1]);

test('every trade gets a whole direction: five layers, two typefaces, the gate, no paths', () => {
  for (const t of [...TRADES, ANY_PAGE]) {
    const out = run(`website for ${t === ANY_PAGE ? 'the history of our street' : t.words.split(' ')[0]}`);
    assert.ok(out.includes(`a page for ${t.id}`), t.id);
    assert.ok(out.length < 15900, `${t.id}: ${out.length} characters would be cut off`);
    assert.equal(donors(out).length, 5, t.id);
    const [display, text] = ['Display', 'Text'].map((r) => out.match(new RegExp(`^- ${r}: (.+?) \\(`, 'm'))?.[1]);
    assert.ok(display && text && display !== text, `${t.id}: ${display} / ${text}`);
    assert.match(out, /^\d+\. Works at 375px/m, t.id);
    assert.doesNotMatch(out, /corpus\/|\.md\b|undefined|NaN/, t.id);
  }
});

test('every section names a pattern the library still holds and calls safe', () => {
  const { patterns } = JSON.parse(readFileSync(join(ROOT, 'corpus', 'index.json'), 'utf8'));
  const safe = new Set(patterns.filter((p) => p.safety === 'production-safe').map((p) => p.slug));
  for (const t of [...TRADES, ANY_PAGE]) for (const [name, , slugs] of t.sections) for (const s of slugs) assert.ok(safe.has(s), `${t.id}, ${name}: ${s}`);
});

test('the subject decides the trade, not the features listed after it', () => {
  const cases = {
    [HOSTEL]: 'a place to stay', 'phone site for a taqueria: menu, hours': 'food and drink', 'site for a hotel with a restaurant': 'a place to stay',
    'website for a wedding photographer': 'a personal portfolio', 'landing page for a restaurant booking app': 'a piece of software',
    'website for a painter-decorator': 'a trade or home service', 'coffee shop page': 'food and drink', 'B&B in Vermont': 'a place to stay',
  };
  for (const [brief, id] of Object.entries(cases)) assert.equal(findTrade(brief)?.id, id, brief);
  assert.ok(['gjelina', 'dishoom', 'noma'].includes(donors(run('phone site for a taqueria: menu, hours'))[0]));
});

test('app, canvas and working tools are left to the app\'s own look', () => {
  assert.equal(run('habit tracker', 'app'), '');
  assert.equal(run('split a bill', 'canvas'), '');
  assert.equal(run('dashboard for my shop sales'), '');
});

test('each of the owner\'s rules is given only to the pages in its scope', () => {
  const rules = [...readFileSync(join(ROOT, 'taste', 'owner.md'), 'utf8').matchAll(/^- \*\*(.+?)\*\*\n\s+Scope: (.+)$/gm)]
    .map((m) => ({ start: m[1].slice(0, 40), scope: m[2] }));
  const given = (brief) => rules.filter((r) => run(brief).includes(`\n- ${r.start}`)).map((r) => r.scope);
  const everywhere = rules.map((r) => r.scope).filter((s) => /^every build/i.test(s));
  const own = rules.map((r) => r.scope).filter((s) => /owner's own pages/.test(s));
  assert.ok(everywhere.length && own.length);
  assert.deepEqual(given(HOSTEL), everywhere);
  assert.deepEqual(given('site for my personal training business'), everywhere);
  assert.deepEqual(given('my personal site').sort(), [...everywhere, ...own].sort());
});

test('a long brief still ends on the whole gate', () => {
  const out = run(`${HOSTEL}, ${'surf lessons, turtle walks, yoga, '.repeat(200)}`);
  assert.ok(out.length < 16000);
  assert.match(out.trimEnd().split('\n').at(-1), /^\d+\. Works at 375px/);
});

test('it answers when the plugin is reached through a symlink', () => {
  const link = join(mkdtempSync(join(tmpdir(), 'direction-link-')), 'plugin');
  symlinkSync(ROOT, link);
  const out = execFileSync(join(link, 'bin', 'design-direction'), ['--brief', HOSTEL, '--for', 'site'], { encoding: 'utf8', env: { ...process.env, HOME: EMPTY } });
  assert.ok(out.length > 5000);
});

test('recent donors rest, and the log is read without being written', () => {
  const { home, log } = homeWith([{ donors: ['tend:color,type'], layout: 'bento' }]);
  const before = readFileSync(log, 'utf8');
  assert.ok(donors(run('website for a dentist')).includes('tend'));
  assert.ok(!donors(run('website for a dentist', 'site', home)).includes('tend'));
  assert.equal(readFileSync(log, 'utf8'), before);
});
