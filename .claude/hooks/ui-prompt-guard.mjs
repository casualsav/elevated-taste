#!/usr/bin/env node
/**
 * UserPromptSubmit hook: on a UI prompt, injects the taste rules and a reminder to load the skill.
 * The full text comes once per session, later UI prompts get one line. Never blocks.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getFlag, readScope, setFlag, writeScope } from './lib/scope.mjs';
import { pluginHookShadowed, tasteRepo } from './lib/taste-repo.mjs';

if (pluginHookShadowed('ui-prompt-guard.mjs')) process.exit(0);

const HERE = dirname(fileURLToPath(import.meta.url));
const PROJECT = process.env.CLAUDE_PROJECT_DIR || resolve(HERE, '..', '..');
const exit0 = () => process.exit(0);

const STRONG = /\b(css|scss|sass|less|html|jsx|tsx|svelte|vue|astro|tailwind|front-?end|stylesheet|styling|restyle|nav ?bar|hero|landing\s*page|home\s*page|dashboard|web\s*page|web ?site|web app|ui|ux|component|responsive|favicon|design system|dark mode|light mode|modal|dropdown|tooltip|hero section)\b/i;
const POLISH = /\b(make (it|this|the [\w-]+) look|look (good|nicer|better|professional|polished|modern|premium|clean|sleek)|polished|premium|on-brand|aesthetics?|visually|prettier|more beautiful|good[- ]looking)\b/i;
// ambiguous words that only count alongside a web context (avoids "design the DB schema")
const AMBIG = /\b(designs?|redesigns?|style|theme|layout|typography|colou?r\s*(palette|scheme)|fonts?|spacing|buttons?|forms?|cards?|pricing|footer|header|sections?|page|brand)\b/i;
const WEBCTX = /\b(web|site|page|app|screen|ui|ux|css|html|jsx|tsx|front-?end|component|react|next(\.?js)?|vue|svelte|tailwind|browser|responsive|landing|marketing|dashboard|portfolio|blog|stylesheet)\b/i;
// The prompt names a web thing but asks for a known result, not a look (a mis-sized input, a dead
// handler). DESIGN below overrides it.
const MECHANICAL = /\b(wrong (size|width|height|colou?r|place|position)|too (big|small|wide|narrow|tall|short)|resiz(e|ed|ing)|mis-?align(ed|ment)?|overflow(ing|s|ed)?|off-?cent(er|re)|cut off|clipped|click handler|event handler|onclick|typos?|broken link|does(n't| not) (work|fire|submit|render)|stack trace)\b/i;
// Work on the taste machinery itself. DESIGN does not override it: such a prompt often quotes design
// requests ("must fire on 'redesign a page'").
const META = /(\bfrontmatter\b|\bwhen_to_use\b|SKILL\.md|CLAUDE\.md|plugin\.json|marketplace\.json|\bplugin manifest\b|prompt-?guard|stop-?gate|post-write-lint|design-lint|hooks?\.mjs|\btrigger (rule|wording|text)\b|\bover-?fir(e|es|ing)\b)/i;
// Includes POLISH, so a fix that also asks for taste ("resize it, and make the form look premium")
// still fires.
const DESIGN = /\b(re-?design|re-?style|re-?skin|re-?theme|new (page|landing|screen|section|component|site|layout)|design system|colou?r\s*(palette|scheme)|visual (overhaul|refresh|identity)|from scratch|greenfield|art direction)\b/i;

function isUi(p) {
  if (!p || p.includes('<task-notification>')) return false; // a background task ending is nobody's request
  if (META.test(p)) return false;
  if (MECHANICAL.test(p) && !DESIGN.test(p) && !POLISH.test(p)) return false;
  if (STRONG.test(p) || POLISH.test(p)) return true;
  if (AMBIG.test(p) && WEBCTX.test(p)) return true;
  return false;
}

const REMINDER = '[Web Design Taste — repo guardrail] UI work again: the rules given earlier in this session still apply (the `web-design-taste` skill, a donor per layer with motion, the locked mix, tokens, and the owner rules in taste/owner.md).';

const BASE_RULES = [
  '[Web Design Taste — repo guardrail] This looks like UI/frontend work. Before writing any HTML/CSS/JSX/markup or styles:',
  '• Load the `web-design-taste` skill (not offered in this session? read <taste-repo>/.claude/skills/web-design-taste/SKILL.md) and consult the corpus — do not invent from defaults.',
  '• Default to the `production` corpus; use `expressive` only for marketing/landing/brand work, and flag any spectacle technique that may hurt usability, performance, or accessibility.',
  '• Pick a DONOR EXEMPLAR PER LAYER — palette, type, motion, layout/section patterns, imagery — not one exemplar for everything. Reuse a donor across at most 2 layers; past that you are wholesale-cloning it, the exact thing this corpus exists to prevent.',
  '• Motion is a mandatory layer, not an optional one — it is the layer most often silently dropped. Check the shortlisted exemplars\' `motion` field and `references/motion-key.md` before deciding a build needs none; zero motion is a legitimate call but it must be a stated decision, not an omission.',
  '• Lock the mix: `node <taste-repo>/tooling/build-sheet.mjs --brief "<brief>" --out <project-dir>` is the default way to pick — it derives the donor pairing + layout archetype and writes `taste.lock.json` deterministically. For manual control, `exemplar-preset.mjs --name <slug> --layout <archetype> --layout-donor <slug> --out <project-dir> <donor1>:<fields> ...` writes the same lock by hand. The Stop-gate reads it to confirm ≥2 distinct donors, motion coverage, and a layout archetype (or explicit waivers) before letting you finish.',
  '• Never ship the generic template (oversized hero + vague headline + three feature cards + soft gradient + fake dashboard). Pull a specific, named exemplar or pattern instead.',
  '• Use the project\'s own tokens, or the house ones from /tokens where it has none — no hard-coded magic numbers for color, space, or type. A post-write design-lint and a Stop-gate check what you add.',
  '• State which exemplar(s) / principles you drew from.',
];

/** A resolution or read failure means an empty history. */
async function recentHistory() {
  try {
    const repo = tasteRepo(PROJECT).path;
    const mod = join(repo, 'tooling', 'recent-donors.mjs');
    const m = await import(pathToFileURL(mod).href);
    return m.readRecent();
  } catch {
    return [];
  }
}

/** The owner's rules (taste/owner.md) as one-liners. No file, no lines. */
function ownerRuleLines(md) {
  const rules = [];
  let inRules = false;
  for (const line of String(md || '').split('\n')) {
    if (/^##\s+/.test(line)) { inRules = /^##\s+Rules\b/i.test(line); continue; }
    const m = inRules && line.match(/^- \*\*(.+?)\*\*/);
    if (m) rules.push(m[1]);
  }
  if (!rules.length) return [];
  return [
    "• OWNER RULES (taste/owner.md) — the owner's own verdicts; they override corpus defaults inside their scope (read the file for scope), and say when you apply one:",
    ...rules.map((r, i) => `  ${i + 1}. ${r}`),
  ];
}

function ownerRules() {
  try {
    const repo = tasteRepo(PROJECT).path;
    return ownerRuleLines(readFileSync(join(repo, 'taste', 'owner.md'), 'utf8'));
  } catch {
    return [];
  }
}

const donorSlugs = (row) => (row.donors || []).map((d) => String(d).split(':')[0]);

/** Donors and layouts the recent builds used are off-limits, so builds do not all look the same. */
function hardConstraintLines(rows) {
  if (!rows.length) return [];
  const lines = [];
  const banned = [...new Set(rows.slice(-6).flatMap(donorSlugs))];
  if (banned.length) {
    lines.push(`• BANNED donors for this build (hard rule): ${banned.join(', ')} — choose different donors, except one the build sheet itself lists as back from the ban (few real screens exist for some app jobs).`);
  }
  const archetypes = [...new Set(rows.slice(-5).map((r) => r.layout).filter(Boolean))];
  if (archetypes.length) {
    lines.push(`• Recently used layout archetypes (hard rule) — pick a different one, unless this is an app screen whose job needs it (settings and dashboards live in an app-shell): ${archetypes.join(', ')}. split-hero is only eligible if it does not appear in this list.`);
  }
  return lines;
}

async function main() {
  if (process.env.TASTE_GATE === 'off') return exit0();
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return exit0(); }
  if (!isUi(input.prompt || '')) return exit0();
  const sid = input.session_id;
  const scope = readScope(PROJECT);
  const shown = !!sid && getFlag(scope, sid, 'rulesShown');
  if (sid && !shown) writeScope(PROJECT, setFlag(scope, sid, 'rulesShown'));
  const rules = shown ? [REMINDER] : [...BASE_RULES, ...ownerRules(), ...hardConstraintLines(await recentHistory())];
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: rules.join('\n').replaceAll('<taste-repo>', tasteRepo(PROJECT).path) },
  }));
  exit0();
}

main();
