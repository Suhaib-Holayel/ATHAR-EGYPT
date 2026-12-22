// Check for the Fact Desk claim generator. Run: node src/pages/fact-desk/claims.test.mjs
import assert from 'node:assert/strict';
import { ACHIEVEMENTS } from '../../data/achievements.js';
import { alter, buildRound, makeClaim, restate, scaleAfter, sourcesOf } from './claims.js';
import { fitNoun, wordAfter } from '../../ar-count.js';

const pair = (v) => (v && typeof v === 'object' ? v : { ar: String(v), en: String(v) });
// Reads a figure as a reader would: each number with its scale word ("9 ملايين" is 9,000,000), and the
// wording around the numbers, with each number as "#" and an Arabic counted word in its singular, so
// "3 سنوات" and "30 سنة" have the same wording. `offScale` counts numbers like "9,000 ألف" or "0.5 million".
const NUM = /\d[\d,]*(?:\.\d+)?/g;
function read(text, lang) {
  let shape = '';
  let last = 0;
  let offScale = 0;
  const values = [];
  for (const m of text.matchAll(NUM)) {
    let end = m.index + m[0].length;
    let value = Number(m[0].replace(/,/g, ''));
    const s = scaleAfter(text, end, lang);
    if (s) {
      if (value >= 1000 || value < 1) offScale += 1;
      value *= 1000 ** (s.step + 1);
      end = s.start + s.length;
    }
    shape += `${text.slice(last, m.index)}#`;
    const w = lang === 'ar' ? wordAfter(text, end) : null;
    if (w) {
      shape += text.slice(end, w.start) + w.sg;
      end = w.start + w.length;
    }
    last = end;
    values.push(value);
  }
  return { shape: shape + text.slice(last), values, offScale };
}

// An altered number moves to the next scale word, and the Arabic counted word follows it.
const at = (s) => s.search(/\d/);
const raw = (s) => s.match(NUM)[0];
for (const [lang, before, after] of [
  ['ar', '9,000 ألف طن', '9 ملايين طن'],
  ['ar', '4,500 ألفا', '4.5 مليون'],
  ['ar', '3,000 مليون دولار', '3 مليارات دولار'],
  ['ar', '8,000 مليار جنيه', '8 تريليونات جنيه'],
  ['ar', '0.53 مليون فدان', '530 ألف فدان'],
  ['ar', '27,000 ألف', '27 مليون'],
  ['en', '$3,000 million', '$3 billion'],
  ['en', 'EGP 8,000 billion', 'EGP 8 trillion'],
  ['en', '0.53 million feddans', '530,000 feddans'],
  ['en', '9,000,000 t', '9,000,000 t'],
]) {
  assert.equal(restate(before, at(before), raw(before), lang), after);
}

const pool = ACHIEVEMENTS.filter((item) => sourcesOf(item).length);
assert.ok(pool.length >= 8, `only ${pool.length} projects can make claims`);

let made = 0;
let altered = 0;
while (made < 200) {
  const item = pool[Math.floor(Math.random() * pool.length)];
  const wantAltered = Math.random() < 0.5;
  const claim = makeClaim(item, wantAltered);
  if (!claim) continue;
  made += 1;
  // The real figure is read from the data, never typed by the game.
  const inData = [...item.stats.map((s) => pair(s.value)), item.metric];
  assert.ok(inData.some((r) => r.ar === claim.real.ar && r.en === claim.real.en), `${item.id}: real figure not in data`);
  assert.equal(claim.altered, wantAltered);
  if (!claim.altered) {
    assert.deepEqual(claim.shown, claim.real, `${item.id}: true claim differs from the data`);
    continue;
  }
  altered += 1;
  checkAltered(item.id, claim.real, claim.shown);
}

function checkAltered(id, realPair, shownPair) {
  for (const lang of ['ar', 'en']) {
    const real = realPair[lang];
    const shown = shownPair[lang];
    assert.notEqual(shown, real, `${id} ${lang}: altered claim equals the real figure`);
    const [r, s] = [read(real, lang), read(shown, lang)];
    // Only the number changes, with its scale word and, in Arabic, the counted word's form.
    assert.equal(s.shape, r.shape, `${id} ${lang}: wording changed, not only a number (${real} -> ${shown})`);
    const changed = s.values.filter((n, i) => n !== r.values[i]);
    assert.equal(changed.length, 1, `${id} ${lang}: exactly one number must change (${real} -> ${shown})`);
    assert.ok(s.offScale <= r.offScale, `${id} ${lang}: "${shown}" needs the next scale word`);
    // A counted Arabic word agrees with its new number.
    if (lang === 'ar') {
      const m = [...shown.matchAll(NUM)].find((x, i) => x[0] !== [...real.matchAll(NUM)][i]?.[0]);
      if (m) assert.equal(fitNoun(shown, m.index, m[0]), shown, `${id}: "${shown}" does not agree`);
    }
  }
  // Arabic and English must state the same altered quantity.
  const [ra, re, sa, se] = [read(realPair.ar, 'ar').values, read(realPair.en, 'en').values, read(shownPair.ar, 'ar').values, read(shownPair.en, 'en').values];
  const i = sa.findIndex((n, k) => n !== ra[k]);
  const j = se.findIndex((n, k) => n !== re[k]);
  assert.ok(Math.abs(sa[i] / ra[i] - se[j] / re[j]) < 1e-3 || Math.abs(sa[i] - ra[i] - (se[j] - re[j])) < 1e-9, `${id}: languages disagree (${shownPair.ar} / ${shownPair.en})`);
}

// Every usable figure in the data, through every alteration the generator can pick.
let figures = 0;
for (const item of pool) {
  for (const { real } of sourcesOf(item)) {
    figures += 1;
    for (let k = 0; k < 40; k += 1) {
      const step = (k + 0.5) / 40;
      const shown = alter(real, () => step);
      assert.ok(shown, `${item.id}: usable figure could not be altered (${real.en})`);
      checkAltered(item.id, real, shown);
    }
  }
}

for (let r = 0; r < 50; r += 1) {
  const round = buildRound(ACHIEVEMENTS);
  assert.equal(round.length, 8);
  assert.equal(new Set(round.map((c) => c.item.id)).size, 8, 'a project appears twice in one round');
  const n = round.filter((c) => c.altered).length;
  assert.ok(n >= 3 && n <= 5, `round has ${n} altered claims`);
}

console.log(`ok: ${made} claims (${altered} altered, ${made - altered} true) from ${pool.length} projects; ${figures} figures exhaustively; 50 rounds`);
