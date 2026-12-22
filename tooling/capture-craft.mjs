// The structural layers a screenshot loses: responsive deltas, type detail, elevation, grid, a11y,
// states and dark theme. Read-only; merged into raw/<slug>.json under `craft`.

import { refuseConsent } from './lib/consent.mjs';

const pickk = (obj, keys) => keys.reduce((o, k) => ((o[k] = obj[k]), o), {});

// Runs in the browser: no module-scope identifiers.
function craftProfileFn() {
  const css = (el) => getComputedStyle(el);
  const rank = (o, k = 6) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([v]) => v);

  const families = new Set(); const trackBySize = {};
  for (const el of [...document.querySelectorAll('h1,h2,h3,p,body')].slice(0, 200)) {
    const c = css(el);
    families.add(c.fontFamily.split(',')[0].replace(/["']/g, '').trim());
    if (c.letterSpacing && c.letterSpacing !== 'normal') trackBySize[c.fontSize] = c.letterSpacing;
  }

  // same-origin only; CORS sheets are skipped
  let fluidType = false, focusVisible = false, prm = false; const fontFeatures = new Set();
  for (const ss of [...document.styleSheets]) {
    let rules; try { rules = ss.cssRules; } catch { continue; }
    if (!rules) continue;
    for (const r of [...rules]) {
      try {
        const t = r.cssText || '';
        if (!fluidType && /font-size:\s*clamp\(/i.test(t)) fluidType = true;
        if (!focusVisible && /:focus-visible/.test(t)) focusVisible = true;
        if (r.style) {
          const ff = r.style.fontFeatureSettings; if (ff && ff !== 'normal') fontFeatures.add(ff);
          const fv = r.style.fontVariantNumeric; if (fv && fv !== 'normal') fontFeatures.add(fv);
        }
        if (r.type === 4 && /prefers-reduced-motion/i.test(r.conditionText || '')) prm = true;
      } catch {}
    }
  }

  const shadows = {}, grads = {}, gridCols = {}, flexCols = {}, gaps = {}, maxW = {};
  const vw = window.innerWidth;
  let n = 0;
  for (const el of document.querySelectorAll('body *')) {
    if (n++ > 4000) break;
    const c = css(el);
    if (c.boxShadow && c.boxShadow !== 'none') shadows[c.boxShadow.slice(0, 120)] = (shadows[c.boxShadow.slice(0, 120)] || 0) + 1;
    if (c.backgroundImage && /gradient\(/.test(c.backgroundImage)) grads[c.backgroundImage.slice(0, 120)] = (grads[c.backgroundImage.slice(0, 120)] || 0) + 1;
    const disp = c.display;
    if (disp === 'grid' && c.gridTemplateColumns && c.gridTemplateColumns !== 'none') {
      const cols = c.gridTemplateColumns.split(' ').filter(Boolean).length; gridCols[cols] = (gridCols[cols] || 0) + 1;
    }
    if ((disp === 'flex' || disp === 'inline-flex') && (c.flexDirection || 'row').startsWith('row')) {
      const rect = el.getBoundingClientRect();
      if (rect.width >= vw * 0.45) {
        let kids = 0;
        for (const k of el.children) { const r = k.getBoundingClientRect(); if (r.width > 0 && r.height > 0) kids++; }
        if (kids >= 2 && kids <= 12) flexCols[kids] = (flexCols[kids] || 0) + 1;
      }
    }
    const gap = c.columnGap && c.columnGap !== 'normal' ? c.columnGap : (c.gap && c.gap !== 'normal' ? c.gap : '');
    if (gap && /^[0-9]/.test(gap) && parseFloat(gap) > 0 && (disp === 'grid' || disp === 'flex' || disp === 'inline-flex')) {
      gaps[gap] = (gaps[gap] || 0) + 1;
    }
    // skips small components and full-bleed
    const mw = c.maxWidth;
    if (mw && /px$/.test(mw)) { const px = parseFloat(mw); if (px >= 480 && px <= 2000) maxW[mw] = (maxW[mw] || 0) + 1; }
  }

  const inter = [...document.querySelectorAll('button,a,[role="button"],input,select,textarea')];
  // Classified in Node by tapTargets().
  const tapBoxes = [];
  for (const b of inter) {
    const r = b.getBoundingClientRect(); const c = css(b);
    if (r.width <= 0 || r.height <= 0 || c.visibility === 'hidden' || c.display === 'none' || c.pointerEvents === 'none') continue;
    if (b.closest('[aria-hidden="true"],[inert]')) continue;
    const parent = b.parentElement;
    const inline = c.display === 'inline' && b.tagName === 'A' && !!parent
      && [...parent.childNodes].some((n) => n !== b && n.nodeType === 3 && n.textContent.trim().length > 1);
    tapBoxes.push({ x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height), inline });
  }
  const imgs = [...document.querySelectorAll('img')];
  const withAlt = imgs.filter((i) => i.hasAttribute('alt')).length;

  const h1 = document.querySelector('h1'); const h1c = h1 ? css(h1) : null;
  const navLinks = [...document.querySelectorAll('header a,nav a')].filter((a) => {
    const r = a.getBoundingClientRect(); const c = css(a);
    return r.width > 0 && c.display !== 'none' && c.visibility !== 'hidden';
  }).length;

  return {
    layout: {
      vw: window.innerWidth,
      h1: h1c ? { size: h1c.fontSize, lh: h1c.lineHeight, tracking: h1c.letterSpacing } : null,
      body: { size: css(document.body).fontSize },
      gridCols: rank(gridCols, 4),
      navVisibleLinks: navLinks,
    },
    type_detail: {
      families: [...families].filter(Boolean).slice(0, 4),
      tracking_by_size: Object.entries(trackBySize).slice(0, 8).map(([size, tracking]) => ({ size, tracking })),
      font_features: [...fontFeatures].slice(0, 4),
      fluid_type: fluidType,
    },
    elevation: { shadows: rank(shadows, 6), gradients: rank(grads, 6) },
    grid: { columns: rank(gridCols, 4), flex_columns: rank(flexCols, 4), gap: rank(gaps, 4), container_max_width: rank(maxW, 3) },
    a11y: {
      focus_visible: focusVisible,
      tap_boxes: tapBoxes,
      interactive_count: inter.length,
      img_count: imgs.length,
      img_alt_ratio: imgs.length ? +(withAlt / imgs.length).toFixed(2) : null,
      reduced_motion: prm,
    },
  };
}

/**
 * WCAG 2.2 SC 2.5.8 (AA): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
 * The spacing exception is approximated centre to centre. Between ok and risky there is no flag: the
 * distill prompt omits one the evidence does not settle.
 */
export function tapTargets(boxes = []) {
  const measured = boxes.filter((t) => !t.inline);
  const undersized = measured.filter((t) => t.w < 24 || t.h < 24);
  const failing = undersized.filter((t) => boxes.some((o) => o !== t && Math.hypot(o.x - t.x, o.y - t.y) < 24));
  const ratio = measured.length ? failing.length / measured.length : 0;
  const flag = !measured.length ? null
    : failing.length === 0 ? 'tap-targets-ok'
      : failing.length >= 3 && ratio > 0.05 ? 'tap-targets-risky' : null;
  return { method: 'wcag-2.2-2.5.8', measured: measured.length, undersized: undersized.length, failing: failing.length, fail_ratio: +ratio.toFixed(3), flag };
}

export async function craftProfile(page) {
  const out = await page.evaluate(craftProfileFn).catch(() => null);
  if (out?.a11y) { out.a11y.tap_targets = tapTargets(out.a11y.tap_boxes); delete out.a11y.tap_boxes; }
  return out;
}

// Needs a real focus() from Node.
export async function captureStates(page) {
  const out = { focus: [], disabled: [] };
  const read = (el) => {
    const c = getComputedStyle(el);
    return {
      outline: c.outlineStyle !== 'none' ? `${c.outlineWidth} ${c.outlineColor}` : 'none',
      shadow: c.boxShadow, border: c.borderColor, bg: c.backgroundColor,
    };
  };
  let handles = [];
  try { handles = await page.$$('button, a, input, [role="button"]'); } catch { return out; }
  let tried = 0;
  for (const h of handles) {
    if (out.focus.length >= 8 || tried >= 30) break;
    tried++;
    let box; try { box = await h.boundingBox(); } catch { box = null; }
    if (!box || box.width < 8 || box.y > 3000) continue;
    try {
      const before = await h.evaluate(read);
      await h.focus();
      await page.waitForTimeout(60);
      const after = await h.evaluate(read);
      const changed = Object.keys(before).filter((k) => before[k] !== after[k]);
      if (changed.length) {
        const meta = await h.evaluate((el) => ({ tag: el.tagName.toLowerCase(), text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24) }));
        out.focus.push({ el: meta.text ? `${meta.tag} ${meta.text}` : meta.tag, focus: pickk(after, changed) });
      }
      await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    } catch {}
  }
  try {
    const dis = await page.$$('[disabled],[aria-disabled="true"]');
    if (dis[0]) out.disabled.push(await dis[0].evaluate((el) => { const c = getComputedStyle(el); return { opacity: c.opacity, bg: c.backgroundColor, color: c.color, cursor: c.cursor }; }));
  } catch {}
  return out;
}

// A site counts as dark only if its body luminance changes under prefers-color-scheme: dark. The palette
// sampled then becomes the snapshot's `color.dark`.
export async function captureTheme(browser, url, UA, viewport, shotDir = null) {
  const out = { supportsDark: false, dark: null, error: null };
  const ctx = await browser.newContext({ userAgent: UA, viewport, colorScheme: 'dark' });
  try {
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await p.waitForTimeout(1500);
    await refuseConsent(p);
    out.dark = await p.evaluate(() => {
      const css = (el) => getComputedStyle(el);
      const cta = document.querySelector('button, a[class*="btn" i], [class*="button" i]'); const link = document.querySelector('a');
      const freq = { bg: new Map(), fg: new Map(), border: new Map() };
      const bump = (map, v) => { if (v && v !== 'rgba(0, 0, 0, 0)' && v !== 'transparent') map.set(v, (map.get(v) || 0) + 1); };
      for (const el of [...document.querySelectorAll('body *')].slice(0, 300)) {
        const s = css(el);
        bump(freq.bg, s.backgroundColor);
        bump(freq.fg, s.color);
        if (s.borderTopWidth !== '0px') bump(freq.border, s.borderTopColor);
      }
      const top = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v]) => v);
      return {
        bg: css(document.body).backgroundColor,
        fg: css(document.body).color,
        accent: cta ? css(cta).backgroundColor : (link ? css(link).color : null),
        surfaces: top(freq.bg, 4),
        text: top(freq.fg, 3),
        borders: top(freq.border, 2),
      };
    });
    const m = (out.dark.bg || '').match(/\d+/g);
    if (m) { const [r, g, b] = m.map(Number); out.supportsDark = (0.2126 * r + 0.7152 * g + 0.0722 * b) < 110; }
    if (out.supportsDark && shotDir) {
      // lets lazy content settle
      for (let i = 0; i < 6; i++) { await p.evaluate((y) => window.scrollBy(0, y), 1200); await p.waitForTimeout(250); }
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.waitForTimeout(400);
      await p.screenshot({ path: `${shotDir}/desktop-dark.png`, fullPage: true });
      out.screenshot = 'desktop-dark.png';
    }
  } catch (e) { out.error = e.message; }
  await ctx.close();
  return out;
}

export function diffResponsive(desk, mob) {
  if (!desk || !mob) return null;
  const d = desk.layout, m = mob.layout;
  return {
    desktop_vw: d.vw, mobile_vw: m.vw,
    h1_size: { desktop: d.h1 && d.h1.size, mobile: m.h1 && m.h1.size },
    body_size: { desktop: d.body.size, mobile: m.body.size },
    grid_collapse: { desktop: d.gridCols, mobile: m.gridCols },
    nav: { desktop_links: d.navVisibleLinks, mobile_links: m.navVisibleLinks, likely_hamburger: (d.navVisibleLinks - m.navVisibleLinks) >= 2 },
  };
}
