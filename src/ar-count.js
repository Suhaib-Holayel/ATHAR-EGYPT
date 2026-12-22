// Arabic number agreement for a counted word written after digits.
// 3 to 10 take the plural (5 سنوات), 11 to 99 the accusative singular (30 سنة، 30 مليونًا, though a
// plain singular written there by the source is kept),
// and 1, 2, whole hundreds and thousands, and decimals the singular (300 مليون، 1.5 مليون).
// For numbers above 100 the last two digits decide (103 سنوات، 115 مليونًا، 200 مليون).

const WORDS = [
  { sg: 'مليون', acc: 'مليونًا', pl: 'ملايين', alt: ['مليونا', 'مليوناً'] },
  { sg: 'مليار', acc: 'مليارًا', pl: 'مليارات', alt: ['مليارا', 'ملياراً'] },
  { sg: 'ألف', acc: 'ألفًا', pl: 'آلاف', alt: ['ألفا', 'ألفاً'] },
  { sg: 'تريليون', acc: 'تريليونًا', pl: 'تريليونات', alt: ['تريليونا', 'تريليوناً'] },
  { sg: 'سنة', acc: 'سنة', pl: 'سنوات', alt: [] },
  { sg: 'عام', acc: 'عامًا', pl: 'أعوام', alt: ['عاما', 'عاماً'] },
  { sg: 'شهر', acc: 'شهرًا', pl: 'أشهر', alt: ['شهرا', 'شهراً'] },
  { sg: 'أسبوع', acc: 'أسبوعًا', pl: 'أسابيع', alt: ['أسبوعا', 'أسبوعاً'] },
  { sg: 'فدان', acc: 'فدانًا', pl: 'أفدنة', alt: ['فدانا', 'فداناً'] },
  { sg: 'متر', acc: 'مترًا', pl: 'أمتار', alt: ['مترا', 'متراً'] },
  { sg: 'طابق', acc: 'طابقًا', pl: 'طوابق', alt: ['طابقا', 'طابقاً'] },
  { sg: 'طن', acc: 'طنًا', pl: 'أطنان', alt: ['طنا', 'طناً'] },
  { sg: 'كيلوجرام', acc: 'كيلوجرامًا', pl: 'كيلوجرامات', alt: ['كيلوجراما', 'كيلوجراماً'] },
  { sg: 'دولار', acc: 'دولارًا', pl: 'دولارات', alt: ['دولارا', 'دولاراً'] },
  { sg: 'جنيه', acc: 'جنيهًا', pl: 'جنيهات', alt: ['جنيها', 'جنيهاً'] },
  { sg: 'شركة', acc: 'شركة', pl: 'شركات', alt: [] },
  { sg: 'متفرج', acc: 'متفرجًا', pl: 'متفرجين', alt: ['متفرجا', 'متفرجاً'] },
  { sg: 'برنامج أكاديمي', acc: 'برنامجًا أكاديميًا', pl: 'برامج أكاديمية', alt: ['برنامجا أكاديميا'] },
  { sg: 'قطعة أثرية', acc: 'قطعة أثرية', pl: 'قطع أثرية', alt: [] },
];

// Which form a number takes: 'sg', 'acc' or 'pl'.
export function formFor(raw) {
  const s = String(raw).replace(/,/g, '');
  if (s.includes('.')) return 'sg';
  const n = Number(s);
  const r = n % 100;
  if (n < 3) return 'sg';
  if (r >= 3 && r <= 10) return 'pl';
  if (r >= 11) return 'acc';
  return 'sg';
}

// Finds a known counted word at the start of `rest`, longest spelling first.
function wordAt(rest) {
  let best = null;
  for (const w of WORDS) {
    for (const form of ['sg', 'acc', 'pl', ...w.alt.map((_, i) => i)]) {
      const spelling = typeof form === 'number' ? w.alt[form] : w[form];
      if (!rest.startsWith(spelling)) continue;
      const next = rest.charAt(spelling.length);
      if (next && /[\u0621-\u064A\u064B-\u0652]/.test(next)) continue; // part of a longer word
      if (!best || spelling.length > best.spelling.length) {
        best = { word: w, spelling, form: typeof form === 'number' ? 'acc' : form };
      }
    }
  }
  return best;
}

// The known counted word after the number that ends at `end` (after an optional "+" and spaces):
// where it starts, how long it is as written, and its singular. Null when there is none.
export function wordAfter(text, end) {
  const gap = /^\+?\s*/.exec(text.slice(end))[0];
  const start = end + gap.length;
  const found = wordAt(text.slice(start));
  return found ? { start, length: found.spelling.length, sg: found.word.sg, form: found.form, word: found.word } : null;
}

// `text` has the number `raw` at index `at`. If a known counted word follows it (after an optional
// "+" and spaces), that word is changed to the form the number needs. Anything else is left alone.
export function fitNoun(text, at, raw) {
  const w = wordAfter(text, at + raw.length);
  if (!w) return text;
  const { start } = w;
  const found = { word: w.word, form: w.form, spelling: { length: w.length } };
  const need = formFor(raw);
  if (found.form === need) return text;
  // The singular after 11 to 99 ("58 مليون") is how the official sources and the press write it with
  // digits, so it is kept. Only real mistakes are corrected: a plural or singular on the wrong side of
  // 3 to 10, or an accusative where the singular belongs.
  if (need === 'acc' && found.form === 'sg') return text;
  return text.slice(0, start) + found.word[need] + text.slice(start + found.spelling.length);
}

// The counted word right after a leading number, in its singular form, or null.
export function unitAfter(text) {
  const m = /^\s*[\d,]+(?:\.\d+)?\s*/.exec(text);
  if (!m) return null;
  const found = wordAt(text.slice(m[0].length));
  return found ? found.word.sg : null;
}
