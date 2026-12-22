import { useMemo } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS, REGIONS } from '../data/achievements.js';
import { useCountUp, useInView } from '../hooks.js';
import { useLang } from '../i18n.js';
import { num } from '../text.js';
import Media from './Media.jsx';
import { CANAL, DAMIETTA, EGYPT, INTERCONNECT, NILE, P, ROSETTA, VB_H, VB_W } from './EgyptMap.jsx';

const N = ACHIEVEMENTS.length;
const PHOTOS = ACHIEVEMENTS.filter((a) => a.image).length;
const PLACES = Object.keys(REGIONS).length;
// Pins light up from the Mediterranean coast southwards.
const PINS = Object.values(REGIONS).sort((a, b) => b.lat - a.lat);
const GEM = ACHIEVEMENTS.find((a) => a.id === 'gem');

const STATS = [
  { value: 1465, suffix: { ar: 'ميجاوات', en: 'MW' }, label: { ar: 'طاقة نظيفة في بنبان', en: 'of clean power at Benban' }, id: 'benban' },
  { value: 289, suffix: { ar: 'مليون+', en: 'M+' }, label: { ar: 'خدمة طبية في «100 مليون صحة»', en: 'medical services delivered' }, id: 'health-100m' },
  { value: 3000, suffix: { ar: 'ميجاوات', en: 'MW' }, label: { ar: 'هدف الربط الكهربائي مع السعودية', en: 'Egypt-Saudi power link target' }, id: 'egypt-saudi-grid' },
];

function Counter({ value, start }) {
  return <span className="tabular-nums">{num(useCountUp(value, start, 1800))}</span>;
}

// The opening picture: Egypt draws itself, the Nile runs north, and every project site lights up.
function MapOverture() {
  const { tx } = useLang();
  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="hero-map h-full w-full" role="img" aria-label={tx('خريطة مصر ومواقع المشاريع', 'Map of Egypt with the project sites')}>
      <path d={EGYPT} pathLength="1" className="hm-line" fill="rgb(255 255 255 / 0.05)" stroke="rgb(255 255 255 / 0.6)" strokeWidth="1.1" strokeLinejoin="round" />
      <g fill="none" stroke="#5AA9E6" strokeLinecap="round" strokeLinejoin="round">
        <path d={NILE} pathLength="1" className="hm-line hm-nile" strokeWidth="2" />
        <path d={ROSETTA} pathLength="1" className="hm-line hm-delta" strokeWidth="1.4" />
        <path d={DAMIETTA} pathLength="1" className="hm-line hm-delta" strokeWidth="1.4" />
        <path d={CANAL} pathLength="1" className="hm-line hm-delta" strokeWidth="1.5" />
      </g>
      <path d={INTERCONNECT} fill="none" stroke="rgb(var(--c-gold))" strokeWidth="1.5" className="flow-dash hm-fade" style={{ animationDelay: '0s, 2.6s' }} />
      {PINS.map((r, i) => {
        const [x, y] = P(r.lon, r.lat);
        return (
          <g key={`${r.lon}-${r.lat}`} className="hm-pin" style={{ animationDelay: `${1.5 + i * 0.07}s` }}>
            <circle cx={x} cy={y} r="4" fill="rgb(var(--c-gold))" className="pin-pulse" style={{ animationDelay: `${i * 0.21}s` }} />
            <circle cx={x} cy={y} r="3.4" fill="rgb(var(--c-gold))" />
          </g>
        );
      })}
    </svg>
  );
}

export default function Hero({ onExplore }) {
  const { lang, t, tx, isAr } = useLang();
  const { openItem, startTour, goSection } = useApp();
  const [gridRef, visible] = useInView({ threshold: 0.2 });
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  // A different project every day of the year, the same for every visitor that day.
  const today = useMemo(() => {
    const now = new Date();
    const day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400000);
    return ACHIEVEMENTS[day % N];
  }, []);

  const tile = 'relative overflow-hidden rounded-[2rem]';
  const more = 'inline-flex items-center gap-0.5 text-[1.0625rem] text-link hover:underline';

  return (
    <section id="top" className="relative overflow-hidden">
      {/* headline: one idea, centred, large */}
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-14 text-center sm:px-6 sm:pb-14 sm:pt-20">
        <p className="eyebrow hero-in" style={{ animationDelay: '0ms' }}>
          {tx('أثر مصر: سجل الإنجاز الموثق', 'Athar: Egypt’s impact, on the record')}
        </p>
        <h1 className="hero-in mt-3 font-display text-5xl leading-[1.08] text-nile sm:text-7xl lg:text-[5.25rem]" style={{ animationDelay: '80ms' }}>
          {tx('مصر تصنع المستحيل.', 'Egypt, making the impossible.')}
        </h1>
        <p className="hero-in gold-text mx-auto mt-3 max-w-3xl font-display text-2xl leading-snug sm:text-4xl" style={{ animationDelay: '160ms' }}>
          {tx('هويتي، انتمائي، وحلمي للمستقبل.', 'My identity, my belonging, my dream for the future.')}
        </p>
        <p className="hero-in mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-nile/65 sm:text-xl" style={{ animationDelay: '240ms' }}>
          {tx(
            `${N} مشروعًا وإنجازًا مصريًا. كل رقم هنا مرتبط بمصدر رسمي تفتحه وتتحقق منه بنفسك.`,
            `${N} Egyptian projects and milestones. Every figure here links to an official source you can open and check yourself.`
          )}
        </p>
        <div className="hero-in mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-4" style={{ animationDelay: '320ms' }}>
          <button onClick={onExplore} className="rounded-full bg-accent px-6 py-3 text-[1.0625rem] text-white transition-colors duration-200 hover:bg-accent-hover">
            {tx('ادخل المعرض', 'Enter the gallery')}
          </button>
          <button onClick={startTour} className={more}>
            {tx('جولة مصحوبة', 'Take the guided tour')}
            <Chevron className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* bento: the map, a photograph, three figures, the project of the day */}
      <div ref={gridRef} className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className={`${tile} bg-vault text-white lg:col-span-7 lg:row-span-2 lg:min-h-[30rem]`}>
            <div className="relative z-10 flex flex-col p-7 sm:p-10 lg:h-full lg:max-w-[44%]">
              <p className="text-sm font-semibold text-white/55">{tx('خريطة الأثر', 'The impact map')}</p>
              <p className="mt-2 font-display text-3xl leading-tight sm:text-[2.6rem]">
                {[tx(`${N} مشروعًا.`, `${N} projects.`), tx(`${PLACES} موقعًا.`, `${PLACES} places.`), tx('خريطة واحدة.', 'One map.')].map((line) => (
                  <span key={line} className="block whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </p>
              <p className="mt-3 text-base leading-relaxed text-white/55">
                {tx('من الإسكندرية إلى أسوان، ومن العلمين إلى سيناء.', 'From Alexandria to Aswan, from El Alamein to Sinai.')}
              </p>
              <button onClick={() => goSection('explore')} className="mt-5 inline-flex items-center gap-0.5 self-start text-[1.0625rem] text-[#2997FF] hover:underline lg:mt-auto">
                {tx('استكشف الخريطة والفهرس', 'Explore the map and index')}
                <Chevron className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {/* The outer box follows the page direction (map opposite the text); the map itself is never mirrored. */}
            <div className="relative h-72 px-4 pb-6 lg:absolute lg:inset-y-6 lg:end-4 lg:h-auto lg:w-[56%] lg:p-0">
              <div className="h-full w-full" dir="ltr">
                <MapOverture />
              </div>
            </div>
          </div>

          <button
            onClick={() => openItem(GEM)}
            className={`${tile} group min-h-[15rem] bg-vault text-start text-white lg:col-span-5`}
            aria-label={tx(`اقرأ لوحة ${t(GEM.title)}`, `Read the plaque: ${t(GEM.title)}`)}
          >
            <span className="absolute inset-0 block transition-transform duration-700 ease-out group-hover:scale-[1.03]">
              <Media item={GEM} eager className="h-full w-full" sizes="(min-width: 1024px) 520px, 100vw" />
            </span>
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 block p-7">
              <span className="block text-sm font-semibold text-white/75">{tx('هويتي', 'My identity')}</span>
              <span className="mt-1 block font-display text-2xl leading-tight sm:text-3xl">{t(GEM.title)}</span>
              <span className="mt-1 block text-sm text-white/75">{t(GEM.metric)}</span>
            </span>
          </button>

          <div className="grid grid-cols-3 gap-4 lg:col-span-5">
            {STATS.map((s) => {
              const item = ACHIEVEMENTS.find((a) => a.id === s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => openItem(item)}
                  className={`${tile} flex flex-col items-start bg-white p-4 text-start transition-shadow duration-200 hover:shadow-lift sm:p-6`}
                >
                  <span className="block font-display text-2xl leading-none text-nile sm:text-4xl">
                    <Counter value={s.value} start={visible} />
                  </span>
                  <span className="mt-1.5 block text-sm font-semibold text-gold-dark">{t(s.suffix)}</span>
                  <span className="mt-3 block text-xs leading-snug text-nile/65 sm:text-sm">{t(s.label)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <button
            onClick={() => openItem(today)}
            className={`${tile} flex items-center gap-5 bg-white p-6 text-start transition-shadow duration-200 hover:shadow-lift sm:p-7 lg:col-span-7`}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-gold-dark">
                {tx('مشروع اليوم', 'Project of the day')} · {new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' })}
              </span>
              <span className="mt-1 block truncate font-display text-xl text-nile sm:text-2xl">{t(today.title)}</span>
              <span className="mt-0.5 block truncate text-sm text-nile/65">{t(today.metric)}</span>
            </span>
            <span className={`${more} shrink-0`}>
              {tx('اقرأ', 'Read')}
              <Chevron className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
          <div className={`${tile} flex items-center gap-4 bg-white p-6 sm:p-7 lg:col-span-5`}>
            <ShieldCheck className="h-9 w-9 shrink-0 text-verified" strokeWidth={1.6} aria-hidden="true" />
            <p className="text-sm leading-relaxed text-nile/75">
              <strong className="block text-base text-nile">{tx(`لكل مشروع مصدره الرسمي. ${PHOTOS} صورة حقيقية.`, `Every project has its official source. ${PHOTOS} real photographs.`)}</strong>
              {tx('لا رابط مخترع، ولا صورة مجهولة المصدر.', 'No invented links, and no picture of unknown origin.')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
