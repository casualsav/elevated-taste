/**
 * Session scope state, written by the post-write lint and read by the Stop-gate.
 * One file per project, not per session: a sub-agent writes under its own session_id and never fires
 * Stop, so a per-session file would let its work past the lead's gate.
 *
 * { entries: [{ file, sid, ts, edits,
 *               wrote,        a whole-file Write happened
 *               before,       text before the first edit, null for a new file
 *               hadUi }],     the project already had UI files by then
 *   blocks, totals: { <sid>: n },
 *   flags: { <sid>: { respNoted, visualNoted, repoUnresolvedNoted, ... } } }
 *
 * The gate lints `before` too and holds the session only to findings it added.
 * Read and write failures are swallowed.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = (repo) => join(repo, '.claude', '.cache');
const RECENT_MS = 4 * 60 * 60 * 1000;
const sane = (sid) => String(sid || 'default').replace(/[^\w-]/g, '_').slice(0, 64);

export const scopePath = (repo) => join(dir(repo), 'design-scope.json');

/** Anything unreadable or in an old format becomes an empty state. */
function normalize(raw) {
  const s = (raw && typeof raw === 'object') ? raw : {};
  return {
    entries: Array.isArray(s.entries) ? s.entries.filter((e) => e && typeof e.file === 'string' && typeof e.hadUi === 'boolean') : [],
    blocks: (s.blocks && typeof s.blocks === 'object' && !Array.isArray(s.blocks)) ? s.blocks : {},
    totals: (s.totals && typeof s.totals === 'object' && !Array.isArray(s.totals)) ? s.totals : {},
    flags: (s.flags && typeof s.flags === 'object') ? s.flags : {},
  };
}

export function readScope(repo) {
  try { return normalize(JSON.parse(readFileSync(scopePath(repo), 'utf8'))); }
  catch { return normalize(null); }
}

export function writeScope(repo, data) {
  try {
    mkdirSync(dir(repo), { recursive: true });
    writeFileSync(join(dir(repo), '.gitignore'), '*\n');
    writeFileSync(scopePath(repo), JSON.stringify(normalize(data)));
  } catch { /* fail-open */ }
}

function prune(entries) {
  const cutoff = Date.now() - RECENT_MS;
  return entries.filter((e) => typeof e.ts === 'number' && e.ts >= cutoff);
}

/**
 * A file's text before the reported tool call; null when the call created it. The result of an edit to
 * a larger file omits the original, so its patch is undone on what is there now.
 */
function textBefore(file, { tool_response: response }) {
  if (response?.originalFile) return response.originalFile;
  if (!response?.structuredPatch?.length) return null;
  const lines = readFileSync(file, 'utf8').split('\n');
  for (const hunk of response.structuredPatch.toReversed()) {
    lines.splice(hunk.newStart - 1, hunk.newLines, ...hunk.lines.filter((l) => /^[ -]/.test(l)).map((l) => l.slice(1)));
  }
  return lines.join('\n');
}

function committedUi(repo, uiExt) {
  const r = spawnSync('git', ['ls-tree', '-r', '--name-only', 'HEAD'], { cwd: repo, encoding: 'utf8', maxBuffer: 32e6 });
  return r.status === 0 && r.stdout.split('\n').some((f) => uiExt.has(extname(f).toLowerCase()));
}

/** `input` is the hook's own input. Returns the file's entry. */
export function addFile(repo, input, uiExt) {
  const sid = input.session_id;
  const abs = resolve(repo, input.tool_input.file_path);
  const s = readScope(repo);
  s.entries = prune(s.entries);
  let entry = s.entries.find((e) => e.file === abs);
  if (entry) { entry.edits = (entry.edits || 1) + 1; entry.ts = Date.now(); entry.sid = sid; }
  else {
    const before = textBefore(abs, input);
    entry = { file: abs, sid, ts: Date.now(), edits: 1, before, hadUi: before !== null || committedUi(repo, uiExt) };
    s.entries.push(entry);
  }
  if (input.tool_name === 'Write') entry.wrote = true;
  writeScope(repo, s);
  return entry;
}

const recent = (scope) => prune(scope.entries || []);

/** Did the project have UI at this build's first touched file? */
export const hadUiBefore = (scope) => !!recent(scope)[0]?.hadUi;

export const wroteWhole = (scope) => recent(scope).some((e) => e.wrote);

export function sessionFiles(scope) {
  return [...new Set(recent(scope).map((e) => e.file))];
}

export function maxEdits(scope) {
  return Math.max(0, ...recent(scope).map((e) => e.edits || 1));
}

// never reset: the Stop-gate's hard ceiling
export const getTotalBlocks = (scope, sid) => (scope.totals && scope.totals[sane(sid)]) || 0;
export function bumpTotalBlocks(scope, sid) {
  scope.totals = scope.totals || {};
  scope.totals[sane(sid)] = (scope.totals[sane(sid)] || 0) + 1;
  return scope;
}

export const getBlocks = (scope, sid) => (scope.blocks && scope.blocks[sane(sid)]) || 0;
export function setBlocks(scope, sid, n) {
  scope.blocks = scope.blocks || {};
  if (n) scope.blocks[sane(sid)] = n; else delete scope.blocks[sane(sid)];
  return scope;
}

export const getFlag = (scope, sid, name) => !!(scope.flags && scope.flags[sane(sid)] && scope.flags[sane(sid)][name]);
export function setFlag(scope, sid, name, value = true) {
  scope.flags = scope.flags || {};
  scope.flags[sane(sid)] = scope.flags[sane(sid)] || {};
  scope.flags[sane(sid)][name] = value;
  return scope;
}
