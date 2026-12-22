// Claim slips for the Fact Desk. Every slip is built from one project's own data, read at run time.
// A TRUE slip shows the figure exactly as the source gives it. An ALTERED slip changes one number in
// that figure on purpose (a year moved, or a quantity multiplied or halved); the desk says so on its
// label and the reveal shows the real figure next to it.

import { fitNoun } from '../../ar-count.js';

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;
const SCALES = [1, 1e3, 1e6, 1e9];

const numbersIn = (text) =>
  [...String(text).matchAll(NUMBER)].map((m) => ({
    raw: m[0],
    at: m.index,
    value: Number(m[0].replace(/,/g, '')),
  }));

const isYear = (n) => /^\d{4}$/.test(n.raw) && n.value >= 1900 && n.value <= 2100;
const decimalsOf = (raw) => (raw.includes('.') ? raw.split('.')[1].length : 0);
const swap = (text, n, next) => text.slice(0, n.at) + next + text.slice(n.at + n.raw.length);

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function format(value, raw) {
  const places = decimalsOf(raw);
  const integer = places === 0 && Math.abs(value) >= 10;
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: integer ? 0 : Math.max(places, 1),
    useGrouping: raw.includes(',') || value >= 1000,
  }).format(integer ? Math.round(value) : value);
}

// Which number in a figure the game may change, in both languages at once. Returns null when the
// figure has no single clear number (a range, a date with two numbers, a word), or when the Arabic
// and English numbers do not describe the same quantity.
export function plan(real) {
  const ar = numbersIn(real.ar);
  const en = numbersIn(real.en);
  const yearsAr = ar.filter(isYear);
  const yearsEn = en.filter(isYear);
  if (yearsAr.length === 1 && yearsEn.length === 1 && yearsAr[0].value === yearsEn[0].value) {
    return { kind: 'year', ar: yearsAr[0], en: yearsEn[0] };
  }
  if (ar.length !== 1 || en.length !== 1 || yearsAr.length || yearsEn.length) return null;
  const [a, e] = [ar[0], en[0]];
  if (!a.value || !e.value) return null;
  const ratio = Math.max(a.value, e.value) / Math.min(a.value, e.value);
  if (!SCALES.some((s) => Math.abs(ratio - s) < s * 1e-9)) return null;
  const percent = real.ar.includes('%') || real.en.includes('%');
  return { kind: 'amount', ar: a, en: e, percent };
}

// Changes the planned number, identically in both languages. `rng` returns [0, 1).
export function alter(real, rng = Math.random) {
  const p = plan(real);
  if (!p) return null;
  const choose = (list) => list[Math.floor(rng() * list.length)];
  if (p.kind === 'year') {
    const shift = choose([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const year = String(p.ar.value + shift);
    return { ar: swap(real.ar, p.ar, year), en: swap(real.en, p.en, year) };
  }
  const factors = p.percent ? [2, 0.5].filter((f) => p.ar.value * f <= 100) : [10, 3, 2, 0.5];
  // Both languages must still state the same (altered) quantity after formatting, e.g. Arabic
  // "137 ألفا" and English "137,000" become "274 ألفا" and "274,000", never 69 against 68,500.
  const scale = p.en.value / p.ar.value;
  for (const factor of shuffle(factors, rng)) {
    const ar = format(p.ar.value * factor, p.ar.raw);
    const en = format(p.en.value * factor, p.en.raw);
    const same = Math.abs(Number(ar.replace(/,/g, '')) * scale - Number(en.replace(/,/g, ''))) < 1e-6 * Math.abs(p.en.value) * 10;
    if (same && ar !== p.ar.raw && en !== p.en.raw) {
      // The counted Arabic word follows the new number: "3 سنوات" times 10 is "30 سنة".
      return { ar: fitNoun(swap(real.ar, p.ar, ar), p.ar.at, ar), en: swap(real.en, p.en, en) };
    }
  }
  return null;
}

const asPair = (v) => (v && typeof v === 'object' ? v : { ar: String(v), en: String(v) });

// The figures of a project the desk can use: its stats with one clear number, and its headline
// metric when that has one clear number too.
export function sourcesOf(item) {
  const out = item.stats
    .map((s) => ({ real: asPair(s.value), label: s.label }))
    .filter((s) => plan(s.real));
  if (plan(item.metric)) out.push({ real: item.metric, label: null });
  return out;
}

export function makeClaim(item, altered, rng = Math.random) {
  const options = sourcesOf(item);
  if (!options.length) return null;
  const { real, label } = options[Math.floor(rng() * options.length)];
  const shown = altered ? alter(real, rng) : real;
  if (!shown) return null;
  return { item, label, real, shown, altered: Boolean(altered) };
}

// A round: `size` different projects, three to five of them altered.
export function buildRound(pool, size = 8, rng = Math.random) {
  const usable = shuffle(pool.filter((item) => sourcesOf(item).length), rng);
  const altered = Math.min(size - 3, 3 + Math.floor(rng() * 3));
  const flags = shuffle(Array.from({ length: size }, (_, i) => i < altered), rng);
  const claims = [];
  for (const item of usable) {
    const claim = makeClaim(item, flags[claims.length], rng);
    if (claim) claims.push(claim);
    if (claims.length === size) break;
  }
  return claims;
}
