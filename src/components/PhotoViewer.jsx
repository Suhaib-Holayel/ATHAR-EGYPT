import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { isTop, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';

const MIN = 1;
const MAX = 4;
const HOME = { z: 1, x: 0, y: 0 };

// Full-screen photo viewer: zoom with the buttons, the wheel or a double tap, drag to pan,
// and step to the next photograph in the gallery.
export default function PhotoViewer({ item, onClose, onPlaque, onStep }) {
  const { t, tx, isAr } = useLang();
  const [view, setView] = useState(HOME);
  const [dragging, setDragging] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const stage = useRef(null);
  const drag = useRef(null);
  const closeRef = useRef(null);
  const open = Boolean(item?.image);
  const layer = useEscape(open, onClose);
  useLockScroll(open);

  // Keep the photo from being dragged further than its zoomed edge.
  const clamp = useCallback((v) => {
    const w = stage.current?.clientWidth || 0;
    const h = stage.current?.clientHeight || 0;
    const mx = ((v.z - 1) * w) / 2;
    const my = ((v.z - 1) * h) / 2;
    return { z: v.z, x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)) };
  }, []);
  const zoomBy = useCallback(
    (factor) => setView((v) => clamp({ ...v, z: Math.max(MIN, Math.min(MAX, Math.round(v.z * factor * 100) / 100)) })),
    [clamp]
  );
  const pan = useCallback((dx, dy) => setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy })), [clamp]);

  useEffect(() => {
    if (!open) return;
    setView(HOME);
    setLoaded(false);
  }, [open, item]);
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (!isTop(layer)) return;
      const side = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (e.key === '+' || e.key === '=') zoomBy(1.3);
      else if (e.key === '-') zoomBy(1 / 1.3);
      else if (e.key === '0') setView(HOME);
      // At normal size the arrows turn the page; when zoomed in they move the photo.
      else if (side && view.z === 1) onStep?.(isAr ? -side : side);
      else if (side) pan(-side * 60, 0);
      else if (e.key === 'ArrowUp') pan(0, 60);
      else if (e.key === 'ArrowDown') pan(0, -60);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, layer, view.z, isAr, onStep, zoomBy, pan]);

  if (!open) return null;
  const { image } = item;

  const onPointerDown = (e) => {
    if (view.z === 1) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y };
    setDragging(true);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    setView((v) => clamp({ z: v.z, x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py }));
  };
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  const tool =
    'inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors duration-200 hover:border-nile/45 hover:text-gold disabled:opacity-30';
  const side =
    'absolute top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-vault/60 text-white transition-colors duration-200 hover:border-nile/45 hover:text-gold';
  const Prev = isAr ? ChevronRight : ChevronLeft;
  const Next = isAr ? ChevronLeft : ChevronRight;

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-black/90 text-white backdrop-blur-2xl animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={tx(`صورة: ${t(item.title)}`, `Photo: ${t(item.title)}`)}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <p className="min-w-0 truncate text-sm font-bold">{t(item.title)}</p>
        <div className="flex shrink-0 items-center gap-2" dir="ltr">
          <button className={tool} onClick={() => zoomBy(1 / 1.4)} disabled={view.z <= MIN} aria-label={tx('تصغير', 'Zoom out')}>
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-xs font-semibold tabular-nums text-white/70">{Math.round(view.z * 100)}%</span>
          <button className={tool} onClick={() => zoomBy(1.4)} disabled={view.z >= MAX} aria-label={tx('تكبير', 'Zoom in')}>
            <Plus className="h-4 w-4" />
          </button>
          <button className={tool} onClick={() => setView(HOME)} disabled={view.z === 1} aria-label={tx('الحجم الأصلي', 'Reset view')}>
            <RotateCcw className="h-4 w-4" />
          </button>
          <button ref={closeRef} className={`${tool} ms-2`} onClick={onClose} aria-label={tx('إغلاق', 'Close')}>
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        {onStep && view.z === 1 && (
          <>
            <button className={`${side} start-3`} onClick={() => onStep(-1)} aria-label={tx('الصورة السابقة', 'Previous photo')}>
              <Prev className="h-6 w-6" />
            </button>
            <button className={`${side} end-3`} onClick={() => onStep(1)} aria-label={tx('الصورة التالية', 'Next photo')}>
              <Next className="h-6 w-6" />
            </button>
          </>
        )}
        <div
          ref={stage}
          className={`absolute inset-0 touch-none select-none overflow-hidden ${
            view.z > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
          } ${loaded ? '' : 'shimmer'}`}
          onWheel={(e) => zoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2)}
          onDoubleClick={() => setView((v) => (v.z > 1 ? HOME : { z: 2.5, x: 0, y: 0 }))}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <img
            key={image.src}
            src={image.src}
            alt={t(image.alt)}
            draggable={false}
            onLoad={() => setLoaded(true)}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
            style={{
              transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.z})`,
              transition: dragging ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms',
            }}
          />
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/10 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="text-sm leading-relaxed text-white/85">{t(image.alt)}</p>
          <a
            href={image.credit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-white/55 hover:text-gold"
            dir="ltr"
          >
            {image.credit.author} · {image.credit.license} · Wikimedia Commons
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden text-xs text-white/55 lg:inline">
            {tx('انقر مرتين أو استخدم العجلة للتكبير، والأسهم للصورة التالية', 'Double-click or use the wheel to zoom, arrows for the next photo')}
          </span>
          {onPlaque && (
            <button
              onClick={() => onPlaque(item)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3.5 py-2 text-xs font-bold text-nile transition-colors duration-200 hover:bg-gold-soft"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('اقرأ اللوحة', 'Read the plaque')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
