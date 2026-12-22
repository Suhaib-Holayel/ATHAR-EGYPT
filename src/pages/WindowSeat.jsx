import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Download, ExternalLink, RotateCcw } from 'lucide-react';
import { useApp } from '../app.js';
import Media from '../components/Media.jsx';
import SectorGraphic from '../components/SectorGraphic.jsx';
import { useFonts } from '../fonts.js';
import { calm, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { canvasBlob, downloadBlob } from '../share.js';
import Scenery from './window-seat/Scenery.jsx';
import { C, SPACING, anchorOf, buildRoute, locate } from './window-seat/route.js';
import { drawStub } from './window-seat/stub.js';

/* مقعد بجوار النافذة | Window Seat
   An imagined ride on the high-speed train that is still being built, from the Mediterranean to the
   Red Sea. The stations are places where the gallery has projects; the projects and their figures come
   from the gallery's data, each with its official source one tap away. */

const FONTS = 'El+Messiri:wght@400;600;700&family=Almarai:wght@400;700&family=Big+Shoulders+Display:wght@500;700;800&family=Inter:wght@400;600';

const CSS = `
.ws-root{--ws-surface:${C.surface};--ws-primary:${C.primary};--ws-accent:${C.accent};--ws-ink:${C.ink};--ws-deep:${C.deep};--ws-mute:rgba(246,239,230,.76);--ws-stamp:#B4532A;background:var(--ws-surface);color:var(--ws-ink);font-family:var(--ws-body)}
.ws-root[dir=rtl]{--ws-display:'El Messiri','Almarai',serif;--ws-body:'Almarai','Inter',sans-serif}
.ws-root[dir=ltr]{--ws-display:'Big Shoulders Display','Inter',sans-serif;--ws-body:'Inter','Almarai',sans-serif}
.ws-root :focus-visible{outline:3px solid var(--ws-accent);outline-offset:3px}
.ws-root ::selection{background:rgba(127,183,190,.4)}
.ws-display{font-family:var(--ws-display);font-weight:700}
.ws-root[dir=ltr] .ws-display{text-transform:uppercase;font-weight:800;letter-spacing:.01em}
.ws-root[dir=ltr] .ws-kicker{text-transform:uppercase;letter-spacing:.14em}
.ws-kicker{font-size:.8125rem;font-weight:700;color:var(--ws-primary)}
.ws-mute{color:var(--ws-mute)}
.ws-carriage{background:repeating-linear-gradient(90deg,rgba(255,255,255,.022) 0 2px,transparent 2px 10px),linear-gradient(180deg,#241B15,#1A1410 45%,#140F0B)}

/* the ticket */
.ws-ticket{position:relative;display:flex;flex-direction:column;background:var(--ws-ink);color:var(--ws-deep);border-radius:.4rem;box-shadow:0 40px 80px -40px rgba(0,0,0,.9)}
.ws-ticket-lbl{display:block;font-size:.75rem;color:#5B5048;font-weight:700}
.ws-root[dir=ltr] .ws-ticket-lbl{text-transform:uppercase;letter-spacing:.12em;font-size:.6875rem}
.ws-ticket-val{display:block;font-weight:700;font-size:1.0625rem;line-height:1.5}
.ws-tear{position:relative;border-top:2px dashed rgba(26,20,16,.35)}
.ws-tear::before,.ws-tear::after{content:'';position:absolute;width:28px;height:28px;border-radius:50%;background:var(--ws-surface);top:-15px}
.ws-tear::before{left:-14px}.ws-tear::after{right:-14px}
.ws-barcode{height:3rem;background:repeating-linear-gradient(90deg,var(--ws-deep) 0 2px,transparent 2px 4px,var(--ws-deep) 4px 7px,transparent 7px 9px,var(--ws-deep) 9px 10px,transparent 10px 14px)}
.ws-name{border:0;border-bottom:2px solid rgba(26,20,16,.4);background:transparent;width:100%;padding:.25rem 0;font-weight:700;font-size:1.25rem;color:var(--ws-deep);font-family:var(--ws-display)}
.ws-name::placeholder{color:#6B6158;font-weight:400}
.ws-name:focus{outline:none;border-bottom-color:var(--ws-stamp)}
.ws-name:focus-visible{outline:3px solid #2F6670;outline-offset:2px}
@media (min-width:640px){
 .ws-ticket{flex-direction:row}
 .ws-tear{border-top:0;border-inline-start:2px dashed rgba(26,20,16,.35)}
 .ws-tear::before,.ws-tear::after{left:auto;right:auto;inset-inline-start:-15px}
 .ws-tear::before{top:-14px}.ws-tear::after{top:auto;bottom:-14px}
}

/* the carriage window */
.ws-frame{position:relative;border-radius:clamp(1.3rem,4vw,2.6rem);padding:clamp(.45rem,1.2vw,.85rem);background:linear-gradient(180deg,#3B2F26,#261E17);box-shadow:inset 0 1px 0 rgba(255,255,255,.09),inset 0 -2px 0 rgba(0,0,0,.55),0 30px 60px -30px rgba(0,0,0,.85)}
.ws-scene{position:relative;width:100%;height:100%;overflow:hidden;border-radius:clamp(.9rem,3vw,2rem);background:#2B2340;isolation:isolate;box-shadow:0 0 0 3px var(--ws-deep)}
.ws-sky{position:absolute;inset:0 0 38% 0;background:linear-gradient(180deg,var(--ws-sky-top,#7FB7BE),var(--ws-sky-low,#F3DDB4))}
.ws-sun{position:absolute;left:15%;top:var(--ws-sun-y,14%);height:13%;aspect-ratio:1;border-radius:50%;background:var(--ws-sun,#FFF4D6);box-shadow:0 0 70px 26px rgba(255,200,140,.42)}
.ws-moon{position:absolute;right:46%;top:11%;height:7%;aspect-ratio:1;border-radius:50%;background:#F6EFE6;box-shadow:inset -5px -2px 0 rgba(43,35,64,.25),0 0 26px 6px rgba(246,239,230,.32);opacity:var(--ws-moon,0)}
.ws-layer{position:absolute;left:0;right:0;will-change:background-position}
.ws-land{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,#B7804F,#8E5A38)}
.ws-track{position:absolute;top:0;bottom:0;left:0;width:1px;will-change:transform}
.ws-water{position:absolute;background:repeating-linear-gradient(180deg,transparent 0 7px,rgba(246,239,230,.16) 7px 8px),linear-gradient(180deg,#6FA6AE,#2F6670);-webkit-mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
.ws-platform{position:absolute;top:84%;bottom:0;background:linear-gradient(180deg,#E0B03F 0 6%,#CDB89D 6% 22%,#A8927A 22%)}
.ws-wire{position:absolute;left:0;right:0;height:1px;background:#24180F}
.ws-dusk{position:absolute;inset:0;background:linear-gradient(180deg,rgba(43,35,64,.15),rgba(43,35,64,.85));opacity:var(--ws-dusk,0);pointer-events:none}
.ws-sign{position:absolute;transform:translateX(-50%);width:max-content;display:flex;flex-direction:column;align-items:center;text-align:center;background:var(--ws-ink);color:var(--ws-surface);border:2px solid var(--ws-deep);border-top:7px solid var(--ws-primary);padding:.3rem 1.1rem .45rem;box-shadow:0 12px 26px -12px rgba(0,0,0,.7)}
.ws-sign-ar{font-family:'El Messiri','Almarai',serif;font-weight:700;font-size:clamp(1.1rem,.85rem + 1.4vw,2.1rem);line-height:1.35}
.ws-sign-en{font-family:'Big Shoulders Display','Inter',sans-serif;font-weight:800;text-transform:uppercase;letter-spacing:.16em;font-size:clamp(.75rem,.62rem + .55vw,1.05rem);line-height:1.15}
.ws-rod{position:absolute;bottom:100%;width:3px;background:#24180F}
.ws-glass{position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(112deg,rgba(255,255,255,.11) 0%,rgba(255,255,255,0) 26%,rgba(255,255,255,0) 60%,rgba(255,255,255,.06) 68%,rgba(255,255,255,0) 76%);box-shadow:inset 0 0 46px rgba(0,0,0,.5)}
.ws-media{position:absolute;inset:0;transition:opacity .5s ease}
.ws-media.ws-off{opacity:0}
.ws-in{animation:wsIn .9s .25s cubic-bezier(.22,1,.36,1) both}
.ws-kb{animation:wsKb 18s ease-out both}
.ws-draw{background:radial-gradient(120% 90% at 50% 110%,#7A4636,#2B2340 70%);color:var(--ws-primary)}
.ws-postcard{background:var(--ws-ink);padding:.4rem;box-shadow:0 18px 30px -14px rgba(0,0,0,.7);transform:rotate(-3deg)}
@keyframes wsIn{from{opacity:0}to{opacity:1}}
@keyframes wsKb{from{transform:scale(1.08)}to{transform:scale(1)}}

/* the board above the window */
.ws-led{background-color:var(--ws-deep);background-image:radial-gradient(rgba(224,122,63,.12) 1px,transparent 1.3px);background-size:4px 4px;color:var(--ws-primary);border-radius:.4rem;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06),inset 0 6px 14px rgba(0,0,0,.6)}
.ws-led-text{font-family:var(--ws-display);font-weight:700;font-size:.9375rem;line-height:1.3}
.ws-root[dir=ltr] .ws-led-text{text-transform:uppercase;letter-spacing:.12em}
.ws-line{position:absolute;left:22px;right:22px;top:50%;height:2px;background:rgba(246,239,230,.28)}
.ws-dot{display:block;width:12px;height:12px;border-radius:50%;border:2px solid rgba(246,239,230,.75);background:var(--ws-surface)}
.ws-dot[data-on='1']{background:var(--ws-ink)}
.ws-dot[data-here='1']{background:var(--ws-primary);border-color:var(--ws-primary);box-shadow:0 0 0 4px rgba(224,122,63,.3)}
.ws-train{position:absolute;top:50%;width:22px;height:8px;margin:-4px 0 0 -11px;border-radius:4px 8px 8px 4px;background:var(--ws-accent);pointer-events:none}

/* the panel under the window */
.ws-title{font-family:var(--ws-display);font-weight:700;font-size:clamp(1.45rem,1.05rem + 1.9vw,2.6rem);line-height:1.2}
.ws-root[dir=ltr] .ws-title{text-transform:uppercase;font-weight:800;line-height:1.02}
.ws-figure{font-family:var(--ws-display);color:var(--ws-primary);font-weight:700;font-size:clamp(1.1rem,.95rem + .9vw,1.7rem);line-height:1.35}
.ws-root[dir=ltr] .ws-figure{font-weight:700;letter-spacing:.01em}
.ws-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:44px;padding:.55rem 1.1rem;border-radius:.3rem;font-weight:700;font-size:.9375rem;transition:background-color .2s,color .2s}
.ws-btn-main{background:var(--ws-primary);color:var(--ws-deep)}
.ws-btn-main:hover{background:#EE8C52}
.ws-btn-line{border:1.5px solid rgba(246,239,230,.45);color:var(--ws-ink)}
.ws-btn-line:hover{border-color:var(--ws-ink)}
.ws-btn:disabled{opacity:.4;cursor:default}
.ws-src{display:inline-flex;align-items:center;gap:.35rem;min-height:44px;color:var(--ws-accent);font-weight:700;font-size:.9375rem;text-decoration:underline;text-underline-offset:4px}
.ws-credit{font-size:.75rem;color:var(--ws-mute)}
.ws-leader{flex:1;border-bottom:2px dotted rgba(246,239,230,.3);margin:0 .5rem;transform:translateY(-.3rem)}

/* the stub at the end of the line */
.ws-stub{background:var(--ws-ink);color:var(--ws-deep);border-radius:.35rem;box-shadow:0 24px 50px -20px rgba(0,0,0,.8)}
.ws-stamp{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:.3rem .55rem;min-width:5.5rem;border:3px double var(--ws-stamp);color:var(--ws-stamp)}
.ws-stamp[data-on='0']{border:2px dashed #8A7F74;color:#5E554D}
.ws-stamp-ar{font-family:'El Messiri','Almarai',serif;font-weight:700;font-size:.8125rem;line-height:1.3}
.ws-stamp-en{font-family:'Big Shoulders Display','Inter',sans-serif;font-weight:800;font-size:.6875rem;letter-spacing:.1em;text-transform:uppercase;line-height:1.2}
.ws-still *,.ws-still *::before,.ws-still *::after{animation:none!important;transition:none!important}
`;

const today = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
};

// The project as seen from the window: its real photograph, or its drawing on a dusk sky.
function View({ item, still }) {
  if (item.image)
    return (
      <div className={`absolute inset-0 ${still ? '' : 'ws-kb'}`}>
        <Media item={item} eager className="h-full w-full" sizes="(min-width: 1200px) 1150px, 100vw" />
      </div>
    );
  return (
    <div className="ws-draw absolute inset-0 flex items-end justify-center">
      <SectorGraphic type={item.graphic} className="mb-[4%] h-[72%] w-[92%]" />
    </div>
  );
}

function Credit({ item }) {
  const { tx } = useLang();
  if (!item.image)
    return <p className="ws-credit">{tx('رسم توضيحي: لا توجد بعد صورة حرة موثقة لهذا المشروع', 'Illustration: no verified free photo of this project yet')}</p>;
  const c = item.image.credit;
  return (
    <a href={c.url} target="_blank" rel="noopener noreferrer" className="ws-credit inline-flex min-h-[44px] items-center underline-offset-4 hover:underline" dir="ltr">
      {tx('صورة:', 'Photo:')} {c.author} · {c.license} · Wikimedia Commons
    </a>
  );
}

function Actions({ item }) {
  const { t, tx } = useLang();
  const { openItem } = useApp();
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <button type="button" onClick={() => openItem(item)} className="ws-btn ws-btn-main">
        {tx('اقرأ اللوحة', 'Read the plaque')}
      </button>
      <a href={item.source.url} target="_blank" rel="noopener noreferrer" className="ws-src">
        {tx('المصدر: ', 'Source: ')}
        {t(item.source.publisher)}
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">{tx('(يفتح في نافذة جديدة)', '(opens in a new tab)')}</span>
      </a>
    </div>
  );
}

function Stamps({ stations, visited, className = '' }) {
  const { tx } = useLang();
  return (
    <ul className={`flex flex-wrap justify-center gap-2 ${className}`} aria-label={tx('أختام المحطات', 'Station stamps')}>
      {stations.map((s, i) => {
        const on = visited.has(i);
        return (
          <li key={s.key} className="ws-stamp" data-on={on ? '1' : '0'} style={{ transform: on ? `rotate(${((i * 37) % 9) - 4}deg)` : 'none' }}>
            <span className="ws-stamp-ar" lang="ar" dir="rtl">
              {s.name.ar}
            </span>
            <span className="ws-stamp-en" lang="en">
              {s.name.en}
            </span>
            <span className="sr-only">{on ? tx('مختومة', 'stamped') : tx('لم يتوقف القطار فيها', 'not stopped at')}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function WindowSeat() {
  const { lang, t, tx, isAr } = useLang();
  const { closePage, toast } = useApp();
  useFonts(FONTS);
  useEscape(true, closePage);
  useLockScroll(true);

  const still = useMemo(() => calm(), []);
  const route = useMemo(() => buildRoute(), []);
  const { stations, stops, steps, rail } = route;
  const date = useMemo(today, []);

  const [phase, setPhase] = useState('ticket');
  const [name, setName] = useState('');
  const [pos, setPos] = useState({ step: 0, stop: 0, travel: null });
  const [shown, setShown] = useState(0);
  const [visited, setVisited] = useState(() => new Set());
  const [h, setH] = useState(() => window.innerHeight);
  const [busy, setBusy] = useState(false);

  const rootRef = useRef(null);
  const scene = useRef(null);
  const marker = useRef(null);
  const canvas = useRef(null);
  const cam = useRef({ cur: 0, target: 0 });
  const posKey = useRef('');

  const max = (stops.length - 1) * SPACING;
  const first = stations[0];
  const last = stations[stations.length - 1];

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // One scroll listener drives the whole ride. The scenery follows the scroll with a little weight,
  // so the train eases out of a station and slows into the next. In calm mode it simply jumps.
  useEffect(() => {
    if (phase !== 'ride') return undefined;
    const root = rootRef.current;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const hh = root.clientHeight || 1;
      const L = locate(route, root.scrollTop / hh);
      const key = `${L.step}|${L.stop}|${L.travel ? `${L.travel.from}>${L.travel.to}` : ''}`;
      if (key !== posKey.current) {
        posKey.current = key;
        setPos({ step: L.step, stop: L.stop, travel: L.travel });
      }
      const c = cam.current;
      c.target = still ? L.stop * SPACING : L.cam;
      c.cur = still ? c.target : c.cur + (c.target - c.cur) * 0.14;
      if (Math.abs(c.target - c.cur) < 0.05) c.cur = c.target;
      scene.current?.apply(c.cur, max ? c.cur / max : 0);
      if (marker.current) marker.current.style.left = `${((c.cur / (max || 1)) * 100).toFixed(2)}%`;
      if (c.cur !== c.target) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      setH(root.clientHeight);
      kick();
    };
    root.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', resize);
    resize();
    return () => {
      root.removeEventListener('scroll', kick);
      window.removeEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [phase, route, still, max]);

  // A station is stamped once the train has stood at it for a moment, so rushing past a station on the
  // way to another (a jump on the line diagram, or riding again from the start) stamps nothing.
  useEffect(() => {
    if (pos.step === null) return undefined;
    setShown(pos.step);
    if (pos.stop >= stations.length) return undefined;
    const id = setTimeout(() => setVisited((v) => (v.has(pos.stop) ? v : new Set(v).add(pos.stop))), 600);
    return () => clearTimeout(id);
  }, [pos, stations.length]);

  const go = (i) => {
    const root = rootRef.current;
    if (!root) return;
    const k = Math.max(0, Math.min(steps.length - 1, i));
    root.scrollTo({ top: anchorOf(route, k) * root.clientHeight, behavior: still ? 'auto' : 'smooth' });
  };
  const here = pos.step;
  const nextIndex = here !== null ? here + 1 : route.firstStep[pos.travel.to];
  const prevIndex = here !== null ? here - 1 : route.firstStep[pos.travel.to] - 1;

  const onKey = (e) => {
    if (phase !== 'ride' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest?.('input, textarea, select')) return;
    const fwd = isAr ? 'ArrowLeft' : 'ArrowRight';
    const back = isAr ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === 'ArrowDown' || e.key === fwd) go(nextIndex);
    else if (e.key === 'ArrowUp' || e.key === back) go(prevIndex);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(steps.length - 1);
    else return;
    e.preventDefault();
  };

  const board = () => {
    setPhase('ride');
    setVisited(new Set());
    posKey.current = '';
    cam.current = { cur: 0, target: 0 };
    requestAnimationFrame(() => rootRef.current?.scrollTo({ top: 0, behavior: 'auto' }));
  };
  const again = () => {
    setVisited(new Set());
    go(0);
  };

  const stopName = (k) => (stops[k]?.name ? t(stops[k].name) : tx('نهاية الخط عند البحر الأحمر', 'The end of the line, at the Red Sea'));
  const routeText = first && last ? tx(`من ${first.name.ar} إلى ${last.name.ar}`, `${first.name.en} to ${last.name.en}`) : '';
  const honest = tx('رحلة متخيّلة على قطار يُبنى الآن، والمحطات والمشروعات حقيقية.', 'An imagined ride on a train still being built; the stops and projects are real.');

  const download = async () => {
    setBusy(true);
    try {
      await drawStub(canvas.current, {
        lang,
        name: name.trim(),
        stations,
        visited,
        date,
        hosts: route.hosts,
        copy: {
          title: tx('مقعد بجوار النافذة', 'WINDOW SEAT'),
          brand: 'أثر | ATHAR',
          passengerLabel: tx('الراكب', 'Passenger'),
          passengerNone: tx('راكب بجوار النافذة', 'A window seat passenger'),
          routeLabel: tx('الرحلة', 'The ride'),
          route: routeText,
          count: tx(`المحطات المختومة: ${visited.size} من ${stations.length}`, `Stations stamped: ${visited.size} of ${stations.length}`),
          honest,
          sourcesLabel: tx('المصادر:', 'Sources:'),
          seat: tx('النافذة', 'WINDOW'),
          stubLine: tx('من المتوسط إلى البحر الأحمر', 'Mediterranean to Red Sea'),
          skipped: tx('لم يتوقف هنا', 'not stopped'),
        },
      });
      downloadBlob(await canvasBlob(canvas.current), 'athar-window-seat-ticket.png');
      toast({ ar: 'حُفظت تذكرتك صورة.', en: 'Your ticket was saved as a picture.' });
    } finally {
      setBusy(false);
    }
  };

  const Back = isAr ? ArrowRight : ArrowLeft;
  const Fwd = isAr ? ArrowLeft : ArrowRight;
  const step = here !== null ? steps[here] : null;
  const media = steps[shown];
  const total = steps.length;

  // What the board above the window says.
  const led = (() => {
    if (phase !== 'ride') return tx('على الرصيف: بدأ الصعود', 'Platform: now boarding');
    if (pos.travel) return `${tx('المحطة القادمة', 'Next stop')}: ${stopName(pos.travel.to)}`;
    if (step?.kind === 'intro') return `${stopName(0)}: ${tx('القطار يستعد للتحرك', 'the train is about to leave')}`;
    if (step?.kind === 'view') return `${tx('المحطة', 'Now at')}: ${stopName(step.stop)}`;
    return tx('نهاية الخط', 'End of the line');
  })();
  const spoken = step && step.item ? `${led}. ${t(step.item.title)}` : led;

  const signs = stops.map((s) => (s.name ? { ar: s.name.ar, en: s.name.en } : { ar: 'نهاية الخط', en: 'End of the line' }));

  const backButton = (
    <button type="button" onClick={closePage} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-[0.9375rem] font-bold underline-offset-4 hover:underline">
      <Back className="h-4 w-4" aria-hidden="true" />
      {tx('العودة إلى المعرض', 'Back to the gallery')}
    </button>
  );

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={tx('مقعد بجوار النافذة', 'Window Seat')}
      dir={isAr ? 'rtl' : 'ltr'}
      lang={lang}
      onKeyDown={onKey}
      className={`ws-root ws-carriage page-root fixed inset-0 z-[45] overflow-y-auto overflow-x-hidden outline-none ${still ? 'ws-still' : ''}`}
    >
      <style>{CSS}</style>

      {phase === 'ticket' ? (
        <div className="mx-auto max-w-5xl px-4 pb-20 pt-4 sm:px-6">
          <header className="flex items-center justify-between gap-4">
            {backButton}
            <p className="ws-led ws-led-text px-3 py-2" aria-hidden="true">
              {led}
            </p>
          </header>

          <p className="ws-kicker mt-10">{tx('رحلة متخيّلة عبر مصر', 'An imagined ride across Egypt')}</p>
          <h1 className="ws-display mt-3 text-[clamp(2.6rem,1.6rem+5vw,5.5rem)] leading-[1.1]">{tx('مقعد بجوار النافذة', 'Window Seat')}</h1>
          <p className="ws-mute mt-4 max-w-2xl text-[1.0625rem] leading-relaxed">
            {tx(
              'اجلس بجوار النافذة، وانطلق من ساحل المتوسط حتى ساحل البحر الأحمر. في كل محطة يتمهّل القطار، وتطلّ من النافذة مشروعات مصر الجديدة في ذلك المكان، ومع كل مشروع رقمه ومصدره الرسمي.',
              'Take the window seat and ride from the Mediterranean coast to the Red Sea. At every station the train slows, and the new projects in that place come into view, each with its figure and its official source.'
            )}
          </p>

          <div className="ws-ticket mt-10">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3 rounded-t-[.4rem] px-5 py-3 sm:rounded-t-none sm:rounded-ss-[.4rem]" style={{ background: C.surface, color: C.ink }}>
                <span className="ws-display text-[1.125rem]" style={{ color: C.primary }}>
                  {tx('تذكرة ركوب', 'Boarding ticket')}
                </span>
                <span className="text-[0.875rem] font-bold">أثر | ATHAR</span>
              </div>
              <div className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 sm:p-7">
                <label className="sm:col-span-2">
                  <span className="ws-ticket-lbl">{tx('الراكب', 'Passenger')}</span>
                  <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} dir="auto" placeholder={tx('اسمك، إن أحببت', 'Your name, if you like')} className="ws-name" />
                </label>
                <p>
                  <span className="ws-ticket-lbl">{tx('من', 'From')}</span>
                  <span className="ws-ticket-val">{first && t(first.name)}</span>
                </p>
                <p>
                  <span className="ws-ticket-lbl">{tx('إلى', 'To')}</span>
                  <span className="ws-ticket-val">{last && t(last.name)}</span>
                </p>
                <p className="sm:col-span-2">
                  <span className="ws-ticket-lbl">{tx('مرورًا بـ', 'Calling at')}</span>
                  <span className="ws-ticket-val">{stations.slice(1, -1).map((s) => t(s.name)).join(tx('، ', ', '))}</span>
                </p>
                <p>
                  <span className="ws-ticket-lbl">{tx('المقعد', 'Seat')}</span>
                  <span className="ws-ticket-val">{tx('بجوار النافذة', 'By the window')}</span>
                </p>
                <p>
                  <span className="ws-ticket-lbl">{tx('التاريخ', 'Date')}</span>
                  <span className="ws-ticket-val" dir="ltr">
                    {date}
                  </span>
                </p>
                <p className="border-s-4 ps-3 text-[0.9375rem] font-bold leading-relaxed sm:col-span-2" style={{ borderColor: 'var(--ws-stamp)' }}>
                  {honest}
                </p>
              </div>
            </div>
            <div className="ws-tear flex shrink-0 flex-col justify-between gap-4 p-5 sm:w-56 sm:p-6">
              <div>
                <span className="ws-ticket-lbl">{tx('احتفظ بهذا الجزء', 'Keep this part')}</span>
                <p className="ws-display mt-1 text-[2rem] leading-tight" style={{ color: 'var(--ws-stamp)' }}>
                  {tx('النافذة', 'Window')}
                </p>
                <p className="mt-2 text-[0.875rem] leading-relaxed" style={{ color: '#5B5048' }}>
                  {tx('يُختم عليه اسم كل محطة يقف فيها قطارك.', 'Every station your train stops at is stamped on it.')}
                </p>
              </div>
              <div className="ws-barcode" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={board} className="ws-btn ws-btn-main px-7 text-[1.0625rem]">
              {tx('اصعد إلى القطار', 'Board the train')}
              <Fwd className="h-5 w-5" aria-hidden="true" />
            </button>
            <p className="ws-mute text-[0.9375rem]">{tx('مرّر الصفحة، أو استخدم الأسهم أو الأزرار، لتتحرك بين المحطات.', 'Scroll, or use the arrow keys or buttons, to move between stations.')}</p>
          </div>
        </div>
      ) : (
        <div style={{ height: (route.length + 1) * h }}>
          <div className="sticky top-0 flex flex-col gap-2 px-2 pb-3 pt-2 sm:gap-3 sm:px-6" style={{ height: h }}>
            <p className="sr-only" aria-live="polite">
              {spoken}
            </p>

            <header className="mx-auto flex w-full max-w-6xl items-center gap-3">
              {backButton}
              <p className="ws-led ws-led-text min-w-0 flex-1 px-3 py-2" aria-hidden="true">
                {led}
              </p>
            </header>

            {/* the line diagram: west on the left, east on the right, in both languages */}
            <nav aria-label={tx('محطات الرحلة', 'Stations on the ride')} className="mx-auto w-full max-w-6xl" dir="ltr">
              <ol className="relative flex items-center justify-between">
                <span className="ws-line" aria-hidden="true" />
                <span className="pointer-events-none absolute inset-y-0 left-[22px] right-[22px]" aria-hidden="true">
                  <span ref={marker} className="ws-train" />
                </span>
                {stops.map((s, k) => {
                  const target = route.firstStep[k];
                  const label = s.name ? t(s.name) : tx('نهاية الخط', 'End of the line');
                  return (
                    <li key={s.key} className="relative">
                      <button
                        type="button"
                        onClick={() => go(target)}
                        disabled={target < 0}
                        aria-label={label}
                        aria-current={pos.stop === k && !pos.travel ? 'location' : undefined}
                        title={label}
                        className="flex h-11 w-11 items-center justify-center"
                      >
                        <span className="ws-dot" data-on={visited.has(k) ? '1' : '0'} data-here={pos.stop === k && !pos.travel ? '1' : '0'} style={s.name ? undefined : { borderRadius: 2 }} />
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* the window */}
            <div className="ws-frame mx-auto min-h-[8.5rem] w-full max-w-6xl flex-1">
              <Scenery ref={scene} stops={stops} signs={signs}>
                {media?.item && media.kind !== 'shore' && (
                  <div key={shown} className={`ws-media ${still ? '' : 'ws-in'} ${here === null || step?.kind === 'shore' || step?.kind === 'end' ? 'ws-off' : ''}`}>
                    <View item={media.item} still={still} />
                  </div>
                )}
              </Scenery>
              {step?.kind === 'shore' && (
                <div className="ws-postcard absolute right-[6%] top-[10%] w-[36%] max-w-[15rem]" aria-hidden="true">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <View item={step.item} still />
                  </div>
                </div>
              )}
              {step?.kind === 'end' && (
                <div className="absolute inset-0 flex overflow-y-auto p-3 sm:p-6">
                  <div className="ws-stub m-auto w-full max-w-xl p-4 sm:p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="ws-display text-[1.25rem] leading-tight" style={{ color: 'var(--ws-stamp)' }}>
                        {tx('تذكرتك بعد الرحلة', 'Your ticket, after the ride')}
                      </p>
                      <p className="text-[0.75rem] font-bold" dir="ltr" style={{ color: '#5B5048' }}>
                        {date}
                      </p>
                    </div>
                    <p className="mt-1 text-[0.9375rem] font-bold">{name.trim() || tx('راكب بجوار النافذة', 'A window seat passenger')}</p>
                    <Stamps stations={stations} visited={visited} className="mt-3" />
                  </div>
                </div>
              )}
            </div>

            {/* the panel under the window */}
            <section className="mx-auto w-full max-w-6xl shrink-0 overflow-y-auto" style={{ maxHeight: '44%' }} aria-label={tx('ما تراه من النافذة', 'What you see from the window')}>
              {pos.travel && (
                <div className="py-1">
                  <p className="ws-kicker">{tx('المحطة القادمة', 'Next stop')}</p>
                  <p className="ws-title mt-1">{stopName(pos.travel.to)}</p>
                  {stops[pos.travel.to]?.name && (
                    <p className="ws-mute mt-1 text-[0.9375rem]" lang={isAr ? 'en' : 'ar'} dir={isAr ? 'ltr' : 'rtl'}>
                      {isAr ? stops[pos.travel.to].name.en : stops[pos.travel.to].name.ar}
                    </p>
                  )}
                </div>
              )}

              {step?.kind === 'intro' && (
                <div>
                  <p className="ws-kicker">{tx('قبل أن يتحرك القطار، تعرّف إليه', 'Before the train moves, meet it')}</p>
                  <h2 className="ws-title mt-1">{t(rail.title)}</h2>
                  <dl className="mt-2 max-w-xl">
                    {rail.stats.map((s) => (
                      <div key={t(s.label)} className="flex items-end py-0.5 text-[0.9375rem]">
                        <dt className="ws-mute">{t(s.label)}</dt>
                        <span className="ws-leader" aria-hidden="true" />
                        <dd className="ws-display shrink-0 text-[1.125rem]" style={{ color: C.primary }}>
                          {t(s.value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-2 text-[0.9375rem] font-bold" style={{ color: C.accent }}>
                    {honest}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
                    <Actions item={rail} />
                    <Credit item={rail} />
                  </div>
                </div>
              )}

              {(step?.kind === 'view' || step?.kind === 'shore') && (
                <div>
                  <p className="ws-kicker">
                    {step.kind === 'view'
                      ? `${stopName(step.stop)} · ${tx(`المنظر ${step.j + 1} من ${step.n}`, `View ${step.j + 1} of ${step.n}`)}`
                      : tx('هنا ينتهي خطّنا المتخيَّل، عند البحر الأحمر', 'Our imagined line ends here, at the Red Sea')}
                  </p>
                  {step.kind === 'shore' && (
                    <p className="ws-mute mt-1 text-[0.9375rem] leading-relaxed">
                      {tx('وعلى الضفة الأخرى المملكة العربية السعودية، حيث كُتبت هذه الرحلة. وبين الضفتين يمتد مشروع من مشروعات المعرض:', 'On the far shore is Saudi Arabia, where this ride was written. A project from the gallery spans the two shores:')}{' '}
                      <span className="font-bold text-[var(--ws-ink)]">{t(step.place)}</span>
                    </p>
                  )}
                  <h2 className="ws-title mt-1">{t(step.item.title)}</h2>
                  <p className="ws-figure mt-1">{t(step.item.metric)}</p>
                  <p className="ws-mute text-[0.875rem]">{t(step.item.location)}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
                    <Actions item={step.item} />
                    <Credit item={step.item} />
                  </div>
                </div>
              )}

              {step?.kind === 'end' && (
                <div>
                  <p className="ws-kicker">{tx('آخر الخط', 'End of the line')}</p>
                  <h2 className="ws-title mt-1">{tx('وصلت. هذه مصر التي تُبنى الآن.', 'You have arrived. This is the Egypt being built now.')}</h2>
                  <p className="ws-mute mt-1 text-[0.9375rem]">
                    {tx(`المحطات المختومة: ${visited.size} من ${stations.length}`, `Stations stamped: ${visited.size} of ${stations.length}`)} · {honest}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={download} disabled={busy} className="ws-btn ws-btn-main">
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {tx('نزّل تذكرتك صورة', 'Download your ticket')}
                    </button>
                    <button type="button" onClick={again} className="ws-btn ws-btn-line">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      {tx('اركب من جديد', 'Ride again')}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* step controls follow the reading direction; the land outside never does */}
            <div className="mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-3">
              <button type="button" onClick={() => go(prevIndex)} disabled={prevIndex < 0} className="ws-btn ws-btn-line">
                <Back className="h-4 w-4" aria-hidden="true" />
                {tx('السابق', 'Previous')}
              </button>
              <p className="ws-mute flex items-center gap-1.5 text-center text-[0.8125rem]">
                {here === 0 ? (
                  <>
                    <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {tx('مرّر ليتحرك القطار', 'Scroll and the train moves')}
                  </>
                ) : (
                  <span dir="ltr">{here !== null ? `${here + 1} / ${total}` : ''}</span>
                )}
              </p>
              <button type="button" onClick={() => go(nextIndex)} disabled={nextIndex >= total} className="ws-btn ws-btn-line">
                {tx('التالي', 'Next')}
                <Fwd className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <canvas ref={canvas} className="hidden" aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
}
