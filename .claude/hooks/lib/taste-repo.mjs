/**
 * Finds the taste repo (lint engine, tokens, corpus) from wherever the hooks run: the repo itself, a
 * vendored install with a REPO_PATH.txt pointing at the clone, or a plugin root holding a full copy.
 *
 * { path, resolved, staleMarker }
 *   resolved     `path` holds tooling/design-lint.mjs
 *   staleMarker  the target of a REPO_PATH.txt whose clone moved or was deleted, else null.
 *                Callers warn on it, since every engine import from `path` will fail.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const HOOKS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const hasEngine = (p) => !!p && existsSync(join(p, 'tooling', 'design-lint.mjs'));

/** null when this hook is not running from an installed plugin. */
export function pluginRoot() {
  const root = process.env.CLAUDE_PLUGIN_ROOT;
  if (!root) return null;
  const r = resolve(root);
  return HOOKS_DIR === join(r, '.claude', 'hooks') ? r : null;
}

/**
 * True when this is the plugin copy of a hook and the project or ~/.claude/settings.json also wires
 * the same hook. The plugin copy then exits, so a hook never runs twice on one event.
 */
export function pluginHookShadowed(name, projectRepo = process.env.CLAUDE_PROJECT_DIR || process.cwd()) {
  if (!pluginRoot()) return false;
  if (existsSync(join(projectRepo, '.claude', 'hooks', name))) return true;
  try { return readFileSync(join(homedir(), '.claude', 'settings.json'), 'utf8').includes(name); } catch { return false; }
}

/**
 * Without the house tokens `var(--space-4)` does not exist, so the lint's token rules would ask for
 * something the project cannot do.
 */
export function hasHouseTokens(projectRepo, tastePath) {
  return tastePath === projectRepo
    || ['taste.tokens.css', 'taste.lock.json', join('.claude', 'skills', 'web-design-taste')].some((p) => existsSync(join(projectRepo, p)));
}

export function tasteRepo(projectRepo) {
  const plugin = pluginRoot();
  if (plugin && hasEngine(plugin)) return { path: plugin, resolved: true, staleMarker: null };
  // A clone or worktree of the taste repo uses its own engine, never the clone a global install points at.
  if (hasEngine(projectRepo)) return { path: projectRepo, resolved: true, staleMarker: null };
  const markers = [
    join(projectRepo, '.claude', 'skills', 'web-design-taste', 'REPO_PATH.txt'),
    join(homedir(), '.claude', 'skills', 'web-design-taste', 'REPO_PATH.txt'),
  ];
  let staleMarker = null;
  for (const marker of markers) {
    let target;
    try { target = readFileSync(marker, 'utf8').trim(); } catch { continue; }
    if (!target) continue;
    if (hasEngine(target)) return { path: target, resolved: true, staleMarker: null };
    if (!staleMarker) staleMarker = target;
  }
  return { path: projectRepo, resolved: false, staleMarker };
}
