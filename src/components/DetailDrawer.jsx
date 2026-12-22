import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3, Check, ChevronLeft, ChevronRight, Clock, ExternalLink, Eye, Flag, Heart, Link2, MapPin, MessageCircle, Pause, Play,
  Printer, Quote, Share2, ShieldCheck, Square, Volume2, X, ZoomIn,
} from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS, REGIONS } from '../data/achievements.js';
import { MESSAGES } from '../data/messages.js';
import { SECTORS } from '../data/sectors.js';
import { dbError, useMarks, useMine, useTally } from '../db.jsx';
import { isTop, useCountUp, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { canShare, copyText, shareNative, siteUrl, waLink, xLink } from '../share.js';
import { minutes, num } from '../text.js';
import { useViewer } from '../viewer.js';
import Media, { PhotoCredit } from './Media.jsx';
import PillarBadge from './PillarBadge.jsx';
import PosterModal from './PosterModal.jsx';

// A figure that counts up when the plaque opens. Dates, ranges and years are shown as they are.
function Rolling({ text }) {
  text = String(text);
  const m = text.match(/\d[\d,]*(?:\.\d+)?/);
  const rest = m ? text.slice(0, m.index) + text.slice(m.index + m[0].length) : text;
  const target = m ? Number(m[0].replace(/,/g, '')) : 0;
  const year = m && !m[0].includes(',') && !m[0].includes('.') && target >= 1900 && target <= 2100;
  const roll = Boolean(m) && !/\d/.test(rest) && !year;
  const decimals = roll && m[0].includes('.') ? m[0].split('.')[1].length : 0;
  const n = useCountUp(roll ? Math.round(target * 10 ** decimals) : 0, roll, 900);
  if (!roll) return text;
  const value = n / 10 ** decimals;
  const shown = m[0].includes(',') ? value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : value.toFixed(decimals);
  return text.slice(0, m.index) + shown + text.slice(m.index + m[0].length);
}

export default function DetailDrawer({ item, onClose, onStep, position, total, tour }) {
  const { lang, t, tx, isAr } = useLang();
  const view = useViewer();
  const { toast, openItem, openFeedback } = useApp();
  const open = Boolean(item);
  // Keep the last item rendered while the panel slides out.
  const [shown, setShown] = useState(item);
  const [sharing, setSharing] = useState(false);
  const [poster, setPoster] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState('');
  const closeRef = useRef(null);
  const body = useRef(null);
  const likes = useTally('like');
  const views = useTally('view');
  const mine = useMine('like');
  const marks = useMarks();
  const layer = useEscape(open, onClose);
  useLockScroll(open);

  useEffect(() => {
    if (item) setShown(item);
  }, [item]);

  // A new plaque starts at its top, silent, with the share menu closed.
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    setSharing(false);
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [item]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  useEffect(() => {
    if (!open) return undefined;
    const id = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 50);
    const onKey = (e) => {
      if (!isTop(layer) || e.target.closest?.('input, textarea, select')) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const forward = isAr ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
      onStep(forward ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, layer, isAr, onStep]);

  const msg = shown ? MESSAGES[shown.id] : null;
  const related = useMemo(() => {
    if (!shown) return [];
    const i = ACHIEVEMENTS.indexOf(shown);
    const ring = [...ACHIEVEMENTS.slice(i + 1), ...ACHIEVEMENTS.slice(0, i)];
    return ring.filter((a) => a.sector === shown.sector).slice(0, 3);
  }, [shown]);

  const hidden = isAr ? '-translate-x-[110%]' : 'translate-x-[110%]';
  const flash = (key) => {
    setCopied(key);
    setTimeout(() => setCopied(''), 1800);
  };

  const url = shown ? siteUrl(shown.id) : '';
  const line = shown ? `${t(shown.title)}: ${t(shown.metric)}` : '';
  const copyLink = async () => (await copyText(url)) && flash('link');
  const cite = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const text = `${t(shown.title)}. ${t(shown.source.publisher)}. ${shown.source.url} (${tx('تاريخ الاطلاع', 'accessed')} ${today}). ${tx('عبر معرض أثر', 'Via the Athar gallery')}: ${url}`;
    if (await copyText(text)) {
      flash('cite');
      toast({ ar: 'نُسخ التوثيق: المصدر الرسمي مع تاريخ اليوم.', en: 'Citation copied: the official source with today’s date.' });
    }
  };
  const like = () => marks.toggle('like', shown.id).catch((err) => toast({ ar: dbError(err, (ar) => ar), en: dbError(err, (_, en) => en) }));

  const speak = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const text = [t(shown.title), t(shown.overview), ...shown.stats.map((s) => `${t(s.label)}: ${t(s.value)}`), t(shown.impact), msg ? t(msg.sustain) : '']
      .filter(Boolean)
      .join('. ');
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (isAr && voices.length && !voice) {
      toast({ ar: 'لا يوجد صوت عربي مثبت على هذا الجهاز.', en: 'This device has no Arabic voice installed.' });
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = isAr ? 'ar-SA' : 'en-GB';
    if (voice) u.voice = voice;
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };

  // Prints the plaque alone, as a one-page sheet.
  const print = () => {
    const root = document.documentElement;
    root.dataset.print = 'plaque';
    const done = () => {
      delete root.dataset.print;
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
  };

  const liked = shown ? mine.includes(shown.id) : false;
  const likeCount = shown ? likes[shown.id] || 0 : 0;
  const viewCount = shown ? views[shown.id] || 0 : 0;
  const pin = shown?.regions[0] ? REGIONS[shown.regions[0]] : null;
  const Prev = isAr ? ChevronRight : ChevronLeft;
  const Next = isAr ? ChevronLeft : ChevronRight;
  const tool =
    'chip inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-2.5 py-2 text-xs font-bold text-nile transition-colors duration-200 hover:border-nile/45';
  const round = 'icon-btn inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-nile shadow transition-colors duration-200 hover:bg-white';
  const menuItem = 'flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-start text-sm font-semibold text-nile transition-colors duration-200 hover:bg-nile/5';

  return (
    <div
      className={`plaque-root fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`}
      aria-hidden={!open}
      // Hidden from tab order once the slide-out finishes.
      style={{ visibility: open ? 'visible' : 'hidden', transition: `visibility 0s linear ${open ? '0s' : '0.5s'}` }}
    >
      <div
        className={`absolute inset-0 bg-black/35 backdrop-blur-md transition-opacity duration-300 print:hidden ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className={`absolute inset-y-0 end-0 flex w-full max-w-xl flex-col overflow-hidden bg-alabaster shadow-2xl sm:inset-y-3 sm:end-3 sm:rounded-[2rem] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'translate-x-0' : hidden
        }`}
      >
        {shown && (
          <>
            <div className="relative shrink-0">
              <Media item={shown} eager plate className="block h-48 w-full sm:h-60" sizes="(min-width: 640px) 576px, 100vw" />
              <div className="absolute start-4 top-4 flex items-center gap-1.5 print:hidden">
                <button onClick={() => onStep(-1)} className={round} aria-label={tx('اللوحة السابقة', 'Previous plaque')}>
                  <Prev className="h-5 w-5" />
                </button>
                <span className="rounded-full bg-vault/75 px-3 py-1.5 text-xs font-bold tabular-nums text-white" dir="ltr">
                  {position} / {total}
                </span>
                <button onClick={() => onStep(1)} className={round} aria-label={tx('اللوحة التالية', 'Next plaque')}>
                  <Next className="h-5 w-5" />
                </button>
              </div>
              <button
                ref={closeRef}
                onClick={onClose}
                className="absolute end-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-nile shadow transition-colors duration-200 hover:bg-white print:hidden"
                aria-label={tx('إغلاق', 'Close')}
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 start-5">{shown.image && <PillarBadge pillar={shown.pillar} onDark />}</div>
              {shown.image && (
                <button
                  onClick={() => view(shown)}
                  className="absolute bottom-4 end-4 inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur px-3 py-2 text-xs font-bold text-white transition-colors duration-200 hover:bg-gold hover:text-vault print:hidden"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  {tx('كبّر الصورة', 'Enlarge photo')}
                </button>
              )}
            </div>

            <div ref={body} className="plaque-body flex-1 overflow-y-auto px-5 pb-10 pt-6 sm:px-8">
              <PhotoCredit image={shown.image} className="-mt-4 mb-2 block truncate py-1.5" />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-nile/65">
                {!shown.image && <PillarBadge pillar={shown.pillar} />}
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                  {t(shown.location)}
                </span>
                {SECTORS[shown.sector] && <span className="text-nile/65">· {t(SECTORS[shown.sector])}</span>}
              </div>
              <h2 id="drawer-title" className="mt-2 font-display text-3xl leading-tight text-nile sm:text-4xl">
                {t(shown.title)}
              </h2>
              <p className="mt-1 text-sm font-semibold text-nile/65" dir={isAr ? 'ltr' : 'rtl'}>
                {isAr ? shown.title.en : shown.title.ar}
              </p>

              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-nile/65">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx(`قراءة في ${minutes([t(shown.overview), t(shown.impact), msg ? t(msg.scale) + t(msg.sustain) : ''].join(' '))} دقيقة تقريبًا`, `About a ${minutes([t(shown.overview), t(shown.impact), msg ? t(msg.scale) + t(msg.sustain) : ''].join(' '))} minute read`)}
                </span>
                {viewCount > 1 && (
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {tx(`قرأها ${num(viewCount)} زائرًا`, `Read by ${num(viewCount)} visitors`)}
                  </span>
                )}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 print:hidden">
                {'speechSynthesis' in window && (
                  <button onClick={speak} className={tool} aria-pressed={speaking}>
                    {speaking ? <Square className="h-3.5 w-3.5 text-red-600" /> : <Volume2 className="h-3.5 w-3.5 text-nile/65 rtl:-scale-x-100" />}
                    {speaking ? tx('أوقف القراءة', 'Stop reading') : tx('استمع', 'Listen')}
                  </button>
                )}
                <button onClick={() => setPoster(true)} className={tool}>
                  <BarChart3 className="h-3.5 w-3.5 text-nile/65" />
                  {tx('صورة معلوماتية', 'Infographic')}
                </button>
                <button onClick={cite} className={tool}>
                  {copied === 'cite' ? <Check className="h-3.5 w-3.5 text-verified" /> : <Quote className="h-3.5 w-3.5 text-nile/65" />}
                  {tx('انسخ التوثيق', 'Copy citation')}
                </button>
                <button onClick={print} className={tool}>
                  <Printer className="h-3.5 w-3.5 text-nile/65" />
                  {tx('اطبع', 'Print')}
                </button>
              </div>

              <p className="mt-5 text-base leading-loose text-nile/80">{t(shown.overview)}</p>

              {shown.unique && (
                <div className="mt-8 border-s-2 border-gold ps-5">
                  <h3 className="font-display text-2xl text-nile">{tx('ما الذي يميزه', 'What makes it unique')}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {t(shown.unique).map((text) => (
                      <li key={text} className="flex gap-3 text-[0.9375rem] leading-relaxed text-nile/80">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {msg && (
                <div className="mt-8 border-t border-hairline pt-6">
                  <h3 className="font-display text-2xl text-nile">{tx('الحجم بلغة قريبة منك', 'The scale, in everyday terms')}</h3>
                  <p className="mt-2 text-[1.0625rem] font-semibold leading-relaxed text-nile">{t(msg.scale)}</p>
                  <p className="mt-2 text-[0.6875rem] text-nile/65">
                    {tx('تقدير مبسّط محسوب من الأرقام الرسمية.', 'A simplified estimate calculated from the official figures.')}
                  </p>
                </div>
              )}

              <h3 className="mt-8 border-t border-hairline pt-6 font-display text-2xl text-nile">{tx('مؤشرات رئيسية', 'Key metrics')}</h3>
              <dl className="mt-3 grid grid-cols-3 gap-2.5">
                {shown.stats.map((s, i) => (
                  <div key={`${shown.id}-${lang}-${i}`} className="border-s border-gold/50 ps-3.5">
                    <dt className="sr-only">{t(s.label)}</dt>
                    <dd className="text-lg font-extrabold leading-tight text-nile sm:text-xl">{open ? <Rolling text={t(s.value)} /> : t(s.value)}</dd>
                    <dd className="mt-1 text-xs leading-snug text-nile/65">{t(s.label)}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 border-t border-hairline pt-6">
                <h3 className="font-display text-2xl text-nile">{tx('الأثر المجتمعي', 'Human impact')}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-nile/85">{t(shown.impact)}</p>
              </div>

              {msg && (
                <div className="mt-8 border-t border-hairline pt-6">
                  <h3 className="font-display text-2xl text-nile">{tx('لماذا يهم لمستقبل مصر المستدام', 'Why it matters for a sustainable Egypt')}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-nile/85">{t(msg.sustain)}</p>
                </div>
              )}

              <div className="mt-10 rounded-3xl bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-verified/10">
                    <ShieldCheck className="h-6 w-6 text-verified" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-verified">{tx('مصدر رسمي موثق', 'Verified official source')}</p>
                    <p className="text-xs text-nile/65">
                      {tx('الناشر:', 'Publisher:')}{' '}
                      <span className="font-semibold text-nile/80">
                        {shown.source.publisher.ar} · {shown.source.publisher.en}
                      </span>
                    </p>
                  </div>
                </div>
                <p className="mt-3 break-all rounded-lg bg-alabaster px-3 py-2 font-mono text-[0.6875rem] text-nile/65 print:text-nile" dir="ltr">
                  {shown.source.url}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold print:hidden">
                {pin && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${pin.lat}&mlon=${pin.lon}#map=9/${pin.lat}/${pin.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 py-2 text-link hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {tx('الموقع التقريبي على خريطة مفتوحة', 'Approximate place on an open map')}
                  </a>
                )}
                <button onClick={() => openFeedback(shown)} className="inline-flex items-center gap-1.5 py-2 text-nile/65 underline underline-offset-4 hover:text-nile">
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('وجدت معلومة غير دقيقة؟', 'Found something inaccurate?')}
                </button>
              </div>

              {related.length > 0 && (
                <div className="mt-8 border-t border-hairline pt-6 print:hidden">
                  <h3 className="font-display text-2xl text-nile">{tx('من القطاع نفسه', 'From the same sector')}</h3>
                  <ul className="mt-3 divide-y divide-hairline overflow-hidden rounded-3xl bg-white">
                    {related.map((a) => (
                      <li key={a.id}>
                        <button onClick={() => openItem(a)} className="flex w-full items-center gap-3 p-3 text-start transition-colors duration-200 hover:bg-alabaster">
                          <Media item={a} small className="block h-12 w-16 shrink-0" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-extrabold text-nile">{t(a.title)}</span>
                            <span className="block truncate text-xs font-semibold text-gold-dark">{t(a.metric)}</span>
                          </span>
                          <Next className="h-4 w-4 shrink-0 text-nile/65" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {tour && (
              <div className="shrink-0 border-t border-gold/40 bg-nile px-5 py-2.5 text-white print:hidden sm:px-8">
                <div className="flex items-center gap-3">
                  <button onClick={tour.toggle} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 hover:border-nile/45" aria-label={tour.paused ? tx('تابع الجولة', 'Resume the tour') : tx('أوقف الجولة مؤقتًا', 'Pause the tour')}>
                    {tour.paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                  <p className="flex-1 text-xs font-bold">
                    {tx('جولة مصحوبة', 'Guided tour')} <span className="tabular-nums text-gold" dir="ltr">{tour.index + 1} / {tour.total}</span>
                  </p>
                  <button onClick={tour.stop} className="text-xs font-bold text-white/70 underline underline-offset-4 hover:text-white">
                    {tx('أنهِ الجولة', 'End tour')}
                  </button>
                </div>
                <div className="mt-2 h-0.5 bg-white/15">
                  <div
                    key={tour.index}
                    className="tour-fill h-full origin-[left] bg-gold rtl:origin-[right]"
                    style={{ animationDuration: `${tour.ms}ms`, animationPlayState: tour.paused ? 'paused' : 'running' }}
                  />
                </div>
              </div>
            )}

            <div className="relative flex shrink-0 items-center gap-2 border-t border-black/[0.06] bg-white/85 px-5 py-3 backdrop-blur-xl print:hidden sm:px-8">
              <a
                href={shown.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-verified px-3 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-800"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tx('افتح المصدر الرسمي', 'Open the official source')}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              <button
                onClick={like}
                aria-pressed={liked}
                aria-label={liked ? tx('أزل إعجابك', 'Remove your like') : tx('أعجبني هذا المشروع', 'I like this project')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-3 text-sm font-semibold transition-colors duration-200 ${
                  liked ? 'border-gold bg-gold-soft text-nile' : 'border-hairline text-nile hover:border-nile/45'
                }`}
              >
                <Heart className={`h-4 w-4 ${liked ? 'fill-gold text-gold like-pop' : 'text-gold-dark'}`} aria-hidden="true" />
                {likeCount > 0 && <span className="tabular-nums">{num(likeCount)}</span>}
              </button>
              <button
                onClick={() => setSharing((v) => !v)}
                aria-expanded={sharing}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-3 text-sm font-bold text-nile transition-colors duration-200 hover:border-nile/45"
              >
                <Share2 className="h-4 w-4 text-nile/65" aria-hidden="true" />
                <span className="hidden sm:inline">{tx('مشاركة', 'Share')}</span>
              </button>
              {sharing && (
                <div className="absolute bottom-full end-5 mb-2 w-60 rounded-3xl border border-black/[0.06] bg-white/95 p-2 shadow-lift backdrop-blur-xl animate-rise sm:end-8">
                  <button onClick={copyLink} className={menuItem}>
                    {copied === 'link' ? <Check className="h-4 w-4 text-verified" /> : <Link2 className="h-4 w-4 text-nile/65" />}
                    {copied === 'link' ? tx('تم نسخ الرابط', 'Link copied') : tx('انسخ رابط اللوحة', 'Copy the plaque link')}
                  </button>
                  <a href={waLink(`${line}\n${url}`)} target="_blank" rel="noopener noreferrer" className={menuItem}>
                    <MessageCircle className="h-4 w-4 text-nile/65" />
                    {tx('واتساب', 'WhatsApp')}
                  </a>
                  <a href={xLink(line, url)} target="_blank" rel="noopener noreferrer" className={menuItem}>
                    <span className="inline-flex h-4 w-4 items-center justify-center text-xs font-black">X</span>
                    {tx('منصة إكس', 'X (Twitter)')}
                  </a>
                  {canShare() && (
                    <button onClick={() => shareNative({ title: t(shown.title), text: line, url })} className={menuItem}>
                      <Share2 className="h-4 w-4 text-nile/65" />
                      {tx('تطبيقات أخرى', 'Other apps')}
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </aside>
      {/* outside the sliding panel, whose transform would trap a fixed dialog */}
      <PosterModal item={shown} open={poster && open} onClose={() => setPoster(false)} />
    </div>
  );
}
