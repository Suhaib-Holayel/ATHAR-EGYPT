import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Emblem from './Emblem.jsx';
import { useApp } from '../app.js';
import { useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';

// Frame for the tool pages (quiz, compare, numbers...). It opens over the home page, so going
// back returns the visitor to exactly where they were in the gallery.
export default function Page({ title, lead, children, actions }) {
  const { tx, isAr } = useLang();
  const { closePage } = useApp();
  const scroller = useRef(null);
  useEscape(true, closePage);
  useLockScroll(true);

  useEffect(() => {
    scroller.current?.focus({ preventScroll: true });
  }, []);

  const Back = isAr ? ArrowRight : ArrowLeft;
  return (
    <div
      ref={scroller}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="page-root fixed inset-0 z-[45] overflow-y-auto bg-alabaster outline-none animate-page-in"
    >
      <header className="sticky top-0 z-10 border-b border-black/[0.08] bg-white/75 backdrop-blur-xl backdrop-saturate-150 print:hidden">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center gap-3 px-4 sm:px-6">
          <button
            onClick={closePage}
            className="inline-flex items-center gap-1 text-[0.9375rem] text-link hover:underline"
          >
            <Back className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{tx('العودة إلى المعرض', 'Back to the gallery')}</span>
            <span className="sm:hidden">{tx('رجوع', 'Back')}</span>
          </button>
          <div className="ms-auto flex items-center gap-3">
            {actions}
            <Emblem className="h-7 w-7" />
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        <h1 className="font-display text-5xl leading-tight text-nile sm:text-6xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-nile/65 sm:text-xl">{lead}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="fixed inset-0 z-[45] flex items-center justify-center bg-alabaster">
      <Emblem className="h-14 w-14 animate-pulse" />
    </div>
  );
}
