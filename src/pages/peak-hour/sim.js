// The day behind Peak Hour. Only the two link capacities are real: they are read from the plaque's
// stats. The demand curves and supply lines are an ILLUSTRATION built from a seed, so every day looks
// different and none of them claims to be measured data. The source says only that the two countries'
// peak-demand hours differ; the curves keep to that and nothing more.

export const HOURS = 24;
export const STEP = 100; // MW per notch of the flow control

const NUM = /\d[\d,]*/;
const mwOf = (text) => {
  const m = String(text).match(NUM);
  return m ? Number(m[0].replace(/,/g, '')) : NaN;
};
const unitOf = (text) => String(text).replace(NUM, '').trim();

// The plaque lists Phase 1 first and full capacity second; both are read as they stand.
export function readLink(item) {
  const [p1, full] = item.stats;
  const link = {
    p1: { mw: mwOf(p1.value.en), value: p1.value, label: p1.label },
    full: { mw: mwOf(full.value.en), value: full.value, label: full.label },
    unit: { ar: unitOf(p1.value.ar), en: unitOf(p1.value.en) },
  };
  if (!(link.p1.mw > 0 && link.full.mw > link.p1.mw)) throw new Error('peak-hour: link capacities not found in the plaque stats');
  return link;
}

// Small seeded generator (mulberry32), so a day can be replayed and shared by its number.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const circ = (a, b) => {
  const d = Math.abs(a - b) % HOURS;
  return Math.min(d, HOURS - d);
};
const bump = (h, peak, width) => Math.exp(-0.5 * (circ(h, peak) / width) ** 2);
// A gentle daily swell, lowest before dawn. Illustrative.
const swell = (h) => 0.5 - 0.5 * Math.cos((2 * Math.PI * (h - 4)) / HOURS);

// Everything is drafted in units of the Phase 1 capacity (u), then scaled to MW.
function draft(rand, u, ratio) {
  const between = (a, b) => a + (b - a) * rand();
  const pE = Math.floor(rand() * HOURS);
  const pS = (pE + 7 + Math.floor(rand() * 11)) % HOURS; // the two peaks fall 7 to 17 hours apart
  const grid = (peak, level) => {
    const reserve = between(2.0, 2.6);
    const short = between(1.2, Math.min(1.75, ratio - 0.25));
    const width = between(1.6, 2.4);
    const sw = between(0.2, 0.45);
    const amp = reserve + short - sw * swell(peak);
    const ripple = Array.from({ length: HOURS }, (_, h) => (h === peak ? 0 : between(-0.06, 0.06)));
    const supply = level * u;
    const demand = ripple.map((r, h) => supply - (reserve - sw * swell(h) - amp * bump(h, peak, width) + r) * u);
    return { peak, supply, demand };
  };
  return { egypt: grid(pE, 9), saudi: grid(pS, 8) };
}

// What each grid has left over (positive) or lacks (negative) at hour h, before the link.
export const margins = (day, h) => ({
  egypt: day.egypt.supply - day.egypt.demand[h],
  saudi: day.saudi.supply - day.saudi.demand[h],
});

// A playable day: never both grids short at once, enough spare across the pair, every shortfall within
// full capacity, at least one shortfall beyond Phase 1, and some that Phase 1 can already cover.
function playable(day, p1, full) {
  let beyondPhase1 = 0;
  let withinPhase1 = 0;
  for (let h = 0; h < HOURS; h += 1) {
    const m = margins(day, h);
    if (m.egypt < 0 && m.saudi < 0) return false;
    if (m.egypt + m.saudi < 0.35 * p1) return false;
    const need = Math.max(0, -m.egypt, -m.saudi);
    if (need > full - 0.15 * p1) return false;
    if (need > 1.15 * p1) beyondPhase1 += 1;
    else if (need > 0 && need < 0.85 * p1) withinPhase1 += 1;
  }
  return beyondPhase1 > 0 && withinPhase1 >= 2;
}

export function makeDay(seed, p1, full) {
  const rand = rng(seed);
  for (let i = 0; i < 400; i += 1) {
    const day = draft(rand, p1, full / p1);
    if (playable(day, p1, full)) return { seed, ...day };
  }
  throw new Error(`peak-hour: no playable day for seed ${seed}`);
}

const clamp = (f, cap) => Math.max(-cap, Math.min(cap, f));

// flow > 0 sends power to Saudi Arabia, flow < 0 to Egypt. Shortfalls are in MW, 0 when lit.
export function hourState(day, h, flow, cap) {
  const f = clamp(flow, cap);
  const m = margins(day, h);
  const egypt = Math.max(0, f - m.egypt);
  const saudi = Math.max(0, -m.saudi - f);
  return { flow: f, egypt, saudi, lit: egypt < 1e-6 && saudi < 1e-6 };
}

// The best setting for one hour on the control's notches: least total shortfall, then least flow.
// Hours do not affect each other (the link stores nothing), so the best day is the best of each hour.
export function bestFlow(day, h, cap) {
  const n = Math.floor(cap / STEP);
  let best = null;
  for (let k = -n; k <= n; k += 1) {
    const s = hourState(day, h, k * STEP, cap);
    const short = s.egypt + s.saudi;
    if (!best || short < best.short - 1e-6 || (Math.abs(short - best.short) < 1e-6 && Math.abs(s.flow) < Math.abs(best.flow))) {
      best = { flow: s.flow, short };
    }
  }
  return best.flow;
}

export const bestDay = (day, cap) => Array.from({ length: HOURS }, (_, h) => bestFlow(day, h, cap));

export const litHours = (day, flows, cap) => flows.reduce((n, f, h) => n + (hourState(day, h, f, cap).lit ? 1 : 0), 0);
