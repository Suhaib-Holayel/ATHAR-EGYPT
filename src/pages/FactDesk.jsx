import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { useFonts } from '../fonts.js';
import { calm, layersOpen, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { copyText, siteUrl } from '../share.js';
import { useStored } from '../store.js';
import { buildRound } from './fact-desk/claims.js';

// The Fact Desk: a newsroom verification desk. Claim slips built from the gallery's own data
// arrive one at a time; the visitor stamps each one, then the evidence and its official source
// slide in. Some slips are altered on purpose, and the desk says so before and after.

const SIZE = 8;
const BEST = 'athar-facts-v1';
const FONTS =
  'Noto+Kufi+Arabic:wght@400;700;900&family=Noto+Naskh+Arabic:wght@400;600&family=Archivo:wght@400;700;900&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600';

const VERDICT = {
  true: { ar: 'موثّق', en: 'Verified', key: 'V' },
  false: { ar: 'غير صحيح', en: 'Not true', key: 'X' },
};

const CSS = `
.fd-root{--fd-paper:#EDEBE6;--fd-slip:#F8F7F2;--fd-ink:#111111;--fd-mute:#444444;--fd-red:#E10600;--fd-red-ink:#B00500;--fd-link:#0050FF;background:var(--fd-paper);color:var(--fd-ink);font-family:var(--fd-body)}
.fd-root :focus-visible{outline:3px solid var(--fd-link);outline-offset:3px}
.fd-head{font-family:var(--fd-head);font-weight:900;line-height:1.08}
.fd-kicker{font-family:var(--fd-head);font-weight:700;font-size:.8125rem;letter-spacing:.08em;text-transform:uppercase}
[dir=rtl] .fd-kicker{letter-spacing:0}
.fd-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:48px;padding:.625rem 1.25rem;border:3px solid var(--fd-ink);font-family:var(--fd-head);font-weight:700;font-size:1rem;background:transparent;color:var(--fd-ink);cursor:pointer}
.fd-btn:hover{background:var(--fd-ink);color:var(--fd-paper)}
.fd-back{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;padding:0;border:0;background:transparent;color:var(--fd-ink);font-family:var(--fd-head);font-weight:700;font-size:1rem;cursor:pointer}
.fd-back:hover{text-decoration:underline;text-underline-offset:4px}
.fd-btn-solid{background:var(--fd-ink);color:var(--fd-paper)}
.fd-btn-solid:hover{background:var(--fd-paper);color:var(--fd-ink)}
.fd-link{color:var(--fd-link);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}
.fd-slip-shadow{filter:drop-shadow(6px 7px 0 #111111)}
.fd-stamp{position:relative;display:flex;flex-direction:column;align-items:center;width:9.5rem;min-height:11rem;padding:0;border:0;background:transparent;color:var(--fd-ink);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.fd-stamp:active{cursor:grabbing}
.fd-stamp:hover .fd-stamp-base,.fd-stamp:focus-visible .fd-stamp-base{transform:translateY(-3px)}
.fd-stamp-knob{width:3.25rem;height:3.25rem;border-radius:999px;background:var(--fd-ink)}
.fd-stamp-neck{width:1.25rem;height:1.75rem;background:var(--fd-ink);margin-top:-4px}
.fd-stamp-base{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-height:4.25rem;background:var(--fd-ink);color:var(--fd-paper);transition:transform .15s}
.fd-stamp-rubber{width:92%;height:.625rem;background:var(--fd-red)}
.fd-mark{position:absolute;pointer-events:none;padding:.35rem 1rem;border:4px solid var(--fd-red);box-shadow:inset 0 0 0 3px var(--fd-slip),inset 0 0 0 6px var(--fd-red);color:var(--fd-red);font-family:var(--fd-head);font-weight:900;font-size:clamp(1.75rem,7vw,2.75rem);line-height:1.2;white-space:nowrap;mix-blend-mode:multiply;opacity:.9;filter:url(#fd-rough);transform:translate(-50%,-50%) rotate(var(--r))}
@keyframes fd-ink{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--r)) scale(1.7)}55%{opacity:1;transform:translate(-50%,-50%) rotate(var(--r)) scale(.94)}100%{opacity:.9;transform:translate(-50%,-50%) rotate(var(--r)) scale(1)}}
@keyframes fd-arrive{from{opacity:0;transform:translateY(-36px) rotate(-3deg)}to{opacity:1;transform:rotate(-.6deg)}}
@keyframes fd-rise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
.fd-mark{animation:fd-ink .42s cubic-bezier(.2,.9,.3,1.2) both}
.fd-arrive{animation:fd-arrive .5s cubic-bezier(.2,.8,.2,1) both}
.fd-rise{animation:fd-rise .45s cubic-bezier(.2,.8,.2,1) both}
.fd-still .fd-mark,.fd-still .fd-arrive,.fd-still .fd-rise{animation:none}
.fd-still *{transition:none!important}
`;

// Torn left and right edges, slightly different for every slip.
function torn(seed) {
  const n = 16;
  const bite = (i) => ((seed * 37 + i * 23) % 9) + 1;
  const left = [];
  const right = [];
  for (let i = 0; i <= n; i += 1) {
    const y = `${((i * 100) / n).toFixed(2)}%`;
    left.push(`${bite(i)}px ${y}`);
    right.unshift(`calc(100% - ${bite(i + 7)}px) ${y}`);
  }
  return `polygon(${[...left, ...right].join(',')})`;
}

const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

export default function FactDesk() {
  const { t, tx, isAr } = useLang();
  const { closePage, openItem, toast } = useApp();
  useFonts(FONTS);
  useEscape(true, closePage);
  useLockScroll(true);

  const [still] = useState(calm);
  const [edition, setEdition] = useState(1);
  const [claims, setClaims] = useState(() => buildRound(ACHIEVEMENTS, SIZE));
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [drag, setDrag] = useState(null); // { which, dx, dy, over }
  const [best, setBest] = useStored(BEST, 0);

  const root = useRef(null);
  const desk = useRef(null);
  const slip = useRef(null);
  const evidence = useRef(null);
  const resultHead = useRef(null);
  const press = useRef(null);
  const swallowClick = useRef(false);

  const done = idx >= claims.length;
  const claim = done ? null : claims[idx];
  const answer = answers[idx];
  const score = answers.filter((a) => a.right).length;
  const Back = isAr ? ArrowRight : ArrowLeft;
  const Next = isAr ? ArrowLeft : ArrowRight;
  const word = (v) => t(VERDICT[v]);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);

  const stamp = useCallback(
    (verdict, at) => {
      if (!claim || answers[idx]) return;
      const mark = at || { x: 50 + (Math.random() * 24 - 12), y: 52 };
      const said = verdict === 'true';
      setAnswers((list) => {
        const next = [...list];
        next[idx] = {
          verdict,
          right: said === !claim.altered,
          mark: {
            x: Math.min(78, Math.max(22, mark.x)),
            y: Math.min(74, Math.max(26, mark.y)),
            r: `${(Math.random() * 18 - 11).toFixed(1)}deg`,
          },
        };
        return next;
      });
    },
    [claim, answers, idx]
  );

  // Once a slip is stamped, the evidence takes the focus so keyboard and screen reader users land on it.
  useEffect(() => {
    if (answer) evidence.current?.focus({ preventScroll: still });
  }, [answer, still]);

  useEffect(() => {
    if (done) resultHead.current?.focus();
  }, [done]);

  // V and X stamp the slip, only while no other layer (a plaque, the photo viewer) is open.
  const stampRef = useRef(stamp);
  stampRef.current = stamp;
  useEffect(() => {
    const onKey = (e) => {
      if (layersOpen() > 1 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      const k = e.code === 'KeyV' || e.key === 'v' || e.key === 'V' ? 'true' : e.code === 'KeyX' || e.key === 'x' || e.key === 'X' ? 'false' : null;
      if (!k) return;
      e.preventDefault();
      stampRef.current(k);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Dragging a stamp: the impression lands where the stamp's rubber face is released.
  const face = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.bottom - 6 };
  };
  const onSlip = (p) => {
    const r = slip.current?.getBoundingClientRect();
    if (!r || p.x < r.left || p.x > r.right || p.y < r.top || p.y > r.bottom) return null;
    return { x: ((p.x - r.left) / r.width) * 100, y: ((p.y - r.top) / r.height) * 100 };
  };
  const down = (which) => (e) => {
    if (answer || e.button > 0) return;
    press.current = { which, x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    const p = press.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < 6) return;
    p.moved = true;
    setDrag({ which: p.which, dx, dy, over: Boolean(onSlip(face(e.currentTarget))) });
  };
  const up = (e) => {
    const p = press.current;
    press.current = null;
    if (!p || !p.moved) return;
    swallowClick.current = true;
    setTimeout(() => {
      swallowClick.current = false;
    }, 0);
    const at = onSlip(face(e.currentTarget));
    setDrag(null);
    if (at) stamp(p.which, at);
  };
  const cancel = () => {
    press.current = null;
    setDrag(null);
  };
  const click = (which) => () => {
    if (swallowClick.current) return;
    stamp(which);
  };

  const next = () => {
    if (idx + 1 >= claims.length) setBest((b) => Math.max(Number(b) || 0, score));
    setIdx((i) => i + 1);
    if (idx + 1 < claims.length) {
      desk.current?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
      root.current?.focus({ preventScroll: true });
    }
  };

  const fresh = () => {
    setClaims(buildRound(ACHIEVEMENTS, SIZE));
    setAnswers([]);
    setIdx(0);
    setEdition((n) => n + 1);
    root.current?.scrollTo({ top: 0 });
    root.current?.focus({ preventScroll: true });
  };

  const share = async () => {
    const url = siteUrl('/facts');
    const text = tx(
      `نتيجتي في «مكتب التحقّق» على معرض أثر: ${score} من ${SIZE}. جرّب بنفسك، وافتح المصدر قبل أن تحكم: ${url}`,
      `My result at The Fact Desk on ATHAR: ${score} of ${SIZE}. Try it yourself, and open the source before you judge: ${url}`
    );
    const ok = await copyText(text);
    toast(ok ? { ar: 'نُسخت نتيجتك مع الرابط.', en: 'Your result and the link were copied.' } : { ar: 'تعذّر النسخ.', en: 'Copying did not work.' });
  };

  const live = useMemo(() => {
    if (done) return tx(`انتهت الجولة. نتيجتك ${score} من ${SIZE}.`, `Round complete. Your score is ${score} of ${SIZE}.`);
    if (!answer || !claim) return '';
    const head = tx(`ختمت: ${word(answer.verdict)}.`, `You stamped: ${word(answer.verdict)}.`);
    const verdict = answer.right ? tx('حكمك في محلّه.', 'Your call matches the source.') : tx('حكمك لم يطابق المصدر هذه المرة.', 'This time your call did not match the source.');
    const fact = claim.altered
      ? tx(`هذه الصيغة حُرّفت عمدًا للعبة. الرقم في المصدر: ${claim.real.ar}.`, `This version was altered on purpose for the game. The source says: ${claim.real.en}.`)
      : tx('العبارة صحيحة كما وردت في المصدر.', 'The claim is exactly as the source gives it.');
    return `${head} ${verdict} ${fact}`;
  }, [done, answer, claim, score, tx]); // eslint-disable-line react-hooks/exhaustive-deps

  const title = tx('مكتب التحقّق', 'The Fact Desk');

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`page-root fd-root fixed inset-0 z-[45] overflow-y-auto overflow-x-hidden outline-none ${still ? 'fd-still' : ''}`}
      style={{
        '--fd-head': isAr ? "'Noto Kufi Arabic', sans-serif" : "'Archivo', sans-serif",
        '--fd-body': isAr ? "'Noto Naskh Arabic', serif" : "'Source Serif 4', Georgia, serif",
      }}
    >
      <style>{CSS}</style>
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <filter id="fd-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="3" />
        </filter>
      </svg>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-8">
        {/* Top strip */}
        <div className="flex min-h-[56px] items-center justify-between gap-4 border-b-[3px] border-[color:var(--fd-ink)] print:hidden">
          <button type="button" onClick={closePage} className="fd-back">
            <Back className="h-5 w-5" aria-hidden="true" />
            {tx('العودة إلى المعرض', 'Back to the gallery')}
          </button>
          <span className="fd-kicker hidden sm:inline">{tx('أثر', 'ATHAR')}</span>
        </div>

        {/* Masthead */}
        <header className="pt-6 sm:pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-2">
            <span className="fd-kicker">{tx('نشرة تدريب على التحقّق من الأرقام', 'A training sheet for checking figures')}</span>
            <span className="fd-kicker">{tx(`الجولة ${edition}`, `Round ${edition}`)}</span>
          </div>
          <div className="border-t-[10px] border-[color:var(--fd-ink)]" />
          <h1 className="fd-head py-3 text-[clamp(3rem,14vw,8.5rem)] tracking-tight sm:py-4" style={isAr ? { letterSpacing: 0 } : undefined}>
            {title}
          </h1>
          <div className="border-t-[3px] border-[color:var(--fd-ink)]" />
          <div className="mt-[3px] border-t border-[color:var(--fd-ink)]" />
          <p className="max-w-3xl py-4 text-[1.125rem] leading-relaxed sm:text-[1.25rem]">
            {tx(
              'تصل إلى المكتب قصاصات عن مشروعات مصر الوطنية. احكم على كل قصاصة بختمك، ثم افتح الدليل وقارن بنفسك بما ورد في المصدر الرسمي.',
              "Slips about Egypt's national projects land on this desk. Stamp your verdict on each one, then open the evidence and compare it yourself with the official source."
            )}
          </p>
          <p className="fd-head bg-[color:var(--fd-ink)] px-4 py-3 text-[1.125rem] text-[color:var(--fd-paper)] sm:text-[1.375rem]">
            {tx('تنبيه المكتب: بعض هذه العبارات مُحرّفة عمدًا.', 'Desk notice: some of these claims were altered on purpose.')}
          </p>
        </header>

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-0">
          {/* The desk */}
          <div ref={desk} className="scroll-mt-4 lg:col-span-8 lg:border-e-[3px] lg:border-[color:var(--fd-ink)] lg:pe-10">
            {claim && (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-[3px] border-[color:var(--fd-ink)] pb-2">
                  <h2 className="fd-kicker">{tx(`القصاصة ${idx + 1} من ${SIZE}`, `Slip ${idx + 1} of ${SIZE}`)}</h2>
                  <span className="fd-kicker">{tx(`أحكام في محلّها: ${score}`, `Calls that matched: ${score}`)}</span>
                </div>

                <div className="fd-slip-shadow mt-8">
                  <div key={`${edition}-${idx}`} className={still ? '' : 'fd-arrive'} style={{ transform: 'rotate(-0.6deg)' }}>
                    <article
                      ref={slip}
                      aria-label={tx('القصاصة', 'The slip')}
                      className="relative bg-[color:var(--fd-slip)] px-7 py-7 sm:px-10 sm:py-9"
                      style={{
                        clipPath: torn(idx + edition * 3),
                        outline: drag?.over ? '4px dashed var(--fd-red-ink)' : 'none',
                        outlineOffset: '-14px',
                      }}
                    >
                      <p className="fd-kicker text-[color:var(--fd-mute)]">{tx('وارد إلى المكتب', 'Incoming')}</p>
                      <p className="mt-2 text-[1.25rem] font-semibold leading-snug sm:text-[1.5rem]">{t(claim.item.title)}</p>
                      <p className="fd-head mt-3 text-[clamp(2.25rem,9vw,4.5rem)] [overflow-wrap:anywhere]">{t(claim.shown)}</p>
                      {claim.label && <p className="mt-2 text-[1.125rem] leading-snug sm:text-[1.25rem]">{t(claim.label)}</p>}
                      {answer && (
                        <span className="fd-mark" aria-hidden="true" style={{ left: `${answer.mark.x}%`, top: `${answer.mark.y}%`, '--r': answer.mark.r }}>
                          {word(answer.verdict)}
                        </span>
                      )}
                    </article>
                  </div>
                </div>

                {!answer && (
                  <div className="mt-10">
                    <p className="text-[1rem] leading-relaxed text-[color:var(--fd-mute)]">
                      {tx('اسحب أحد الختمين إلى القصاصة، أو اضغطه، أو استخدم المفتاحين V و X.', 'Drag a stamp onto the slip, press it, or use the V and X keys.')}
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-8 sm:justify-start sm:gap-12">
                      {['true', 'false'].map((v) => {
                        const moving = drag?.which === v;
                        return (
                          <button
                            key={v}
                            type="button"
                            className="fd-stamp"
                            aria-label={tx(`اختم القصاصة: ${VERDICT[v].ar} (المفتاح ${VERDICT[v].key})`, `Stamp the slip: ${VERDICT[v].en} (key ${VERDICT[v].key})`)}
                            onPointerDown={down(v)}
                            onPointerMove={move}
                            onPointerUp={up}
                            onPointerCancel={cancel}
                            onClick={click(v)}
                            style={{
                              transform: moving ? `translate(${drag.dx}px, ${drag.dy}px) rotate(-6deg)` : 'none',
                              transition: moving ? 'none' : 'transform .25s cubic-bezier(.2,.8,.2,1)',
                              zIndex: moving ? 5 : undefined,
                            }}
                          >
                            <span className="fd-stamp-knob" aria-hidden="true" />
                            <span className="fd-stamp-neck" aria-hidden="true" />
                            <span className="fd-stamp-base">
                              <span className="fd-head text-[1.375rem]">{word(v)}</span>
                              <kbd className="mt-1 font-sans text-[0.8125rem] font-bold">{VERDICT[v].key}</kbd>
                            </span>
                            <span className="fd-stamp-rubber" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {answer && (
                  <section aria-labelledby="fd-evidence" className={`mt-12 border-t-[8px] border-[color:var(--fd-ink)] pt-5 ${still ? '' : 'fd-rise'}`}>
                    <h2 id="fd-evidence" ref={evidence} tabIndex={-1} className="fd-head text-[2rem] outline-none sm:text-[2.5rem]">
                      {tx('الدليل', 'The evidence')}
                    </h2>
                    <p className="mt-3 text-[1.25rem] font-semibold leading-snug sm:text-[1.375rem]">
                      {answer.right ? tx('حكمك في محلّه.', 'Your call matches the source.') : tx('حكمك لم يطابق المصدر هذه المرة.', 'This time your call did not match the source.')}
                    </p>

                    <div className="mt-6 border-[3px] border-[color:var(--fd-ink)]">
                      {claim.altered ? (
                        <>
                          <p className="border-b-[3px] border-[color:var(--fd-ink)] px-4 py-3 text-[1.0625rem] font-semibold leading-relaxed text-[color:var(--fd-red-ink)]">
                            {tx(
                              'هذه الصيغة حُرّفت عمدًا من أجل اللعبة، وليست ما يقوله المصدر.',
                              'This version was altered on purpose for the game. It is not what the source says.'
                            )}
                          </p>
                          <div className="grid sm:grid-cols-2">
                            <div className="border-b-[3px] border-[color:var(--fd-ink)] px-4 py-4 sm:border-b-0 sm:border-e-[3px]">
                              <p className="fd-kicker text-[color:var(--fd-mute)]">{tx('في القصاصة (مُحرّف)', 'On the slip (altered)')}</p>
                              <p className="fd-head mt-2 text-[1.75rem] text-[color:var(--fd-mute)] line-through decoration-[3px] [overflow-wrap:anywhere]">{t(claim.shown)}</p>
                            </div>
                            <div className="px-4 py-4">
                              <p className="fd-kicker">{tx('في المصدر', 'In the source')}</p>
                              <p className="fd-head mt-2 text-[1.75rem] [overflow-wrap:anywhere]">{t(claim.real)}</p>
                              {claim.label && <p className="mt-1 text-[1rem]">{t(claim.label)}</p>}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="px-4 py-4">
                          <p className="fd-kicker">{tx('العبارة صحيحة كما وردت في المصدر', 'The claim is exactly as the source gives it')}</p>
                          <p className="fd-head mt-2 text-[1.75rem] [overflow-wrap:anywhere]">{t(claim.real)}</p>
                          {claim.label && <p className="mt-1 text-[1rem]">{t(claim.label)}</p>}
                        </div>
                      )}
                    </div>

                    <p className="mt-6 max-w-2xl text-[1.125rem] leading-loose">{t(claim.item.summary)}</p>

                    <p className="mt-5 border-t border-[color:var(--fd-ink)] pt-3 text-[1rem] leading-relaxed">
                      <span className="fd-kicker me-2">{tx('المصدر', 'Source')}</span>
                      {t(claim.item.source.publisher)}
                      {', '}
                      <a href={claim.item.source.url} target="_blank" rel="noopener noreferrer" className="fd-link inline-flex min-h-[44px] items-center gap-1 align-middle">
                        {host(claim.item.source.url)}
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">{tx('(يفتح في نافذة جديدة)', '(opens in a new tab)')}</span>
                      </a>
                    </p>

                    <div className="mt-8 flex flex-wrap gap-4">
                      <button type="button" className="fd-btn" onClick={() => openItem(claim.item)}>
                        {tx('اقرأ اللوحة', 'Read the plaque')}
                      </button>
                      <button type="button" className="fd-btn fd-btn-solid" onClick={next}>
                        {idx + 1 < claims.length ? tx('القصاصة التالية', 'Next slip') : tx('اعرض النتيجة', 'See your result')}
                        <Next className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  </section>
                )}
              </>
            )}

            {done && (
              <section aria-labelledby="fd-result" className={still ? '' : 'fd-rise'}>
                <h2 id="fd-result" ref={resultHead} tabIndex={-1} className="fd-kicker border-b-[3px] border-[color:var(--fd-ink)] pb-2 outline-none">
                  {tx('نتيجة الجولة', 'Round result')}
                </h2>
                <p className="fd-head mt-6 flex flex-wrap items-baseline gap-x-4">
                  <span className="text-[clamp(6rem,28vw,12rem)] leading-none text-[color:var(--fd-red)]">{score}</span>
                  <span className="text-[clamp(2rem,8vw,3.5rem)]">{tx(`من ${SIZE}`, `of ${SIZE}`)}</span>
                </p>
                <p className="fd-kicker mt-4">
                  {tx(`أفضل نتيجة لك على هذا الجهاز: ${Math.max(Number(best) || 0, score)} من ${SIZE}`, `Your best on this device: ${Math.max(Number(best) || 0, score)} of ${SIZE}`)}
                </p>
                <blockquote className="mt-10 border-y-[8px] border-[color:var(--fd-ink)] py-6">
                  <p className="fd-head text-[1.5rem] leading-snug sm:text-[2rem]">
                    {tx('الرقم لا يصير معلومة إلا حين نعرف مصدره.', 'A number becomes information only once we know where it comes from.')}
                  </p>
                  <p className="mt-4 max-w-2xl text-[1.125rem] leading-loose">
                    {tx(
                      'قبل أن تصدّق رقمًا أو تشاركه، اسأل: من قاله؟ وأين نُشر؟ ثم افتح المصدر بنفسك. بهذه العادة الصغيرة نحمي صورة وطننا من الخطأ ومن المبالغة معًا.',
                      'Before you believe a figure or share it, ask who said it and where it was published, then open the source yourself. This small habit protects the picture of our country from error and from exaggeration alike.'
                    )}
                  </p>
                </blockquote>
                <div className="mt-8 flex flex-wrap gap-4">
                  <button type="button" className="fd-btn fd-btn-solid" onClick={fresh}>
                    {tx('جولة جديدة', 'New round')}
                  </button>
                  <button type="button" className="fd-btn" onClick={share}>
                    {tx('انسخ نتيجتك', 'Copy your result')}
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Side column: method and the round's file */}
          <aside className="lg:col-span-4 lg:ps-10" aria-label={tx('طريقة العمل وملف الجولة', 'Method and the round file')}>
            <h2 className="fd-kicker border-b-[3px] border-[color:var(--fd-ink)] pb-2">{tx('طريقة العمل', 'How the desk works')}</h2>
            <ol className="mt-4 space-y-4">
              {[
                tx('اقرأ القصاصة: اسم مشروع ورقم واحد عنه.', 'Read the slip: a project and one figure about it.'),
                tx('احكم عليها بأحد الختمين: موثّق، أو غير صحيح.', 'Stamp your call: verified, or not true.'),
                tx('افتح الدليل: الرقم كما ورد في مصدره الرسمي، مع رابط المصدر نفسه.', 'Open the evidence: the figure as its official source gives it, with a link to that source.'),
              ].map((line, i) => (
                <li key={i} className="flex gap-4 border-b border-[color:var(--fd-ink)] pb-4">
                  <span className="fd-head text-[2.5rem] leading-none">{i + 1}</span>
                  <span className="pt-1 text-[1.0625rem] leading-relaxed">{line}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[1rem] leading-relaxed text-[color:var(--fd-mute)]">
              {tx('خذ وقتك، فلا ساعة على هذا المكتب.', 'Take your time: there is no clock on this desk.')}
            </p>

            <h2 className="fd-kicker mt-12 border-b-[3px] border-[color:var(--fd-ink)] pb-2">{tx('ملف الجولة', 'This round on file')}</h2>
            {answers.length === 0 ? (
              <p className="mt-4 text-[1rem] leading-relaxed text-[color:var(--fd-mute)]">{tx('لم تُختم أي قصاصة بعد.', 'No slip has been stamped yet.')}</p>
            ) : (
              <ol className="mt-2">
                {answers.map((a, i) => {
                  const c = claims[i];
                  return (
                    <li key={c.item.id} className="border-b border-[color:var(--fd-ink)] py-3">
                      <p className="flex items-baseline justify-between gap-3">
                        <span className="fd-kicker">{tx(`القصاصة ${i + 1}`, `Slip ${i + 1}`)}</span>
                        <span className={`fd-kicker ${a.right ? '' : 'text-[color:var(--fd-red-ink)]'}`}>{a.right ? tx('في محلّه', 'Matched') : tx('لم يطابق', 'Missed')}</span>
                      </p>
                      <p className="mt-1 text-[1rem] font-semibold leading-snug">{t(c.item.title)}</p>
                      <p className="mt-1 text-[0.9375rem] leading-relaxed">
                        {tx(`ختمك: ${VERDICT[a.verdict].ar}. `, `Your stamp: ${VERDICT[a.verdict].en}. `)}
                        {c.altered ? tx(`مُحرّف عمدًا، والمصدر يقول: ${c.real.ar}`, `Altered on purpose; the source says: ${c.real.en}`) : tx(`صحيح: ${c.real.ar}`, `True: ${c.real.en}`)}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
            {best > 0 && !done && (
              <p className="fd-kicker mt-6">{tx(`أفضل نتيجة لك: ${best} من ${SIZE}`, `Your best: ${best} of ${SIZE}`)}</p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
