import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

// A centred dialog: closes on Escape or a click outside, keeps Tab inside, returns focus on close.
export default function Modal({ open, onClose, title, sub, children, wide = false, z = 'z-[60]' }) {
  const { tx } = useLang();
  const box = useRef(null);
  useEscape(open, onClose);
  useLockScroll(open);

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    const first = box.current?.querySelector('[data-autofocus]') || box.current?.querySelector(FOCUSABLE);
    first?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  const trap = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...box.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={`fixed inset-0 ${z} flex items-end justify-center sm:items-center sm:p-6`}>
      <div className="absolute inset-0 animate-fade-in bg-black/35 backdrop-blur-md" onClick={onClose} />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={trap}
        className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-alabaster shadow-2xl animate-rise sm:rounded-3xl ${
          wide ? 'max-w-4xl' : 'max-w-xl'
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 pb-2 pt-5 sm:px-7 sm:pt-7">
          <div className="min-w-0">
            <h2 className="font-display text-2xl leading-tight text-nile">{title}</h2>
            {sub && <p className="mt-1 text-xs leading-relaxed text-nile/65">{sub}</p>}
          </div>
          <button
            onClick={onClose}
            className="icon-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-nile/[0.07] text-nile/75 transition-colors duration-200 hover:bg-nile/[0.12]"
            aria-label={tx('إغلاق', 'Close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:px-7 sm:pb-7">{children}</div>
      </div>
    </div>
  );
}
