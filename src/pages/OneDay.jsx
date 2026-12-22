import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { useFonts } from '../fonts.js';
import { calm, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { HOURS, SKIES } from './one-day/scenes.js';
import Split from './one-day/Split.jsx';
import Tomorrow, { YEAR } from './one-day/Tomorrow.jsx';
import { CSS } from './one-day/style.js';

const FONTS = 'Rakkas&family=Tajawal:wght@400;500;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,700';
const BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

// "One Day, Twice": the same imagined Egyptian family's day, told as it was and as it is.
// Each hour holds one documented change; the visitor drags a line across it.
export default function OneDay() {
  const { t, tx, isAr } = useLang();
  const { closePage, openItem } = useApp();
  useFonts(FONTS);
  useEscape(true, closePage);
  useLockScroll(true);

  const root = useRef(null);
  const bar = useRef(null);
  const still = useMemo(() => calm(), []);
  const hours = useMemo(() => HOURS.filter((h) => BY_ID[h.id]).map((h) => ({ ...h, item: BY_ID[h.id] })), []);
  const last = hours.length; // index of the blank 2040 page
  const [active, setActive] = useState(-1);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);

  // The sky follows whichever hour sits across the middle of the screen.
  useEffect(() => {
    const el = root.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.hour))),
      { root: el, rootMargin: '-48% 0px -48% 0px' }
    );
    el.querySelectorAll('[data-hour]').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [last]);

  const onScroll = () => {
    const el = root.current;
    const p = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
    if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
  };

  const sky = active >= last ? SKIES[SKIES.length - 1] : SKIES[Math.min(active + 1, SKIES.length - 2)];
  const sunX = isAr ? 100 - sky.sun[0] : sky.sun[0];
  const Back = isAr ? ArrowRight : ArrowLeft;
  const current = active >= 0 && active < last ? hours[active].time : active >= last ? String(YEAR) : null;

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="od-title"
      onScroll={onScroll}
      className="page-root od fixed inset-0 z-[45] overflow-y-auto overflow-x-hidden outline-none"
      style={{
        '--sky': sky.sky,
        '--display': isAr ? "'Rakkas', 'Tajawal', serif" : "'Bricolage Grotesque', system-ui, sans-serif",
        '--body': isAr ? "'Tajawal', system-ui, sans-serif" : "'Bricolage Grotesque', system-ui, sans-serif",
        '--dw': isAr ? 400 : 700,
        '--origin': isAr ? 'right' : 'left',
      }}
    >
      <style>{CSS}</style>

      <div className="od-sky" aria-hidden="true">
        <div className="od-glow" style={{ left: `${sunX}%`, top: `${sky.sun[1]}%`, background: `radial-gradient(circle, ${sky.glow} 0%, transparent 62%)` }} />
        <div className={`od-sun ${sky.night ? 'is-night' : ''}`} style={{ left: `${sunX}%`, top: `${sky.sun[1]}%` }} />
      </div>
      <div ref={bar} className="od-bar" aria-hidden="true" />

      <header className="pointer-events-none sticky top-0 z-20 flex items-start justify-between gap-3 px-3 pt-3 sm:px-6 sm:pt-5 print:hidden">
        <button type="button" onClick={closePage} className="od-plate od-btn pointer-events-auto">
          <Back className="h-4 w-4" aria-hidden="true" />
          {tx('العودة إلى المعرض', 'Back to the gallery')}
        </button>
        {current && (
          <p className="od-btn od-btn-solid od-display pointer-events-auto text-[1.375rem]" aria-hidden="true">
            {current}
          </p>
        )}
      </header>

      <main className="relative z-[1]">
        {/* Before the first hour */}
        <section data-hour="-1" className="mx-auto flex min-h-[86vh] max-w-7xl flex-col justify-center px-5 pb-16 pt-8 sm:px-10">
          <p className="od-kicker">{tx('مصر: هويتي وانتمائي وحلمي للمستقبل', 'Egypt: my identity, my belonging, my dream for the future')}</p>
          <h1 id="od-title" className="od-title mt-6">
            <span className="block">{tx('يوم،', 'One Day,')}</span>
            <span className="block ps-[14vw] sm:ps-[26%]">{tx('مرّتين', 'Twice')}</span>
          </h1>
          <div className="mt-12 grid gap-10 md:grid-cols-12">
            <p className="od-lead md:col-span-6 md:col-start-7">
              {tx(
                'يوم واحد في حياة عائلة مصرية، نرويه مرّتين: كما كان، وكما صار. في كل ساعة تغيير واحد موثّق. اسحب الخط الأصفر لترى ما تغيّر، أو استعمل الشريط تحته.',
                'One day in the life of an Egyptian family, told twice: as it was, and as it is. Each hour holds one documented change. Drag the yellow line to see what changed, or use the slider beneath it.'
              )}
            </p>
            <div className="md:col-span-5 md:row-start-1">
              <p className="od-plate od-sign">{tx('عائلة متخيّلة، والأرقام حقيقية', 'An imagined family; the figures are real')}</p>
              <p className="od-family mt-6">
                {tx(
                  'منى مهندسة تعمل في العاصمة الإدارية الجديدة، وابنتها سلمى طالبة في المرحلة الثانوية، والجدة سعاد تسكن معهما في مدينة نصر بالقاهرة. أما أحمد، الأب، فيعمل في جدة، ويحضر كل مساء على شاشة الهاتف.',
                  'Mona is an engineer who works in the New Administrative Capital. Her daughter Salma is in secondary school, and Grandmother Soad lives with them in Nasr City, Cairo. Ahmed, the father, works in Jeddah and joins them every evening on a phone screen.'
                )}
              </p>
            </div>
          </div>
          <p className="od-hint mt-14">{tx('يبدأ اليوم مع أول ضوء. انزل مع ساعاته.', 'The day begins at first light. Scroll down through its hours.')}</p>
        </section>

        {hours.map((h, i) => (
          <Hour key={h.id} h={h} i={i} t={t} tx={tx} isAr={isAr} still={still} onPlaque={() => openItem(h.item)} />
        ))}

        {/* The last page is blank */}
        <section data-hour={last} aria-labelledby="od-year" className="od-last">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-10 sm:py-32">
            <p className="od-plate od-sign">{tx('الصفحة الأخيرة', 'The last page')}</p>
            <h2 id="od-year" className="od-time mt-8">
              {YEAR}
            </h2>
            <p className="od-moment mt-8 max-w-2xl">
              {tx(
                'هذه الساعة لم تُكتب بعد. يوم عائلتك في المستقبل، بكلماتك أنت.',
                'This hour has not been written yet. Your family’s day in the future, in your own words.'
              )}
            </p>
            <div className="mt-12">
              <Tomorrow tx={tx} />
            </div>
            <p className="od-close mt-24 max-w-3xl">{tx('انتهى اليوم، والغد يبدأ من جملتك.', 'The day is over. Tomorrow starts with your sentence.')}</p>
            <button type="button" onClick={closePage} className="od-plate od-btn mt-8">
              <Back className="h-4 w-4" aria-hidden="true" />
              {tx('العودة إلى المعرض', 'Back to the gallery')}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function Hour({ h, i, t, tx, isAr, still, onPlaque }) {
  const a = h.item;
  const figures = h.figures(a, t);
  const flip = i % 2 === 1;
  const headId = `od-h-${h.id}`;
  return (
    <section data-hour={i} aria-labelledby={headId} className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-10">
        <div className="grid items-end gap-8 md:grid-cols-12">
          <div className={`md:col-span-7 ${flip ? 'md:col-start-6' : ''}`}>
            <p className="od-plate od-sign">
              {t(h.place)}
              <small>{h.id === 'egypt-saudi-grid' ? tx('جدة والقاهرة', 'Jeddah and Cairo') : tx('مدينة نصر، القاهرة', 'Nasr City, Cairo')}</small>
            </p>
            <h2 id={headId} className="mt-6">
              <span className="od-time">{h.time}</span>
              <span className="od-part">{t(h.part)}</span>
            </h2>
          </div>
          <div className={`md:col-span-5 ${flip ? 'md:col-start-1 md:row-start-1' : ''}`}>
            <p className="od-moment">{t(h.moment)}</p>
            {h.coda && <p className="od-coda mt-5">{t(h.coda)}</p>}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-7xl sm:px-10">
        <Split before={h.before} now={h.now} figures={figures} isAr={isAr} tx={tx} t={t} still={still} labelId={headId} />
      </div>

      <div className="mx-auto mt-10 max-w-7xl px-5 sm:px-10">
        <div className={`max-w-3xl ${flip ? 'ms-auto' : ''}`}>
          <p className="od-kicker">{t(a.title)}</p>
          <p className="od-metric mt-2">{t(a.metric)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-8">
            <a href={a.source.url} target="_blank" rel="noopener noreferrer" className="od-link">
              {tx('المصدر: ', 'Source: ')}
              {t(a.source.publisher)}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{tx('(يفتح في نافذة جديدة)', '(opens in a new tab)')}</span>
            </a>
            <button type="button" onClick={onPlaque} className="od-link">
              {tx('اقرأ اللوحة', 'Read the plaque')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
