import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ExternalLink } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { GOVERNORATES, JEDDAH, distanceKm, govByKey } from '../data/governorates.js';
import { useFonts } from '../fonts.js';
import { calm } from '../hooks.js';
import { useLang } from '../i18n.js';
import { num } from '../text.js';
import { CANAL, DAMIETTA, EGYPT, NILE, ROSETTA } from './EgyptMap.jsx';

/* ضفّتان | Two Shores
   The Red Sea is the page: Jeddah glows on one shore, the visitor's home on the other, and the
   projects the two countries share cross the water one by one. The lines and dots are a drawing;
   every figure comes from the dataset and opens its official source. */

const S = 30;
const Q = (lon, lat) => [(lon - 17.5) * S, (32.5 - lat) * S];
const shape = (pts) => pts.map(([lon, lat], i) => `${i ? 'L' : 'M'}${Q(lon, lat).map((n) => n.toFixed(1)).join(' ')}`).join(' ') + ' Z';

// All land around the Red Sea in one outline; the sea is what is left.
const LAND = shape([
  [10, 33.5], [20, 32.2], [25, 31.6], [27.3, 31.37], [28.5, 30.95], [29.9, 31.2], [30.4, 31.5], [31, 31.6], [31.8, 31.5],
  [32.3, 31.27], [33.4, 31.15], [34.22, 31.32], [34.9, 32.3], [35.5, 33.5], [35.9, 35], [50, 35], [50, 12], [43.5, 12.6],
  [43.0, 14.0], [42.8, 15.5], [42.5, 16.4], [42.0, 17.3], [41.2, 18.6], [40.4, 19.6], [39.6, 20.6], [39.17, 21.5], [39.1, 22.3],
  [38.6, 23.0], [38.0, 24.1], [37.2, 24.9], [36.6, 25.8], [35.7, 27.2], [35.2, 28.1], [35.0, 29.55], [34.9, 29.5], [34.6, 28.9],
  [34.43, 28.1], [34.25, 27.75], [33.75, 28.1], [33.2, 28.6], [32.6, 29.95], [32.45, 29.7], [32.7, 29.1], [33.25, 28.2],
  [33.85, 27.2], [34.3, 26.1], [34.95, 24.9], [35.5, 24.1], [35.8, 23.9], [36.9, 22.0], [37.3, 21.0], [37.2, 20.0], [37.4, 19.5],
  [38.5, 18.0], [39.2, 15.6], [40.5, 14.5], [41.7, 13.2], [43.1, 11.6], [43, 9], [10, 9],
]);
// EgyptMap's paths are drawn in another projection; this maps them onto ours.
const FROM_EGYPT_MAP = `translate(${S * 6.5} ${-0.1 * S}) scale(${S / 28} ${S / 30})`;

const VIEWS = {
  wide: { box: `0 ${-0.5 * S} 720 ${14.5 * S}`, fit: 'xMaxYMid slice' },
  tall: { box: `${(29.4 - 17.5) * S} 9 ${10.7 * S} ${20.2 * S}`, fit: 'xMidYMin meet' },
};

const CAIRO = { lon: 31.26, lat: 30.05 };
const at = (p) => Q(p.lon, p.lat);
const item = (id) => ACHIEVEMENTS.find((a) => a.id === id);

// The five crossings. The sentence under each is ours; the figure and source come from the data.
const CROSSINGS = [
  {
    id: 'egypt-saudi-grid',
    from: { lon: 36.57, lat: 28.38 },
    to: { lon: 31.75, lat: 30.1 },
    verb: { ar: 'اسحب الكابل عبر البحر', en: 'Drag the cable across the sea' },
    line: { ar: 'كهرباء تتبادلها الشبكتان، بكابل بحري تحت مياه خليج العقبة.', en: 'Power the two grids exchange, through a submarine cable beneath the Gulf of Aqaba.' },
  },
  {
    id: 'king-salman-university',
    from: JEDDAH,
    to: { lon: 33.62, lat: 28.24 },
    verb: { ar: 'احمل برنامج الملك سلمان إلى سيناء', en: 'Carry the King Salman Program to Sinai' },
    line: { ar: 'جامعة في جنوب سيناء، اتُّفق عليها ضمن برنامج الملك سلمان لتنمية سيناء.', en: 'A university in South Sinai, agreed under the King Salman Program for the Development of Sinai.' },
  },
  {
    id: 'acwa-wind',
    from: JEDDAH,
    to: { lon: 33.85, lat: 26.95 },
    verb: { ar: 'احمل الاستثمار إلى ساحل الغردقة', en: 'Carry the investment to the Hurghada coast' },
    line: { ar: 'شركة سعودية تبني أكبر مزرعة رياح في مصر.', en: 'A Saudi company is building the largest wind farm in Egypt.' },
  },
  {
    id: 'azhar-saudi',
    from: JEDDAH,
    to: CAIRO,
    verb: { ar: 'احمل المنحة إلى الجامع الأزهر', en: 'Carry the grant to Al-Azhar' },
    line: { ar: 'ترميم شامل للأزهر بدأ بتوجيه من الملك عبد الله بن عبد العزيز.', en: 'A full restoration of Al-Azhar, begun on the direction of King Abdullah bin Abdulaziz.' },
  },
  {
    id: 'egypt-saudi-partnership',
    from: JEDDAH,
    to: { lon: 31.4, lat: 29.6 },
    verb: { ar: 'أرسل الاستثمارات إلى مصر', en: 'Send the investment into Egypt' },
    line: { ar: 'استثمارات ومشروعات وتجارة تربط اقتصادَي البلدين.', en: 'Investment, projects and trade that tie the two economies together.' },
    scatter: true,
  },
];

// A gentle arc between two points, bowed towards the north.
function arc(a, b, bend = 0.2) {
  const [ax, ay] = at(a);
  const [bx, by] = at(b);
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  return `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${(mx + nx * len * bend).toFixed(1)} ${(my + ny * len * bend).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
}

// "2,900+" → 2900. Only used to size the symbolic dot field.
const firstNumber = (v) => Number(String(v).replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] || 0);

// Wide screens show the whole sea with the words on the Libyan desert; tall screens crop to the
// Red Sea and put the words below.
function useLayout() {
  const pick = () => {
    const r = window.innerWidth / Math.max(1, window.innerHeight);
    return { view: r >= 1.45 ? 'wide' : 'tall', side: r >= 1 ? 'side' : 'bottom' };
  };
  const [layout, setLayout] = useState(pick);
  useEffect(() => {
    const on = () => setLayout((old) => {
      const next = pick();
      return next.view === old.view && next.side === old.side ? old : next;
    });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return layout;
}

export default function TwoShores({ onExplore }) {
  const { t, tx, isAr } = useLang();
  const { openItem, openPage } = useApp();
  useFonts('Reem+Kufi:wght@500;600;700&family=Instrument+Serif&family=IBM+Plex+Mono:wght@400;500');
  const { view, side } = useLayout();

  const [stage, setStage] = useState('ask'); // ask | home | cross | done
  const [gov, setGov] = useState('');
  const [step, setStep] = useState(0);
  const [progress, setProgressState] = useState(0);
  const progressRef = useRef(0);
  const setProgress = useCallback((v) => {
    progressRef.current = v;
    setProgressState(v);
  }, []);
  const [crossed, setCrossed] = useState([]); // ids completed
  const [drawn, setDrawn] = useState(false);
  const svg = useRef(null);
  const route = useRef(null);
  const samples = useRef([]);
  const drag = useRef(false);
  const anim = useRef(0);
  const panel = useRef(null);

  const home = gov ? govByKey(gov) : null;
  const km = home ? Math.round(distanceKm(JEDDAH, home) / 10) * 10 : 0;
  const current = CROSSINGS[step];
  const currentItem = current ? item(current.id) : null;
  const isDone = current ? crossed.includes(current.id) : false;

  // Draw the thread home once a governorate is chosen.
  useEffect(() => {
    if (!home) return undefined;
    setDrawn(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(id);
  }, [home]);

  // Sample the current route so a drag can follow it.
  useLayoutEffect(() => {
    const p = route.current;
    if (!p || stage !== 'cross') return;
    const len = p.getTotalLength();
    samples.current = Array.from({ length: 81 }, (_, i) => {
      const pt = p.getPointAtLength((len * i) / 80);
      return { x: pt.x, y: pt.y };
    });
  }, [stage, step, view]);

  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  const complete = useCallback(() => {
    if (!current) return;
    setCrossed((list) => (list.includes(current.id) ? list : [...list, current.id]));
    setTimeout(() => panel.current?.querySelector('[data-fact]')?.focus({ preventScroll: true }), 60);
  }, [current]);

  const animateTo = useCallback(
    (target, done) => {
      cancelAnimationFrame(anim.current);
      if (calm()) {
        setProgress(target);
        done?.();
        return;
      }
      const start = performance.now();
      const from = progressRef.current;
      const dur = 260 + Math.abs(target - from) * 900;
      const tick = (now) => {
        const k = Math.min(1, (now - start) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        setProgress(from + (target - from) * e);
        if (k < 1) anim.current = requestAnimationFrame(tick);
        else done?.();
      };
      anim.current = requestAnimationFrame(tick);
    },
    [setProgress]
  );

  const cross = () => animateTo(1, complete);

  const toSvg = (e) => {
    const el = svg.current;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(el.getScreenCTM().inverse());
  };
  const onDown = (e) => {
    if (isDone) return;
    drag.current = true;
    cancelAnimationFrame(anim.current);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const p = toSvg(e);
    let best = 0;
    let bestD = Infinity;
    samples.current.forEach((s, i) => {
      const d = (s.x - p.x) ** 2 + (s.y - p.y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    const next = best / 80;
    setProgress(next);
    if (next >= 0.96) {
      drag.current = false;
      animateTo(1, complete);
    }
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = false;
    if (progressRef.current > 0.55) animateTo(1, complete);
    else animateTo(0);
  };

  const tokenAt = () => {
    const s = samples.current;
    if (!s.length) return current ? at(current.from) : [0, 0];
    const f = progress * 80;
    const i = Math.min(79, Math.floor(f));
    const k = f - i;
    return [s[i].x + (s[i + 1].x - s[i].x) * k, s[i].y + (s[i + 1].y - s[i].y) * k];
  };

  const nextStep = () => {
    cancelAnimationFrame(anim.current);
    setProgress(0);
    if (step + 1 >= CROSSINGS.length) setStage('done');
    else setStep(step + 1);
  };
  const restart = () => {
    setCrossed([]);
    setStep(0);
    setProgress(0);
    setStage('home');
  };

  // The symbolic field of investment dots: about one dot per ten projects, around Egypt's cities.
  const partnership = item('egypt-saudi-partnership');
  const dots = useMemo(() => {
    const count = Math.min(400, Math.round(firstNumber(partnership?.stats[1]?.value?.en ?? partnership?.stats[1]?.value) / 10));
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const places = GOVERNORATES.filter((g) => g.lon < 34);
    return Array.from({ length: count }, (_, i) => {
      const g = places[i % places.length];
      const [x, y] = Q(g.lon + (rand() - 0.5) * 1.1, g.lat + (rand() - 0.5) * 0.9);
      return { x, y, d: Math.round(rand() * 1400) };
    });
  }, [partnership]);

  const scatterOn = crossed.includes('egypt-saudi-partnership');
  const gridOn = crossed.includes('egypt-saudi-grid');
  const [tx0, ty0] = current && stage === 'cross' ? tokenAt() : [0, 0];
  const jx = at(JEDDAH);
  const textFont = isAr ? "'IBM Plex Sans Arabic', 'Inter', sans-serif" : "'Inter', 'IBM Plex Sans Arabic', sans-serif";
  const displayFont = isAr ? "'Reem Kufi', 'IBM Plex Sans Arabic', sans-serif" : "'Instrument Serif', Georgia, serif";

  const btn = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition-colors duration-200';
  const primary = `${btn} bg-[#F2A65A] text-[#0B1416] hover:bg-[#F7BD80]`;
  const ghost = `${btn} border border-[#EDE6D6]/35 text-[#EDE6D6] hover:border-[#EDE6D6]/70`;
  const quiet = 'inline-flex min-h-[44px] items-center text-sm text-[#EDE6D6]/75 underline-offset-4 hover:text-[#EDE6D6] hover:underline';

  return (
    <section
      id="top"
      aria-label={tx('ضفّتان: من جدة إلى مصر', 'Two Shores: from Jeddah to Egypt')}
      className="relative h-[calc(100svh-52px)] min-h-[34rem] overflow-hidden bg-[#0B1416] text-[#EDE6D6]"
      style={{ fontFamily: textFont }}
    >
      {/* the sea, the two shores and every crossing */}
      <svg
        ref={svg}
        viewBox={VIEWS[view].box}
        preserveAspectRatio={VIEWS[view].fit}
        className="absolute inset-0 h-full w-full select-none"
        role="img"
        aria-label={tx('خريطة البحر الأحمر بين مصر والمملكة العربية السعودية', 'Map of the Red Sea between Egypt and Saudi Arabia')}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        dir="ltr"
      >
        <defs>
          <radialGradient id="ts-glow">
            <stop offset="0" stopColor="#F2A65A" stopOpacity="0.55" />
            <stop offset="1" stopColor="#F2A65A" stopOpacity="0" />
          </radialGradient>
          <filter id="ts-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <path d={LAND} fill="#132326" stroke="#2FB6B0" strokeOpacity="0.28" strokeWidth="0.8" strokeLinejoin="round" />
        <g transform={FROM_EGYPT_MAP}>
          <path d={EGYPT} fill="#16302F" stroke="#2FB6B0" strokeOpacity="0.55" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <g fill="none" stroke="#2FB6B0" strokeOpacity="0.6" strokeLinecap="round" vectorEffect="non-scaling-stroke">
            <path d={NILE} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            <path d={ROSETTA} strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
            <path d={DAMIETTA} strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
            <path d={CANAL} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
        </g>

        {/* names */}
        <g fontFamily={displayFont} fill="#EDE6D6" textAnchor="middle">
          <text x={Q(29.2, 26.6)[0]} y={Q(29.2, 26.6)[1]} fontSize="26" opacity="0.16">
            {tx('مصر', 'EGYPT')}
          </text>
          <text x={Q(37.6, 26.9)[0]} y={Q(37.6, 26.9)[1]} fontSize="13" opacity="0.32" transform={`rotate(-37 ${Q(37.6, 26.9).join(' ')})`}>
            {tx('المملكة العربية السعودية', 'SAUDI ARABIA')}
          </text>
          <text x={Q(36.3, 24.3)[0]} y={Q(36.3, 24.3)[1]} fontSize="11" opacity="0.42" fill="#2FB6B0" transform={`rotate(59 ${Q(36.3, 24.3).join(' ')})`} letterSpacing={isAr ? 0 : 3}>
            {tx('البحر الأحمر', 'RED SEA')}
          </text>
        </g>

        {/* city lights that come on when the power link is crossed (a drawing, not data) */}
        {[
          [31.24, 30.05], [29.92, 31.2], [32.55, 29.97], [33.81, 27.26], [32.3, 31.26],
          [39.19, 21.49], [38.06, 24.09], [35.7, 27.35], [36.57, 28.38], [39.03, 22.8],
        ].map(([lon, lat]) => {
          const [x, y] = Q(lon, lat);
          return <circle key={`${lon}${lat}`} cx={x} cy={y} r="9" fill="url(#ts-glow)" className="transition-opacity duration-1000" opacity={gridOn ? 1 : 0} />;
        })}

        {/* governorates */}
        {GOVERNORATES.map((g) => {
          const [x, y] = at(g);
          const on = g.key === gov;
          return (
            <g key={g.key}>
              <circle cx={x} cy={y} r={on ? 3.6 : 2} fill={on ? '#F2A65A' : '#EDE6D6'} opacity={on ? 1 : 0.35} />
              {stage === 'ask' && (
                <circle
                  cx={x}
                  cy={y}
                  r="9"
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => {
                    setGov(g.key);
                    setStage('home');
                  }}
                >
                  <title>{isAr ? g.ar : g.en}</title>
                </circle>
              )}
            </g>
          );
        })}

        {/* completed crossings stay on the water as faint threads */}
        {CROSSINGS.filter((c) => crossed.includes(c.id) && !(stage === 'cross' && c === current)).map((c) => (
          <path key={c.id} d={arc(c.from, c.to)} fill="none" stroke="#2FB6B0" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 4" />
        ))}

        {/* the thread home */}
        {home && (
          <g>
            <path d={arc(JEDDAH, home, 0.16)} fill="none" stroke="#F2A65A" strokeWidth="5" opacity="0.35" filter="url(#ts-soft)" pathLength="1" strokeDasharray="1" strokeDashoffset={drawn ? 0 : 1} style={{ transition: calm() ? 'none' : 'stroke-dashoffset 1.6s cubic-bezier(0.22,1,0.36,1)' }} />
            <path d={arc(JEDDAH, home, 0.16)} fill="none" stroke="#F2A65A" strokeWidth="1.6" pathLength="1" strokeDasharray="1" strokeDashoffset={drawn ? 0 : 1} style={{ transition: calm() ? 'none' : 'stroke-dashoffset 1.6s cubic-bezier(0.22,1,0.36,1)' }} />
            <text x={at(home)[0] - 6} y={at(home)[1] - 7} fontSize="11" fill="#F2A65A" textAnchor="end" fontFamily={textFont} fontWeight="600">
              {isAr ? home.ar : home.en}
            </text>
          </g>
        )}

        {/* the crossing in progress */}
        {stage === 'cross' && current && (
          <g>
            <path ref={route} d={arc(current.from, current.to)} fill="none" stroke="#2FB6B0" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="2 5" />
            <path d={arc(current.from, current.to)} fill="none" stroke="#2FB6B0" strokeWidth="2.2" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - progress} />
            <circle cx={at(current.to)[0]} cy={at(current.to)[1]} r="5" fill="none" stroke="#2FB6B0" strokeWidth="1.2" opacity={isDone ? 1 : 0.6} />
            {!isDone && (
              <g
                transform={`translate(${tx0} ${ty0})`}
                className="cursor-grab active:cursor-grabbing"
                style={{ touchAction: 'none' }}
                onPointerDown={onDown}
                role="button"
                tabIndex={0}
                aria-label={t(current.verb)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    cross();
                  }
                }}
              >
                <circle r="22" fill="transparent" />
                <circle r="13" fill="url(#ts-glow)" className="ts-breathe" />
                <circle r="6.5" fill="#F2A65A" stroke="#0B1416" strokeWidth="1.5" />
              </g>
            )}
          </g>
        )}

        {/* what each crossing leaves behind */}
        {crossed.includes('king-salman-university') &&
          [
            [33.62, 28.24],
            [32.71, 29.59],
            [34.33, 27.91],
          ].map(([lon, lat]) => <circle key={lon} cx={Q(lon, lat)[0]} cy={Q(lon, lat)[1]} r="3" fill="#2FB6B0" className="ts-pop" />)}
        {crossed.includes('acwa-wind') && (
          <g transform={`translate(${Q(33.85, 26.95).join(' ')})`}>
            <g className="ts-pop">
            <line x1="0" y1="0" x2="0" y2="12" stroke="#EDE6D6" strokeWidth="1" />
            <g className="ts-spin">
              <circle r="8" fill="transparent" />
              {[0, 120, 240].map((r) => (
                <line key={r} x1="0" y1="0" x2="0" y2="-8" stroke="#EDE6D6" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${r})`} />
              ))}
            </g>
            </g>
          </g>
        )}
        {crossed.includes('azhar-saudi') && (
          <g transform={`translate(${at(CAIRO).join(' ')})`}>
            <path className="ts-pop" d="M-6 0 H6 M-4.5 0 Q0 -10 4.5 0 M0 -9 V-12" fill="none" stroke="#F2A65A" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        )}
        {scatterOn &&
          dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r="1.1" fill="#F2A65A" className="ts-dot" style={{ animationDelay: `${d.d}ms` }} />
          ))}

        {/* Jeddah */}
        <g transform={`translate(${jx.join(' ')})`}>
          <circle r="16" fill="url(#ts-glow)" className="ts-breathe" />
          <circle r="4.5" fill="#F2A65A" />
          <text x="9" y="4" fontSize="13" fill="#F2A65A" fontFamily={displayFont} fontWeight="700">
            {isAr ? JEDDAH.ar : JEDDAH.en}
          </text>
        </g>
      </svg>

      {/* the panel: words on the land, never on the water */}
      <div
        ref={panel}
        className={
          side === 'side'
            ? 'absolute inset-y-0 left-0 flex w-[min(32rem,36vw)] flex-col justify-center bg-gradient-to-r from-[#0B1416] via-[#0B1416]/90 to-transparent px-8 pe-14 lg:px-12'
            : 'absolute inset-x-0 bottom-0 max-h-[52%] overflow-y-auto bg-gradient-to-t from-[#0B1416] via-[#0B1416]/95 to-transparent px-6 pb-6 pt-14'
        }
        aria-live="polite"
      >
        {stage === 'ask' && (
          <div className="ts-in">
            <p className="text-sm font-medium text-[#F2A65A]">{tx('أثر · من جدة إلى البيت', 'Athar · from Jeddah to home')}</p>
            <h1 className="mt-3 leading-[1.05]" style={{ fontFamily: displayFont, fontSize: 'clamp(2.6rem, 5.4vw, 5rem)', fontWeight: isAr ? 700 : 400 }}>
              {tx('من هنا،', 'From here,')}
              <span className="block text-[#F2A65A]">{tx('كم يبعد البيت؟', 'how far is home?')}</span>
            </h1>
            <p className="mt-5 max-w-sm text-lg leading-relaxed text-[#EDE6D6]/80">
              {tx('نبدأ من جدة. اختر محافظتك في مصر، فنمدّ خيطًا من هنا إلى البيت.', 'We start in Jeddah. Choose your governorate in Egypt, and a thread will run from here to home.')}
            </p>
            <label className="mt-6 block max-w-sm">
              <span className="mb-2 block text-sm text-[#EDE6D6]/75">{tx('محافظتك', 'Your governorate')}</span>
              <select
                value={gov}
                onChange={(e) => {
                  setGov(e.target.value);
                  if (e.target.value) setStage('home');
                }}
                className="min-h-[48px] w-full rounded-2xl border border-[#EDE6D6]/30 bg-[#0B1416] px-4 text-base text-[#EDE6D6] focus:border-[#F2A65A] focus:outline-none"
              >
                <option value="">{tx('اختر محافظة', 'Choose a governorate')}</option>
                {GOVERNORATES.map((g) => (
                  <option key={g.key} value={g.key}>
                    {isAr ? g.ar : g.en}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={onExplore} className={`${quiet} mt-4`}>
              {tx('أو ادخل المعرض مباشرة', 'Or go straight to the gallery')}
            </button>
          </div>
        )}

        {stage === 'home' && home && (
          <div className="ts-in" key={gov}>
            <p className="text-sm text-[#EDE6D6]/75">
              {tx(`من جدة إلى ${home.ar}`, `From Jeddah to ${home.en}`)}
            </p>
            <p className="mt-2 leading-none tabular-nums" style={{ fontFamily: displayFont, fontSize: 'clamp(3.6rem, 8vw, 7rem)', fontWeight: isAr ? 700 : 400 }}>
              {num(km)}
              <span className="ms-3 text-[0.35em] text-[#F2A65A]">{tx('كم', 'km')}</span>
            </p>
            <p className="mt-2 text-xs text-[#EDE6D6]/75" style={{ fontFamily: isAr ? textFont : "'IBM Plex Mono', monospace" }}>
              {tx('مسافة تقريبية في خط مستقيم', 'Approximate straight-line distance')}
            </p>
            <p className="mt-6 max-w-sm text-lg leading-relaxed text-[#EDE6D6]/85">
              {tx(
                'يفصلنا بحر، ويعبره كل يوم ما يجمع البلدين: كهرباء وعلم وطاقة وتراث واستثمار. اعبره بنفسك.',
                'A sea lies between, and every day the things the two countries share cross it: power, learning, energy, heritage and investment. Cross it yourself.'
              )}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button onClick={() => setStage('cross')} className={primary}>
                {tx('ابدأ العبور', 'Start crossing')}
              </button>
              <button
                onClick={() => {
                  setGov('');
                  setStage('ask');
                }}
                className={quiet}
              >
                {tx('غيّر المحافظة', 'Change governorate')}
              </button>
            </div>
          </div>
        )}

        {stage === 'cross' && current && currentItem && (
          <div key={current.id} className="ts-in">
            <p className="flex items-center gap-3 text-sm text-[#EDE6D6]/75">
              <span>{tx(`العبور ${step + 1} من ${CROSSINGS.length}`, `Crossing ${step + 1} of ${CROSSINGS.length}`)}</span>
              <span className="flex gap-1.5" aria-hidden="true">
                {CROSSINGS.map((c, i) => (
                  <span key={c.id} className={`h-1.5 w-5 rounded-full ${i < step || crossed.includes(c.id) ? 'bg-[#F2A65A]' : 'bg-[#EDE6D6]/25'}`} />
                ))}
              </span>
            </p>
            {!isDone ? (
              <>
                <h2 className="mt-4 leading-tight" style={{ fontFamily: displayFont, fontSize: 'clamp(2rem, 3.6vw, 3.2rem)', fontWeight: isAr ? 700 : 400 }}>
                  {t(current.verb)}
                </h2>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-[#EDE6D6]/80">
                  {tx('أمسك النقطة المضيئة على الخريطة واسحبها حتى الضفة الأخرى، أو اضغط الزر.', 'Hold the glowing point on the map and drag it to the other shore, or press the button.')}
                </p>
                <button onClick={cross} className={`${primary} mt-6`}>
                  {tx('اعبر', 'Cross')}
                </button>
              </>
            ) : (
              <div>
                <h2 data-fact tabIndex={-1} className="mt-4 leading-tight outline-none" style={{ fontFamily: displayFont, fontSize: 'clamp(1.9rem, 3.2vw, 2.9rem)', fontWeight: isAr ? 700 : 400 }}>
                  {t(currentItem.title)}
                </h2>
                <p className="mt-3 text-2xl font-semibold leading-snug text-[#F2A65A]">{t(currentItem.metric)}</p>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-[#EDE6D6]/85">{t(current.line)}</p>
                {current.scatter && (
                  <p className="mt-2 text-sm text-[#EDE6D6]/75">
                    {tx('كل نقطة على الخريطة نحو عشرة مشروعات، ومواضعها رمزية.', 'Each dot on the map stands for about ten projects; where they sit is symbolic.')}
                  </p>
                )}
                <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" style={{ fontFamily: isAr ? textFont : "'IBM Plex Mono', monospace" }}>
                  <a href={currentItem.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1 text-[#2FB6B0] underline-offset-4 hover:underline">
                    {tx('المصدر: ', 'Source: ')}
                    {t(currentItem.source.publisher)}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button onClick={() => openItem(currentItem)} className="inline-flex min-h-[44px] items-center text-[#EDE6D6] underline-offset-4 hover:underline">
                    {tx('اقرأ اللوحة', 'Read the plaque')}
                  </button>
                </p>
                <button onClick={nextStep} className={`${primary} mt-4`}>
                  {step + 1 >= CROSSINGS.length ? tx('والعبور الأخير لك', 'The last crossing is yours') : tx('العبور التالي', 'Next crossing')}
                </button>
              </div>
            )}
          </div>
        )}

        {stage === 'done' && (
          <div className="ts-in">
            <h2 className="leading-[1.05]" style={{ fontFamily: displayFont, fontSize: 'clamp(2.4rem, 4.6vw, 4.2rem)', fontWeight: isAr ? 700 : 400 }}>
              {tx('والعبور الأخير لك.', 'The last crossing is yours.')}
            </h2>
            <p className="mt-5 max-w-sm text-lg leading-relaxed text-[#EDE6D6]/85">
              {home
                ? tx(`اكتب سطرًا إلى أهلك في ${home.ar}، واختر له طابعًا من مشروعات بلدك، ثم أرسله.`, `Write a line to your family in ${home.en}, choose a stamp from your country's projects, and send it.`)
                : tx('اكتب سطرًا إلى أهلك في مصر، واختر له طابعًا من مشروعات بلدك، ثم أرسله.', "Write a line to your family in Egypt, choose a stamp from your country's projects, and send it.")}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button onClick={() => openPage('letters', gov || 'cairo')} className={primary}>
                {tx('اكتب رسالتك إلى البيت', 'Write your letter home')}
              </button>
              <button onClick={onExplore} className={ghost}>
                {tx('ادخل المعرض', 'Enter the gallery')}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <button onClick={restart} className={`${quiet} mt-3`}>
              {tx('أعد العبور', 'Cross again')}
            </button>
          </div>
        )}

        <p className="mt-8 text-xs leading-relaxed text-[#EDE6D6]/70">
          {tx('الخطوط والنقاط رسم رمزي، والأرقام من مصادرها الرسمية.', 'Lines and dots are a drawing; the figures come from official sources.')}
        </p>
      </div>
    </section>
  );
}
