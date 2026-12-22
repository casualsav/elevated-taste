// The write hook and the Stop-gate as an installed plugin runs them: in somebody else's git
// project, over stdin, one process per event. Tool results have the shape Claude Code sends.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { tasteRepo } from '../../.claude/hooks/lib/taste-repo.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');
const LEGACY = '.old { color: #ffffff; padding: 16px; border-left: 4px solid #e11d48; }\n';

function project(files, { commit = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'hooks-test-'));
  const put = (f, text) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); };
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir });
  for (const [f, text] of Object.entries(files)) put(f, text);
  git('init', '-q');
  if (commit) { git('add', '-A'); git('commit', '-qm', 'start'); }
  const hook = (name, input) => {
    const r = spawnSync(process.execPath, [join(ROOT, '.claude', 'hooks', name)], {
      input: JSON.stringify({ session_id: 's1', ...input }), encoding: 'utf8',
      env: { ...process.env, CLAUDE_PLUGIN_ROOT: ROOT, CLAUDE_PROJECT_DIR: dir, HOME: dir, TASTE_GATE: '', TASTE_RESPONSIVE: 'off' },
    });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout ? JSON.parse(r.stdout) : null;
  };
  return {
    dir, git, put,
    edit(f, text, tool_name = 'Edit') {
      const file_path = join(dir, f);
      const old = existsSync(file_path) ? readFileSync(file_path, 'utf8') : null;
      put(f, text);
      return this.wrote(tool_name, file_path, { originalFile: old, structuredPatch: [] });
    },
    wrote: (tool_name, file_path, tool_response) => hook('post-write-lint.mjs', { tool_name, tool_input: { file_path }, tool_response })?.hookSpecificOutput.additionalContext ?? '',
    stop: () => hook('stop-gate.mjs', {})?.reason ?? '',
    prompt: (prompt, session_id = 's1') => hook('ui-prompt-guard.mjs', { prompt, session_id })?.hookSpecificOutput.additionalContext ?? '',
  };
}

test('a small fix to a file full of old findings is not blocked, and hears only about its own', () => {
  const p = project({ 'src/a.css': LEGACY });
  const said = p.edit('src/a.css', `${LEGACY}.new { transition: opacity 200ms; }\n`);
  assert.ok(!said.includes('side-tab'), said);
  assert.equal(p.stop(), '');
});

test('an error the session adds is blocked, even after it commits', () => {
  const p = project({ 'src/a.css': LEGACY });
  assert.match(p.edit('src/a.css', `${LEGACY}.new { border-left: 6px solid #e11d48; }\n`), /side-tab/);
  assert.match(p.stop(), /6px solid/);
  p.git('commit', '-qam', 'mine');
  const reason = p.stop();
  assert.match(reason, /6px solid/);
  assert.ok(!reason.includes('4px solid'), reason);
});

test('findings that were in the file but never committed are not the session\'s either', () => {
  const p = project({ 'readme.md': 'x' });
  p.put('src/a.css', LEGACY);
  p.edit('src/a.css', `${LEGACY}.new { display: grid; }\n`);
  assert.equal(p.stop(), '');
});

test('an edit whose result omits the original is undone from its patch', () => {
  const rule = (n, value) => `.r${n} { border-left: ${value}; }`;
  const was = [rule(1, 'var(--rule)'), '.gone { padding: 16px; }', '.mid { display: grid; }', rule(2, 'var(--rule)'), ''];
  const now = [rule(1, '6px solid #e11d48'), '.mid { display: grid; }', rule(2, '6px solid #e11d48'), ''];
  const p = project({ 'src/a.css': was.join('\n') });
  p.put('src/a.css', now.join('\n'));
  p.wrote('Edit', join(p.dir, 'src/a.css'), {
    originalFile: null,
    structuredPatch: [
      { oldStart: 1, oldLines: 3, newStart: 1, newLines: 2, lines: [`-${was[0]}`, `-${was[1]}`, `+${now[0]}`, ` ${was[2]}`] },
      { oldStart: 4, oldLines: 1, newStart: 3, newLines: 1, lines: [`-${was[3]}`, `+${now[2]}`] },
    ],
  });
  const { entries } = JSON.parse(readFileSync(join(p.dir, '.claude/.cache/design-scope.json'), 'utf8'));
  assert.equal(entries[0].before, was.join('\n'));
  assert.match(p.stop(), /2 issue/);
});

test('an entry an older hook left behind does not stand for this session', () => {
  const p = project({ 'src/a.css': LEGACY });
  p.put('.claude/.cache/design-scope.json', JSON.stringify({ entries: [{ file: join(p.dir, 'src/a.css'), sid: 's1', ts: Date.now(), edits: 5, base: 'abc' }] }));
  p.edit('src/a.css', `${LEGACY}.new { display: grid; }\n`);
  assert.equal(p.stop(), '');
});

test('a new site that commits midway is still asked for its lock', () => {
  const p = project({}, { commit: false });
  p.edit('index.html', '<!doctype html><title>x</title><h1>Hi</h1>', 'Write');
  p.git('add', '-A'); p.git('commit', '-qm', 'first');
  p.edit('styles.css', 'h1 { display: grid; }', 'Write');
  assert.match(p.stop(), /lock-coverage/);
});

test('house-token rules only block a project that has the house tokens', () => {
  const html = '<p class="text-slate-500">Hi</p><style>.x { padding: 16px; }</style>';
  const other = project({ 'readme.md': 'x', 'src/app.html': '<p>Hi</p>' });
  assert.equal(other.edit('src/app.html', html), '');
  assert.equal(other.stop(), '');
  const ours = project({ 'taste.tokens.css': ':root { --space-4: 1rem; }', 'src/app.html': '<p>Hi</p>' });
  ours.edit('src/app.html', html);
  assert.match(ours.stop(), /magic-number[\s\S]*tw-default-palette|tw-default-palette[\s\S]*magic-number/);
});

test('a project that locked its own mix is linted against its own values', () => {
  const p = project({ 'taste.tokens.css': ':root { --space-4: 18px; --space-5: 24px; }', 'src/a.css': '' });
  const said = p.edit('src/a.css', '.x { padding: 16px; margin: 18px; }');
  assert.match(said, /`18px` on `margin` equals a token — use var\(--space-4\)/);
  assert.ok(!said.includes('`16px`'), said);
});

test('one new component in an app with its own look needs no donor lock; a new site does', () => {
  const app = project({ 'src/App.tsx': 'export const App = () => <main className="app" />;\n', 'src/app.css': '.app { display: grid; }\n' });
  app.edit('src/Card.tsx', 'export const Card = () => <article className="card" />;\n', 'Write');
  assert.equal(app.stop(), '');
  const fresh = project({ 'readme.md': 'x' });
  fresh.edit('index.html', '<!doctype html><title>x</title><h1>Hi</h1>', 'Write');
  assert.match(fresh.stop(), /lock-coverage/);
});

test('a whole-file write counts as a build only while it is recent', () => {
  const p = project({ 'taste.tokens.css': ':root { --space-4: 1rem; }', 'a.css': '.a { display: grid; }', 'b.css': '.b { display: grid; }' });
  p.edit('a.css', '.a { display: flex; }', 'Write');
  assert.match(p.stop(), /lock-coverage/);
  const scope = join(p.dir, '.claude', '.cache', 'design-scope.json');
  const s = JSON.parse(readFileSync(scope, 'utf8'));
  for (const e of s.entries) e.ts -= 5 * 3600_000; // the build was this morning
  writeFileSync(scope, JSON.stringify({ ...s, blocks: {}, totals: {}, flags: {} }));
  p.edit('b.css', '.b { display: flex; }');
  assert.equal(p.stop(), '');
});

test('the taste repo runs its own engine, whatever clone a global install points at', () => {
  const home = mkdtempSync(join(tmpdir(), 'hooks-home-'));
  const skill = join(home, '.claude', 'skills', 'web-design-taste');
  mkdirSync(skill, { recursive: true });
  mkdirSync(join(home, 'clone', 'tooling'), { recursive: true });
  writeFileSync(join(home, 'clone', 'tooling', 'design-lint.mjs'), '');
  writeFileSync(join(skill, 'REPO_PATH.txt'), join(home, 'clone'));
  const was = process.env.HOME;
  process.env.HOME = home;
  try {
    assert.equal(tasteRepo(ROOT).path, ROOT);
    assert.equal(tasteRepo(home).path, join(home, 'clone'));
  } finally { process.env.HOME = was; }
});

test('the full rules come once per session, then a one-line reminder', () => {
  const p = project({ 'readme.md': 'x' });
  const first = p.prompt('design a pricing page');
  assert.match(first, /OWNER RULES/);
  assert.ok(first.includes(`node ${ROOT}/tooling/build-sheet.mjs`), first);
  const again = p.prompt('now restyle the landing page hero');
  assert.match(again, /still apply/);
  assert.ok(!again.includes('OWNER RULES'), again);
  assert.match(p.prompt('design a pricing page', 's2'), /OWNER RULES/);
  assert.equal(p.prompt('<task-notification><summary>Build the landing page hero</summary></task-notification>', 's3'), '');
});

test('what the hooks remember never shows up in the project\'s git', () => {
  const p = project({ 'src/a.css': LEGACY });
  p.prompt('design a pricing page');
  p.edit('src/a.css', LEGACY);
  assert.equal(p.git('status', '--porcelain').toString(), '');
});
