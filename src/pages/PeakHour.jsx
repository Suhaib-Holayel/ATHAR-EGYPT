import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { MESSAGES } from '../data/messages.js';
import { useFonts } from '../fonts.js';
import { calm, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { copyText, siteUrl } from '../share.js';
import { useStored } from '../store.js';
import { C, CityLights, Dial, Lane, LinkMap, StatusMark, WINDOW_COUNT } from './peak-hour/parts.jsx';
import { HOURS, STEP, bestDay, hourState, litHours, makeDay, readLink } from './peak-hour/sim.js';

/* ساعة الذروة | Peak Hour
   The visitor runs the Egypt-Saudi power link for one day. Only the link capacities are real (read
   from the plaque). The demand curves are an illustration, and the page says so once, plainly. */

const ITEM = ACHIEVEMENTS.find((a) => a.id === 'egypt-saudi-grid');
const LINK = readLink(ITEM);
const MSG = MESSAGES[ITEM.id] || {};
const BEST_KEY = 'athar-grid-v1';
const NO_BEST = Object.freeze({ p1: 0, full: 0 });
const TICK_MS = 2600;

const FONTS = 'Handjet:wght@300;500;700&family=IBM+Plex+Sans+Arabic:wght@400;600&family=JetBrains+Mono:wght@400;600';

const CSS = `
.ph-root{--ph-surface:${C.surface};--ph-ink:${C.ink};--ph-accent:${C.accent};--ph-stable:${C.stable};--ph-dim:${C.dim};--ph-rule:${C.rule};
  background:var(--ph-surface);color:var(--ph-ink);font-family:'IBM Plex Sans Arabic',system-ui,sans-serif}
.ph-root :focus-visible{outline:3px solid var(--ph-ink);outline-offset:3px}
.ph-root ::selection{background:rgba(57,217,138,.35)}
.ph-scan{background:repeating-linear-gradient(to bottom,rgba(255,255,255,.022) 0 1px,transparent 1px 3px)}
.ph-display{font-family:'Handjet','IBM Plex Sans Arabic',sans-serif;font-weight:700;line-height:.9;letter-spacing:.01em}
.ph-mono{font-family:'JetBrains Mono','IBM Plex Sans Arabic',ui-monospace,monospace;font-variant-numeric:tabular-nums}
.ph-label{font-family:'JetBrains Mono','IBM Plex Sans Arabic',monospace;font-size:.75rem;font-weight:600;color:var(--ph-dim)}
.ph-root[dir=ltr] .ph-label{text-transform:uppercase;letter-spacing:.12em}
.ph-root[dir=rtl] .ph-label{font-family:'IBM Plex Sans Arabic',sans-serif;font-size:.8125rem}
.ph-dim{color:var(--ph-dim)}
.ph-rule{border-color:var(--ph-rule)}
.ph-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:44px;min-width:44px;padding:0 1rem;font-weight:600;font-size:.9375rem;
  border:1px solid rgba(232,229,220,.45);color:var(--ph-ink);background:transparent;transition:background-color .15s,color .15s}
.ph-btn:hover{background:rgba(232,229,220,.1)}
.ph-btn-main{background:var(--ph-ink);color:var(--ph-surface);border-color:var(--ph-ink)}
.ph-btn-main:hover{background:#fff;color:var(--ph-surface)}
.ph-btn:disabled{opacity:.4;cursor:not-allowed}
.ph-link{display:inline-flex;align-items:center;gap:.35rem;min-height:44px;font-weight:600;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
.ph-link:hover{text-decoration-thickness:2px}
.ph-rocker{display:grid;grid-template-columns:1fr 1fr;border:1px solid rgba(232,229,220,.45)}
.ph-rocker label{position:relative;display:flex;align-items:center;gap:.6rem;min-height:56px;padding:.5rem .85rem;cursor:pointer}
.ph-rocker label+label{border-inline-start:1px solid rgba(232,229,220,.45)}
.ph-rocker input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
.ph-rocker label:has(input:checked){background:rgba(232,229,220,.1)}
.ph-rocker label:has(input:focus-visible){outline:3px solid var(--ph-ink);outline-offset:-3px}
.ph-led{flex:none;width:.8rem;height:.8rem;border:1.5px solid var(--ph-dim)}
.ph-rocker input:checked~.ph-led{background:var(--ph-stable);border-color:var(--ph-stable);box-shadow:0 0 10px rgba(57,217,138,.55)}
.ph-range{-webkit-appearance:none;appearance:none;width:100%;height:44px;background:transparent;cursor:pointer;margin:0}
.ph-range::-webkit-slider-runnable-track{height:10px;border:1px solid rgba(232,229,220,.5);
  background:linear-gradient(to right,transparent var(--a),var(--ph-fill) var(--a),var(--ph-fill) var(--b),transparent var(--b)),linear-gradient(to right,transparent calc(50% - 1px),rgba(232,229,220,.7) calc(50% - 1px),rgba(232,229,220,.7) calc(50% + 1px),transparent calc(50% + 1px))}
.ph-range::-moz-range-track{height:10px;border:1px solid rgba(232,229,220,.5);
  background:linear-gradient(to right,transparent var(--a),var(--ph-fill) var(--a),var(--ph-fill) var(--b),transparent var(--b)),linear-gradient(to right,transparent calc(50% - 1px),rgba(232,229,220,.7) calc(50% - 1px),rgba(232,229,220,.7) calc(50% + 1px),transparent calc(50% + 1px))}
.ph-range::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:36px;margin-top:-14px;background:var(--ph-ink);border:3px solid var(--ph-surface);box-shadow:0 0 0 1px var(--ph-ink)}
.ph-range::-moz-range-thumb{width:16px;height:30px;border-radius:0;background:var(--ph-ink);border:3px solid var(--ph-surface);box-shadow:0 0 0 1px var(--ph-ink)}
.ph-range-time::-webkit-slider-runnable-track{background:none}
.ph-range-time::-moz-range-track{background:none}
.ph-range:focus-visible{outline:3px solid var(--ph-ink);outline-offset:4px}
.ph-cell{flex:1;height:10px;border:1px solid rgba(232,229,220,.3)}
.ph-cell[data-m=lit]{background:var(--ph-stable);border-color:var(--ph-stable)}
.ph-cell[data-m=dark]{border-color:var(--ph-accent);background:repeating-linear-gradient(45deg,var(--ph-accent) 0 2px,transparent 2px 5px)}
.ph-cell[data-now='1']{outline:2px solid var(--ph-ink);outline-offset:1px}
@keyframes ph-flicker{0%,100%{opacity:1}50%{opacity:.35}}
.ph-flicker{animation:ph-flicker 2.4s ease-in-out infinite}
@keyframes ph-flow{to{stroke-dashoffset:-32}}
.ph-flow{animation:ph-flow 1.5s linear infinite}
.ph-flow-back{animation-direction:reverse}
.ph-still .ph-flicker,.ph-still .ph-flow{animation:none}
.ph-still .ph-flicker{opacity:.55}
`;

const fmt = (n) => Math.round(n).toLocaleString('en-US');
const hh = (h) => `${String(h).padStart(2, '0')}:00`;
const newSeed = () => 1000 + Math.floor(Math.random() * 9000);
const readSeed = (arg) => {
  const n = Number(arg);
  return Number.isInteger(n) && n > 0 && n < 100000 ? n : null;
};

function start() {
  return { hour: 0, flows: Array(HOURS).fill(0), touched: Array.from({ length: HOURS }, (_, h) => h === 0), reached: 0, done: false, playing: false };
}

function reducer(s, a) {
  switch (a.type) {
    case 'next': {
      if (s.hour >= HOURS - 1) return { ...s, done: true, playing: false };
      const n = s.hour + 1;
      const flows = s.touched[n] ? s.flows : s.flows.map((f, h) => (h === n ? s.flows[s.hour] : f));
      const touched = s.touched.map((t, h) => t || h === n);
      return { ...s, hour: n, flows, touched, reached: Math.max(s.reached, n) };
    }
    case 'prev':
      return { ...s, hour: Math.max(0, s.hour - 1), playing: false };
    case 'seek':
      return { ...s, hour: a.hour, touched: s.touched.map((t, h) => t || h === a.hour), reached: Math.max(s.reached, a.hour), playing: false };
    case 'flow':
      return { ...s, flows: s.flows.map((f, h) => (h === s.hour ? a.value : f)) };
    case 'cap':
      return { ...s, flows: s.flows.map((f) => Math.max(-a.cap, Math.min(a.cap, f))) };
    case 'play':
      return { ...s, playing: a.on, done: a.on ? false : s.done };
    case 'finish':
      return { ...s, done: true, playing: false, reached: HOURS - 1 };
    case 'reset':
      return start();
    default:
      return s;
  }
}

export default function PeakHour({ args = [] }) {
  const { lang, t, tx, isAr } = useLang();
  const { closePage, openItem, toast } = useApp();
  useFonts(FONTS);
  useEscape(true, closePage);
  useLockScroll(true);

  const [seed, setSeed] = useState(() => readSeed(args[0]) || newSeed());
  const [mode, setMode] = useState('p1');
  const [s, dispatch] = useReducer(reducer, undefined, start);
  const [best, setBest] = useStored(BEST_KEY, NO_BEST);
  const [still] = useState(calm);
  const rootRef = useRef(null);
  const reportRef = useRef(null);

  const day = useMemo(() => makeDay(seed, LINK.p1.mw, LINK.full.mw), [seed]);
  const cap = LINK[mode].mw;
  const unit = t(LINK.unit);
  const now = hourState(day, s.hour, s.flows[s.hour], cap);
  const states = useMemo(() => s.flows.map((f, h) => hourState(day, h, f, cap)), [day, s.flows, cap]);
  const marks = states.map((st, h) => (h > s.reached ? 'ahead' : st.lit ? 'lit' : 'dark'));
  const litSoFar = marks.filter((m) => m === 'lit').length;
  const darkSoFar = marks.filter((m) => m === 'dark').length;
  const score = litHours(day, s.flows, cap);
  const refs = useMemo(
    () => ({
      none: litHours(day, Array(HOURS).fill(0), cap),
      p1: litHours(day, bestDay(day, LINK.p1.mw), LINK.p1.mw),
      full: litHours(day, bestDay(day, LINK.full.mw), LINK.full.mw),
    }),
    [day, cap]
  );

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
  }, []);

  // The clock runs one hour every few seconds while playing.
  useEffect(() => {
    if (!s.playing) return undefined;
    const id = setInterval(() => dispatch({ type: 'next' }), TICK_MS);
    return () => clearInterval(id);
  }, [s.playing]);

  // End of the day: keep the best score for this capacity, then bring the report into view.
  const doneOnce = useRef(false);
  useEffect(() => {
    if (!s.done) {
      doneOnce.current = false;
      return;
    }
    if (doneOnce.current) return;
    doneOnce.current = true;
    setBest((b) => ({ ...NO_BEST, ...b, [mode]: Math.max((b && b[mode]) || 0, score) }));
    requestAnimationFrame(() => {
      reportRef.current?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
      reportRef.current?.focus({ preventScroll: true });
    });
  }, [s.done]); // eslint-disable-line react-hooks/exhaustive-deps

  const setCap = (m) => {
    setMode(m);
    dispatch({ type: 'cap', cap: LINK[m].mw });
  };
  const replay = (m) => {
    if (m) setCap(m);
    dispatch({ type: 'reset' });
    rootRef.current?.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
  };
  const freshDay = () => {
    setSeed(newSeed());
    replay();
  };

  // Arrow keys step the hour in the reading direction, unless a control is using them.
  const onKey = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    e.preventDefault();
    const forward = (e.key === 'ArrowRight') !== isAr;
    dispatch({ type: forward ? 'next' : 'prev' });
  };

  const flowWords = (f) =>
    f === 0
      ? tx('لا تبادل', 'No exchange')
      : f > 0
        ? tx(`${fmt(f)} ${unit} نحو السعودية`, `${fmt(f)} ${unit} to Saudi Arabia`)
        : tx(`${fmt(-f)} ${unit} نحو مصر`, `${fmt(-f)} ${unit} to Egypt`);
  const gridWords = (short) => (short > 0 ? tx('عجز، أحياء مطفأة', 'short, districts dark') : tx('مستقرة', 'stable'));
  const live = `${hh(s.hour)}. ${tx('مصر', 'Egypt')}: ${gridWords(now.egypt)}. ${tx('السعودية', 'Saudi Arabia')}: ${gridWords(now.saudi)}.`;
  const atCap = Math.abs(now.flow) >= cap && !now.lit;

  const pct = (f) => ((f + cap) / (2 * cap)) * 100;
  const fillA = Math.min(50, pct(now.flow));
  const fillB = Math.max(50, pct(now.flow));

  const resultText = () =>
    [
      tx(
        `ساعة الذروة: أبقيت الأضواء مضاءة في مصر والسعودية ${score} من 24 ساعة، بسعة ${t(LINK[mode].value)} (${t(LINK[mode].label)}).`,
        `Peak Hour: I kept the lights on in Egypt and Saudi Arabia for ${score} of 24 hours, with ${t(LINK[mode].value)} of cable (${t(LINK[mode].label)}).`
      ),
      tx(`جرّب اليوم نفسه رقم ${seed}:`, `Try the same day, number ${seed}:`),
      siteUrl(`/grid/${seed}`),
    ].join('\n');

  const Back = isAr ? ArrowRight : ArrowLeft;
  // Previous and next follow the reading direction, so their arrows flip with it.
  const PrevIcon = isAr ? SkipForward : SkipBack;
  const NextIcon = isAr ? SkipBack : SkipForward;

  const gridPanel = (name, short, spare) => {
    const ok = short <= 0;
    const dark = ok ? 0 : Math.min(WINDOW_COUNT, Math.ceil((short / LINK.p1.mw) * 20));
    return (
      <div className="border-t-2 pt-3" style={{ borderColor: ok ? C.stable : C.accent }}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="ph-display text-[2rem]">{name}</h3>
          <p className="flex items-center gap-2 font-semibold" style={{ color: ok ? C.stable : C.accent }}>
            <StatusMark ok={ok} />
            {ok ? tx('مستقرة', 'Stable') : tx('عجز', 'Short')}
          </p>
        </div>
        <div className="mt-3 max-w-[18rem]">
          <CityLights dark={dark} />
        </div>
        <p className="mt-2 text-[0.9375rem]">
          {ok
            ? spare
              ? tx('لديها فائض تستطيع أن ترسله.', 'Has power to spare.')
              : tx('كل الأحياء مضاءة.', 'Every district is lit.')
            : tx('الطلب أعلى من إنتاجها وما يصلها. بعض الأحياء مطفأة.', 'Demand is above what it makes and receives. Some districts are dark.')}
        </p>
      </div>
    );
  };
  const spareE = !now.egypt && day.egypt.supply - day.egypt.demand[s.hour] - now.flow > LINK.p1.mw * 0.3;
  const spareS = !now.saudi && day.saudi.supply - day.saudi.demand[s.hour] + now.flow > LINK.p1.mw * 0.3;

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={tx('ساعة الذروة', 'Peak Hour')}
      dir={isAr ? 'rtl' : 'ltr'}
      lang={lang}
      onKeyDown={onKey}
      className={`ph-root page-root fixed inset-0 z-[45] overflow-y-auto overflow-x-hidden outline-none animate-page-in ${still ? 'ph-still' : ''}`}
    >
      <style>{CSS}</style>
      <div className="ph-scan pointer-events-none fixed inset-0" aria-hidden="true" />

      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <header className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-4 sm:px-6">
        <button type="button" onClick={closePage} className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.9375rem] font-semibold underline-offset-4 hover:underline">
          <Back className="h-4 w-4" aria-hidden="true" />
          {tx('العودة إلى المعرض', 'Back to the gallery')}
        </button>
        <p className="ph-mono text-xs ph-dim" dir="ltr">
          EG ⇄ SA · {t(ITEM.stats[2]?.value)}
        </p>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        {/* title */}
        <div className="grid gap-6 border-b pb-8 pt-8 ph-rule lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
          <div>
            <p className="ph-label">{tx('غرفة التحكم', 'Control room')} · {t(ITEM.title)}</p>
            <h1 className="ph-display mt-3 text-[clamp(4rem,17vw,9.5rem)]">{tx('ساعة الذروة', 'Peak Hour')}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed">
              {tx(
                'أنت تدير الربط الكهربائي بين مصر والسعودية ليوم كامل. مهمتك أن تبقى الأضواء مضاءة في البلدين.',
                'You run the Egypt-Saudi power link for one day. Keep the lights on in both countries.'
              )}
            </p>
            <p className="mt-2 max-w-2xl leading-relaxed ph-dim">
              {tx(
                'في كل ساعة اختر كم من الكهرباء يعبر الكابل وفي أي اتجاه. إذا زاد طلب شبكة على إنتاجها وما يصلها، أظلمت بعض أحيائها.',
                'Each hour, choose how much power crosses the cable and in which direction. If a grid needs more than it makes plus what it receives, part of its city goes dark.'
              )}
            </p>
          </div>
          <fieldset>
            <legend className="ph-label mb-2">{tx('سعة الكابل', 'Cable capacity')}</legend>
            <div className="ph-rocker">
              {['p1', 'full'].map((m) => (
                <label key={m}>
                  <input type="radio" name="ph-cap" value={m} checked={mode === m} onChange={() => setCap(m)} />
                  <span className="ph-led" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="ph-mono block text-lg font-semibold" dir="ltr" style={{ textAlign: isAr ? 'right' : 'left' }}>
                      {t(LINK[m].value)}
                    </span>
                    <span className="block text-[0.8125rem] ph-dim">{t(LINK[m].label)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* the live chart and the clock */}
        <section aria-labelledby="ph-chart-h" className="grid gap-8 border-b py-8 ph-rule lg:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 id="ph-chart-h" className="ph-label">
                {tx('الطلب والإنتاج على مدار اليوم', 'Demand and supply through the day')}
              </h2>
              <p className="ph-label">
                {tx(`اليوم التوضيحي رقم ${seed}`, `Illustrative day ${seed}`)}
              </p>
            </div>
            <p className="mt-3 max-w-3xl border-s-2 ps-3 text-[0.9375rem] leading-relaxed" style={{ borderColor: C.accent }}>
              {tx(
                'منحنيات الطلب رسم توضيحي، وليست بيانات مقيسة. المصدر يذكر فقط أن ذروة الاستهلاك تختلف بين البلدين.',
                'The demand curves are an illustration, not measured data. The source says only that the two countries’ peak-demand hours differ.'
              )}
            </p>

            <div
              className="mt-5 cursor-crosshair"
              role="img"
              aria-label={tx(
                'رسم توضيحي بمقياس نسبي: طلب كل شبكة على مدار اليوم، وإنتاجها، وما يصبح متاحًا لها بعد التبادل. المناطق المخططة ساعات عجز.',
                'Illustration on a relative scale: each grid’s demand through the day, its own supply, and what it has after the exchange. Hatched areas are hours of shortfall.'
              )}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const h = Math.min(HOURS - 1, Math.max(0, Math.floor((isAr ? 1 - x : x) * HOURS)));
                dispatch({ type: 'seek', hour: h });
              }}
            >
              {[
                ['egypt', tx('شبكة مصر', 'Egypt’s grid')],
                ['saudi', tx('شبكة السعودية', 'Saudi grid')],
              ].map(([g, name]) => (
                <div key={g} className="mb-3">
                  <p className="ph-display mb-1 text-[1.5rem]">{name}</p>
                  <div className="h-28 border ph-rule sm:h-40">
                    <Lane id={`ph-${g}`} day={day} grid={g} flows={s.flows} hour={s.hour} cap={cap} full={LINK.full.mw} rtl={isAr} />
                  </div>
                </div>
              ))}
            </div>
            <div className="relative h-5 ph-mono text-xs ph-dim" aria-hidden="true">
              {[0, 6, 12, 18, 24].map((h) => (
                <span key={h} className="absolute top-0" style={{ insetInlineStart: `${(h / 24) * 100}%`, transform: `translateX(${h === 0 ? 0 : h === 24 ? (isAr ? '100%' : '-100%') : isAr ? '50%' : '-50%'})` }}>
                  {hh(h)}
                </span>
              ))}
            </div>

            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem]" aria-label={tx('مفتاح الرسم', 'Chart key')}>
              <li className="flex items-center gap-2">
                <span className="inline-block h-[3px] w-6" style={{ background: C.ink }} aria-hidden="true" />
                {tx('الطلب', 'Demand')}
              </li>
              <li className="flex items-center gap-2">
                <span className="inline-block w-6 border-t-2 border-dotted" style={{ borderColor: 'rgba(232,229,220,.7)' }} aria-hidden="true" />
                {tx('إنتاجها', 'Own supply')}
              </li>
              <li className="flex items-center gap-2">
                <span className="inline-block h-[2px] w-6" style={{ background: C.stable }} aria-hidden="true" />
                {tx('بعد التبادل', 'After the exchange')}
              </li>
              <li className="flex items-center gap-2">
                <span className="inline-block h-3 w-6" style={{ background: `repeating-linear-gradient(45deg,${C.accent} 0 2px,transparent 2px 5px)`, border: `1px solid ${C.accent}` }} aria-hidden="true" />
                {tx('عجز', 'Shortfall')}
              </li>
              <li className="ph-dim">{tx('مقياس نسبي، بلا أرقام', 'Relative scale, no figures')}</li>
            </ul>
          </div>

          {/* clock */}
          <div className="flex flex-row items-center gap-5 lg:flex-col lg:items-stretch">
            <div className="relative w-36 shrink-0 lg:w-full">
              <Dial hour={s.hour} marks={marks} />
            </div>
            <div className="min-w-0">
              <p className="ph-label">{tx('الساعة', 'Hour')}</p>
              <p className="ph-mono text-5xl font-semibold" dir="ltr" style={{ textAlign: isAr ? 'right' : 'left' }}>
                {hh(s.hour)}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <dt className="ph-label">{tx('ساعات مضاءة', 'Lit hours')}</dt>
                  <dd className="ph-mono text-2xl font-semibold" style={{ color: C.stable }}>
                    {litSoFar}
                  </dd>
                </div>
                <div>
                  <dt className="ph-label">{tx('ساعات معتمة', 'Dark hours')}</dt>
                  <dd className="ph-mono text-2xl font-semibold" style={{ color: darkSoFar ? C.accent : C.ink }}>
                    {darkSoFar}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* transport: play, step, scrub */}
        <section aria-label={tx('التحكم في الوقت', 'Time controls')} className="border-b py-6 ph-rule">
          <div className="flex gap-[3px]" aria-hidden="true">
            {marks.map((m, h) => (
              <span key={h} className="ph-cell" data-m={m} data-now={h === s.hour ? '1' : '0'} />
            ))}
          </div>
          <label className="mt-2 block">
            <span className="sr-only">{tx('انتقل إلى ساعة', 'Go to an hour')}</span>
            <input
              type="range"
              className="ph-range ph-range-time"
              min="0"
              max={HOURS - 1}
              step="1"
              value={s.hour}
              dir={isAr ? 'rtl' : 'ltr'}
              aria-valuetext={`${hh(s.hour)}، ${states[s.hour].lit ? tx('مضاءة بالكامل', 'fully lit') : tx('فيها عجز', 'shortfall')}`}
              onChange={(e) => dispatch({ type: 'seek', hour: Number(e.target.value) })}
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className="ph-btn ph-btn-main" onClick={() => dispatch({ type: 'play', on: !s.playing })}>
              {s.playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" style={isAr ? { transform: 'scaleX(-1)' } : undefined} />}
              {s.playing ? tx('إيقاف مؤقت', 'Pause') : s.hour === 0 && !s.done ? tx('شغّل اليوم', 'Run the day') : tx('تابع', 'Continue')}
            </button>
            <button type="button" className="ph-btn" onClick={() => dispatch({ type: 'prev' })} disabled={s.hour === 0} aria-label={tx('الساعة السابقة', 'Previous hour')}>
              <PrevIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" className="ph-btn" onClick={() => dispatch({ type: 'next' })} aria-label={s.hour === HOURS - 1 ? tx('أنهِ اليوم', 'End the day') : tx('الساعة التالية', 'Next hour')}>
              <NextIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" className="ph-btn" onClick={() => dispatch({ type: 'finish' })}>
              {tx('أنهِ اليوم', 'End the day')}
            </button>
            <p className="text-[0.8125rem] ph-dim">{tx('أو استخدم الأسهم في لوحة المفاتيح.', 'Or use the arrow keys.')}</p>
          </div>
        </section>

        {/* the cable */}
        <section aria-labelledby="ph-flow-h" className="grid gap-8 border-b py-8 ph-rule lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <h2 id="ph-flow-h" className="ph-label">
              {tx('التدفق عبر الكابل', 'Flow across the cable')} · {hh(s.hour)}
            </h2>
            <p className="ph-display mt-3 text-[clamp(2.75rem,9vw,4.5rem)]" style={{ color: now.flow ? C.ink : C.dim }}>
              {flowWords(now.flow)}
            </p>
            <div dir="ltr" className="mt-5">
              <div className="flex justify-between text-[0.9375rem] font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {tx('نحو مصر', 'To Egypt')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {tx('نحو السعودية', 'To Saudi Arabia')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <label className="block">
                <span className="sr-only">{tx(`التدفق عبر الكابل في الساعة ${hh(s.hour)}`, `Flow across the cable at ${hh(s.hour)}`)}</span>
                <input
                  type="range"
                  className="ph-range mt-1"
                  style={{ '--a': `${fillA}%`, '--b': `${fillB}%`, '--ph-fill': now.lit ? C.stable : C.accent }}
                  min={-cap}
                  max={cap}
                  step={STEP}
                  value={now.flow}
                  aria-valuetext={flowWords(now.flow)}
                  onChange={(e) => dispatch({ type: 'flow', value: Number(e.target.value) })}
                />
              </label>
              <div className="flex justify-between ph-mono text-xs ph-dim">
                <span>{fmt(cap)}</span>
                <span>0</span>
                <span>{fmt(cap)}</span>
              </div>
            </div>
            <p className="mt-4 text-[0.9375rem] leading-relaxed ph-dim">
              {tx(
                `الحد الأقصى بهذه السعة ${t(LINK[mode].value)} في أي من الاتجاهين. اسحب نحو البلد الذي يحتاج الكهرباء الآن.`,
                `The limit at this capacity is ${t(LINK[mode].value)} either way. Drag toward the country that needs power now.`
              )}
            </p>
            {atCap && (
              <p className="mt-3 flex items-start gap-2 font-semibold" style={{ color: C.accent }}>
                <StatusMark ok={false} />
                {mode === 'p1'
                  ? tx('الكابل في أقصى سعته ولا يكفي. ماذا لو كانت السعة كاملة؟', 'The cable is at its limit and it is not enough. What if it ran at full capacity?')
                  : tx('الكابل في أقصى سعته.', 'The cable is at its limit.')}
              </p>
            )}
            <div className="mt-6 max-w-[22rem]">
              <LinkMap flow={now.flow} full={LINK.full.mw} still={still} tx={tx} />
            </div>
          </div>

          <div className="grid content-start gap-8">
            {gridPanel(tx('مصر', 'Egypt'), now.egypt, spareE)}
            {gridPanel(tx('السعودية', 'Saudi Arabia'), now.saudi, spareS)}
          </div>
        </section>

        {/* end of day */}
        {s.done && (
          <section ref={reportRef} tabIndex={-1} aria-labelledby="ph-report-h" className="py-10 outline-none">
            <p className="ph-label">{tx('تقرير نهاية اليوم', 'End of day report')} · {t(LINK[mode].label)}</p>
            <h2 id="ph-report-h" className="mt-3">
              <span className="ph-display block text-[clamp(5rem,22vw,11rem)]" style={{ color: score === HOURS ? C.stable : C.ink }}>
                <span dir="ltr">
                  {score}/{HOURS}
                </span>
              </span>
              <span className="mt-2 block text-xl font-semibold">{tx('ساعة بقيت فيها الأضواء مضاءة في البلدين', 'hours with every light on in both countries')}</span>
            </h2>
            <p className="mt-3 ph-mono text-sm ph-dim">
              {tx(`أفضل نتيجة لك بهذه السعة: ${Math.max(best[mode] || 0, score)} من 24`, `Your best at this capacity: ${Math.max(best[mode] || 0, score)} of 24`)}
            </p>

            <p className="mt-8 max-w-3xl text-xl leading-relaxed">
              {mode === 'p1'
                ? tx(
                    'حتى أفضل جدول ممكن بسعة المرحلة الأولى لا يضيء اليوم كله. جرّب اليوم نفسه بالسعة الكاملة: الكابل نفسه، والذروتان نفسهما.',
                    'Even the best possible schedule at Phase 1 capacity cannot light the whole day. Try the same day at full capacity: the same cable route, the same two peaks.'
                  )
                : score === HOURS
                  ? tx(
                      'أضاء البلدان اليوم كله دون محطة كهرباء جديدة. السر أن ذروة كل بلد تأتي في ساعة يكون فيها لدى الآخر فائض.',
                      'Both countries stayed lit all day without a single new power plant. The secret: each country’s peak comes at an hour when the other has power to spare.'
                    )
                  : tx('بالسعة الكاملة يمكن إضاءة اليوم كله. أعد اليوم وابحث عن الساعات المعتمة.', 'At full capacity the whole day can be lit. Replay the day and find the dark hours.')}
            </p>

            <div className="mt-8 max-w-3xl">
              <p className="ph-label">{tx('في هذا اليوم التوضيحي نفسه', 'On this same illustrative day')}</p>
              <dl className="mt-2">
                {[
                  [tx('بلا كابل', 'With no cable'), refs.none],
                  [tx(`أفضل ما يمكن بسعة ${t(LINK.p1.label)}`, `Best possible at ${t(LINK.p1.label)}`), refs.p1],
                  [tx(`أفضل ما يمكن بسعة ${t(LINK.full.label)}`, `Best possible at ${t(LINK.full.label)}`), refs.full],
                ].map(([label, n]) => (
                  <div key={label} className="flex items-center gap-4 border-b py-3 ph-rule">
                    <dt className="w-44 shrink-0 text-[0.9375rem] sm:w-64">{label}</dt>
                    <dd className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="flex h-3 flex-1 gap-[2px]" aria-hidden="true">
                        {Array.from({ length: HOURS }, (_, i) => (
                          <span key={i} className="ph-cell !h-3" data-m={i < n ? 'lit' : 'dark'} />
                        ))}
                      </span>
                      <span className="ph-mono w-14 shrink-0 text-end font-semibold" dir="ltr">
                        {n}/{HOURS}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {mode === 'p1' && (
                <button type="button" className="ph-btn ph-btn-main" onClick={() => replay('full')}>
                  {tx(`اليوم نفسه بسعة ${t(LINK.full.value)}`, `The same day at ${t(LINK.full.value)}`)}
                </button>
              )}
              <button type="button" className={`ph-btn ${mode === 'p1' ? '' : 'ph-btn-main'}`} onClick={() => replay()}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {tx('أعد اليوم نفسه', 'Replay this day')}
              </button>
              <button type="button" className="ph-btn" onClick={freshDay}>
                {tx('يوم جديد', 'A new day')}
              </button>
              <button
                type="button"
                className="ph-btn"
                onClick={async () => {
                  if (await copyText(resultText())) toast({ ar: 'نُسخت نتيجتك.', en: 'Your result was copied.' });
                }}
              >
                {tx('انسخ نتيجتك', 'Copy your result')}
              </button>
            </div>

            {/* the plaque, as the source gives it */}
            <div className="mt-14 border-t pt-8 ph-rule">
              <p className="ph-label">{tx('ما تقوله اللوحة', 'What the plaque says')}</p>
              <h3 className="ph-display mt-3 text-[clamp(2rem,6vw,3.25rem)]">{t(ITEM.title)}</h3>
              <dl className="mt-6 grid max-w-3xl gap-x-10 gap-y-5 sm:grid-cols-3">
                {ITEM.stats.map((st, i) => (
                  <div key={i} className="flex flex-col-reverse border-t pt-3 ph-rule">
                    <dt className="mt-1 text-[0.9375rem] ph-dim">{t(st.label)}</dt>
                    <dd className="ph-display text-[2.5rem]" dir="ltr" style={{ textAlign: isAr ? 'right' : 'left' }}>
                      {t(st.value)}
                    </dd>
                  </div>
                ))}
              </dl>
              {MSG.scale && <p className="mt-8 max-w-3xl border-s-2 ps-4 text-lg leading-relaxed" style={{ borderColor: C.stable }}>{t(MSG.scale)}</p>}
              {MSG.sustain && <p className="mt-4 max-w-3xl border-s-2 ps-4 text-lg leading-relaxed" style={{ borderColor: C.stable }}>{t(MSG.sustain)}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
                <a href={ITEM.source.url} target="_blank" rel="noopener noreferrer" className="ph-link">
                  {tx('المصدر: ', 'Source: ')}
                  {t(ITEM.source.publisher)}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">{tx('(يفتح في نافذة جديدة)', '(opens in a new tab)')}</span>
                </a>
                <button type="button" className="ph-link" onClick={() => openItem(ITEM)}>
                  {tx('اقرأ اللوحة', 'Read the plaque')}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
