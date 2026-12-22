// Check for the Peak Hour simulation. Run: node src/pages/peak-hour/sim.test.mjs
import assert from 'node:assert/strict';
import { ACHIEVEMENTS } from '../../data/achievements.js';
import { HOURS, bestDay, hourState, litHours, makeDay, readLink } from './sim.js';

const item = ACHIEVEMENTS.find((a) => a.id === 'egypt-saudi-grid');
const link = readLink(item);

// The capacities come from the plaque as written there.
assert.ok(item.stats[0].value.en.includes(link.p1.mw.toLocaleString('en-US')));
assert.ok(item.stats[1].value.en.includes(link.full.mw.toLocaleString('en-US')));

let p1Total = 0;
for (let seed = 1; seed <= 600; seed += 1) {
  const day = makeDay(seed, link.p1.mw, link.full.mw);

  // (a) at full capacity a schedule exists that keeps every light on all day
  const fullPlan = bestDay(day, link.full.mw);
  assert.equal(litHours(day, fullPlan, link.full.mw), HOURS, `seed ${seed}: full capacity cannot light the day`);

  // (b) at Phase 1 even the best schedule leaves at least one hour dark
  const p1Plan = bestDay(day, link.p1.mw);
  const p1Lit = litHours(day, p1Plan, link.p1.mw);
  assert.ok(p1Lit < HOURS, `seed ${seed}: Phase 1 lights the whole day`);
  p1Total += p1Lit;

  // Phase 1 never moves more than its capacity, and the cable always beats no cable
  assert.ok(p1Plan.every((f) => Math.abs(f) <= link.p1.mw));
  assert.ok(litHours(day, Array(HOURS).fill(0), link.p1.mw) < p1Lit, `seed ${seed}: the cable did not help`);

  // the two peaks fall at different hours, and the same seed gives the same day
  assert.notEqual(day.egypt.peak, day.saudi.peak);
  assert.deepEqual(makeDay(seed, link.p1.mw, link.full.mw), day);
}

// a setting beyond the cap is held at the cap
const d = makeDay(7, link.p1.mw, link.full.mw);
assert.equal(hourState(d, 0, 10 * link.full.mw, link.p1.mw).flow, link.p1.mw);

console.log(`ok: 600 days; full capacity lights 24/24 every day; Phase 1 best averages ${(p1Total / 600).toFixed(1)}/24`);
