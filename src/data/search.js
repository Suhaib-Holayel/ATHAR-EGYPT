import { ACHIEVEMENTS, REGIONS } from './achievements.js';
import { SECTORS } from './sectors.js';
import { norm } from '../text.js';

// One searchable line of text per project, in both languages (used by the index and the quick search).
export const SEARCH = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [
    a.id,
    norm(
      [
        a.title.ar, a.title.en, a.location.ar, a.location.en, a.summary.ar, a.summary.en,
        a.metric.ar, a.metric.en, SECTORS[a.sector]?.ar, SECTORS[a.sector]?.en,
        ...a.regions.flatMap((r) => [REGIONS[r].ar, REGIONS[r].en]),
      ].join(' ')
    ),
  ])
);

export const matches = (id, query) =>
  norm(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => SEARCH[id].includes(w));
