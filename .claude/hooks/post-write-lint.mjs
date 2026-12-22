#!/usr/bin/env node
/**
 * PostToolUse hook (Edit|Write|MultiEdit): lints an edited UI file, reports what this session added,
 * and records the file in the session scope so the Stop-gate can re-lint it.
 * Never blocks. Any error exits 0 silently, except an unreachable taste repo, which warns once.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { addFile, writeScope, readScope, getFlag, setFlag } from './lib/scope.mjs';
import { hasHouseTokens, pluginHookShadowed, tasteRepo } from './lib/taste-repo.mjs';

if (pluginHookShadowed('post-write-lint.mjs')) process.exit(0);

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = process.env.CLAUDE_PROJECT_DIR || resolve(HERE, '..', '..');
const TASTE = tasteRepo(REPO);

const exit0 = () => process.exit(0);
const emit = (obj) => { process.stdout.write(JSON.stringify(obj)); process.exit(0); };

/** The engine is unreachable, so neither this lint nor the Stop-gate is running: say so once per project. */
function repoWarn(sid) {
  if (TASTE.resolved) return;
  if (!TASTE.staleMarker && TASTE.path === REPO) return;
  const scope = readScope(REPO);
  if (getFlag(scope, sid, 'repoUnresolvedNoted')) return exit0();
  writeScope(REPO, setFlag(scope, sid, 'repoUnresolvedNoted'));
  const tgt = TASTE.staleMarker || TASTE.path;
  emit({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext:
    `web-design-taste hooks are installed but the taste repo could not be resolved (REPO_PATH.txt → ${tgt} is stale) — design lint and Stop-gate are NOT running. Fix REPO_PATH.txt or re-run tooling/install.mjs.` } });
}

async function main() {
  if (process.env.TASTE_GATE === 'off') return exit0();

  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return exit0(); }
  const file = input?.tool_input?.file_path;
  if (!file) return exit0();

  let engine;
  try { engine = await import(pathToFileURL(join(TASTE.path, 'tooling', 'design-lint.mjs')).href); }
  catch { return repoWarn(input.session_id); }
  if (!engine.shouldLint(file)) return exit0();

  let findings = [];
  try {
    // Recorded even when clean, so the Stop-gate re-lints it.
    const entry = addFile(REPO, input, engine.UI_EXT);
    findings = engine.lintFile(file, { repo: TASTE.path, project: REPO, houseTokens: hasHouseTokens(REPO, TASTE.path) || null, baseline: entry.before });
  } catch { return exit0(); }
  if (!findings.length) return exit0();

  const e = engine.errorCount(findings), w = engine.warnCount(findings);
  let rel; try { rel = relative(REPO, file) || file; } catch { rel = file; }
  const body = findings.map((f) => `  ${f.level === 'error' ? '✗' : '·'} L${f.line} ${f.rule} — ${f.message}`).join('\n');
  const tail = e
    ? `Fix the ✗ errors before calling this done — the Stop-gate re-lints and will block otherwise. The reasons are in the web-design-taste skill's references/anti-patterns.md. If the brief deliberately wants one, say so out loud.`
    : `Warnings are advisory — apply the ones that fit.`;
  const additionalContext = `design-lint · ${rel} · ${e} error(s), ${w} warning(s)\n${body}\n${tail}`;

  emit({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext } });
}

main().catch(() => exit0());
