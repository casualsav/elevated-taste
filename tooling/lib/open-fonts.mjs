/**
 * The closest Google Fonts family for a face an exemplar uses, for builders that can load nothing else.
 * First match wins, so a narrower or wider cut sits above its parent family.
 */
const OPEN = [
  // A face that is itself on Google Fonts.
  ...['Anton', 'Solway', 'Manrope', 'Doto', 'Merriweather', 'IBM Plex Serif', 'IBM Plex Mono', 'EB Garamond', 'Lato',
    'Work Sans', 'Azeret Mono', 'Rubik', 'Roboto Flex', 'Questrial', 'Heebo', 'B612 Mono', 'Chivo Mono', 'Space Mono',
    'Figtree', 'Geist Mono', 'Geist', 'Cal Sans', 'JetBrains Mono', 'Montserrat', 'Caveat', 'Inconsolata',
    'Source Code Pro', 'Roboto Mono', 'Spectral'].map((f) => [new RegExp(`^${f}\\b`, 'i'), f]),
  [/^GeistSans/i, 'Geist'], [/^GeistMono/i, 'Geist Mono'],
  [/^dm ?Sans/i, 'DM Sans'], [/^dm ?Mono/i, 'DM Mono'],
  [/GT America Extended|Nimbus ?Sans ?Extd/i, 'Encode Sans Expanded'], [/GT America Mono/i, 'DM Mono'], [/GT America/i, 'Libre Franklin'],
  [/acumin-pro-condensed/i, 'Archivo Narrow'], [/S(o|ö)hne Schmal|te-40|FeatureFlatCondensed/i, 'Barlow Condensed'],
  [/Compressed Display/i, 'Sofia Sans Extra Condensed'], [/Rektorat/i, 'Archivo Black'],
  [/Cheltenham/i, 'Vollkorn'], [/gill-sans/i, 'Cabin'], [/Zapf-Humanist/i, 'Marcellus'], [/Clarendon|Moderat Serif/i, 'Besley'],
  [/Gooper/i, 'Caprasimo'], [/Kazimir/i, 'Old Standard TT'], [/Noe Display|Domaine/i, 'DM Serif Display'], [/Erotique/i, 'Bodoni Moda'],
  [/Nantes|Arizona|Season|perfektta/i, 'Literata'], [/Martina|abcMarist|Recital|Plantijn/i, 'Crimson Pro'],
  [/Ivar|Bureau Serif|PS Times|JHA Times/i, 'STIX Two Text'], [/Larken/i, 'Lora'], [/Denton|Solar Display/i, 'Gloock'],
  [/GT Sectra/i, 'Spectral'], [/Signifier|Tiempos|FeatureFlat|adobeText/i, 'Source Serif 4'],
  [/Reckless|Alpina|Tobias|^Editor\b|jjannon|Oracle|Awesome Serif/i, 'Newsreader'],
  [/Founders|S(o|ö)hne(?! ?mono)|untitledSans|articulat/i, 'Hanken Grotesk'], [/Haas|Helvetica|Swiss|^X \(|HelveticaNow/i, 'Schibsted Grotesk'],
  [/Basic Commercial/i, 'Familjen Grotesk'], [/Suisse(?!.*mono)|SuisseIntl|Lausanne/i, 'Host Grotesk'], [/Switzer|Montreal/i, 'Instrument Sans'],
  [/Apercu|Graphik|Circular|Proxima/i, 'Figtree'], [/NB.?International(?!.*mono)|Atlas Grotesk/i, 'Archivo'], [/Favorit/i, 'Space Grotesk'],
  [/Bureau Sans|Moderat|grotesk \(neo/i, 'DM Sans'], [/Aeonik|^Cern|Plaid/i, 'Albert Sans'], [/Mark Pro|Eina|Skyling/i, 'Outfit'],
  [/Avenir/i, 'Nunito Sans'], [/Gellix/i, 'Plus Jakarta Sans'], [/Monzo/i, 'Red Hat Display'], [/Roobert|Matter/i, 'Onest'],
  [/Jokker/i, 'Bricolage Grotesque'], [/Runde|Rounded/i, 'Nunito'], [/Arial Nova/i, 'Public Sans'], [/theFuture|Futura/i, 'Jost'], [/Cash Sans/i, 'Sora'],
  [/Obys|RedCollar/i, 'Syne'], [/Margo Pro|publico-text-mono|Atlas Typewriter/i, 'Courier Prime'],
  [/Pixolde|Neue Bit|Everyday \(bitmap|ChiKareGo/i, 'Pixelify Sans'],
];
const BY_KIND = [
  [/mono|typewriter/i, 'IBM Plex Mono'], [/condensed|compressed/i, 'Barlow Condensed'], [/extended|expanded/i, 'Encode Sans Expanded'],
  [/serif(?! ?-?sans)/i, 'Newsreader'], [/./, 'Hanken Grotesk'],
];
// Faces a page falls back to, or the defaults a specific page should not wear.
const DEFAULTS = /^(inter|notioninter|shopify-inter|sf pro|roboto$|arial(?! nova)|helvetica(?! ?now)|georgia|times|"times|garamond, times|unicode|corbel|urw|elios|serif$|ui-|system-ui|-apple|blinkmac|sans-serif|monospace$|source-sans)/i;
const SERIF = /serif(?! ?sans)|Vollkorn|Marcellus|Besley|Standard TT|Bodoni|Literata|Crimson|STIX|Lora|Gloock|Spectral|Newsreader|Merriweather|Garamond|Caprasimo|Solway/i;
const DISPLAY_ONLY = /^(Anton|Archivo Black|Barlow Condensed|Sofia Sans Extra Condensed|Encode Sans Expanded|Archivo Narrow|Syne|Caprasimo|Gloock|DM Serif Display|Bodoni Moda|Marcellus)$/;
// "Text" in a face's own name is an optical size, so only a stated job counts.
const BODY = /\(.*\b(body|text)\b|— body|\blight\b/i;
const isMono = (raw) => /mono|typewriter|courier|code pro/i.test(raw);

/** `raw` is one entry of an exemplar's type.families: a CSS stack, a bare name, or "Name (its job)". */
export function readFace(raw) {
  const plain = String(raw).replace(/["']/g, '').trim();
  const face = plain.replace(/\s*\(.*$/, '').split(',')[0].split(' — ')[0].trim();
  const known = (OPEN.find(([re]) => re.test(face)) || OPEN.find(([re]) => re.test(plain)))?.[1];
  const serif = SERIF.test(known || '') || /\bserif\b/i.test(plain.replace(/sans-serif/gi, ''));
  const kind = BY_KIND.find(([re]) => re.test(serif ? `${face} serif` : face))[1];
  return { face, open: known || kind, serif, mono: isMono(face), isDefault: DEFAULTS.test(plain) };
}

/** The exemplar's display and text faces, or null when it does not pair two faces worth copying. */
export function openPair(families = []) {
  const all = families.map((raw) => ({ raw: String(raw), ...readFace(raw) })).filter((f) => !f.isDefault);
  const faces = all.filter((f) => !f.mono && !/\b(labels|accent|only|mockup|fallback)\b/i.test(f.raw.replace(/(display|headings|UI|em\/i) only/i, '$1')));
  const lone = faces.filter((f) => f.serif).length === 1 && faces.find((f) => f.serif);
  const body = faces.find((f) => BODY.test(f.raw));
  const display = faces.find((f) => /display|headline|heading/i.test(f.raw) || DISPLAY_ONLY.test(f.open))
    || (lone !== body && lone) || faces.find((f) => f !== body);
  const others = faces.filter((f) => f !== display && f.open !== display?.open);
  const text = others.find((f) => BODY.test(f.raw)) || others.find((f) => f.serif !== display.serif) || others[0];
  return display && text ? { display, text, all } : null;
}
