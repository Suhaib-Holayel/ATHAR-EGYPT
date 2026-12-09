import { useEffect, useRef, useState } from 'react';
import { Check, ExternalLink, Link2, MapPin, ShieldCheck, X, ZoomIn } from 'lucide-react';
import { MESSAGES } from '../data/messages.js';
import Media, { PhotoCredit } from './Media.jsx';
import PillarBadge from './PillarBadge.jsx';
import { useLang } from '../i18n.js';
import { useViewer } from '../viewer.js';
import { SECTORS } from '../data/sectors.js';

export default function DetailDrawer({ item, onClose }) {
  const { t, tx, isAr } = useLang();
  const view = useViewer();
  const open = Boolean(item);
  // Keep the last item rendered while the panel slides out.
  const [shown, setShown] = useState(item);
  const closeRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${shown.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(tx('انسخ الرابط', 'Copy this link'), url);
    }
  };

  useEffect(() => {
    if (item) setShown(item);
  }, [item]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const id = setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      clearTimeout(id);
    };
  }, [open, onClose]);

  const hidden = isAr ? '-translate-x-full' : 'translate-x-full';
  const msg = shown ? MESSAGES[shown.id] : null;

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`}
      aria-hidden={!open}
      // Hidden from tab order once the slide-out finishes.
      style={{ visibility: open ? 'visible' : 'hidden', transition: `visibility 0s linear ${open ? '0s' : '0.5s'}` }}
    >
      <div
        className={`absolute inset-0 bg-nile/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className={`absolute inset-y-0 end-0 flex w-full max-w-xl flex-col bg-alabaster shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'translate-x-0' : hidden
        }`}
      >
        {shown && (
          <>
            <div className="relative shrink-0">
              <Media item={shown} eager className="block h-48 w-full sm:h-60" />
              <button
                ref={closeRef}
                onClick={onClose}
                className="absolute end-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-nile shadow transition hover:bg-white"
                aria-label={tx('إغلاق', 'Close')}
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 start-5">
                <PillarBadge pillar={shown.pillar} onDark />
              </div>
              {shown.image && (
                <button
                  onClick={() => view(shown)}
                  className="absolute bottom-4 end-4 inline-flex items-center gap-1.5 rounded-sm bg-vault/75 px-3 py-2 text-xs font-bold text-white transition-colors duration-200 hover:bg-gold hover:text-vault"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  {tx('كبّر الصورة', 'Enlarge photo')}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-10 pt-6 sm:px-8">
              <PhotoCredit image={shown.image} className="-mt-3 mb-3 block truncate" />
              <p className="flex items-center gap-1.5 text-sm font-semibold text-nile/55">
                <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                {t(shown.location)}
                {SECTORS[shown.sector] && <span className="text-nile/40">· {t(SECTORS[shown.sector])}</span>}
              </p>
              <h2 id="drawer-title" className="mt-2 font-display text-3xl leading-tight text-nile sm:text-4xl">
                {t(shown.title)}
              </h2>
              <p className="mt-1 text-sm font-semibold text-nile/45" dir={isAr ? 'ltr' : 'rtl'}>
                {isAr ? shown.title.en : shown.title.ar}
              </p>

              <p className="mt-5 text-base leading-loose text-nile/80">{t(shown.overview)}</p>

              {shown.unique && (
                <div className="mt-8 border-s-2 border-gold ps-5">
                  <h3 className="font-display text-2xl text-nile">
                    {tx('ما الذي يميزه', 'What makes it unique')}
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {t(shown.unique).map((line) => (
                      <li key={line} className="flex gap-3 text-[15px] leading-relaxed text-nile/80">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {msg && (
                <div className="mt-8 border-t border-hairline pt-6">
                  <h3 className="font-display text-2xl text-nile">
                    {tx('الحجم بلغة قريبة منك', 'The scale, in everyday terms')}
                  </h3>
                  <p className="mt-2 text-[17px] font-semibold leading-relaxed text-nile">{t(msg.scale)}</p>
                  <p className="mt-2 text-[11px] text-nile/45">
                    {tx('تقدير مبسّط محسوب من الأرقام الرسمية.', 'A simplified estimate calculated from the official figures.')}
                  </p>
                </div>
              )}

              <h3 className="mt-8 border-t border-hairline pt-6 font-display text-2xl text-nile">{tx('مؤشرات رئيسية', 'Key metrics')}</h3>
              <dl className="mt-3 grid grid-cols-3 gap-2.5">
                {shown.stats.map((s, i) => (
                  <div key={i} className="border-s border-gold/50 ps-3.5">
                    <dt className="sr-only">{t(s.label)}</dt>
                    <dd className="text-lg font-extrabold leading-tight text-nile sm:text-xl">{t(s.value)}</dd>
                    <dd className="mt-1 text-xs leading-snug text-nile/55">{t(s.label)}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 border-t border-hairline pt-6">
                <h3 className="font-display text-2xl text-nile">
                  {tx('الأثر المجتمعي', 'Human Impact')}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-nile/85">{t(shown.impact)}</p>
              </div>

              {msg && (
                <div className="mt-8 border-t border-hairline pt-6">
                  <h3 className="font-display text-2xl text-nile">
                    {tx('لماذا يهم لمستقبل مصر المستدام', 'Why it matters for a sustainable Egypt')}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-nile/85">{t(msg.sustain)}</p>
                </div>
              )}

              <div className="mt-10 border border-verified/40 bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-verified/10">
                    <ShieldCheck className="h-6 w-6 text-verified" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-verified">
                      {tx('مصدر رسمي موثق', 'Verified Official Source')}
                    </p>
                    <p className="text-xs text-nile/55">
                      {tx('الناشر:', 'Publisher:')}{' '}
                      <span className="font-semibold text-nile/80">
                        {shown.source.publisher.ar} · {shown.source.publisher.en}
                      </span>
                    </p>
                  </div>
                </div>
                <p className="mt-3 truncate rounded-lg bg-alabaster px-3 py-2 font-mono text-[11px] text-nile/50" dir="ltr">
                  {shown.source.url}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 border-t border-hairline bg-white px-5 py-3 sm:px-8">
              <a
                href={shown.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-verified px-4 py-3 text-sm font-bold text-white transition-colors duration-200 hover:bg-emerald-700"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {tx('فتح المصدر الرسمي', 'Open Official Source')}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                onClick={share}
                className="inline-flex items-center gap-1.5 rounded-sm border border-hairline px-3.5 py-3 text-sm font-bold text-nile transition-colors duration-200 hover:border-gold"
              >
                {copied ? <Check className="h-4 w-4 text-verified" /> : <Link2 className="h-4 w-4 text-gold-dark" />}
                {copied ? tx('تم نسخ الرابط', 'Link copied') : tx('مشاركة', 'Share')}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
