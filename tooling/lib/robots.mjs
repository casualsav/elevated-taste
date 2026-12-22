// robots.txt fetch and check: the longest matching rule wins and Allow breaks ties.
// A missing file (404/410) means unrestricted. Any other failure means the policy is unknown, so it
// disallows and is not cached: the next run tries again.
import { cacheGet, cachePut } from './cache.mjs';

export function parseRobots(text) {
  const groups = {}; // ua -> { rules: [{type, path}], crawlDelay }
  let active = []; // current user-agents accumulating rules
  let sawRuleSinceUA = false;

  const ensure = (ua) => (groups[ua] ||= { rules: [], crawlDelay: null });

  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const field = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();

    if (field === 'user-agent') {
      // Consecutive User-agent lines share one group.
      if (sawRuleSinceUA) { active = []; sawRuleSinceUA = false; }
      active.push(value.toLowerCase());
      ensure(value.toLowerCase());
    } else if (field === 'disallow' || field === 'allow') {
      sawRuleSinceUA = true;
      if (active.length === 0) active = ['*'], ensure('*');
      for (const ua of active) ensure(ua).rules.push({ type: field, path: value });
    } else if (field === 'crawl-delay') {
      sawRuleSinceUA = true;
      const n = parseFloat(value);
      for (const ua of active) ensure(ua).crawlDelay = Number.isFinite(n) ? n : null;
    }
  }
  return { groups };
}

export async function fetchRobots(origin, ua = '*') {
  const url = new URL('/robots.txt', origin).href;
  const key = `robots:${url}`;
  let text = cacheGet(key);
  if (text == null) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': ua }, redirect: 'follow' });
      if (res.ok) text = await res.text();
      else if (res.status === 404 || res.status === 410) text = '';
      else return null; // 401/403/5xx: policy unknown
    } catch {
      return null;
    }
    cachePut(key, text);
  }
  return parseRobots(text);
}

function pickGroup(robots, ua) {
  const lc = ua.toLowerCase();
  // the longest matching token in our UA string, else '*'
  let best = null;
  for (const key of Object.keys(robots.groups)) {
    if (key === '*') continue;
    if (lc.includes(key)) { if (!best || key.length > best.length) best = key; }
  }
  return robots.groups[best] || robots.groups['*'] || null;
}

function ruleToRegex(path) {
  let re = '';
  for (let i = 0; i < path.length; i++) {
    const c = path[i];
    if (c === '*') re += '.*';
    else if (c === '$' && i === path.length - 1) re += '$';
    else re += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + re);
}

export function isAllowed(robots, pathname, ua = '*') {
  if (!robots) return false;
  const group = pickGroup(robots, ua);
  if (!group || group.rules.length === 0) return true;
  let best = { len: -1, allow: true };
  for (const rule of group.rules) {
    if (rule.path === '') continue; // an empty Disallow allows everything
    if (ruleToRegex(rule.path).test(pathname)) {
      const len = rule.path.length;
      const isAllow = rule.type === 'allow';
      if (len > best.len || (len === best.len && isAllow)) best = { len, allow: isAllow };
    }
  }
  return best.allow;
}

export async function urlAllowed(url, ua = '*') {
  try {
    const u = new URL(url);
    const robots = await fetchRobots(u.origin, ua);
    return isAllowed(robots, u.pathname + u.search, ua);
  } catch {
    return false;
  }
}
