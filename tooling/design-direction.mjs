#!/usr/bin/env node
/**
 * Prints complete design direction for a brief, for a builder that cannot open this repo: every value
 * and reason is in the text, and nothing is a path. Reads only; the recent-donors log is honoured, never
 * written.
 *
 * bin/design-direction --brief "website for a hostel: rooms, booking" --for site
 *
 * Only a public page is answered. `app`, `canvas` and a brief for a working tool print nothing: their
 * look comes from the app's own system.
 */
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { contrast, parseColor } from './design-lint.mjs';
import { openPair } from './lib/open-fonts.mjs';
import { ANY_PAGE, findTrade } from './lib/trades.mjs';
import { rankEntries, tokenizeBrief } from './query.mjs';
import { readRecent } from './recent-donors.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REFS = join(ROOT, '.claude', 'skills', 'web-design-taste', 'references');
const LIMIT = 15900;
const read = (...p) => readFileSync(join(...p), 'utf8');

const section = (md, title) => md.match(new RegExp(`^## ${title}[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'))?.[1] || '';

function bullets(text) {
  return text.split(/^- (?=\*\*)/m).slice(1).map((b) => {
    const m = b.replace(/\s+/g, ' ').match(/^\*\*(.+?)\*\*[\s:.-]*(.*)$/);
    return m && { label: m[1].replace(/[.:]$/, ''), text: m[2].replace(/^[—–]\s*/, '') };
  }).filter(Boolean);
}

// Sentences about how the page was measured say nothing to a builder.
const MEASURED = /\bframes?\b|_summary|architecture\.|has_static|has_blend|blend_glass|_pct|\bprofile\b|\bcaptured?\b|\bevidence\b|\bprobe\b|\bcorpus\b|\bexemplar|\.md\b|\brAF\b|srcset|prmRules|respectsReduced|IntersectionObservers? over|scroll listeners|\bthis build\b|\bthird-party\b|\bconfirmed by\b|non-signal|requestAnimationFrame|mousemove|(see|detail) below|build-generated|\bhashed\b|\d+ `?@keyframes|flexbox only|flex containers|flex-dominant/i;
const COUNTED = /\s*\([^()]*(\d[\d,]* (occurrences|elements|declarations|instances|nodes|rules|calls|of \d)|occurrences|×\d|\d×)[^()]*\)/gi;

function plain(text) {
  return text.replace(/\*\*/g, '').replace(COUNTED, '').replace(/\s*(→|See) `[^`]*`\.?/g, '')
    .replace(/(?<=\w)\*|\*(?=\w)/g, '').replace(/\s*[—–]\s*/g, (d) => (/\s/.test(d) ? ' - ' : '-')).replace(/\s+/g, ' ').trim();
}

function trim(text, max, drop = /$^/) {
  const kept = [];
  let size = 0;
  for (const s of plain(text).split(/(?<=[.!?][)"*]?)\s+(?=[A-Z"`*(])/)) {
    if (MEASURED.test(s) || drop.test(s)) continue;
    if (size + s.length > max && size > max * 0.4) break;
    if (s.length > max * 1.5) {
      kept.push(`${s.slice(0, max).replace(/[\s,;:(-]+\S*$/, '')}.`);
      break;
    }
    kept.push(s);
    size += s.length + 1;
  }
  return kept.join(' ');
}

function load(entry) {
  const md = read(ROOT, 'corpus', entry.corpus, 'exemplars', `${entry.slug}.md`);
  const tokensPath = join(ROOT, 'corpus', entry.corpus, 'tokens', `${entry.slug}.json`);
  const system = bullets(section(md, 'Design-system read'));
  return {
    entry,
    works: bullets(section(md, 'What works')),
    moves: bullets(section(md, 'Interaction & motion')),
    system: (re) => system.find((b) => re.test(b.label))?.text || '',
    tokens: existsSync(tokensPath) ? JSON.parse(read(tokensPath)) : {},
  };
}

const TOPIC = {
  palette: /colou?rs?\b|palette|ground|accent|\bink\b|hue|cream|tint/gi,
  type: /typeface|serif|display|tracking|letterform|weight|headline|leading|type scale/gi,
  layout: /grid|rail|column|section|fold|catalog|card|rows?\b|hairline|above the/gi,
  imagery: /photo\w*|imagery|images?\b|illustrat\w*|portrait|crop/gi,
};
const density = (b, topic) => (`${b.label} ${b.label} ${b.text}`.match(TOPIC[topic]) || []).length / Math.sqrt(b.text.length + 80);
const topicOf = (b) => Object.keys(TOPIC).map((t) => ({ t, d: density(b, t) })).sort((x, y) => y.d - x.d)[0].t;
// Moves that fight the direction's own rules: words over a picture, or a scene driven by the scrollbar.
const CLASHES = /overlay (display )?type|straddle|headline (sits|floats) (on|over)|scroll-progress|scroll-scrub|sticky wrapper|scrollytelling|webgl|canvas|overlaid text is|under white type/i;
const about = (donor, topic) => donor.works.filter((b) => !CLASHES.test(`${b.label} ${b.text}`) && density(b, topic) > 0.12 && topicOf(b) === topic)
  .sort((x, y) => density(y, topic) - density(x, topic));

const SIMPLE_MOTION = /Trigger:\*? *(in-view|hover|tap|load|focus|click)/i;
const HEAVY_MOTION = /marquee|cursor|parallax|video|autoplay|ticker|sticky|\bpin|fixed|zoom|sensing|loop|carousel|3d|drag/i;
const usableMotion = (d) => d.moves.filter((b) => SIMPLE_MOTION.test(b.text) && !HEAVY_MOTION.test(b.label)
  && !CLASHES.test(b.text) && !/spectacle-only/i.test(b.text) && !/reduced.motion/i.test(b.label));
/** The same brief always breaks a tie the same way, and different briefs break it differently. */
const seed = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** The top of a type scale, in px. */
const largest = (scale) => Math.max(0, ...[scale || []].flat().map((v) => parseFloat(v) * (/rem|em$/.test(v) ? 16 : 1)).filter(Boolean));

function chooseDonors(brief, trade, own) {
  const { exemplars, patterns } = JSON.parse(read(ROOT, 'corpus', 'index.json'));
  const tags = { ...trade.tags, ...(own ? { dark: 4, monospace: 2, 'motion-led': 1 } : {}) };
  // One HTML file cannot carry a 3D stage or a fake desktop, whatever the trade.
  const buildable = (e) => e.surface === 'site' && !(e.layout || []).every((l) => ['os-metaphor', 'app-shell', 'canvas-immersive'].includes(l));
  const pool = exemplars.filter(buildable);
  const match = new Map(rankEntries(pool, { corpus: 'both', briefTokens: tokenizeBrief(brief), inferredWhen: ['landing'] }).map((r) => [r.e.slug, r.s]));
  const ranked = pool.map((e) => {
    const fit = Object.entries(tags).reduce((n, [t, w]) => n + ((e.tags || []).includes(t) ? w : 0), 0);
    const against = (trade.avoid || []).filter((t) => (e.tags || []).includes(t)).length * 3;
    return { e, fit, s: fit - against + (match.get(e.slug) || 0) / 2 };
  }).sort((a, b) => b.s - a.s || seed(brief + a.e.slug) - seed(brief + b.e.slug));

  const recent = new Set(readRecent().slice(-6).flatMap((r) => (r.donors || []).map((d) => String(d).split(':')[0])));
  const fresh = ranked.filter((r) => !recent.has(r.e.slug));
  // A trade with two or three exemplars cannot lose them to the ban and still look like itself.
  const rested = fresh.filter((r) => r.fit >= 3).length >= 3 ? fresh : ranked;
  const donors = rested.slice(0, 14).map((r) => load(r.e));

  const used = new Map();
  const take = (ok) => {
    const d = donors.find((x) => (used.get(x) || 0) < 2 && ok(x)) || donors.find((x) => (used.get(x) || 0) < 2);
    used.set(d, (used.get(d) || 0) + 1);
    return d;
  };
  const picks = {};
  picks.palette = take((d) => d.tokens.color?.bg && d.tokens.color?.accent);
  picks.type = take((d) => openPair(d.tokens.type?.families) && largest(d.tokens.type.scale) >= 40);
  picks.layout = take((d) => d !== picks.palette && d.system(/layout/i));
  picks.imagery = take((d) => about(d, 'imagery').length);
  picks.motion = take((d) => usableMotion(d).length > 1 && d.system(/motion/i));
  return { picks, patterns: new Map(patterns.map((p) => [p.slug, p])) };
}

function oklch({ r, g, b }) {
  const [R, G, B] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459945 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const C = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(A, C);
  const hue = chroma < 0.003 ? 0 : (Math.atan2(C, A) * 180 / Math.PI + 360) % 360;
  return `${Math.round(L * 100)}% ${chroma.toFixed(3)} ${Math.round(hue)}`;
}

const source = (d) => d.entry.slug;
/** Shrinks the borrowed notes, never the rules or the gate, when a page would run past LIMIT. */
let room = 1;
const reasons = (list, max, drop) => list.map((b) => ({ label: plain(b.label), text: trim(b.text, max * room, drop) })).filter((b) => b.text)
  .map((b) => `- ${b.label}. ${b.text}`);
const itsName = (d) => new RegExp(`\\b${source(d)}\\b`, 'i');

function paletteLayer(d, trade) {
  const c = d.tokens.color;
  const roles = Object.entries({ bg: c.bg, surface: c.surface, fg: c.fg, muted: c.muted, accent: c.accent, ...c.roles })
    .map(([name, v]) => ({ name, v, rgb: parseColor(v) })).filter((x) => x.rgb && x.rgb.a === 1);
  const byColour = new Map();
  for (const x of roles) byColour.set(x.v.toLowerCase(), [...(byColour.get(x.v.toLowerCase()) || []), x]);
  const get = (n) => roles.find((x) => x.name === n)?.rgb;
  const ratio = (a, b) => contrast(a, b).toFixed(1);
  const [bg, fg, muted, accent] = ['bg', 'fg', 'muted', 'accent'].map(get);
  const notes = [bg && fg && `text on ground ${ratio(fg, bg)}:1`, bg && muted && `muted on ground ${ratio(muted, bg)}:1${contrast(muted, bg) < 4.5 ? ' (too low for words: darken it, or keep it for rules)' : ''}`];
  if (accent && bg && fg) {
    const label = contrast({ r: 255, g: 255, b: 255 }, accent) >= 4.5 ? 'near-white' : contrast(bg, accent) >= 4.5 ? 'the ground colour' : contrast(fg, accent) >= 4.5 ? 'the text colour' : 'a much darker shade of the accent itself';
    notes.push(`accent on ground ${ratio(accent, bg)}:1`, `button words on the accent: ${label}`);
  }
  return [
    `## Palette (structure from ${source(d)})`,
    `Start from the subject, not from this list. Write down five real colours from ${trade.sample}. Use what you know of the actual town and business in the brief. Keep two or three of them plus one neutral ramp, and be able to say in one line why each is there. If the answer comes out as cream, terracotta and brown, look again: that is every such page, and it is right only when the photographs are that warm.`,
    'Then give your colours the jobs, lightness and strength of these. Keep L and C near these numbers and change the hue:',
    ...[...byColour.values()].slice(0, 8).map((same) => ({ ...same[0], name: same.map((x) => x.name).join(', ') })).map((x) => `- ${x.name}: ${x.v} = oklch(${oklch(x.rgb)})${/^#(000|fff|000000|ffffff)$/i.test(x.v) ? ' (pure: soften it a little)' : ''}`),
    `Checked pairs: ${notes.filter(Boolean).join('; ')}. Keep every text pair at 4.5:1 or better after you change hues.`,
    ...reasons([{ label: 'How the colours are used', text: d.system(/colou?r/i) }], 420),
    ...reasons(about(d, 'palette').slice(0, 3), 340),
  ];
}

function typeLayer(d, own) {
  const pair = openPair(d.tokens.type?.families) || openPair(['Bricolage Grotesque (display)', 'Hanken Grotesk (body)']);
  const swap = (text) => pair.all.reduce((t, f) => (f.face && f.face !== f.open ? t.replaceAll(f.face, f.open) : t), text);
  const names = (f) => (f.face.toLowerCase() === f.open.toLowerCase() ? `${f.open} (the source's own face)` : `${f.open} (open stand-in for ${f.face})`);
  const t = d.tokens.type || {};
  const values = [t.scale && `sizes ${t.scale.join(', ')}`, t.leading && `line heights ${t.leading.join(', ')}`, t.weights && `weights ${t.weights.join(', ')}`,
    t.tracking && `tracking ${Array.isArray(t.tracking) ? t.tracking.join(', ') : Object.entries(t.tracking).map(([k, v]) => `${k} ${v}`).join(', ')}`].filter(Boolean);
  return [
    `## Type (from ${source(d)})`,
    ...(own ? ['- Display: Space Grotesk. Text: Space Grotesk at text sizes, with JetBrains Mono for labels and data. This is the owner\'s own rule for their pages; take only the sizes and spacing below from the source.']
      : [`- Display: ${names(pair.display)}`, `- Text: ${names(pair.text)}`, 'Both are on Google Fonts. Load only the weights you use, and give each a fallback of the same width.']),
    `- Values: ${plain(values.join('; '))}.`,
    ...(own ? [] : reasons([{ label: 'How it is set', text: swap(d.system(/type/i)) }], 560)),
    ...(own ? [] : reasons(about(d, 'type').slice(0, 3).map((b) => ({ label: swap(b.label), text: swap(b.text) })), 330)),
    'On a phone the largest size is about half the desktop one, set with clamp(); body stays 16px or more and nothing is under 12px, whatever the source did; a headline runs to two lines, three at most.',
  ];
}

const SHAPES = {
  'split-hero': 'an uneven two-part opening that stacks on a phone, picture first', 'full-bleed': 'edge-to-edge pictures and colour bands, with text in a narrow column between them',
  'center-stack': 'one centred column, broken by wider bands', 'content-grid': 'a plain column grid of unequal cells, one column on a phone',
  catalog: 'a stack of shelves: a full-width picture, then sideways rails and ruled grids of real items', 'dense-grid': 'a tight grid of many small real items, two across on a phone',
  bento: 'tiles of clearly unequal size, no empty cells', 'editorial-columns': 'set like a printed page: narrow text columns, hanging labels, ruled rows',
  collage: 'overlapping, unequal pictures around short text', 'scroll-theater': 'full-height scenes, one idea in each', 'text-only': 'type and rules, almost no pictures',
};

function layoutLayer(d, trade, brief, patterns) {
  const shape = (d.entry.layout || []).find((l) => SHAPES[l]) || 'content-grid';
  const space = d.tokens.space || {};
  const out = [
    `## Layout (from ${source(d)})`,
    `Shape: ${shape}, meaning ${SHAPES[shape]}.`,
    `- Spacing: ${space.base ? `base ${space.base}; ` : ''}steps ${(space.scale || []).join(', ')}. Radii: ${(d.tokens.radius || []).join(', ')}. Use one corner rule for the whole page.`,
    ...reasons([{ label: 'Rhythm', text: d.system(/spacing/i) }, { label: 'Structure', text: d.system(/layout/i) }], 380, itsName(d)),
    ...reasons(about(d, 'layout').slice(0, 1), 330),
    '',
    `### Sections, in this order, for ${trade.id}`,
    'Anything the brief names gets its own section or a clear place in one of these. Leave out a section you have no true content for; never invent prices, reviews, awards or phone numbers. The "Build" notes describe the original on a wide screen: on a phone each becomes one column or one sideways rail, and the header one row.',
  ];
  const usable = (slug) => patterns.get(slug)?.safety === 'production-safe';
  trade.sections.forEach(([name, holds, slugs], i) => {
    const options = slugs.filter(usable);
    const p = patterns.get(options[seed(brief) % (options.length || 1)]);
    const how = p ? trim(section(read(ROOT, 'corpus', p.corpus, 'patterns', `${p.slug}.md`), 'What it is'), 400 * room) : '';
    out.push(`${i + 1}. **${name}**: ${holds}.${how ? ` Build: ${how}` : ''}`);
  });
  return out;
}

function imageryLayer(d, trade) {
  const respect = about(d, 'imagery').slice(0, 3);
  return [
    `## Imagery (from ${source(d)})`,
    `- Look for, by name of the place or thing: ${trade.photos}.`,
    '- The opening picture is 60 to 78svh tall on a phone, edge to edge, object-fit cover with a chosen object-position, and stops short of the fold so the next line of text shows.',
    '- No words over it. If words must sit on a picture, put them only on its naturally dark, quiet area and check 4.5:1 there.',
    '- Tie every picture to the palette: pick ones that already share its light, then one CSS filter for all (for example saturate(.9) contrast(1.04)), plus a thin tint of your ground colour. Set width, height and aspect-ratio on each so nothing jumps.',
    '- Fewer and larger beats many and small. A missing picture becomes a block of palette colour with type on it, never a grey box or an emoji.',
    ...reasons(respect, 330),
  ];
}

function motionLayer(d) {
  const house = section(read(REFS, 'motion-key.md'), 'House motion params');
  const curves = [...house.matchAll(/`(cubic-bezier\([^`]+\))` — \*{0,2}([^*,\n]+)/g)].slice(0, 3).map((m) => `${m[1]} (${m[2].trim()})`);
  const line = (name) => bullets(house).find((b) => b.label.startsWith(name))?.text || '';
  const theirs = usableMotion(d).slice(0, 2);
  return [
    `## Motion (from ${source(d)})`,
    `- Times: ${plain(line('Durations'))}`,
    `- Curves: ${curves.join('; ')}. Never bare ease, ease-in-out or linear, even where the source below does.`,
    '- Stagger siblings by 60 to 90ms, six at most. Rise 12 to 24px with opacity. Animate only transform and opacity.',
    '- Trigger with one inline IntersectionObserver, once per element. The page is complete and readable with no script: hide things for a reveal only after the script has run. No scroll event listeners.',
    '- Under prefers-reduced-motion: reduce, everything is in its final place at once; state changes happen without easing.',
    ...reasons([{ label: 'How it should feel', text: d.system(/motion/i) }], 330, HEAVY_MOTION),
    ...reasons(theirs.map((b) => ({ ...b, text: b.text.replace(/\*(Trigger|Mechanism|Reads as|Transfers to|Safety):\*/g, '$1:').replace(/(Transfers to|Safety):.*$/, '') })), 330).filter((l) => l.length > 160),
  ];
}

function gate() {
  const md = read(REFS, 'anti-patterns.md');
  const template = md.match(/^> (.+)$/m)[1].replace(/`/g, '');
  const better = md.match(/\*\*Better move:\*\* (.+?) Each of these/)[1];
  const checks = [...section(md, 'Quick gate').matchAll(/^\d+\. (.+)$/gm)].map((m) => m[1]).filter((c) => !/shadcn/.test(c));
  // The gate names the dashes it bans, so it must not go through the dash cleaner.
  const flat = (s) => s.replace(/\*\*/g, '').replace(/§0 /, '').replace(/`/g, '');
  return [
    '## The gate: check the page against this before you hand it over',
    `If it looks like this, start again: ${plain(template)}`,
    `Instead: ${plain(better)}`,
    ...checks.map((c, i) => `${i + 1}. ${flat(c)}`),
    `${checks.length + 1}. Icons: only simple line SVGs with one stroke width, or none. No emoji.`,
    `${checks.length + 2}. Works at 375px wide with no sideways scroll; every tap target is 44px or more; keyboard focus is visible; one accent, one corner rule, one main action.`,
  ];
}

const OWN_PAGE = /\bmy (own )?((personal )?((web ?)?site|(home ?)?page|brand page)\b(?! for)|portfolio|profile page|guide\b)/i;
// "dashboard for my sales" is a tool even when asked for as a web page; "website for a dashboard" is not.
const WORK_TOOL = /^(?!.*\b(web ?site|site|landing page|home ?page)\b)[^:,.]*\b(dashboard|admin panel|back ?office|internal tool)\b/i;

function ownerRules(brief) {
  const own = OWN_PAGE.test(brief);
  const applies = (scope) => {
    if (/owner's own pages/i.test(scope)) return own;
    return /^every build/i.test(scope);
  };
  const rules = [...section(read(ROOT, 'taste', 'owner.md'), 'Rules').matchAll(/^- \*\*(.+?)\*\*\n\s+Scope: (.+)$/gm)]
    .filter((m) => applies(m[2]));
  return { own, lines: ['## The owner\'s rules that apply here (they beat everything above)', ...rules.map((m) => `- ${plain(m[1])}`)] };
}

/** The whole direction as markdown, well inside the 16,000 characters a caller reads. */
export function direction(brief) {
  const trade = findTrade(brief) || ANY_PAGE;
  const { own, lines: ownerLines } = ownerRules(brief);
  const { picks, patterns } = chooseDonors(brief, trade, own);
  const write = () => [
    [
      `# Design direction for: ${brief.replace(/\s+/g, ' ').trim().slice(0, 300)}`,
      `Read as: a page for ${trade.id}. Each layer below borrows from one real site, named so you know the source; take the reasoning and the values, never that site's name, words or logo. Where the brief states a colour, a style or an order, the brief wins.`,
      'When a note mentions its source\'s own colours, fonts or products, read it as the idea and use the ones chosen under Palette and Type.',
      `The one bold move, and the only one: ${trade.moves[seed(brief) % trade.moves.length]}. Everything else stays quiet around it.`,
    ],
    paletteLayer(picks.palette, trade), typeLayer(picks.type, own), layoutLayer(picks.layout, trade, brief, patterns),
    imageryLayer(picks.imagery, trade), motionLayer(picks.motion), ownerLines, gate(),
  ].map((p) => p.join('\n')).join('\n\n');
  for (room = 1; room > 0.4 && write().length > LIMIT; room -= 0.15);
  return write();
}

if (import.meta.url === pathToFileURL(process.argv[1] ? realpathSync(process.argv[1]) : '').href) {
  const value = (flag) => process.argv[process.argv.indexOf(flag) + 1];
  const brief = process.argv.includes('--brief') ? value('--brief') : '';
  if (process.argv.includes('--for') && value('--for') === 'site' && brief?.trim() && !WORK_TOOL.test(brief)) process.stdout.write(`${direction(brief)}\n`);
}
