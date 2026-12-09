import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { ACHIEVEMENTS, PILLARS, REGIONS } from '../data/achievements.js';
import { SECTORS } from '../data/sectors.js';
import EgyptMap from './EgyptMap.jsx';
import Media from './Media.jsx';
import PillarBadge from './PillarBadge.jsx';
import { useLang } from '../i18n.js';

// Normalise Arabic (diacritics, alef/ya/ta-marbuta variants) and case for forgiving search.
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');

const INDEX = Object.fromEntries(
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

const PAGE = 8;

export default function Explorer({ pillar, setPillar, query, setQuery, region, setRegion, onOpen }) {
  const { t, tx, isAr } = useLang();
  const [sector, setSector] = useState('all');
  const [limit, setLimit] = useState(PAGE);

  // Any change of filter starts the list from the top again.
  useEffect(() => setLimit(PAGE), [pillar, query, region, sector]);

  const base = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    return ACHIEVEMENTS.filter(
      (a) =>
        (pillar === 'all' || a.pillar === pillar) &&
        (sector === 'all' || a.sector === sector) &&
        words.every((w) => INDEX[a.id].includes(w))
    );
  }, [pillar, query, sector]);

  const results = region ? base.filter((a) => a.regions.includes(region)) : base;
  const page = results.slice(0, limit);
  const sectorCount = (key) => ACHIEVEMENTS.filter((a) => a.sector === key && (pillar === 'all' || a.pillar === pillar)).length;

  const counts = useMemo(() => {
    const c = {};
    base.forEach((a) => a.regions.forEach((r) => (c[r] = (c[r] || 0) + 1)));
    return c;
  }, [base]);

  const tabs = [
    { key: 'all', label: tx('الكل', 'All'), sub: tx(`${ACHIEVEMENTS.length} مشروعًا`, `${ACHIEVEMENTS.length} projects`) },
    ...Object.entries(PILLARS).map(([key, p]) => ({ key, label: t(p), sub: t(p.sub) })),
  ];

  return (
    <section id="explore" className="border-t border-hairline bg-white/40 py-16 sm:py-24">
      {/* anchors for the three pillars */}
      <span id="identity" aria-hidden="true" />
      <span id="belonging" aria-hidden="true" />
      <span id="future" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="mt-3 font-display text-4xl leading-tight text-nile sm:text-5xl">
              {tx('فهرس المعرض: ابحث وصفِّ', 'The gallery index: search and filter')}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-nile/65">
              {tx(
                'صفِّ حسب محاور المسابقة الثلاثة أو حسب القطاع، ابحث بالعربية أو الإنجليزية، أو اختر موقعًا من الخريطة. اضغط على أي مشروع للتفاصيل والمصدر الموثق.',
                'Filter by the competition’s three pillars or by sector, search in Arabic or English, or pick a place on the map. Click any project for details and its verified source.'
              )}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label={tx('محاور المسابقة', 'Competition pillars')} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {tabs.map((tab) => {
              const active = pillar === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPillar(tab.key)}
                  className={`shrink-0 rounded-2xl border px-4 py-2.5 text-start transition ${
                    active
                      ? 'border-nile bg-nile text-white shadow-lift'
                      : 'border-hairline bg-white text-nile hover:border-gold'
                  }`}
                >
                  <span className="block text-sm font-extrabold">{tab.label}</span>
                  <span className={`block text-[11px] ${active ? 'text-gold' : 'text-nile/50'}`}>{tab.sub}</span>
                </button>
              );
            })}
          </div>

          <label className="relative block w-full lg:w-80">
            <span className="sr-only">{tx('بحث', 'Search')}</span>
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nile/40" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx('ابحث: أسوان، طاقة، Museum…', 'Search: Aswan, energy, متحف…')}
              className="w-full rounded-sm border border-hairline bg-white py-3 pe-10 ps-10 text-sm text-nile shadow-card placeholder:text-nile/35 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-nile/45 hover:text-nile"
                aria-label={tx('مسح البحث', 'Clear search')}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
        </div>

        {/* Sectors */}
        <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label={tx('القطاعات', 'Sectors')}>
          {[['all', tx('كل القطاعات', 'All sectors'), null], ...Object.entries(SECTORS).map(([key, s]) => [key, t(s), sectorCount(key)])]
            .filter(([key, , n]) => key === 'all' || n > 0 || key === sector)
            .map(([key, label, n]) => {
              const on = sector === key;
              return (
                <button
                  key={key}
                  onClick={() => setSector(key)}
                  aria-pressed={on}
                  className={`shrink-0 rounded-sm border px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${
                    on ? 'border-gold-dark bg-gold-soft text-nile' : 'border-hairline bg-white text-nile/75 hover:border-gold'
                  }`}
                >
                  {label}
                  {n != null && <span className="ms-1.5 font-semibold tabular-nums text-nile/45">{n}</span>}
                </button>
              );
            })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <EgyptMap selected={region} onSelect={setRegion} counts={counts} />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="mb-4 text-sm font-semibold text-nile/55" aria-live="polite">
              {tx(`عرض ${results.length} من ${ACHIEVEMENTS.length}`, `Showing ${results.length} of ${ACHIEVEMENTS.length}`)}
              {region && (
                <>
                  {' · '}
                  <span className="text-gold-dark">{t(REGIONS[region])}</span>
                </>
              )}
            </p>
            {results.length ? (
              <ul className="divide-y divide-hairline border-y border-hairline bg-white">
                {page.map((a) => (
                  <li key={a.id}>
                    <button
                      onClick={() => onOpen(a)}
                      aria-haspopup="dialog"
                      className="flex w-full items-center gap-4 p-3 text-start transition-colors duration-200 hover:bg-alabaster sm:p-4"
                    >
                      <Media item={a} small className="block h-16 w-24 shrink-0 sm:h-20 sm:w-32" />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <PillarBadge pillar={a.pillar} />
                          <span className="text-xs text-nile/55">{t(SECTORS[a.sector])}</span>
                        </span>
                        <span className="mt-1.5 block text-base font-extrabold leading-snug text-nile">{t(a.title)}</span>
                        <span className="mt-0.5 block text-sm font-semibold text-gold-dark">{t(a.metric)}</span>
                      </span>
                      {isAr ? (
                        <ChevronLeft className="h-5 w-5 shrink-0 text-nile/35" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-5 w-5 shrink-0 text-nile/35" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {results.length > limit && (
              <button
                onClick={() => setLimit((n) => n + PAGE)}
                className="mt-4 w-full rounded-sm border border-hairline bg-white px-5 py-3 text-sm font-bold text-nile transition-colors duration-200 hover:border-gold"
              >
                {tx(`اعرض المزيد (${results.length - limit} متبقية)`, `Show more (${results.length - limit} left)`)}
              </button>
            )}
            {results.length ? null : (
              <div className="hairline-card flex flex-col items-center px-6 py-16 text-center">
                <Search className="h-8 w-8 text-gold" aria-hidden="true" />
                <p className="mt-4 text-lg font-bold text-nile">{tx('لا توجد نتائج مطابقة', 'No matching milestones')}</p>
                <p className="mt-1 text-sm text-nile/55">
                  {tx('جرّب كلمة أخرى أو أعد ضبط المرشحات.', 'Try another keyword or reset the filters.')}
                </p>
                <button
                  onClick={() => {
                    setQuery('');
                    setPillar('all');
                    setSector('all');
                    setRegion(null);
                  }}
                  className="mt-5 rounded-sm bg-nile px-5 py-2.5 text-sm font-bold text-white"
                >
                  {tx('إعادة ضبط الكل', 'Reset all filters')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
