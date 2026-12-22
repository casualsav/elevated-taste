#!/usr/bin/env node
/**
 * Stop hook: blocks "done" while a UI file touched this session has unresolved errors.
 * Files count from every session in the project, because a sub-agent writes under its own
 * session_id and never fires Stop (lib/scope.mjs).
 *
 * TASTE_GATE=off disables the gate; TASTE_RESPONSIVE=off skips only the 375px check.
 * An internal error allows the stop; a missing Chromium skips only the two checks that render.
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  readScope, writeScope, sessionFiles, maxEdits, wroteWhole, hadUiBefore,
  getBlocks, setBlocks, getFlag, setFlag, getTotalBlocks, bumpTotalBlocks,
} from './lib/scope.mjs';
import { checkResponsive } from './lib/responsive-check.mjs';
import { captureShots } from './lib/screenshot.mjs';
import { hasHouseTokens, pluginHookShadowed, tasteRepo } from './lib/taste-repo.mjs';

if (pluginHookShadowed('stop-gate.mjs')) process.exit(0);

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = process.env.CLAUDE_PROJECT_DIR || resolve(HERE, '..', '..');
const TASTE = tasteRepo(REPO);
const CAP = 3; // consecutive blocks per sid before giving up
const HARD_CAP = 6; // total blocks per sid, never reset
const BUILD_SCALE = 2; // UI files touched in a session that make it a build, not a spot-fix
const EDIT_HEAVY = 4;  // edits to one file that also make it a build: a rewrite done through Edit

// The `layout:` vocabulary of tooling/distill-prompt.md. Not parsed from there: a parse failure
// would silently disable this check.
const ARCHETYPES = [
  'split-hero', 'center-stack', 'full-bleed', 'bento', 'dense-grid', 'editorial-columns',
  'content-grid', 'app-shell', 'catalog', 'canvas-immersive', 'os-metaphor', 'collage',
  'text-only', 'scroll-theater',
];

/**
 * `donors` holds source specs, e.g. ["ramp:color,radius", "linear:motion"]; a bare slug donates
 * every field, motion included.
 */
function checkLockCoverage(repo) {
  const lockPath = join(repo, 'taste.lock.json');
  let lock;
  try { lock = JSON.parse(readFileSync(lockPath, 'utf8')); } catch { return { ok: false, lockPath, reason: 'no `taste.lock.json` in the project root — the donor mix was never locked in. Run `tooling/exemplar-preset.mjs --name <slug> --out . <donor1>:<fields> <donor2>:<fields>` (or `/compose <brief>`) before finishing.' }; }
  const donors = Array.isArray(lock.donors) ? lock.donors : [];
  const slugs = new Set(donors.map((d) => String(d).split(':')[0]));
  if (slugs.size < 2) {
    return { ok: false, lockPath, reason: `taste.lock.json names ${slugs.size} distinct donor(s) (${[...slugs].join(', ') || 'none'}) — pick at least 2 different exemplars across the layers (palette/type/motion/layout/imagery) instead of one exemplar for everything.` };
  }
  const motionCovered = donors.some((d) => {
    const fieldStr = String(d).split(':')[1];
    return !fieldStr || fieldStr.split(',').includes('motion');
  });
  const hasWaiver = typeof lock.motionWaiver === 'string' && lock.motionWaiver.trim().length > 0;
  if (!motionCovered && !hasWaiver) {
    return { ok: false, lockPath, reason: 'no donor in taste.lock.json covers `motion`, and there is no `motionWaiver`. Either add a motion donor, or add `"motionWaiver": "<one-line reason>"` to the lock if this build deliberately ships with none.' };
  }
  const hasLayoutWaiver = typeof lock.layoutWaiver === 'string' && lock.layoutWaiver.trim().length > 0;
  if (!hasLayoutWaiver) {
    const archetype = lock.layout && lock.layout.archetype;
    if (!archetype) {
      return { ok: false, lockPath, reason: 'taste.lock.json has no `layout.archetype` set, and there is no `layoutWaiver`. Run `node tooling/build-sheet.mjs --brief "<brief>" --out .` to pick a donor + archetype together, or `node tooling/exemplar-preset.mjs --layout <archetype> --layout-donor <slug> --out .` to set one directly — or add `"layoutWaiver": "<one-line reason>"` if this build deliberately has none.' };
    }
    if (!ARCHETYPES.includes(archetype)) {
      return { ok: false, lockPath, reason: `taste.lock.json's \`layout.archetype\` ("${archetype}") is not one of the controlled archetypes (${ARCHETYPES.join(', ')}). Fix it via \`node tooling/build-sheet.mjs --brief "<brief>" --out .\` or \`node tooling/exemplar-preset.mjs --layout <archetype> --layout-donor <slug> --out .\`, or add \`"layoutWaiver": "<one-line reason>"\` if intentional.` };
    }
  }
  return { ok: true };
}

/**
 * taste.lock.json is self-attested, so check that the shipped files reference at least one of the
 * locked tokens. A parse or read error passes.
 */
function checkLockUsed(repo, files) {
  try {
    const lockPath = join(repo, 'taste.lock.json');
    const cssPath = join(repo, 'taste.tokens.css');
    if (!existsSync(lockPath) || !existsSync(cssPath)) return { ok: true };
    const css = readFileSync(cssPath, 'utf8');
    const names = new Set();
    for (const m of css.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)) names.add(m[1]);
    if (!names.size) return { ok: true };
    for (const f of files) {
      let text;
      try { text = readFileSync(f, 'utf8'); } catch { continue; }
      for (const m of text.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)) {
        if (names.has(m[1])) return { ok: true };
      }
    }
    return {
      ok: false, lockPath,
      reason: 'the mix was locked but none of its tokens are referenced in the shipped files — apply the preset (link `taste.tokens.css`) or re-lock honestly.',
    };
  } catch { return { ok: true }; }
}

const allow = () => process.exit(0);
const block = (reason) => { process.stdout.write(JSON.stringify({ decision: 'block', reason })); process.exit(0); };
const note = (additionalContext) => { process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'Stop', additionalContext } })); process.exit(0); };

const RUBRIC = [
  'Then self-confirm the smoke-test rubric before declaring done:',
  '  [ ] Right corpus loaded (production by default; expressive only for marketing/brand).',
  '  [ ] Tokens reused from /tokens — no hard-coded color/space/type magic numbers.',
  '  [ ] ≥2 distinct donor exemplars locked in (taste.lock.json), motion covered or waived, layout archetype set or waived, tokens actually referenced.',
  '  [ ] Named the exemplar(s) / principle(s) you drew from.',
  '  [ ] Not the generic template (oversized hero + vague headline + 3 feature cards + soft gradient + fake dashboard).',
  '  [ ] Visual pass done — LOOKED at the desktop + mobile screenshots and judged them against the corpus, not just passed the lint.',
  'For a deeper pass, run the design-critic subagent. If the brief deliberately wants a flagged pattern, say so and set TASTE_GATE=off to proceed (or TASTE_RESPONSIVE=off to skip only the 375px mobile-overflow check).',
].join('\n');

async function main() {
  if (process.env.TASTE_GATE === 'off') return allow();

  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return allow(); }
  const sid = input.session_id;

  const scope = readScope(REPO);

  // Before the empty-scope allow below: with no engine the post-write lint tracked no files, so the
  // scope is empty and the stop would pass without a word.
  if (!TASTE.resolved && (TASTE.staleMarker || TASTE.path !== REPO)) {
    if (!getFlag(scope, sid, 'repoUnresolvedNoted')) {
      writeScope(REPO, setFlag(scope, sid, 'repoUnresolvedNoted'));
      const tgt = TASTE.staleMarker || TASTE.path;
      return note(`web-design-taste hooks are installed but the taste repo could not be resolved (REPO_PATH.txt → ${tgt} is stale) — design lint and Stop-gate are NOT running. Fix REPO_PATH.txt or re-run tooling/install.mjs.`);
    }
    return allow();
  }

  // A sibling repo's UI is out of scope: the lock and tokens this gate asks for live in REPO, so
  // blocking on that file could never be satisfied.
  const scoped = { ...scope, entries: (scope.entries || []).filter((e) => !relative(REPO, e.file).startsWith('..')) };
  const files = sessionFiles(scoped).filter((f) => existsSync(f));
  if (!files.length) return allow();

  let engine;
  try { engine = await import(pathToFileURL(join(TASTE.path, 'tooling', 'design-lint.mjs')).href); }
  catch { return allow(); }

  const adopted = hasHouseTokens(REPO, TASTE.path);
  const entries = new Map(scoped.entries.map((e) => [e.file, e]));
  const failing = [];
  for (const file of files) {
    if (!engine.shouldLint(file)) continue;
    let findings = [];
    try {
      findings = engine.lintFile(file, { repo: TASTE.path, project: REPO, houseTokens: adopted || null, baseline: entries.get(file).before });
    } catch { continue; }
    const errs = findings.filter((f) => f.level === 'error');
    if (errs.length) failing.push({ file, errs });
  }

  const buildScale = files.length >= BUILD_SCALE || wroteWhole(scoped) || maxEdits(scoped) >= EDIT_HEAVY;

  if (buildScale && (adopted || !hadUiBefore(scoped))) {
    let lockCheck;
    try { lockCheck = checkLockCoverage(REPO); } catch { lockCheck = { ok: true }; }
    if (!lockCheck.ok) {
      failing.push({
        file: lockCheck.lockPath,
        errs: [{ level: 'error', rule: 'lock-coverage', line: 0, message: lockCheck.reason }],
      });
    }
    if (lockCheck.ok) {
      const used = checkLockUsed(REPO, files);
      if (!used.ok) {
        failing.push({
          file: used.lockPath,
          errs: [{ level: 'error', rule: 'lock-unused', line: 0, message: used.reason }],
        });
      }
    }
  }

  let respGap = null;
  if (process.env.TASTE_RESPONSIVE !== 'off') {
    let res;
    try { res = await checkResponsive(files, { repo: REPO, widths: [375] }); }
    catch { res = { ran: false, reason: 'error' }; }
    if (res?.ran && res.overflows?.length) {
      for (const o of res.overflows) {
        const err = {
          level: 'error', rule: 'mobile-overflow', line: o.width,
          message: `horizontal overflow at ${o.width}px — content is ${o.overshoot}px wider than the viewport (scrollWidth ${o.scrollW} > clientWidth ${o.clientW}); it smushes/clips on mobile`,
        };
        const hit = failing.find((f) => f.file === o.file);
        if (hit) hit.errs.push(err); else failing.push({ file: o.file, errs: [err] });
      }
    } else if (res && !res.ran && /no-playwright|no-chromium/.test(res.reason || '')
               && files.some((f) => /\.html?$/i.test(f))) {
      respGap = res.reason;
    }
  }

  if (!failing.length) {
    if (buildScale && !getFlag(scope, sid, 'visualNoted') && getTotalBlocks(scope, sid) < HARD_CAP) {
      let shot = null;
      try { shot = await captureShots(files, { repo: REPO }); }
      catch { shot = { ran: false }; }
      if (shot?.ran && shot.shots?.length) {
        writeScope(REPO, bumpTotalBlocks(setBlocks(setFlag(scope, sid, 'visualNoted'), sid, 0), sid));
        const corpus = 'production';
        const paths = shot.shots.map((s) => s.path).join('\n');
        return block(
          `Visual pass required before done: Read these screenshots (the Read tool renders images) and judge them against corpus/${corpus}/principles.md + anti-patterns — generic-template tells, cramped spacing, missing motion cues, contrast. Fix what you see or state that it passes; for a deeper pass invoke the design-critic subagent with these paths.\n${paths}`
        );
      }
      if (!respGap && shot && !shot.ran && /no-playwright|no-chromium/.test(shot.reason || '')) {
        respGap = shot.reason;
      }
    }
    if (respGap && !getFlag(scope, sid, 'respNoted')) {
      writeScope(REPO, setBlocks(setFlag(scope, sid, 'respNoted'), sid, 0));
      return note(`design Stop-gate: 375px mobile-overflow / visual check skipped (${respGap}) — HTML was edited but Chromium isn't available to render it. Run \`npx playwright install chromium\` to auto-check, or verify a 375px width and eyeball the result manually before shipping.`);
    }
    if (getBlocks(scope, sid) || getFlag(scope, sid, 'gaveUp')) {
      writeScope(REPO, setFlag(setBlocks(scope, sid, 0), sid, 'gaveUp', false));
    }
    return allow();
  }

  // Sticky until a clean stop: resetting the count alone would block every later turn-end again on
  // findings the session will not fix.
  if (getFlag(scope, sid, 'gaveUp')) return allow();
  if (getTotalBlocks(scope, sid) >= HARD_CAP) return allow();

  const blocks = getBlocks(scope, sid) + 1;
  const total = failing.reduce((n, f) => n + f.errs.length, 0);

  if (blocks > CAP) {
    writeScope(REPO, setFlag(setBlocks(scope, sid, 0), sid, 'gaveUp'));
    return note(`design Stop-gate: ${total} issue(s) remain after ${CAP} rounds — allowing stop, but the UI is not clean. Review manually or run the design-critic. (${failing.map((f) => relative(REPO, f.file)).join(', ')})`);
  }

  writeScope(REPO, bumpTotalBlocks(setBlocks(scope, sid, blocks), sid));
  const detail = failing.map(({ file, errs }) => {
    let rel; try { rel = relative(REPO, file) || file; } catch { rel = file; }
    return [rel, ...errs.map((e) => `  ✗ L${e.line} ${e.rule} — ${e.message}`)].join('\n');
  }).join('\n');

  block(
    `Design Stop-gate — not done yet. ${total} issue(s) remain in UI file(s) you edited this session:\n\n${detail}\n\n` +
    `Fix every ✗${adopted ? ' — use var(--token) names (see the web-design-taste skill\'s references/anti-patterns.md and /tokens)' : ' (see the web-design-taste skill\'s references/anti-patterns.md)'}; for mobile-overflow, make the section reflow at 375px (clamp(), flex-wrap, restack to one column) so it doesn't clip. Then finish.\n${RUBRIC}`
  );
}

main().catch(() => allow());
