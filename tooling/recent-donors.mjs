/**
 * Cross-project memory of which exemplars donated which layers. exemplar-preset.mjs --out writes it;
 * build-sheet.mjs and the prompt guard read it to rotate donors.
 * Kept in ~/.claude/taste-state/ because `install.mjs --global` re-copies the skill directory on every
 * run and would wipe a log there.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';

const CAP = 20;
const STATE_DIR = join(homedir(), '.claude', 'taste-state');
const STATE_PATH = join(STATE_DIR, 'recent-donors.json');

export function recentDonorsPath() {
  return STATE_PATH;
}

/** A missing or corrupt log reads as empty history. */
export function readRecent() {
  try {
    const rows = JSON.parse(readFileSync(STATE_PATH, 'utf8'));
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

/**
 * `entry.donors` holds source specs (["ramp:color,radius", "linear:motion"]); `entry.layout` is the
 * chosen archetype, which build-sheet.mjs rotates too.
 */
export function appendRecent(entry) {
  const rows = readRecent();
  rows.push({ date: new Date().toISOString().slice(0, 10), ...entry });
  const capped = rows.slice(-CAP);
  try {
    mkdirSync(dirname(STATE_PATH), { recursive: true });
    writeFileSync(STATE_PATH, JSON.stringify(capped, null, 2) + '\n');
  } catch { /** a failed log write never blocks a build */ }
  return capped;
}

function donorSlugs(donors) {
  return (donors || []).map((d) => String(d).split(':')[0]);
}

/** Names donors used in at least `minCount` of the last `window` builds; '' when there are none. */
export function overuseNudge(rows = readRecent(), { window = 10, minCount = 3 } = {}) {
  const recent = rows.slice(-window);
  if (recent.length < minCount) return '';
  const counts = new Map();
  for (const row of recent) {
    for (const slug of new Set(donorSlugs(row.donors))) {
      counts.set(slug, (counts.get(slug) || 0) + 1);
    }
  }
  const overused = [...counts.entries()]
    .filter(([, n]) => n >= minCount)
    .sort((a, b) => b[1] - a[1])
    .map(([slug, n]) => `${slug} (${n}/${recent.length})`);
  if (!overused.length) return '';
  return `Recent builds leaned on ${overused.join(', ')} — favor different donors this time unless the brief genuinely calls for the same look.`;
}
