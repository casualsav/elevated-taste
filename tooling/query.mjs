#!/usr/bin/env node
/**
 * Scored retrieval over corpus/index.json: a shortlist instead of reading the whole index.
 * Importing it has no side effects; build-sheet.mjs reuses the scoring.
 *
 * node tooling/query.mjs --brief "dark saas dashboard with data tables" \
 *   [--corpus production|expressive|both] [--direction minimalist] \
 *   [--when dashboard,pricing] [--tags dark,saas] [--layout app-shell,dense-grid] \
 *   [--top 6] [--patterns] [--json]
 * node query.mjs --repo /path/to/taste --brief "…"   # installed skill copy
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SURFACE_FOR } from './coverage.mjs';
import { parseColor } from './design-lint.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (!t.startsWith('--')) continue;
    const key = t.slice(2);
    const next = argv[i + 1];
    if (key === 'patterns' || key === 'json') { a[key] = true; continue; }
    a[key] = next; i++;
  }
  return a;
}
const list = (v) => (v ? String(v).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean) : []);

function resolveRepo(args) {
  if (args.repo) return args.repo;
  const marker = join(HERE, 'REPO_PATH.txt');
  if (existsSync(marker)) return readFileSync(marker, 'utf8').trim();
  return join(HERE, '..');
}

// "dark" and "light" are not stopwords: they are real tags.
export const STOP = new Set('a an and or the of to for with in on at by from into as is are be this that these those your you our their it its my we us site page app build design ui ux using use want need make more most very some any all it a i new'.split(/\s+/));
// Joined before "in" and "up" fall to STOP: "sign in page" would reduce to "sign".
const PHRASES = [[/\b(sign|log)[\s-]+in\b/g, 'signin'], [/\b(sign)[\s-]+up\b/g, 'signup']];
export const tokenizeBrief = (brief) => PHRASES
  .reduce((s, [re, to]) => s.replace(re, to), String(brief || '').toLowerCase())
  .replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)
  .filter((t) => t.length > 1 && !STOP.has(t));

export const has = (arr, v) => (arr || []).some((x) => String(x).toLowerCase() === v);
export const A11Y_RISK = ['tap-targets-risky', 'focus-visible-missing'];

// Plain words → the `when_to_use` vocabulary. Keys are single brief tokens.
export const WHEN_SYNONYMS = {
  auth: ['auth'], login: ['auth'], signin: ['auth'], 'sign-in': ['auth'], signup: ['auth'], 'sign-up': ['auth'], password: ['auth'], sso: ['auth'],
  table: ['data-table'], tables: ['data-table'], 'data-table': ['data-table'], grid: ['data-table'], spreadsheet: ['data-table'], rows: ['data-table'],
  dashboard: ['dashboard'], dashboards: ['dashboard'], analytics: ['dashboard'], kpi: ['dashboard'], kpis: ['dashboard'], metrics: ['dashboard'], charts: ['dashboard'], admin: ['dashboard', 'data-table'],
  settings: ['settings'], preferences: ['settings'], toggles: ['settings', 'forms'], account: ['settings'],
  users: ['data-table', 'settings'], members: ['data-table', 'settings'], roles: ['data-table', 'settings'], permissions: ['settings'], invites: ['settings'],
  form: ['forms'], forms: ['forms'], validation: ['forms'], fields: ['forms'], inputs: ['forms'], survey: ['forms'], 'multi-step': ['forms', 'onboarding'],
  checkout: ['checkout'], cart: ['checkout', 'ecommerce'], payment: ['checkout'], payments: ['checkout'],
  onboarding: ['onboarding'], 'first-run': ['onboarding'], welcome: ['onboarding'], setup: ['onboarding'], checklist: ['onboarding'],
  empty: ['empty-state'], 'empty-state': ['empty-state'], 'zero-state': ['empty-state'],
  docs: ['docs'], documentation: ['docs'], api: ['docs'], reference: ['docs'], guide: ['docs'], guides: ['docs'],
  pricing: ['pricing'], plans: ['pricing'], tiers: ['pricing'],
  changelog: ['changelog'], release: ['changelog'], releases: ['changelog'],
  blog: ['blog'], articles: ['blog', 'editorial'], article: ['editorial', 'blog'], posts: ['blog'],
  magazine: ['editorial'], editorial: ['editorial'], 'long-read': ['editorial'], longread: ['editorial'], journalism: ['editorial'],
  shop: ['ecommerce'], store: ['ecommerce'], storefront: ['ecommerce'], ecommerce: ['ecommerce'], 'e-commerce': ['ecommerce'], product: [],
  portfolio: ['portfolio'], studio: ['portfolio', 'agency'], agency: ['agency'],
  landing: ['landing'], homepage: ['landing'], waitlist: ['landing'], marketing: ['product-marketing'], hero: ['hero'], footer: ['footer'], nav: ['navigation'], navigation: ['navigation'],
};
// Brief words that name a tag under another word, mostly the trade a page is for.
const TRADES = [
  [['developer', 'developer-tool', 'dev-tool', 'developer-tools', 'devtools'], 'developer dev'],
  [['beauty', 'skincare'], 'beauty skincare cosmetics makeup perfume perfumes fragrance fragrances cologne scent'],
  [['food', 'restaurant'], 'food restaurant bakery cafe coffee catering recipe recipes bar'],
  [['hospitality', 'hotel', 'travel'], 'hotel travel resort trip trips vacation'],
  [['fitness', 'wellness', 'health'], 'fitness gym workout workouts yoga running wellness'],
  [['healthcare', 'health', 'clinic'], 'healthcare health medical doctor doctors clinic dentist dental therapy patients'],
  [['banking', 'fintech'], 'bank banking finance budget budgeting payroll invoices'],
  [['investing', 'fintech'], 'investing stocks trading portfolio-tracker'],
  [['crypto', 'web3', 'wallet'], 'crypto bitcoin wallet'],
  [['legal', 'law-firm'], 'legal law lawyer lawyers attorney'],
  [['education', 'courses'], 'education school course courses learning teachers students'],
  [['news', 'journalism', 'publication'], 'news newspaper newsletter'],
  [['retail', 'dtc'], 'fashion clothing apparel furniture'],
  [['gaming'], 'game games gaming'],
];
export const TAG_SYNONYMS = Object.fromEntries(TRADES.flatMap(([tags, names]) => names.split(' ').map((w) => [w, tags])));

// Words for "a screen inside an app" that do not name its job: the nearest thing to copy is a real
// app shell.
const APP_WORDS = new Map([
  ...'chat messages messaging conversation conversations inbox dm dms mailbox'.split(' ').map((w) => [w, ['messaging', 'navigation']]),
  ...'screen screens feed notifications profile calendar kanban editor player tracker tab tabs sidebar'.split(' ').map((w) => [w, ['navigation']]),
]);

export function inferWhen(briefTokens = []) {
  const named = [...new Set(briefTokens.flatMap((t) => WHEN_SYNONYMS[t] || []))];
  return named.length ? named : [...new Set(briefTokens.flatMap((t) => APP_WORDS.get(t) || []))];
}

// A brief naming one of these is a public page, whatever app words sit beside it ("landing page
// for a chat app").
const SITE_JOBS = ['landing', 'product-marketing', 'hero', 'feature-section', 'footer', 'pricing', 'portfolio', 'agency', 'brand-experience', 'hero-spectacle', 'editorial', 'blog', 'changelog'];

/** What a brief asks for: 'app' (a working screen), 'docs', 'site' (a public page), or null. */
export function briefSurface(briefTokens = [], jobs = inferWhen(briefTokens)) {
  if (jobs.some((w) => SITE_JOBS.includes(w))) return 'site';
  if (jobs.some((w) => SURFACE_FOR[w] === 'app')) return 'app';
  if (jobs.includes('docs')) return 'docs';
  return briefTokens.some((t) => APP_WORDS.has(t)) ? 'app' : null;
}

/** From the palette's page ground; null for a mid tone or an unreadable value. */
function ground(palette) {
  const c = parseColor(palette?.bg);
  if (!c) return null;
  const mean = (c.r + c.g + c.b) / 3;
  return mean < 80 ? 'dark' : mean > 175 ? 'light' : null;
}

const stem = (w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
const words = (s) => String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(stem);

// Matches whole words, so "form" does not match "platform". A trade word counts less for an app screen:
// a trade shapes a public page, the job shapes a dashboard. A risky a11y flag only breaks ties.
export function scoreEntry(entry, { wantWhen = [], wantDir = [], wantTags = [], wantLayout = [], briefTokens = [], inferredWhen } = {}) {
  const why = [];
  let s = 0;
  for (const w of wantWhen) if (has(entry.when_to_use, w)) { s += 3; why.push(`when:${w}`); }
  for (const l of wantLayout) if (has(entry.layout, l)) { s += 3; why.push(`layout:${l}`); }
  for (const d of wantDir) if (has(entry.directions, d)) { s += 2; why.push(`dir:${d}`); }
  for (const t of wantTags) if (has(entry.tags, t)) { s += 2; why.push(`tag:${t}`); }

  const implied = (inferredWhen ?? inferWhen(briefTokens)).filter((w) => !wantWhen.includes(w));
  const impliedHits = implied.filter((w) => has(entry.when_to_use, w));
  if (impliedHits.length) { s += 3 * impliedHits.length; why.push(`implies:${impliedHits.join('+')}`); }

  // Someone asking for an admin dashboard wants the dashboard, not the product's landing page.
  const surfaceHits = [...wantWhen, ...implied].filter((w) => SURFACE_FOR[w] && SURFACE_FOR[w] === entry.surface && has(entry.when_to_use, w));
  const wantsApp = briefSurface(briefTokens, [...wantWhen, ...implied]) === 'app';
  const appScreen = wantsApp && entry.surface === 'app';
  if (surfaceHits.length || appScreen) { s += 2; why.push(`surface:${entry.surface}`); }

  const labels = new Set([...(entry.tags || []), ...(entry.when_to_use || []), entry.slug || ''].flatMap((x) => [String(x).toLowerCase(), ...words(x)]));
  const tags = new Set((entry.tags || []).map((t) => String(t).toLowerCase()));
  const summary = new Set(words(entry.summary));
  const matched = new Set();
  const soft = new Set();
  for (const tok of briefTokens) {
    if (matched.has(tok) || soft.has(tok)) continue;
    if ((TAG_SYNONYMS[tok] || []).some((t) => tags.has(t))) { s += wantsApp ? 0.5 : 2; matched.add(tok); }
    else if (labels.has(tok) || labels.has(stem(tok))) { s += 1; matched.add(tok); }
    else if (summary.has(stem(tok))) { s += 0.5; soft.add(tok); }
  }
  const tone = ground(entry.palette);
  if (tone && briefTokens.includes(tone)) { s += 1; why.push(`ground:${tone}`); }
  if (matched.size) why.push(`brief:${[...matched].join('+')}`);
  if (soft.size) why.push(`summary:${[...soft].join('+')}`);

  const risks = (entry.a11y || []).filter((f) => A11Y_RISK.includes(f));
  if (s > 0 && risks.length) { s = Math.max(s - 0.5, 0.25); why.push(`-a11y:${risks.join('+')}`); }
  return { s, why, implied: impliedHits.length };
}

/** Ties go to the entry matching more implied categories, then the more specific one, then slug. */
export function rankEntries(items, { corpus = 'production', ...scoreOpts } = {}) {
  const inCorpus = (e) => corpus === 'both' || e.corpus === corpus;
  return items.filter(inCorpus).map((e) => ({ e, ...scoreEntry(e, scoreOpts) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || b.implied - a.implied
      || (a.e.when_to_use || []).length - (b.e.when_to_use || []).length
      || a.e.slug.localeCompare(b.e.slug));
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] || '').href;
if (isMain) {
  const args = parseArgs(process.argv.slice(2));

  const REPO = resolveRepo(args);
  const indexPath = join(REPO, 'corpus', 'index.json');
  if (!existsSync(indexPath)) {
    console.error(`query.mjs: cannot find ${indexPath} (pass --repo <taste-repo-path>)`);
    process.exit(1);
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));

  const corpus = (args.corpus || 'production').toLowerCase();
  const wantWhen = list(args.when);
  const wantDir = list(args.direction);
  const wantTags = list(args.tags);
  const wantLayout = list(args.layout);
  const top = Math.max(1, parseInt(args.top, 10) || 6);
  const patternsOnly = !!args.patterns;
  const briefTokens = tokenizeBrief(args.brief);

  const scoreOpts = { wantWhen, wantDir, wantTags, wantLayout, briefTokens };
  const rank = (items) => rankEntries(items, { corpus, ...scoreOpts });

  const rankedEx = rank(index.exemplars);
  const rankedPat = rank(index.patterns);

  if (args.json) {
    const exOut = rankedEx.slice(0, top).map(({ e, s, why }) => ({
      slug: e.slug, corpus: e.corpus, score: s, why,
      palette: e.palette || null,
      motion: e.motion?.techniques || [],
      layout: e.layout || [],
      patterns: e.patterns || [],
      path: `corpus/${e.corpus}/exemplars/${e.slug}.md`,
    }));
    const patOut = rankedPat.slice(0, 8).map(({ e, s, why }) => ({
      slug: e.slug, corpus: e.corpus, score: s, why, safety: e.safety,
      summary: e.summary,
      requires_tokens: (e.requires || []).length,
      hasRecipe: !!e.hasRecipe, hasJs: !!e.hasJs,
      path: `corpus/${e.corpus}/patterns/${e.slug}.md`,
    }));
    console.log(JSON.stringify(patternsOnly ? { patterns: patOut } : { exemplars: exOut, patterns: patOut }, null, 2));
    process.exit(0);
  }

  const out = [];
  if (!patternsOnly) {
    out.push(`# EXEMPLARS  (brief: "${args.brief || ''}" · corpus:${corpus}${wantDir.length ? ` · dir:${wantDir.join(',')}` : ''})`);
    if (!rankedEx.length) out.push('  (no exemplar scored > 0 — widen --brief/--tags or try --corpus both)');
    for (const { e, s, why } of rankedEx.slice(0, top)) {
      const p = e.palette || {};
      const pal = [p.bg && `bg ${p.bg}`, p.fg && `fg ${p.fg}`, p.accent && `accent ${p.accent}`].filter(Boolean).join(' · ') || '—';
      const mot = (e.motion?.techniques || []).join(', ') || '—';
      out.push(`\n▸ ${e.slug} [${e.corpus}]  score ${s}`);
      out.push(`  why: ${why.join(' ')}`);
      out.push(`  palette: ${pal}`);
      out.push(`  motion: ${mot}`);
      out.push(`  layout: ${(e.layout || []).join(', ') || '—'}`);
      out.push(`  patterns: ${(e.patterns || []).join(', ') || '—'}`);
      out.push(`  read: corpus/${e.corpus}/exemplars/${e.slug}.md`);
    }
  }

  out.push(`\n# PATTERNS`);
  if (!rankedPat.length) out.push('  (no pattern scored > 0)');
  for (const { e, s } of rankedPat.slice(0, 8)) {
    const flags = [e.hasRecipe && 'recipe', e.hasJs && 'js'].filter(Boolean).join('/') || 'no-recipe';
    out.push(`\n▸ ${e.slug} [${e.safety || '?'}]  score ${s} · ${(e.requires || []).length} tokens · ${flags}`);
    out.push(`  ${e.summary || ''}`);
    out.push(`  read: corpus/${e.corpus}/patterns/${e.slug}.md`);
  }

  out.push(`\n— pick a donor per layer (palette/type/motion/layout/imagery); reuse one donor across at most 2 layers.`);

  const lines = out.join('\n').split('\n');
  console.log((lines.length > 120 ? lines.slice(0, 119).concat('  … (truncated — narrow the query or use --json)') : lines).join('\n'));
}
