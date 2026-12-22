// Check for the Fact Desk claim generator. Run: node src/pages/fact-desk/claims.test.mjs
import assert from 'node:assert/strict';
import { ACHIEVEMENTS } from '../../data/achievements.js';
import { alter, buildRound, makeClaim, sourcesOf } from './claims.js';
import { fitNoun } from '../../ar-count.js';

const pair = (v) => (v && typeof v === 'object' ? v : { ar: String(v), en: String(v) });
const words = (s) => s.replace(/\d[\d,]*(?:\.\d+)?/g, '#');
const nums = (s) => (s.match(/\d[\d,]*(?:\.\d+)?/g) || []).map((n) => Number(n.replace(/,/g, '')));

// The real Arabic figure with the shown number put in, and its counted word fitted to that number.
const NUM = /\d[\d,]*(?:\.\d+)?/g;
function agreed(real, shown) {
  const a = [...real.matchAll(NUM)];
  const b = [...shown.matchAll(NUM)];
  const k = a.findIndex((m, i) => m[0] !== b[i]?.[0]);
  if (k < 0) return real;
  const at = a[k].index;
  return fitNoun(real.slice(0, at) + b[k][0] + real.slice(at + a[k][0].length), at, b[k][0]);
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
    // Arabic may also change the counted word after the number, to agree with it ("3 سنوات" to "30 سنة").
    const expected = lang === 'ar' ? agreed(real, shown) : real;
    assert.equal(words(shown), words(expected), `${id} ${lang}: wording changed, not only a number`);
    const changed = nums(shown).filter((n, i) => n !== nums(real)[i]);
    assert.equal(changed.length, 1, `${id} ${lang}: exactly one number must change (${real} -> ${shown})`);
  }
  // Arabic and English must state the same altered quantity.
  const [ra, re, sa, se] = [nums(realPair.ar), nums(realPair.en), nums(shownPair.ar), nums(shownPair.en)];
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
