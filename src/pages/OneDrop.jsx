import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { useApp } from '../app.js';
import { P } from '../components/EgyptMap.jsx';
import { MESSAGES } from '../data/messages.js';
import { useFonts } from '../fonts.js';
import { calm, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { copyText, siteUrl, waLink } from '../share.js';
import DropMap, { DropIcon, DropShape } from './one-drop/DropMap.jsx';
import { C, USE_ORDINAL, buildScenes, getItem, timesWord } from './one-drop/story.js';

const FONTS =
  'Markazi+Text:wght@400;600;700&family=Readex+Pro:wght@300;400;600&family=Newsreader:opsz,wght@6..72,400;6..72,600&family=Inter+Tight:wght@400;600';

// Everything the page looks like lives here, scoped to its root, so the rest of the site is untouched.
const CSS = `
.od-root{--od-silt:${C.silt};--od-nile:${C.nile};--od-water:${C.water};--od-ink:${C.ink};background:var(--od-silt);color:var(--od-ink);font-family:var(--od-body)}
.od-root :focus-visible{outline:3px solid var(--od-nile);outline-offset:3px}
.od-root ::selection{background:rgba(63,167,214,.35)}
.od-display{font-family:var(--od-display);font-weight:600;letter-spacing:-0.01em}
.od-root[dir=rtl] .od-display{letter-spacing:0;font-weight:700}
.od-title{font-size:clamp(5rem,26vw,13rem);line-height:.86;color:var(--od-nile)}
.od-root[dir=rtl] .od-title{line-height:1}
.od-kicker{font-size:.8125rem;font-weight:600;display:flex;gap:.9rem;align-items:baseline;opacity:.82}
.od-root[dir=ltr] .od-kicker{text-transform:uppercase;letter-spacing:.12em}
.od-kicker-n{font-variant-numeric:tabular-nums;border-bottom:2px solid currentColor;padding-bottom:.1rem}
.od-story{font-size:clamp(1.125rem,1rem + .6vw,1.4rem);line-height:1.75;max-width:34rem}
.od-h2{font-size:clamp(2rem,1.4rem + 3vw,3.5rem);line-height:1.05;color:var(--od-ink)}
.od-root[dir=rtl] .od-h2{line-height:1.25}
.od-num{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:.6rem;line-height:.85;color:var(--od-nile)}
.od-root[dir=rtl] .od-num{line-height:1.05}
.od-unit{font-size:clamp(1.5rem,1rem + 3vw,2.75rem);color:var(--od-ink);line-height:1.1}
.od-figlabel{font-size:1rem;font-weight:600;opacity:.82;margin-top:.6rem}
.od-line{font-size:1.0625rem;line-height:1.8;max-width:32rem;border-inline-start:3px solid var(--od-nile);padding-inline-start:1rem}
.od-stamp{display:inline-flex;align-items:center;gap:.5rem;font-weight:600;font-size:.9375rem;color:var(--od-ink);border-bottom:2px solid var(--od-water);padding-bottom:.2rem}
.od-ticks{display:block;height:7px;background-image:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 9px);opacity:.45}
.od-gauge{font-size:.8125rem;max-width:34rem}
.od-gauge-k{font-weight:600;opacity:.82}
.od-link{display:inline-flex;align-items:center;gap:.3rem;min-height:44px;font-weight:600;text-decoration:underline;text-decoration-color:var(--od-nile);text-decoration-thickness:2px;text-underline-offset:4px}
.od-link:hover{text-decoration-color:var(--od-ink)}
.od-photo img{mix-blend-mode:multiply;filter:saturate(.85)}
.od-photo figcaption{font-size:.75rem;opacity:.82;margin-top:.5rem}
.od-option{display:flex;width:100%;min-height:44px;align-items:center;gap:1rem;padding:1.25rem .25rem;text-align:start;border-top:1px solid rgba(42,33,24,.35);transition:background-color .2s}
.od-option:last-child{border-bottom:1px solid rgba(42,33,24,.35)}
.od-option:hover{background:rgba(42,33,24,.06)}
.od-option[aria-pressed=true]{background:var(--od-ink);color:var(--od-silt);padding-inline:1rem}
.od-option-title{display:block;font-size:clamp(1.5rem,1.1rem + 1.6vw,2.25rem);line-height:1.15}
.od-option-sub{display:block;font-size:.9375rem;opacity:.85;margin-top:.25rem}
.od-option-mark{flex:none;width:2.25rem;height:2.25rem;display:grid;place-items:center;border:1px solid currentColor;border-radius:999px;opacity:.55}
.od-option[aria-pressed=true] .od-option-mark{opacity:1;background:var(--od-silt)}
.od-counter-label{font-size:.8125rem;font-weight:600;opacity:.82}
.od-counter-num{display:inline-block;color:var(--od-nile);line-height:1}
.od-counter-word{font-weight:600}
.od-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:48px;padding:0 1.4rem;font-weight:600;background:var(--od-ink);color:var(--od-silt)}
.od-btn:hover{background:var(--od-nile)}
.od-btn-quiet{background:transparent;color:var(--od-ink);box-shadow:inset 0 0 0 1.5px var(--od-ink)}
.od-btn-quiet:hover{background:rgba(42,33,24,.08);color:var(--od-ink)}
.od-strip{background:rgba(217,203,179,.96);border-top:1px solid rgba(42,33,24,.18)}
.od-back{background:rgba(217,203,179,.92)}
.od-route li{position:relative;padding-inline-start:2.25rem;padding-block:.55rem}
.od-route li::before{content:"";position:absolute;inset-inline-start:.7rem;top:0;bottom:0;border-inline-start:2px dotted var(--od-nile)}
.od-route li:first-child::before{top:50%}
.od-route li:last-child::before{bottom:50%}
.od-route-dot{position:absolute;inset-inline-start:.1rem;top:50%;transform:translateY(-50%);width:1.35rem;height:1.35rem;display:grid;place-items:center;background:var(--od-silt)}
.od-rise{transition:opacity .9s ease,transform .9s cubic-bezier(.2,.7,.2,1)}
[data-seen="0"] .od-rise{opacity:0;transform:translateY(1.75rem)}
@supports ((-webkit-background-clip:text) or (background-clip:text)){
  .od-fill{display:inline-block;color:transparent;-webkit-background-clip:text;background-clip:text;
    background-image:linear-gradient(to top,var(--od-nile) 50%,var(--od-ink) 50%);background-size:100% 200%;background-position:0 0;
    transition:background-position 1.8s cubic-bezier(.3,.6,.2,1) .3s}
  [data-seen="1"] .od-fill{background-position:0 100%}
}
@keyframes od-pop{0%{transform:scale(1.35)}100%{transform:scale(1)}}
.od-pop{animation:od-pop .7s cubic-bezier(.2,.7,.2,1)}
.od-still .od-rise,.od-still .od-fill,.od-still .od-pop{transition:none;animation:none}
.od-still [data-seen] .od-rise{opacity:1;transform:none}
.od-still [data-seen] .od-fill{background-position:0 100%}
@media (prefers-reduced-motion:reduce){
  .od-rise,.od-fill,.od-pop{transition:none!important;animation:none!important}
  [data-seen] .od-rise{opacity:1!important;transform:none!important}
  [data-seen] .od-fill{background-position:0 100%!important}
}
@media print{
  .od-strip,.od-back,.od-aside{display:none!important}
  [data-seen] .od-rise{opacity:1!important;transform:none!important}
}
`;

const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

// The big figure: the numeral at full scale, its unit beside it. Both come straight from the data.
function Figure({ value, label }) {
  const m = String(value).match(/^(\d[\d.,]*)\s*(.*)$/);
  const n = m ? m[1] : null;
  const size =
    !n ? 'clamp(3rem, 15vw, 7rem)' : n.length <= 3 ? 'clamp(5.5rem, 30vw, 15rem)' : n.length <= 5 ? 'clamp(4.5rem, 24vw, 12rem)' : 'clamp(3.5rem, 17vw, 9rem)';
  return (
    <div className="od-rise mt-8">
      <p className="od-display od-num">
        <span dir={n ? 'ltr' : undefined} className="od-fill" style={{ fontSize: size }}>
          {n || value}
        </span>
        {n && m[2] && <span className="od-unit">{m[2]}</span>}
      </p>
      <p className="od-figlabel">{label}</p>
    </div>
  );
}

// The proof, set like the label on a gauge: who said it, where, and the full plaque.
function Gauge({ it }) {
  const { t, tx, isAr } = useLang();
  const { openItem } = useApp();
  const Ext = isAr ? ArrowUpLeft : ArrowUpRight;
  let host = it.source.url;
  try {
    host = new URL(it.source.url).hostname.replace(/^www\./, '');
  } catch {
    /* keep the full address */
  }
  return (
    <div className="od-gauge od-rise mt-8">
      <span className="od-ticks" aria-hidden="true" />
      <div className="mt-2 flex flex-wrap items-center gap-x-5">
        <span>
          <span className="od-gauge-k">{tx('المصدر: ', 'Source: ')}</span>
          {t(it.source.publisher)}
        </span>
        <a href={it.source.url} target="_blank" rel="noopener noreferrer" className="od-link">
          <span dir="ltr">{host}</span>
          <Ext className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">{tx('(يفتح في نافذة جديدة)', '(opens in a new tab)')}</span>
        </a>
        <button type="button" onClick={() => openItem(it)} className="od-link">
          {tx('اقرأ اللوحة', 'Read the plaque')}
        </button>
      </div>
    </div>
  );
}

function Counter({ uses, compact }) {
  const { t, tx } = useLang();
  return (
    <div aria-hidden="true">
      <p className="od-counter-label">{tx('استُخدمت هذه القطرة', 'This drop has been used')}</p>
      <p className={`flex items-baseline ${compact ? 'gap-2' : 'mt-1 gap-4'}`}>
        <span
          key={uses}
          dir="ltr"
          className="od-display od-counter-num od-pop"
          style={{ fontSize: compact ? '2.25rem' : 'clamp(5rem, 8vw, 8.5rem)' }}
        >
          ×{uses}
        </span>
        <span className="od-counter-word" style={{ fontSize: compact ? '0.9375rem' : '1.25rem' }}>
          {t(timesWord(uses))}
        </span>
      </p>
    </div>
  );
}

export default function OneDrop() {
  const { t, tx, isAr, lang } = useLang();
  const { closePage, toast } = useApp();
  useFonts(FONTS);
  useEscape(true, closePage);
  useLockScroll(true);

  const still = useMemo(() => calm(), []);
  const [choice, setChoice] = useState({ a: null, b: null });
  const scenes = useMemo(() => buildScenes(choice), [choice]);
  const [active, setActive] = useState(0);
  const [reveal, setReveal] = useState(0);

  const rootRef = useRef(null);
  const titleRef = useRef(null);
  const els = useRef({});
  const dropA = useRef(null);
  const dropB = useRef(null);
  const pending = useRef(null);
  const sceneRef = useRef(scenes);
  sceneRef.current = scenes;
  const activeRef = useRef(0);

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
  }, []);

  // One light scroll listener, one frame at a time: which scene is in the middle of the screen,
  // which scenes have come into view, and where the drop sits on the map between two scenes.
  useEffect(() => {
    const root = rootRef.current;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const list = sceneRef.current;
      const h = root.clientHeight;
      const base = root.getBoundingClientRect().top;
      const boxes = list.map((s) => {
        const el = els.current[s.key];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [r.top - base, r.height];
      });
      let i = 0;
      let seen = 0;
      boxes.forEach((b, k) => {
        if (!b) return;
        if (b[0] <= h * 0.5) i = k;
        if (b[0] <= h * 0.85) seen = k;
      });
      if (i !== activeRef.current) {
        activeRef.current = i;
        setActive(i);
      }
      setReveal((r) => (seen > r ? seen : r));
      if (still) return;
      const a = list[i].point;
      const b = list[i + 1]?.point;
      let p = a;
      if (b && boxes[i]) {
        const tt = Math.min(1, Math.max(0, (h * 0.5 - boxes[i][0]) / boxes[i][1]));
        const m = tt < 0.45 ? 0 : ease((tt - 0.45) / 0.55);
        p = [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m];
      }
      const [x, y] = P(p[0], p[1]);
      const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
      dropA.current?.setAttribute('transform', tr);
      dropB.current?.setAttribute('transform', tr);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    root.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => {
      root.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still]);

  // After a decision: carry the visitor to the first scene of the road they chose.
  useEffect(() => {
    rootRef.current?.dispatchEvent(new Event('scroll'));
    const k = pending.current;
    if (!k) return;
    pending.current = null;
    const next = scenes[scenes.findIndex((s) => s.key === k) + 1];
    const el = next && els.current[next.key];
    if (!el) return;
    el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    el.querySelector('h2')?.focus({ preventScroll: true });
  }, [scenes, still]);

  const choose = (fork, value) => {
    const key = fork === 'a' ? 'forkA' : 'forkB';
    pending.current = key;
    setReveal(scenes.findIndex((s) => s.key === key));
    setChoice((prev) => (fork === 'a' ? { a: value, b: prev.a === value ? prev.b : null } : { ...prev, b: value }));
  };

  const goTo = (key) => {
    const el = els.current[key];
    if (!el) return;
    el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    el.querySelector('h2')?.focus({ preventScroll: true });
  };

  const restart = () => {
    setChoice({ a: null, b: null });
    setReveal(0);
    rootRef.current?.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    titleRef.current?.focus({ preventScroll: true });
  };

  const usesAt = (i) => scenes.slice(0, i + 1).filter((s) => s.use).length;
  const uses = usesAt(Math.min(active, scenes.length - 1));
  const total = scenes.filter((s) => s.use).length;

  const Back = isAr ? ArrowRight : ArrowLeft;
  const Fwd = isAr ? ArrowLeft : ArrowRight;
  const vars = {
    '--od-display': isAr ? "'Markazi Text', Georgia, serif" : "'Newsreader', Georgia, serif",
    '--od-body': isAr ? "'Readex Pro', system-ui, sans-serif" : "'Inter Tight', system-ui, sans-serif",
  };
  const pad = 'px-6 sm:px-10 lg:pe-12 lg:ps-[7vw]';

  const renderProject = (s, i) => {
    const it = getItem(s.id);
    const stat = it.stats[s.stat] || it.stats[0];
    const msg = MESSAGES[s.id] || {};
    const line = (s.line === 'scale' ? msg.scale : s.line === 'sustain' ? msg.sustain : null) || it.impact;
    const mate = s.companion && getItem(s.companion);
    return (
      <div className="max-w-[40rem]">
        <p className="od-kicker">
          <span className="od-kicker-n" dir="ltr">
            {String(i).padStart(2, '0')}
          </span>
          <span>{t(s.kicker || it.location)}</span>
        </p>
        <p className="od-story od-rise mt-6">{t(s.story)}</p>
        {s.use && (
          <p className="od-rise mt-5">
            <span className="od-stamp">
              <DropIcon className="h-5 w-4" />
              {t(USE_ORDINAL[s.use])}
            </span>
          </p>
        )}
        <h2 tabIndex={-1} className="od-display od-h2 od-rise mt-10 outline-none">
          {t(it.title)}
        </h2>
        <Figure value={t(stat.value)} label={t(stat.label)} />
        <p className="od-line od-rise mt-8">{t(line)}</p>
        {s.image && it.image && (
          <figure className="od-photo od-rise mt-10">
            <img src={it.image.src} alt={t(it.image.alt)} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
            <figcaption>
              {tx('صورة: ', 'Photo: ')}
              <a href={it.image.credit.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {it.image.credit.author}
              </a>
              {tx('، ', ', ')}
              {it.image.credit.license}
            </figcaption>
          </figure>
        )}
        <Gauge it={it} />
        {mate && (
          <div className="od-rise mt-14 max-w-[34rem]">
            <p className="od-kicker">{tx('ماء آخر', 'Another water')}</p>
            <p className="od-display mt-3" style={{ fontSize: 'clamp(1.5rem, 1.2rem + 1.2vw, 2rem)', lineHeight: 1.2 }}>
              {t(mate.title)}
            </p>
            {MESSAGES[mate.id]?.sustain && <p className="od-story mt-3">{t(MESSAGES[mate.id].sustain)}</p>}
            <Gauge it={mate} />
          </div>
        )}
      </div>
    );
  };

  const renderFork = (s, i) => {
    const picked = choice[s.fork];
    const qid = `od-q-${s.key}`;
    return (
      <div className="max-w-[40rem]">
        <p className="od-kicker">
          <span className="od-kicker-n" dir="ltr">
            {String(i).padStart(2, '0')}
          </span>
          <span>{t(s.kicker)}</span>
        </p>
        <p className="od-story od-rise mt-6">{t(s.story)}</p>
        <h2 id={qid} tabIndex={-1} className="od-display od-h2 od-rise mt-10 outline-none" style={{ color: C.nile }}>
          {t(s.question)}
        </h2>
        <div role="group" aria-labelledby={qid} className="od-rise mt-8">
          {s.options.map((o) => (
            <button key={o.value} type="button" aria-pressed={picked === o.value} onClick={() => choose(s.fork, o.value)} className="od-option">
              <span className="od-option-mark" aria-hidden="true">
                <svg viewBox="-8 -12 16 20" className="h-5 w-4">
                  {picked === o.value ? <DropShape /> : <circle r="2" fill="currentColor" />}
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="od-display od-option-title">{t(o.title)}</span>
                <span className="od-option-sub">{t(o.sub)}</span>
              </span>
              <Fwd className="h-6 w-6 flex-none" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderEnd = () => {
    const word = timesWord(total);
    const water = getItem('water-treatment');
    const closing = MESSAGES['water-treatment']?.sustain;
    const stations = scenes.filter((s) => s.station);
    const shareText =
      lang === 'ar'
        ? `في رحلة «قطرة واحدة» على معرض أثر استُخدمت قطرتي ${word.ar} قبل أن تصل إلى البحر. جرّب رحلتك: ${siteUrl('/drop')}`
        : `On the One Drop journey in the ATHAR gallery, my drop was used ${word.en} before it reached the sea. Try yours: ${siteUrl('/drop')}`;
    return (
      <div className="max-w-[40rem]">
        <p className="od-kicker">{tx('نهاية الرحلة', 'End of the journey')}</p>
        <div className="od-rise mt-6 flex items-end gap-6">
          <svg viewBox="-8 -12 16 20" className="h-28 w-24 flex-none sm:h-36 sm:w-28" aria-hidden="true">
            <DropShape />
          </svg>
          <p dir="ltr" className="od-display" style={{ fontSize: 'clamp(7rem, 34vw, 16rem)', lineHeight: 0.85, color: C.nile }}>
            <span className="od-fill">×{total}</span>
          </p>
        </div>
        <h2 tabIndex={-1} className="od-display od-h2 od-rise mt-8 outline-none">
          {tx(`استُخدمت قطرتك ${word.ar}.`, `Your drop was used ${word.en}.`)}
        </h2>
        <p className="od-story od-rise mt-5">
          {total > 1
            ? tx(
                'الفرق بين المرة والمرتين كان قرارًا واحدًا: أن تُعالَج القطرة بدل أن تضيع.',
                'The difference between once and twice was a single decision: to treat the drop instead of losing it.'
              )
            : tx(
                'كان يمكن أن تعيش حياة ثانية. عُد إلى المفترق، وأرسلها إلى محطة معالجة.',
                'It could have had a second life. Go back to the fork and send it to a treatment plant.'
              )}
        </p>
        {total <= 1 && (
          <p className="od-rise mt-6">
            <button type="button" onClick={() => goTo('forkA')} className="od-btn">
              <Back className="h-5 w-5" aria-hidden="true" />
              {tx('عُد إلى المفترق', 'Back to the fork')}
            </button>
          </p>
        )}

        {closing && water && (
          <div className="od-rise mt-14">
            <p className="od-display" style={{ fontSize: 'clamp(1.75rem, 1.2rem + 2.2vw, 2.75rem)', lineHeight: isAr ? 1.4 : 1.15 }}>
              {t(closing)}
            </p>
            <Gauge it={water} />
          </div>
        )}

        <div className="od-rise mt-14">
          <p className="od-kicker">{tx('طريق قطرتك', 'Your drop’s route')}</p>
          <ol className="od-route mt-4">
            {stations.map((s) => (
              <li key={s.key}>
                <span className="od-route-dot" aria-hidden="true">
                  {s.use ? <DropIcon className="h-5 w-4" /> : <span className="block h-2.5 w-2.5 rounded-full" style={{ background: C.nile }} />}
                </span>
                <span className="font-semibold">{t(s.station)}</span>
                {s.use && <span className="ms-2 text-[0.875rem]">{tx('، ', ', ')}{t(USE_ORDINAL[s.use])}</span>}
              </li>
            ))}
          </ol>
        </div>

        <div className="od-rise mt-12 flex flex-wrap gap-3">
          <button type="button" onClick={restart} className="od-btn">
            {tx('أعد الرحلة', 'Start again')}
          </button>
          <a href={waLink(shareText)} target="_blank" rel="noopener noreferrer" className="od-btn od-btn-quiet">
            {tx('شارك رحلتك على واتساب', 'Share your journey on WhatsApp')}
            <span className="sr-only">{tx('(يفتح في نافذة جديدة)', '(opens in a new tab)')}</span>
          </a>
          <button
            type="button"
            onClick={async () => {
              if (await copyText(siteUrl('/drop'))) toast({ ar: 'نُسخ رابط الرحلة.', en: 'A link to the journey was copied.' });
            }}
            className="od-btn od-btn-quiet"
          >
            {tx('انسخ الرابط', 'Copy the link')}
          </button>
          <button type="button" onClick={closePage} className="od-btn od-btn-quiet">
            {tx('العودة إلى المعرض', 'Back to the gallery')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={tx('قطرة واحدة', 'One Drop')}
      dir={isAr ? 'rtl' : 'ltr'}
      lang={lang}
      style={vars}
      className={`od-root page-root fixed inset-0 z-[45] overflow-y-auto overflow-x-hidden outline-none ${still ? 'od-still' : ''}`}
    >
      <style>{CSS}</style>

      <button
        type="button"
        onClick={closePage}
        className="od-back fixed start-3 top-3 z-30 inline-flex min-h-[44px] items-center gap-2 px-3 text-[0.9375rem] font-semibold underline-offset-4 hover:underline"
      >
        <Back className="h-4 w-4" aria-hidden="true" />
        {tx('العودة إلى المعرض', 'Back to the gallery')}
      </button>

      <p className="sr-only" aria-live="polite">
        {tx('عدد مرات استخدام القطرة حتى الآن: ', 'Times the drop has been used so far: ')}
        {t(timesWord(uses))}
      </p>

      <div className="lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <main className="pb-28 lg:pb-0">
          {scenes.map((s, i) => (
            <section
              key={s.key}
              ref={(el) => {
                if (el) els.current[s.key] = el;
                else delete els.current[s.key];
              }}
              data-seen={still || i <= reveal ? '1' : '0'}
              aria-label={s.kind === 'intro' ? undefined : t(s.station || s.place || s.kicker || { ar: '', en: '' }) || undefined}
              className={`flex min-h-[100svh] flex-col justify-center py-24 ${pad}`}
            >
              {s.kind === 'intro' && (
                <div className="max-w-[44rem]">
                  <p className="od-kicker">{tx('رحلة تفاعلية', 'An interactive journey')}</p>
                  <h1 ref={titleRef} tabIndex={-1} className="od-display od-title mt-6 outline-none">
                    {tx('قطرة واحدة', 'One Drop')}
                  </h1>
                  <p className="od-story mt-8" style={{ fontSize: 'clamp(1.25rem, 1rem + 1vw, 1.75rem)' }}>
                    {tx(
                      'تتبّع قطرة واحدة من ماء النيل، من بحيرة ناصر حتى البحر المتوسط، واكتشف كم مرة تستطيع مصر أن تستخدمها.',
                      'Follow one drop of Nile water from Lake Nasser to the Mediterranean, and find out how many times Egypt can use it.'
                    )}
                  </p>
                  <p className="od-story mt-5">
                    {tx(
                      'في الطريق ستقرر بنفسك إلى أين تذهب القطرة. قراراتك تغيّر الرحلة، وتغيّر العدّاد.',
                      'Along the way you decide where the drop goes. Your choices change the journey, and the counter.'
                    )}
                  </p>
                  <div className="mt-10 max-w-[34rem]">
                    <span className="od-ticks" aria-hidden="true" />
                    <p className="mt-3 flex items-start gap-3 text-[0.9375rem] leading-relaxed">
                      <DropIcon className="mt-0.5 h-6 w-5 flex-none" />
                      <span>
                        <strong className="font-semibold">{tx('القطرة رمز، والأرقام حقيقية.', 'The drop is a device; the figures are real.')}</strong>{' '}
                        {tx('كل رقم في الرحلة يأتي معه مصدره الرسمي.', 'Every figure on the way comes with its official source.')}
                      </span>
                    </p>
                  </div>
                  <button type="button" onClick={() => goTo(scenes[1]?.key)} className="od-btn mt-10">
                    {tx('ابدأ الرحلة', 'Start the journey')}
                    <ArrowDown className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <div className="-me-6 ms-auto mt-12 w-[62vw] max-w-[22rem] sm:-me-10 lg:hidden" aria-hidden="true">
                    <svg viewBox="-8 -12 16 20" className="block w-full">
                      <DropShape />
                    </svg>
                  </div>
                </div>
              )}
              {s.kind === 'project' && renderProject(s, i)}
              {s.kind === 'fork' && renderFork(s, i)}
              {s.kind === 'end' && renderEnd()}
            </section>
          ))}
        </main>

        <aside className="od-aside hidden lg:block">
          <div className="sticky top-0 flex h-[100svh] flex-col pb-6 pt-20">
            <div className="pe-6 ps-2">
              <Counter uses={uses} />
            </div>
            <div className="relative mt-4 min-h-0 flex-1">
              <div className="h-full w-[118%]">
                <DropMap scenes={scenes} active={Math.min(active, scenes.length - 1)} dropRef={dropA} />
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="od-strip fixed inset-x-0 bottom-0 z-20 flex h-[84px] items-center gap-3 px-5 lg:hidden">
        <Counter uses={uses} compact />
        <div className="ms-auto h-[72px] w-[44px]">
          <DropMap scenes={scenes} active={Math.min(active, scenes.length - 1)} dropRef={dropB} compact />
        </div>
      </div>
    </div>
  );
}
