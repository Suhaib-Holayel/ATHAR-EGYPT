import { useEffect, useMemo, useState } from 'react';
import { Camera, Check, Handshake, ChevronLeft, ChevronRight, Heart, LayoutGrid, Link2, List, Search, Shuffle, X } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS, PILLARS, REGIONS } from '../data/achievements.js';
import { SEARCH } from '../data/search.js';
import { SECTORS } from '../data/sectors.js';
import { useMine, useTally } from '../db.jsx';
import { useLang } from '../i18n.js';
import { copyText } from '../share.js';
import { K, NONE, useStored } from '../store.js';
import { norm, num } from '../text.js';
import EgyptMap from './EgyptMap.jsx';
import Media from './Media.jsx';
import PillarBadge from './PillarBadge.jsx';
import Reveal from './Reveal.jsx';

const PAGE = 8;
const VIEW = { mode: 'list' };
const param = (key) => {
  try {
    return new URLSearchParams(window.location.search).get(key) || '';
  } catch {
    return '';
  }
};

export default function Explorer({ pillar, setPillar, query, setQuery, region, setRegion, onOpen }) {
  const { lang, t, tx, isAr } = useLang();
  const { surprise, toast } = useApp();
  const [sector, setSector] = useState(() => (SECTORS[param('sector')] ? param('sector') : 'all'));
  const [sort, setSort] = useState('gallery');
  const [photosOnly, setPhotosOnly] = useState(false);
  const [jointOnly, setJointOnly] = useState(() => param('joint') === '1');
  const [lovedOnly, setLovedOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [view, setView] = useStored(K.view, VIEW);
  const [seen] = useStored(K.seen, NONE);
  const [recent] = useStored(K.recent, NONE);
  const likes = useTally('like');
  const loved = useMine('like');
  const grid = view.mode === 'grid';

  // A shared link can carry a search: ?q=solar&sector=energy&pillar=future&region=aswan
  useEffect(() => {
    if (param('q')) setQuery(param('q'));
    if (PILLARS[param('pillar')]) setPillar(param('pillar'));
    if (REGIONS[param('region')]) setRegion(param('region'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const put = (key, value) => (value ? qs.set(key, value) : qs.delete(key));
    put('q', query.trim());
    put('pillar', pillar === 'all' ? '' : pillar);
    put('sector', sector === 'all' ? '' : sector);
    put('region', region || '');
    put('joint', jointOnly ? '1' : '');
    const next = `${window.location.pathname}${qs.toString() ? `?${qs}` : ''}${window.location.hash}`;
    if (next !== window.location.pathname + window.location.search + window.location.hash) window.history.replaceState(null, '', next);
  }, [query, pillar, sector, region, jointOnly]);

  useEffect(() => {
    const on = () => setJointOnly(true);
    window.addEventListener('athar:joint', on);
    return () => window.removeEventListener('athar:joint', on);
  }, []);

  // Any change of filter starts the list from the top again.
  useEffect(() => setLimit(PAGE), [pillar, query, region, sector, sort, photosOnly, lovedOnly, jointOnly]);

  const base = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    return ACHIEVEMENTS.filter(
      (a) =>
        (pillar === 'all' || a.pillar === pillar) &&
        (sector === 'all' || a.sector === sector) &&
        (!photosOnly || a.image) &&
        (!jointOnly || a.joint) &&
        (!lovedOnly || loved.includes(a.id)) &&
        words.every((w) => SEARCH[a.id].includes(w))
    );
  }, [pillar, query, sector, photosOnly, lovedOnly, jointOnly, loved]);

  const results = useMemo(() => {
    const list = region ? base.filter((a) => a.regions.includes(region)) : base;
    if (sort === 'name') return [...list].sort((a, b) => t(a.title).localeCompare(t(b.title), lang));
    if (sort === 'loved') return [...list].sort((a, b) => (likes[b.id] || 0) - (likes[a.id] || 0));
    if (sort === 'unread') return [...list].sort((a, b) => Number(seen.includes(a.id)) - Number(seen.includes(b.id)));
    return list;
  }, [base, region, sort, likes, seen, lang, t]);
  const page = results.slice(0, limit);

  const count = (test) => ACHIEVEMENTS.filter(test).length;
  const sectorCount = (key) => count((a) => a.sector === key && (pillar === 'all' || a.pillar === pillar));
  const counts = useMemo(() => {
    const c = {};
    base.forEach((a) => a.regions.forEach((r) => (c[r] = (c[r] || 0) + 1)));
    return c;
  }, [base]);
  const names = useMemo(() => {
    const n = {};
    base.forEach((a) => a.regions.forEach((r) => (n[r] = [...(n[r] || []), t(a.title)])));
    return n;
  }, [base, t]);

  const tabs = [
    { key: 'all', label: tx('الكل', 'All'), sub: tx(`${ACHIEVEMENTS.length} مشروعًا`, `${ACHIEVEMENTS.length} projects`) },
    ...Object.entries(PILLARS).map(([key, p]) => ({ key, label: t(p), sub: `${t(p.sub)} · ${count((a) => a.pillar === key)}` })),
  ];

  const filtered = pillar !== 'all' || sector !== 'all' || region || query.trim() || photosOnly || lovedOnly || jointOnly;
  const reset = () => {
    setQuery('');
    setPillar('all');
    setSector('all');
    setRegion(null);
    setPhotosOnly(false);
    setJointOnly(false);
    setLovedOnly(false);
  };
  const shareSearch = async () => {
    if (await copyText(`${window.location.origin}${window.location.pathname}${window.location.search}#explore`))
      toast({ ar: 'نُسخ رابط هذا البحث.', en: 'A link to this search was copied.' });
  };
  const lastSeen = recent.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean).slice(0, 5);

  const Arrow = isAr ? ChevronLeft : ChevronRight;
  const toggle = (on) =>
    `chip inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${
      on ? 'border-nile bg-nile text-white' : 'border-hairline bg-white text-nile/75 hover:border-nile/45'
    }`;
  const meta = (a) => (
    <span className="flex flex-wrap items-center gap-2">
      <PillarBadge pillar={a.pillar} />
      <span className="text-xs text-nile/65">{t(SECTORS[a.sector])}</span>
      {seen.includes(a.id) && (
        <span className="inline-flex items-center gap-0.5 text-[0.6875rem] font-bold text-nile/65">
          <Check className="h-3 w-3" aria-hidden="true" />
          {tx('قرأتها', 'Read')}
        </span>
      )}
      {likes[a.id] > 0 && (
        <span className="inline-flex items-center gap-0.5 text-[0.6875rem] font-bold tabular-nums text-nile/65">
          <Heart className={`h-3 w-3 ${loved.includes(a.id) ? 'fill-gold text-gold' : ''}`} aria-hidden="true" />
          {num(likes[a.id])}
        </span>
      )}
    </span>
  );

  return (
    <section id="explore" className="py-20 sm:py-28">
      {/* anchors for the three pillars */}
      <span id="identity" aria-hidden="true" />
      <span id="belonging" aria-hidden="true" />
      <span id="future" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="mt-3 font-display text-4xl leading-tight text-nile sm:text-6xl">{tx('فهرس المعرض: ابحث وصفِّ', 'The gallery index: search and filter')}</h2>
            <p className="mt-3 text-base leading-relaxed text-nile/65">
              {tx(
                'صفِّ حسب محاور المسابقة الثلاثة أو حسب القطاع، ابحث بالعربية أو الإنجليزية، أو اختر موقعًا من الخريطة. اضغط على أي مشروع للتفاصيل والمصدر الموثق.',
                'Filter by the competition’s three pillars or by sector, search in Arabic or English, or pick a place on the map. Click any project for details and its verified source.'
              )}
            </p>
          </div>
          <button
            onClick={surprise}
            className="inline-flex items-center gap-2 rounded-full bg-nile/[0.07] px-4 py-2.5 text-sm font-semibold text-nile transition-colors duration-200 hover:bg-nile/[0.12]"
          >
            <Shuffle className="h-4 w-4 text-nile/65" aria-hidden="true" />
            {tx('فاجئني بمشروع', 'Surprise me')}
          </button>
        </Reveal>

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
                  className={`shrink-0 rounded-2xl border px-4 py-2.5 text-start transition-colors duration-200 ${
                    active ? 'border-nile bg-nile text-white' : 'border-transparent bg-white text-nile hover:bg-white/60'
                  }`}
                >
                  <span className="block text-sm font-extrabold">{tab.label}</span>
                  <span className={`block text-[0.6875rem] ${active ? 'text-white/70' : 'text-nile/65'}`}>{tab.sub}</span>
                </button>
              );
            })}
          </div>

          <label className="relative block w-full lg:w-80">
            <span className="sr-only">{tx('بحث', 'Search')}</span>
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nile/65" aria-hidden="true" />
            <input
              id="index-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx('ابحث: أسوان، طاقة، Museum…', 'Search: Aswan, energy, متحف…')}
              className="w-full rounded-sm border border-nile/50 bg-white py-3 pe-16 ps-10 text-sm text-nile shadow-card placeholder:text-nile/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
            {query ? (
              <button onClick={() => setQuery('')} className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-nile/65 hover:text-nile" aria-label={tx('مسح البحث', 'Clear search')}>
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 rounded-sm border border-hairline px-1.5 py-0.5 font-mono text-[0.6875rem] font-bold text-nile/65 lg:block">/</kbd>
            )}
          </label>
        </div>

        {/* Sectors */}
        <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible" role="group" aria-label={tx('القطاعات', 'Sectors')}>
          {[['all', tx('كل القطاعات', 'All sectors'), null], ...Object.entries(SECTORS).map(([key, s]) => [key, t(s), sectorCount(key)])]
            .filter(([key, , n]) => key === 'all' || n > 0 || key === sector)
            .map(([key, label, n]) => (
              <button key={key} onClick={() => setSector(key)} aria-pressed={sector === key} className={toggle(sector === key)}>
                {label}
                {n != null && <span className="font-semibold tabular-nums text-nile/65">{n}</span>}
              </button>
            ))}
        </div>

        {lastSeen.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
            <span className="font-bold text-nile/65">{tx('قرأت مؤخرًا:', 'Recently read:')}</span>
            {lastSeen.map((a) => (
              <button key={a.id} onClick={() => onOpen(a)} className="font-semibold text-link hover:underline">
                {t(a.title)}
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <EgyptMap selected={region} onSelect={setRegion} counts={counts} names={names} />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <p className="me-auto text-sm font-semibold text-nile/65" aria-live="polite">
                {tx(`عرض ${results.length} من ${ACHIEVEMENTS.length}`, `Showing ${results.length} of ${ACHIEVEMENTS.length}`)}
                {region && (
                  <>
                    {' · '}
                    <span className="text-gold-dark">{t(REGIONS[region])}</span>
                  </>
                )}
              </p>
              <button onClick={() => setJointOnly((v) => !v)} aria-pressed={jointOnly} className={toggle(jointOnly)}>
                <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('مصر والسعودية', 'Egypt and Saudi Arabia')}
              </button>
              <button onClick={() => setPhotosOnly((v) => !v)} aria-pressed={photosOnly} className={toggle(photosOnly)}>
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('بصور حقيقية', 'With photos')}
              </button>
              <button onClick={() => setLovedOnly((v) => !v)} aria-pressed={lovedOnly} className={toggle(lovedOnly)}>
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('المفضلة', 'Favourites')}
              </button>
              <label className="sr-only" htmlFor="index-sort">
                {tx('ترتيب النتائج', 'Sort results')}
              </label>
              <select
                id="index-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="chip rounded-sm border border-nile/50 bg-white px-2.5 py-1.5 text-xs font-bold text-nile focus:border-accent focus:outline-none"
              >
                <option value="gallery">{tx('ترتيب المعرض', 'Gallery order')}</option>
                <option value="name">{tx('أبجديًا', 'A to Z')}</option>
                <option value="loved">{tx('الأكثر إعجابًا', 'Most liked')}</option>
                <option value="unread">{tx('ما لم أقرأه أولًا', 'Unread first')}</option>
              </select>
              <div className="flex" role="group" aria-label={tx('طريقة العرض', 'Layout')}>
                <button onClick={() => setView({ mode: 'list' })} aria-pressed={!grid} className={`${toggle(!grid)} rounded-e-none px-2.5`} aria-label={tx('قائمة', 'List')}>
                  <List className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => setView({ mode: 'grid' })} aria-pressed={grid} className={`${toggle(grid)} -ms-px rounded-s-none px-2.5`} aria-label={tx('شبكة', 'Grid')}>
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {filtered && (
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
                <button onClick={reset} className="inline-flex items-center gap-1 text-nile underline underline-offset-4 hover:text-link">
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('امسح كل المرشحات', 'Clear all filters')}
                </button>
                <button onClick={shareSearch} className="inline-flex items-center gap-1 text-nile/65 underline underline-offset-4 hover:text-nile">
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('انسخ رابط هذا البحث', 'Copy a link to this search')}
                </button>
              </div>
            )}

            {results.length > 0 && !grid && (
              <ul className="divide-y divide-hairline overflow-hidden rounded-3xl bg-white">
                {page.map((a) => (
                  <li key={a.id}>
                    <button
                      onClick={() => onOpen(a)}
                      aria-haspopup="dialog"
                      className="group flex w-full items-center gap-4 p-3 text-start transition-colors duration-200 hover:bg-alabaster sm:p-4"
                    >
                      <Media item={a} small className="block h-16 w-24 shrink-0 rounded-xl sm:h-20 sm:w-32" />
                      <span className="min-w-0 flex-1">
                        {meta(a)}
                        <span className="mt-1.5 block text-base font-extrabold leading-snug text-nile">{t(a.title)}</span>
                        <span className="mt-0.5 block text-sm font-semibold text-gold-dark">{t(a.metric)}</span>
                      </span>
                      <Arrow className="h-5 w-5 shrink-0 text-nile/65 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {results.length > 0 && grid && (
              <ul className="grid gap-4 sm:grid-cols-2">
                {page.map((a) => (
                  <li key={a.id}>
                    <button
                      onClick={() => onOpen(a)}
                      aria-haspopup="dialog"
                      className="hairline-card group flex h-full w-full flex-col overflow-hidden text-start transition-shadow duration-200 hover:shadow-lift"
                    >
                      <Media item={a} className="block h-36 w-full" sizes="(min-width: 640px) 330px, 100vw" />
                      <span className="flex flex-1 flex-col p-4">
                        {meta(a)}
                        <span className="mt-2 block text-base font-extrabold leading-snug text-nile">{t(a.title)}</span>
                        <span className="mt-1 block text-sm font-semibold text-gold-dark">{t(a.metric)}</span>
                        <span className="mt-2 block text-xs leading-relaxed text-nile/65">{t(a.summary)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {results.length > limit && (
              <button
                onClick={() => setLimit((n) => n + PAGE)}
                className="mt-4 w-full rounded-full border border-hairline bg-white px-5 py-3 text-sm font-bold text-nile transition-colors duration-200 hover:border-nile/45"
              >
                {tx(`اعرض المزيد (${results.length - limit} متبقية)`, `Show more (${results.length - limit} left)`)}
              </button>
            )}
            {!results.length && (
              <div className="hairline-card flex flex-col items-center px-6 py-16 text-center">
                <Search className="h-8 w-8 text-gold" aria-hidden="true" />
                <p className="mt-4 text-lg font-bold text-nile">{tx('لا توجد نتائج مطابقة', 'No matching milestones')}</p>
                <p className="mt-1 text-sm text-nile/65">
                  {lovedOnly && !loved.length
                    ? tx('لم تضف مشروعًا إلى مفضلتك بعد. اضغط القلب في أي لوحة.', 'You have no favourites yet. Tap the heart on any plaque.')
                    : tx('جرّب كلمة أخرى أو أعد ضبط المرشحات.', 'Try another keyword or reset the filters.')}
                </p>
                <button onClick={reset} className="mt-5 rounded-sm bg-nile px-5 py-2.5 text-sm font-bold text-white">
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
