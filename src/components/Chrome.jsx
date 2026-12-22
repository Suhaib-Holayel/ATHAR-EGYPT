import { useEffect, useState } from 'react';
import { ArrowUp, WifiOff } from 'lucide-react';
import { useOnline } from '../hooks.js';
import { useLang } from '../i18n.js';

export function BackToTop() {
  const { tx } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed bottom-5 end-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 bg-accent text-white transition-all duration-200 hover:bg-accent-hover ${
        show ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
      aria-label={tx('العودة إلى أعلى الصفحة', 'Back to top')}
      tabIndex={show ? 0 : -1}
    >
      <ArrowUp className="h-5 w-5 text-gold" aria-hidden="true" />
    </button>
  );
}

export function OfflineBar() {
  const { tx } = useLang();
  const online = useOnline();
  if (online) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[95] flex items-center justify-center gap-2 bg-gold px-4 py-1.5 text-xs font-bold text-vault print:hidden" role="status">
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      {tx('لا يوجد اتصال بالإنترنت. ما قرأته من قبل ما زال متاحًا.', 'You are offline. What you have already opened is still available.')}
    </div>
  );
}
