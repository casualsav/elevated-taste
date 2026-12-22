/**
 * Screenshot fingerprints, so refresh can spot a redesign without anyone keeping pictures. A dHash is a
 * perceptual summary: the site cannot be rebuilt from it, so it is safe in a public repo.
 * corpus/fingerprints.json: { "production/linear": { "dhash": "<64 hex>", "checked": "YYYY-MM-DD" } }
 * `checked` makes refresh rotate through the corpus instead of picking the same oldest sites.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
export const FINGERPRINTS = 'corpus/fingerprints.json';

export const keyFor = (corpus, slug) => `${corpus}/${slug}`;

export function loadFingerprints(root = ROOT) {
  const p = join(root, FINGERPRINTS);
  if (!existsSync(p)) return {};
  return JSON.parse(readFileSync(p, 'utf8'));
}

export function saveFingerprints(fps, root = ROOT) {
  const sorted = Object.fromEntries(Object.keys(fps).sort().map((k) => [k, fps[k]]));
  writeFileSync(join(root, FINGERPRINTS), `${JSON.stringify(sorted, null, 2)}\n`);
}

/** null when python3 or Pillow is unavailable. */
export function hashPng(png, root = ROOT) {
  const r = spawnSync('python3', [join(root, 'tooling', 'dhash.py'), png], { encoding: 'utf8' });
  const bits = (r.stdout || '').trim();
  if (r.status !== 0 || !/^[01]{256}$/.test(bits)) return null;
  let hex = '';
  for (let i = 0; i < 256; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return hex;
}

/** 0..256, or null if either hash is malformed. */
export function distance(a, b) {
  const ok = (h) => typeof h === 'string' && /^[0-9a-f]{64}$/.test(h);
  if (!ok(a) || !ok(b)) return null;
  let d = 0;
  for (let i = 0; i < 64; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) { d += x & 1; x >>= 1; }
  }
  return d;
}

const git = (args, cwd) => spawnSync('git', args, { cwd, encoding: 'utf8' });

/**
 * Commits from a throwaway worktree off the live branch, so nothing else in the run's tree goes along.
 * Entries another run landed are kept. Returns the short sha, 'unchanged', or null on failure.
 */
export function commitFingerprints(updates, { root = ROOT, base = 'main', message = 'chore: record capture fingerprints' } = {}) {
  if (!Object.keys(updates).length) return 'unchanged';
  let r = git(['fetch', '-q', 'origin', base], root);
  if (r.status !== 0) { console.error(`  fingerprints: fetch ${base} failed: ${r.stderr.trim()}`); return null; }
  const wt = mkdtempSync(join(tmpdir(), 'fingerprints-'));
  rmSync(wt, { recursive: true, force: true });
  r = git(['worktree', 'add', '-q', '--detach', wt, `origin/${base}`], root);
  if (r.status !== 0) { console.error(`  fingerprints: worktree add failed: ${r.stderr.trim()}`); return null; }
  try {
    const merged = { ...loadFingerprints(wt), ...updates };
    saveFingerprints(merged, wt);
    git(['add', '--', FINGERPRINTS], wt);
    if (git(['diff', '--cached', '--quiet'], wt).status === 0) return 'unchanged';
    r = git(['commit', '-q', '-m', message], wt);
    if (r.status !== 0) { console.error(`  fingerprints: commit failed: ${(r.stdout + r.stderr).trim()}`); return null; }
    r = git(['push', '-q', 'origin', `HEAD:refs/heads/${base}`], wt);
    if (r.status !== 0) { console.error(`  fingerprints: push to ${base} refused: ${r.stderr.trim()}`); return null; }
    copyFileSync(join(wt, FINGERPRINTS), join(root, FINGERPRINTS));
    return git(['rev-parse', '--short', 'HEAD'], wt).stdout.trim();
  } finally {
    git(['worktree', 'remove', '--force', wt], root);
    rmSync(wt, { recursive: true, force: true });
  }
}
