import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, BookOpen, ChevronLeft, ChevronRight, Lightbulb, MapPin, PenLine, ShieldCheck, ZoomIn } from 'lucide-react';
import { ACHIEVEMENTS, PILLARS } from '../data/achievements.js';
import Media from './Media.jsx';
import { MESSAGES } from '../data/messages.js';
import { useLang } from '../i18n.js';
import { useViewer } from '../viewer.js';

// The Athar Gallery: a dark exhibition corridor. Scrolling down moves the visitor sideways
// through three halls (one per competition pillar); each milestone is a lit exhibit with a plaque.

const HALL_TEXT = {
  identity: {
    ar: 'حيث يلتقي إرث سبعة آلاف عام بعمارة الغد.',
    en: 'Where seven thousand years of heritage meet the architecture of tomorrow.',
  },
  belonging: {
    ar: 'إنجازات تصل إلى بيت كل مواطن: القرية، والعيادة، والطريق، وشبكة الكهرباء.',
    en: 'Achievements that reach every citizen’s door: the village, the clinic, the commute and the grid.',
  },
  future: {
    ar: 'مشروعات تصل مصر بالعالم وترسم ملامح رؤية 2030.',
    en: 'Projects that connect Egypt to the world and draw the outline of Vision 2030.',
  },
};

const HALLS = Object.keys(PILLARS).map((key) => ({
  key,
  items: ACHIEVEMENTS.filter((a) => a.pillar === key && a.featured),
}));
const TOTAL = HALLS.reduce((n, h) => n + h.items.length, 0);
const ALL = ACHIEVEMENTS.length;
const pad = (n) => String(n).padStart(2, '0');
// Sideways pixels travelled per pixel of vertical scroll: keeps the walk short.
const SPEED = 1.7;

function HallIntro({ hall, index, innerRef }) {
  const { t, tx } = useLang();
  const p = PILLARS[hall.key];
  return (
    <section
      ref={innerRef}
      data-panel
      aria-label={t(p)}
      className="flex w-[min(86vw,560px)] shrink-0 flex-col justify-center pe-[6vw]"
    >
      <span
        className="font-display text-[clamp(7rem,18vw,13rem)] leading-[0.8] text-transparent"
        style={{ WebkitTextStroke: '1.5px rgb(var(--c-gold) / 0.7)' }}
        aria-hidden="true"
      >
        {p.chapter}
      </span>
      <p className="mt-6 text-sm font-bold text-gold">
        {tx(`القاعة ${index + 1} من ${HALLS.length}`, `Hall ${index + 1} of ${HALLS.length}`)} · {t(p.sub)}
      </p>
      <h2 className="mt-2 font-display text-5xl leading-tight text-white sm:text-6xl">{t(p)}</h2>
      <p className="mt-4 max-w-md text-lg leading-relaxed text-white/60">{t(HALL_TEXT[hall.key])}</p>
      <p className="mt-6 text-sm text-white/55">
        {tx(`${hall.items.length} قطع معروضة`, `${hall.items.length} exhibits`)}
      </p>
    </section>
  );
}

function Exhibit({ item, number, onOpen }) {
  const { t, tx } = useLang();
  const view = useViewer();
  const lead = item.stats[0];
  return (
    <article data-panel data-n={number} className="relative flex w-[min(80vw,460px)] shrink-0 flex-col justify-center">
      {/* spotlight from the ceiling */}
      <div
        className="pointer-events-none absolute inset-x-[-15%] top-0 h-[70%]"
        style={{ background: 'radial-gradient(ellipse 50% 60% at 50% 0%, rgb(var(--c-gold) / 0.16), transparent 70%)' }}
        aria-hidden="true"
      />
      <p className="relative mb-3 text-xs font-semibold tabular-nums text-white/55">
        {tx('القطعة', 'Exhibit')} {pad(number)} / {pad(TOTAL)}
      </p>
      <button
        onClick={() => (item.image ? view(item) : onOpen(item))}
        className="group relative block overflow-hidden rounded-3xl ring-1 ring-white/15 transition-shadow duration-200 ease-out hover:ring-white/40 focus-visible:ring-2 focus-visible:ring-white"
        style={{ boxShadow: '0 30px 60px -20px rgb(0 0 0 / 0.8)' }}
        aria-label={
          item.image
            ? tx(`كبّر صورة ${t(item.title)}`, `Enlarge the photo of ${t(item.title)}`)
            : tx(`افتح لوحة ${t(item.title)}`, `Open the plaque for ${t(item.title)}`)
        }
        tabIndex={-1}
      >
        <Media item={item} plate sizes="(min-width: 640px) 460px, 80vw" className="block aspect-[4/3] max-h-[32vh] w-full [@media(max-height:700px)]:max-h-[22vh]" />
        {item.image && (
          <span className="absolute bottom-2 end-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur px-2.5 py-1.5 text-[0.6875rem] font-bold text-white transition-colors duration-200 group-hover:bg-gold group-hover:text-vault">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('كبّر الصورة', 'Enlarge photo')}
          </span>
        )}
      </button>

      {/* the plaque */}
      <div className="relative mt-5 rounded-3xl bg-white p-6 text-nile">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-4xl leading-none text-gold-dark">{t(lead.value)}</span>
          <span className="text-xs font-semibold leading-snug text-nile/65">{t(lead.label)}</span>
        </div>
        <h3 className="mt-3 text-lg font-extrabold leading-snug">{t(item.title)}</h3>
        {MESSAGES[item.id] && (
          <p className="mt-2 text-sm leading-relaxed text-nile/75 [@media(max-height:700px)]:line-clamp-2">{t(MESSAGES[item.id].scale)}</p>
        )}
        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-nile/65">
          <MapPin className="h-3.5 w-3.5 text-nile/65" aria-hidden="true" />
          {t(item.location)}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-verified">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {tx('مصدر رسمي', 'Official source')}
          </span>
          <button
            onClick={() => onOpen(item)}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-accent-hover"
            aria-haspopup="dialog"
          >
            <BookOpen className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            {tx('اقرأ اللوحة', 'Read the plaque')}
          </button>
        </div>
      </div>
    </article>
  );
}

const Corridor = forwardRef(function Corridor({ onOpen, onHall }, ref) {
  const { t, tx, isAr } = useLang();
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const trackRef = useRef(null);
  const bgRef = useRef(null);
  const fillRef = useRef(null);
  const hallRefs = useRef({});
  const geo = useRef({ top: 0, distance: 0, scrollLen: 0, vw: 0, trackW: 0, halls: [], exhibits: [], stops: [] });
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState(0);
  const [height, setHeight] = useState(null);

  // Distance of a panel from the corridor entrance, in reading direction.
  const startOf = useCallback(
    (el) => (isAr ? geo.current.trackW - el.offsetLeft - el.offsetWidth : el.offsetLeft),
    [isAr]
  );

  const apply = useCallback(() => {
    const g = geo.current;
    const p = g.scrollLen ? Math.min(1, Math.max(0, (window.scrollY - g.top) / g.scrollLen)) : 0;
    const x = p * g.distance;
    const dir = isAr ? 1 : -1;
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${dir * x}px,0,0)`;
    if (bgRef.current) bgRef.current.style.transform = `translate3d(${dir * x * 0.35}px,0,0)`;
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;
    const centre = x + g.vw * 0.5;
    let idx = -1;
    g.halls.forEach((start, i) => {
      if (centre >= start) idx = i;
    });
    setActive((prev) => (prev === idx ? prev : idx));
    let n = 0;
    g.exhibits.forEach((e) => {
      if (centre >= e.start) n = e.n;
    });
    setPos((prev) => (prev === n ? prev : n));
  }, [isAr]);

  const measure = useCallback(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const vw = stickyRef.current.clientWidth;
    const trackW = track.scrollWidth;
    const distance = Math.max(0, trackW - vw);
    const fromStart = (el) => (isAr ? trackW - el.offsetLeft - el.offsetWidth : el.offsetLeft);
    const panels = [...track.querySelectorAll('[data-panel]')];
    geo.current = {
      top: section.getBoundingClientRect().top + window.scrollY,
      distance,
      scrollLen: distance / SPEED,
      vw,
      trackW,
      exhibits: panels.filter((el) => el.dataset.n).map((el) => ({ start: fromStart(el), n: Number(el.dataset.n) })),
      // where each panel sits when centred on screen
      stops: panels.map((el) => Math.min(distance, Math.max(0, fromStart(el) - (vw - el.offsetWidth) / 2))),
      halls: HALLS.map((h) => {
        const el = hallRefs.current[h.key];
        return el ? (isAr ? trackW - el.offsetLeft - el.offsetWidth : el.offsetLeft) : 0;
      }),
    };
    setHeight(distance / SPEED + window.innerHeight);
    apply();
  }, [apply, isAr]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  // Tell the navbar which hall the visitor is standing in.
  useEffect(() => {
    onHall?.(HALLS[active]?.key ?? null);
  }, [active, onHall]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    };
    const ro = new ResizeObserver(() => measure());
    ro.observe(trackRef.current);
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [apply, measure]);

  const scrollToX = useCallback((x, behavior = 'smooth') => {
    const g = geo.current;
    window.scrollTo({ top: g.top + Math.min(g.distance, Math.max(0, x)) / SPEED, behavior });
  }, []);

  // Step to the next or previous panel (buttons and arrow keys).
  const step = useCallback(
    (dir) => {
      const g = geo.current;
      const x = Math.min(g.distance, Math.max(0, (window.scrollY - g.top) * SPEED));
      const target = dir > 0 ? g.stops.find((v) => v > x + 8) : [...g.stops].reverse().find((v) => v < x - 8);
      if (target !== undefined) scrollToX(target);
      else if (dir > 0) document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' });
    },
    [scrollToX]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.target.closest?.('input, textarea, select') || document.body.style.overflow === 'hidden') return;
      const g = geo.current;
      const y = window.scrollY;
      if (y < g.top - 40 || y > g.top + g.scrollLen + 40) return;
      e.preventDefault();
      const forward = isAr ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
      step(forward ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAr, step]);

  useImperativeHandle(ref, () => ({
    goToStart: () => scrollToX(0),
    goToHall: (key) => {
      const el = hallRefs.current[key];
      if (el) scrollToX(startOf(el) - geo.current.vw * 0.08);
    },
  }));

  // Keyboard visitors: bring the focused exhibit into view instead of letting the browser
  // scroll the clipped container sideways.
  const onFocus = (e) => {
    const panel = e.target.closest('[data-panel]');
    if (stickyRef.current) stickyRef.current.scrollLeft = 0;
    if (!panel) return;
    const g = geo.current;
    scrollToX(startOf(panel) - (g.vw - panel.offsetWidth) / 2, 'auto');
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative bg-vault text-white"
      style={{ height: height ?? undefined }}
      aria-label={tx('معرض أثر', 'The Athar Gallery')}
    >
      <div ref={stickyRef} className="sticky top-0 h-screen overflow-hidden" onScroll={(e) => (e.currentTarget.scrollLeft = 0)}>
        {/* parallax wall lettering */}
        <div
          ref={bgRef}
          className="pointer-events-none absolute inset-y-0 start-0 flex w-max items-center gap-[20vw] whitespace-nowrap ps-[30vw] font-display text-[38vh] leading-none text-white/[0.025]"
          aria-hidden="true"
        >
          <span>أَثَر</span>
          <span>ATHAR</span>
          <span>أَثَر</span>
          <span>ATHAR</span>
        </div>

        {/* floor */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[18vh]"
          style={{ background: 'linear-gradient(to top, rgb(var(--c-nile) / 0.9), transparent)' }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-[9vh] h-px bg-gold/20" aria-hidden="true" />

        {/* hall map / progress */}
        <div className="absolute inset-x-0 top-[calc(var(--nav-h)+12px)] z-10 px-4 sm:px-8">
          <div className="mx-auto flex max-w-3xl items-center gap-2 sm:gap-4">
            {HALLS.map((h, i) => (
              <span
                key={h.key}
                className={`truncate text-[0.6875rem] font-bold transition-colors duration-200 sm:text-xs ${
                  i === active ? 'text-gold' : 'text-white/55'
                }`}
              >
                {PILLARS[h.key].chapter} · {t(PILLARS[h.key])}
              </span>
            ))}
          </div>
          <div className="mx-auto mt-2 h-px max-w-3xl bg-white/10">
            <div ref={fillRef} className="h-px origin-[left] bg-gold rtl:origin-[right]" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>

        {/* walk controls */}
        <div className="absolute inset-x-0 bottom-[2.2vh] z-10 flex items-center justify-center gap-3 px-4">
          <button onClick={() => step(-1)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-nile/45 hover:text-gold" aria-label={tx('السابق', 'Previous')}>
            {isAr ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
          <span className="min-w-[5.5rem] text-center text-xs font-semibold tabular-nums text-white/60" aria-live="polite">
            {pos ? `${pad(pos)} / ${pad(TOTAL)}` : tx('المدخل', 'Entrance')}
          </span>
          <button onClick={() => step(1)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-nile/45 hover:text-gold" aria-label={tx('التالي', 'Next')}>
            {isAr ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>
          <a href="#explore" className="ms-3 text-xs font-semibold text-white/50 underline-offset-4 hover:text-gold hover:underline">
            {tx('تخطَّ إلى الفهرس', 'Skip to the index')}
          </a>
        </div>

        {/* the corridor */}
        <div
          ref={trackRef}
          className="relative flex h-full w-max items-center gap-[7vw] pb-[9vh] pe-[12vw] ps-[8vw] pt-[calc(var(--nav-h)+48px)] will-change-transform"
          onFocus={onFocus}
        >
          <section data-panel className="flex w-[min(86vw,620px)] shrink-0 flex-col justify-center">
            <p className="text-sm font-bold text-gold">{tx('أبدع لوطنك 2 · معرض رقمي', 'Ibdaa Li Watanak 2 · A digital exhibition')}</p>
            <h2 className="mt-3 font-display text-[clamp(3rem,8vw,6rem)] leading-[1.05]">
              {tx('معرض أَثَر', 'The Athar Gallery')}
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/60">
              {tx(
                `ثلاث قاعات و${TOTAL} قطعة مختارة من ${ALL} مشروعًا في الفهرس، ولكل منها مصدر رسمي يمكنك فتحه. مرّر للأسفل لتتجوّل في المعرض.`,
                `Three halls and ${TOTAL} exhibits chosen from the ${ALL} projects in the index, each with an official source you can open. Scroll down to walk the gallery.`
              )}
            </p>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white/55">
              <ArrowDown className="h-4 w-4 text-gold" aria-hidden="true" />
              {tx('مرّر للتجوّل، أو استخدم الأسهم', 'Scroll to walk, or use the arrows')}
            </span>
          </section>

          {HALLS.map((hall, hi) => {
            const offset = HALLS.slice(0, hi).reduce((n, h) => n + h.items.length, 0);
            return [
              <HallIntro
                key={hall.key}
                hall={hall}
                index={hi}
                innerRef={(el) => (hallRefs.current[hall.key] = el)}
              />,
              ...hall.items.map((item, i) => (
                <Exhibit key={item.id} item={item} number={offset + i + 1} onOpen={onOpen} />
              )),
            ];
          })}

          <section data-panel className="flex w-[min(86vw,520px)] shrink-0 flex-col justify-center">
            <p className="text-sm font-bold text-gold">{tx('نهاية المعرض', 'End of the gallery')}</p>
            <h2 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">
              {tx('الدور الآن على فكرتك', 'Now it is your idea’s turn')}
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/60">
              {tx(
                'كل إنجاز في هذا المعرض بدأ فكرة. ضع فكرتك في مختبر أفكار الشباب، أو اكتب حلمك لمصر على جدار الرؤى.',
                'Every exhibit in this gallery began as an idea. Put yours in the Youth Think Tank, or write your dream for Egypt on the Vision Wall.'
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#thinktank"
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-bold text-vault transition-colors duration-200 hover:bg-white"
              >
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                {tx('ضع فكرتك', 'Add your idea')}
              </a>
              <a
                href="#wall"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-bold text-white transition-colors duration-200 hover:border-nile/45"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                {tx('اكتب حلمك', 'Write your dream')}
              </a>
              <a
                href="#explore"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-bold text-white transition-colors duration-200 hover:border-nile/45"
              >
                {tx('فهرس المعرض', 'Gallery index')}
              </a>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
});

export default Corridor;
