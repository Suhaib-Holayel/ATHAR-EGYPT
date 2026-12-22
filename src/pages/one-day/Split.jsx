import { useEffect, useRef, useState } from 'react';
import { useInView } from '../../hooks.js';

// One hour, shown twice. `v` is the share of the stage held by "before", measured from the
// reading start: in Arabic "before" sits on the right, in English on the left. The pointer drags
// the line, the range input moves it from the keyboard, and the button jumps to either side.
export default function Split({ before, now, figures, isAr, tx, t, still, labelId }) {
  const stage = useRef(null);
  const dragging = useRef(false);
  const [wrap, seen] = useInView({ threshold: 0.45 });
  const [v, setV] = useState(still ? 50 : 88);
  const [glide, setGlide] = useState(false);

  // First sight: the line sweeps from "before" to the middle, once, to show it can move.
  useEffect(() => {
    if (!seen || still) return undefined;
    setGlide(true);
    const raf = requestAnimationFrame(() => setV(50));
    return () => cancelAnimationFrame(raf);
  }, [seen, still]);

  const fromX = (x) => {
    const r = stage.current.getBoundingClientRect();
    const share = isAr ? (r.right - x) / r.width : (x - r.left) / r.width;
    return Math.max(0, Math.min(100, Math.round(share * 100)));
  };
  const onDown = (e) => {
    if (e.button) return;
    dragging.current = true;
    setGlide(false);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // A finger may be starting a scroll; only a mouse press jumps the line straight away.
    if (e.pointerType === 'mouse') setV(fromX(e.clientX));
  };
  const onMove = (e) => {
    if (dragging.current) setV(fromX(e.clientX));
  };
  const onUp = () => {
    dragging.current = false;
  };

  const clip = isAr ? `inset(0 0 0 ${100 - v}%)` : `inset(0 ${100 - v}% 0 0)`;
  const lineAt = isAr ? 100 - v : v;
  const toNow = v > 50;

  return (
    <div ref={wrap}>
      <div
        ref={stage}
        className={`od-stage relative min-h-[25rem] select-none overflow-hidden sm:min-h-[29rem] sm:rounded-[1.25rem] ${glide && !still ? 'od-glide' : ''}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {/* Reading order: before, then now. Before is stacked on top and clipped. */}
        <div className="od-before absolute inset-0 z-[1]" style={{ clipPath: clip, WebkitClipPath: clip }}>
          <Side kind="before" text={t(before)} figure={figures.before} tx={tx} />
        </div>
        <Side kind="now" text={t(now)} figure={figures.now} extra={figures.extra} next={figures.next} tx={tx} />
        <div className="od-frame pointer-events-none absolute inset-0 z-[2] sm:rounded-[1.25rem]" aria-hidden="true" />
        <div className="od-line pointer-events-none absolute inset-y-0 z-[2]" style={{ left: `${lineAt}%` }} aria-hidden="true">
          <div className="od-grip">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l-5 6 5 6M15 6l5 6-5 6" />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 px-4 sm:px-0">
        <span className="od-cap shrink-0" aria-hidden="true">
          {tx('قبل', 'Before')}
        </span>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={v}
          dir={isAr ? 'rtl' : 'ltr'}
          onChange={(e) => {
            setGlide(false);
            setV(Number(e.target.value));
          }}
          className="od-range min-w-0 flex-1"
          aria-describedby={labelId}
          aria-label={tx('الخط الفاصل بين قبل والآن', 'The line between before and now')}
          aria-valuetext={tx(`قبل ${v}٪، الآن ${100 - v}٪`, `Before ${v}%, now ${100 - v}%`)}
        />
        <span className="od-cap shrink-0" aria-hidden="true">
          {tx('الآن', 'Now')}
        </span>
      </div>
      <div className="mt-3 px-4 sm:px-0">
        <button
          type="button"
          className="od-plate od-btn"
          onClick={() => {
            setGlide(true);
            setV(toNow ? 0 : 100);
          }}
        >
          {toNow ? tx('اعرض الآن كاملًا', 'Show now in full') : tx('اعرض قبل كاملًا', 'Show before in full')}
        </button>
      </div>
    </div>
  );
}

function Side({ kind, text, figure, extra, next, tx }) {
  const isNow = kind === 'now';
  return (
    <div className={`absolute inset-y-0 flex w-1/2 flex-col px-4 pb-6 pt-6 sm:px-9 sm:pb-9 sm:pt-9 ${isNow ? 'end-0' : 'start-0'}`}>
      <span className={`od-tag ${isNow ? 'od-tag-now' : 'od-tag-before'}`}>{isNow ? tx('الآن', 'Now') : tx('قبل', 'Before')}</span>
      <p className="od-sideline mt-4">{text}</p>
      {figure && (
        <div className="mt-auto pt-5">
          <p className={`od-figure ${isNow ? 'od-figure-now' : 'od-figure-before'}`}>{figure.value}</p>
          <p className="od-figlabel mt-2">{figure.label}</p>
        </div>
      )}
      {(extra || next) && (
        <div className={figure ? 'mt-4' : 'mt-auto pt-5'}>
          {extra && (
            <p className="od-extra">
              <strong>{extra.value}</strong> {extra.label}
            </p>
          )}
          {next && (
            <p className="od-extra mt-1">
              {tx('وبعدها: ', 'Next: ')}
              <strong>{next.value}</strong> {next.label}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
