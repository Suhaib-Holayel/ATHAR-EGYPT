import { ACHIEVEMENTS, REGIONS } from '../../data/achievements.js';

/* The ride, built from the gallery's own data each time the page opens.
   PATH is only an order of places from the Mediterranean to the Red Sea (west to east). A place becomes a
   station only if the gallery has a project there; each project is shown once, at the first station
   that lists it. Nothing here says the real high-speed line follows this path. */

export const C = {
  surface: '#1A1410', // carriage interior
  primary: '#E07A3F', // dusk sand
  accent: '#7FB7BE', // sky
  ink: '#F6EFE6', // window light
  deep: '#0E0B09', // the LED board and the ticket's ink
};

const PATH = ['alamein', 'giza', 'cairo', 'capital', 'suez', 'north-sinai', 'sharm'];
const FAR_SHORE = 'redsea';
export const RAIL_ID = 'high-speed-rail';

// What the land looks like outside the window at each kind of place. Drawn, not photographed.
const SCENE = {
  alamein: 'coast',
  giza: 'pyramids',
  cairo: 'cairo',
  capital: 'capital',
  suez: 'canal',
  'north-sinai': 'palms',
  sharm: 'mountains',
};

// How far apart the stops sit on the drawn landscape (in window heights x 100). Visual spacing only.
export const SPACING = 260;
// Scroll lengths, in screen heights: a stop at a view, and a ride between two stations.
export const DWELL = 0.6;
export const TRAVEL = 1.8;

export function buildRoute() {
  const rail = ACHIEVEMENTS.find((a) => a.id === RAIL_ID);
  const used = new Set([RAIL_ID]);
  const take = (key) =>
    ACHIEVEMENTS.filter((a) => a.regions.includes(key) && !used.has(a.id)).map((a) => {
      used.add(a.id);
      return a;
    });

  const stations = PATH.filter((key) => REGIONS[key])
    .sort((a, b) => REGIONS[a].lon - REGIONS[b].lon)
    .map((key) => ({ key, name: REGIONS[key], scene: SCENE[key] || 'dunes', items: take(key) }))
    .filter((s) => s.items.length);

  const shore = REGIONS[FAR_SHORE] ? { key: FAR_SHORE, name: REGIONS[FAR_SHORE], scene: 'sea', items: take(FAR_SHORE) } : null;
  // Stops are the stations plus the end of the line at the sea.
  const stops = [...stations, { key: 'terminus', name: null, scene: 'sea', items: [] }];
  const end = stations.length;

  const steps = [];
  if (rail) steps.push({ kind: 'intro', stop: 0, item: rail });
  stations.forEach((s, k) =>
    s.items.forEach((item, j) => steps.push({ kind: 'view', stop: k, item, j, n: s.items.length }))
  );
  if (shore) shore.items.forEach((item) => steps.push({ kind: 'shore', stop: end, item, place: shore.name }));
  steps.push({ kind: 'end', stop: end });

  // The scroll track: a dwell for every step, and a ride wherever the stop changes.
  const segments = [];
  let at = 0;
  steps.forEach((step, i) => {
    const prev = steps[i - 1];
    if (prev && prev.stop !== step.stop) {
      segments.push({ type: 'travel', from: prev.stop, to: step.stop, start: at, end: at + TRAVEL });
      at += TRAVEL;
    }
    segments.push({ type: 'dwell', step: i, stop: step.stop, start: at, end: at + DWELL });
    at += DWELL;
  });

  const firstStep = stops.map((_, k) => steps.findIndex((s) => s.stop === k));
  const hosts = [...new Set([rail, ...stations.flatMap((s) => s.items), ...(shore?.items || [])].filter(Boolean).map((a) => new URL(a.source.url).host))];

  return { rail, stations, shore, stops, steps, segments, length: at, firstStep, hosts };
}

export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Where the scroll position s (in screen heights) puts the train.
export function locate(route, s) {
  const { segments } = route;
  const seg = segments.find((g) => s < g.end) || segments[segments.length - 1];
  if (seg.type === 'dwell') return { step: seg.step, stop: seg.stop, cam: seg.stop * SPACING, travel: null, t: 1 };
  const t = Math.min(1, Math.max(0, (s - seg.start) / (seg.end - seg.start)));
  return {
    step: null,
    stop: t < 0.5 ? seg.from : seg.to,
    cam: (seg.from + (seg.to - seg.from) * ease(t)) * SPACING,
    travel: { from: seg.from, to: seg.to },
    t,
  };
}

// The scroll position where a step is in view.
export function anchorOf(route, i) {
  if (i <= 0) return 0;
  const seg = route.segments.find((g) => g.type === 'dwell' && g.step === i);
  return seg ? seg.start + DWELL * 0.3 : 0;
}

// Hex colour blend, for the sky turning from afternoon to dusk.
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, sh) => (p >> sh) & 255;
  const out = [16, 8, 0].map((sh) => Math.round(ch(pa, sh) + (ch(pb, sh) - ch(pa, sh)) * t));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
