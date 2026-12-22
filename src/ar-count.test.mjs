// Arabic number agreement. Run: node src/ar-count.test.mjs
import assert from 'node:assert/strict';
import { formFor, fitNoun } from './ar-count.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import { alter, plan, sourcesOf } from './pages/fact-desk/claims.js';
import { splitPair } from './pages/one-day/scenes.js';

// The rule itself.
for (const [n, form] of [['1', 'sg'], ['2', 'sg'], ['3', 'pl'], ['10', 'pl'], ['11', 'acc'], ['30', 'acc'], ['99', 'acc'],
  ['100', 'sg'], ['103', 'pl'], ['115', 'acc'], ['300', 'sg'], ['1,000', 'sg'], ['1.5', 'sg'], ['4.5', 'sg']]) {
  assert.equal(formFor(n), form, `formFor(${n})`);
}

// Words the Fact Desk really alters.
const fit = (text) => {
  const m = /\d[\d,]*(?:\.\d+)?/.exec(text);
  return fitNoun(text, m.index, m[0]);
};
assert.equal(fit('+30 سنوات'), '+30 سنة');
assert.equal(fit('30 ملايين+'), '30 مليونًا+');
assert.equal(fit('1.5 ملايين'), '1.5 مليون');
assert.equal(fit('6 مليون'), '6 ملايين');
assert.equal(fit('5 فدانا'), '5 أفدنة');
assert.equal(fit('4 مترا'), '4 أمتار');
assert.equal(fit('5 طابقا'), '5 طوابق');
assert.equal(fit('15 طابقا'), '15 طابقا', 'a correct form is left as written');
assert.equal(fit('500 برنامجًا أكاديميًا في ثلاثة فروع'), '500 برنامج أكاديمي في ثلاثة فروع');
assert.equal(fit('560 برنامجًا أكاديميًا'), '560 برنامجًا أكاديميًا', 'the last two digits decide');
assert.equal(fit('4+ مليارات جنيه'), '4+ مليارات جنيه');
assert.equal(fit('40+ مليارات جنيه'), '40+ مليارًا جنيه');
assert.equal(fit('274 ألفا'), '274 ألفا', 'a correct form is left as written');
assert.equal(fit('174 مليون'), '174 مليون', 'the sources\' own style after 11 to 99 is kept');
assert.equal(fit('68.5 ألفا'), '68.5 ألف');
assert.equal(fit('2 جيجاوات'), '2 جيجاوات', 'unknown words are left alone');
assert.equal(fit('6 ميجاوات'), '6 ميجاوات');

// One Day: the bare first number of a pair gets its currency word.
assert.deepEqual(splitPair('900 إلى 40 دولاراً'), ['900 دولار', '40 دولاراً']);
assert.deepEqual(splitPair('$900 to $40'), ['$900', '$40']);

// Every figure the Fact Desk can alter, altered many times: no counted word disagrees with its number.
const PLURALS = /(\d[\d,]*(?:\.\d+)?)\+?\s*(ملايين|مليارات|آلاف|سنوات|أعوام|أشهر|أسابيع|أفدنة|أمتار|طوابق)(?![\u0621-\u064A])/g;
let checked = 0;
for (const item of ACHIEVEMENTS) {
  for (const { real } of sourcesOf(item)) {
    if (plan(real).kind !== 'amount') continue;
    for (let i = 0; i < 40; i += 1) {
      const shown = alter(real);
      if (!shown) continue;
      checked += 1;
      for (const m of shown.ar.matchAll(PLURALS)) {
        assert.equal(formFor(m[1]), 'pl', `${item.id}: "${shown.ar}" puts a plural after ${m[1]}`);
      }
      const m = /\d[\d,]*(?:\.\d+)?/.exec(shown.ar);
      assert.equal(fitNoun(shown.ar, m.index, m[0]), shown.ar, `${item.id}: "${shown.ar}" does not agree`);
    }
  }
}
assert.ok(checked > 1000, `only ${checked} altered figures checked`);
console.log(`ok: agreement rule, ${checked} altered figures, One Day pair`);
