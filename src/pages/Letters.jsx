import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, ExternalLink, RotateCw, Send } from 'lucide-react';
import { useApp } from '../app.js';
import SectorGraphic from '../components/SectorGraphic.jsx';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { GOVERNORATES, govByKey } from '../data/governorates.js';
import { MESSAGES } from '../data/messages.js';
import { HAS_DB, dbError, useVisions } from '../db.jsx';
import { useFonts } from '../fonts.js';
import { calm, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { canvasBlob, downloadBlob, siteUrl, waLink } from '../share.js';

/* رسائل إلى البيت | Letters Home
   A postcard from Jeddah to someone in Egypt. The stamp is one of Egypt's projects; its verified fact
   is printed on the back. The stamps are original designs for this site, not postal issues. */

const STAMP_IDS = [
  'gem', 'egypt-saudi-grid', 'king-salman-university', 'azhar-saudi', 'benban', 'suez-canal',
  'nmec', 'tahrir-square', 'acwa-wind', 'new-alamein', 'high-speed-rail', 'hepatitis-c',
];
const STAMPS = STAMP_IDS.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean);
const MAX = 220;

const C = {
  paper: '#F2EFE8',
  blue: '#1D3FBB',
  red: '#C21F35',
  ink: '#1B1B1B',
  mute: '#55524D',
};

function Stamp({ item, size = 'md' }) {
  const { t } = useLang();
  const big = size === 'lg';
  return (
    <span
      className={`relative block shrink-0 bg-white ${big ? 'h-[7.5rem] w-24' : 'h-24 w-[4.75rem]'}`}
      style={{
        // perforated edge: a solid middle plus a band of half-holes around it
        padding: big ? 7 : 6,
        WebkitMask: 'linear-gradient(#000 0 0) content-box, radial-gradient(circle at 4px 4px, transparent 2.6px, #000 2.8px) -4px -4px / 8px 8px',
        WebkitMaskComposite: 'source-over',
        mask: 'linear-gradient(#000 0 0) content-box, radial-gradient(circle at 4px 4px, transparent 2.6px, #000 2.8px) -4px -4px / 8px 8px',
        maskComposite: 'add',
      }}
      aria-hidden="true"
    >
      <span className="relative block h-full w-full overflow-hidden" style={{ background: C.blue }}>
        {item.image ? (
          <img src={item.image.thumb || item.image.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80 mix-blend-luminosity" />
        ) : (
          <SectorGraphic type={item.graphic} className="absolute inset-0 h-full w-full opacity-70" />
        )}
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1D3FBB] to-transparent px-1 pb-1 pt-4 text-center text-[0.6875rem] font-semibold leading-tight text-white">
          {t(item.title).split(/[:،,(]/)[0]}
        </span>
        <span className="absolute end-1 top-0.5 text-[0.6875rem] font-semibold text-white" style={{ fontFamily: "'Reem Kufi', sans-serif" }}>
          مصر
        </span>
      </span>
    </span>
  );
}

// The postcard as a picture, drawn on this device.
async function drawCard(canvas, { message, from, to, gov, item, lang, date }) {
  try {
    await Promise.all(['400 44px "Aref Ruqaa"', '700 40px "Reem Kufi"', '400 26px "Noto Naskh Arabic"', '400 24px "Courier Prime"'].map((f) => document.fonts.load(f, 'أثر Athar')));
  } catch {
    /* system fonts */
  }
  const W = 1600;
  const H = 1040;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rtl = lang === 'ar';
  const pick = (v) => (v && typeof v === 'object' ? v[lang] : v);

  // airmail border
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  const band = 26;
  for (let i = -H, n = 0; i < W + H; i += 64, n += 1) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.rect(band, band, W - 2 * band, H - 2 * band);
    ctx.clip('evenodd');
    ctx.translate(i, 0);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = n % 2 ? C.blue : C.red;
    ctx.fillRect(-20, -2000, 30, 4000);
    ctx.restore();
  }
  ctx.fillStyle = C.paper;
  ctx.fillRect(band, band, W - 2 * band, H - 2 * band);

  // the two halves
  const mid = W / 2;
  ctx.strokeStyle = 'rgba(27,27,27,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mid, 110);
  ctx.lineTo(mid, H - 110);
  ctx.stroke();
  const msgLeft = rtl ? mid + 60 : 90;
  const msgRight = rtl ? W - 90 : mid - 60;
  const addrLeft = rtl ? 90 : mid + 60;
  const addrRight = rtl ? mid - 60 : W - 90;

  // message in a handwriting face
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.fillStyle = C.blue;
  ctx.font = `400 46px "Aref Ruqaa", "Noto Naskh Arabic", serif`;
  const words = message.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  const width = msgRight - msgLeft;
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  const x = rtl ? msgRight : msgLeft;
  let y = 210;
  for (const l of lines.slice(0, 9)) {
    ctx.fillText(l, x, y);
    ctx.strokeStyle = 'rgba(29,63,187,0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(msgLeft, y + 16);
    ctx.lineTo(msgRight, y + 16);
    ctx.stroke();
    y += 74;
  }
  if (from) {
    ctx.font = `400 40px "Aref Ruqaa", "Noto Naskh Arabic", serif`;
    ctx.fillText(from, x, Math.max(y + 30, H - 150));
  }

  // stamp, at the top of the address side
  const sw = 190;
  const sh = 236;
  const sx = rtl ? addrLeft : addrRight - sw;
  const sy = 90;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(sx, sy, sw, sh);
  ctx.fillStyle = C.paper;
  for (let i = 0; i <= sw; i += 14) {
    ctx.beginPath();
    ctx.arc(sx + i, sy, 5, 0, Math.PI * 2);
    ctx.arc(sx + i, sy + sh, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i <= sh; i += 14) {
    ctx.beginPath();
    ctx.arc(sx, sy + i, 5, 0, Math.PI * 2);
    ctx.arc(sx + sw, sy + i, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = C.blue;
  ctx.fillRect(sx + 12, sy + 12, sw - 24, sh - 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.font = `700 30px "Reem Kufi", sans-serif`;
  ctx.fillText('مصر', sx + sw / 2, sy + 58);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.font = `600 22px "Noto Naskh Arabic", "IBM Plex Sans Arabic", sans-serif`;
  const title = pick(item.title).split(/[:،,(]/)[0];
  const tWords = title.split(/\s+/);
  let tl = '';
  let ty = sy + 120;
  for (const w of tWords) {
    const next = tl ? `${tl} ${w}` : w;
    if (tl && ctx.measureText(next).width > sw - 40) {
      ctx.fillText(tl, sx + sw / 2, ty);
      ty += 30;
      tl = w;
    } else tl = next;
  }
  if (tl) ctx.fillText(tl, sx + sw / 2, ty);
  ctx.font = `400 15px "Courier Prime", monospace`;
  ctx.direction = 'ltr';
  ctx.fillText('EGYPT', sx + sw / 2, sy + sh - 26);

  // Jeddah postmark, half over the stamp
  const px = rtl ? sx + sw + 70 : sx - 70;
  const py = sy + 150;
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.font = `700 28px "Reem Kufi", sans-serif`;
  ctx.fillText('جدة', px, py - 8);
  ctx.direction = 'ltr';
  ctx.font = `400 17px "Courier Prime", monospace`;
  ctx.fillText('JEDDAH', px, py + 18);
  ctx.fillText(date, px, py + 40);
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    const wx = rtl ? px + 95 : px - 95;
    ctx.moveTo(wx, py - 30 + i * 20);
    for (let k = 0; k <= 8; k += 1) ctx.lineTo(wx + (rtl ? 1 : -1) * k * 22, py - 30 + i * 20 + (k % 2 ? 6 : -6));
    ctx.stroke();
  }
  ctx.restore();

  // address lines
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  const ax = rtl ? addrRight : addrLeft;
  const rows = [
    [rtl ? 'إلى:' : 'To:', to || ''],
    [rtl ? 'في:' : 'In:', gov ? (rtl ? gov.ar : gov.en) : ''],
    ['', rtl ? 'جمهورية مصر العربية' : 'Arab Republic of Egypt'],
  ];
  let ay = 470;
  rows.forEach(([label, value]) => {
    ctx.fillStyle = C.mute;
    ctx.font = `400 26px "Noto Naskh Arabic", "IBM Plex Sans Arabic", sans-serif`;
    ctx.fillText(label, ax, ay);
    ctx.fillStyle = C.ink;
    ctx.font = `400 40px "Aref Ruqaa", "Noto Naskh Arabic", serif`;
    const off = label ? ctx.measureText(label).width + 20 : 0;
    ctx.fillText(value, rtl ? ax - off - 20 : ax + off + 20, ay);
    ctx.strokeStyle = 'rgba(27,27,27,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(addrLeft, ay + 18);
    ctx.lineTo(addrRight, ay + 18);
    ctx.stroke();
    ay += 92;
  });

  // the stamp's fact, printed small along the foot of the address side
  ctx.fillStyle = C.mute;
  ctx.font = `400 22px "Noto Naskh Arabic", "IBM Plex Sans Arabic", sans-serif`;
  ctx.fillText(`${rtl ? 'على الطابع' : 'On the stamp'}: ${pick(item.metric)}`, ax, H - 150);
  ctx.font = `400 19px "Courier Prime", monospace`;
  ctx.direction = 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.fillText(`${rtl ? 'sis.gov.eg  ·  ' : 'Source: sis.gov.eg  ·  '}${window.location.host}`, ax, H - 110);
  return canvas;
}

export default function Letters({ args = [] }) {
  const { lang, t, tx, isAr } = useLang();
  const { closePage, openItem, toast } = useApp();
  useFonts('Aref+Ruqaa:wght@400;700&family=Noto+Naskh+Arabic:wght@400;600&family=Reem+Kufi:wght@600;700&family=Courier+Prime&family=Libre+Caslon+Text:wght@400;700');
  useEscape(true, closePage);
  useLockScroll(true);
  const { submit } = useVisions();

  const [gov, setGov] = useState(() => (govByKey(args[0]) ? args[0] : ''));
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [message, setMessage] = useState('');
  const [stampId, setStampId] = useState(STAMPS[0]?.id);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [posted, setPosted] = useState(false);
  const root = useRef(null);
  const canvas = useRef(null);

  const stamp = STAMPS.find((s) => s.id === stampId) || STAMPS[0];
  const place = govByKey(gov);
  const date = useMemo(() => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
  }, []);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);

  const ready = message.trim().length >= 3;
  const text = () =>
    [
      message.trim(),
      from.trim() ? `${from.trim()}` : '',
      '',
      `${tx('على الطابع', 'On the stamp')}: ${t(stamp.title)}، ${t(stamp.metric)}`,
      `${tx('المصدر', 'Source')}: ${stamp.source.url}`,
      siteUrl(),
    ]
      .filter((l, i) => l || i === 2)
      .join('\n');

  const download = async () => {
    setBusy(true);
    try {
      await drawCard(canvas.current, { message: message.trim(), from: from.trim(), to: to.trim(), gov: place, item: stamp, lang, date });
      downloadBlob(await canvasBlob(canvas.current), 'athar-letter-home.png');
      toast({ ar: 'حُفظت البطاقة صورة.', en: 'Your postcard was saved as a picture.' });
    } finally {
      setBusy(false);
    }
  };
  const share = async () => {
    setBusy(true);
    try {
      await drawCard(canvas.current, { message: message.trim(), from: from.trim(), to: to.trim(), gov: place, item: stamp, lang, date });
      const blob = await canvasBlob(canvas.current);
      const file = new File([blob], 'athar-letter-home.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: text() });
      } else {
        window.open(waLink(text()), '_blank', 'noopener');
      }
    } catch {
      /* the visitor closed the share sheet */
    } finally {
      setBusy(false);
    }
  };
  const post = async () => {
    setBusy(true);
    try {
      await submit({
        name: (from.trim() || tx('زائر', 'A visitor')).slice(0, 60),
        city: tx(`من جدة إلى ${place ? place.ar : 'مصر'}`, `From Jeddah to ${place ? place.en : 'Egypt'}`).slice(0, 60),
        dream: message.trim().slice(0, 320),
      });
      setPosted(true);
      toast({ ar: 'أُرسلت رسالتك للمراجعة، وستظهر على جدار الرؤى بعد قبولها.', en: 'Sent for review. It appears on the vision wall once accepted.' });
    } catch (err) {
      toast({ ar: dbError(err, (ar) => ar), en: dbError(err, (_, en) => en) });
    } finally {
      setBusy(false);
    }
  };

  const Back = isAr ? ArrowRight : ArrowLeft;
  const hand = "'Aref Ruqaa', 'Noto Naskh Arabic', serif";
  const serif = isAr ? "'Noto Naskh Arabic', serif" : "'Libre Caslon Text', Georgia, serif";
  const mono = "'Courier Prime', monospace";
  const field = 'w-full border-0 border-b bg-transparent px-0 py-1.5 focus:outline-none focus:ring-0';
  const action =
    'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200 disabled:opacity-45';

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={tx('رسائل إلى البيت', 'Letters Home')}
      className="page-root fixed inset-0 z-[45] overflow-y-auto outline-none animate-page-in"
      style={{ background: '#E4DED2', color: C.ink, fontFamily: serif }}
    >
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-5 sm:px-6">
        <button onClick={closePage} className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.9375rem] font-semibold underline-offset-4 hover:underline" style={{ color: C.blue }}>
          <Back className="h-4 w-4" aria-hidden="true" />
          {tx('العودة إلى المعرض', 'Back to the gallery')}
        </button>
        <p className="text-xs tracking-wide" style={{ fontFamily: mono, color: C.mute }}>
          JEDDAH → EGYPT
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6">
        <h1 className="text-5xl leading-tight sm:text-7xl" style={{ fontFamily: isAr ? "'Reem Kufi', sans-serif" : "'Libre Caslon Text', serif", fontWeight: 700 }}>
          {tx('رسائل إلى البيت', 'Letters Home')}
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed" style={{ color: C.mute }}>
          {tx(
            'اكتب بطاقة من جدة إلى من تحب في مصر. الطابع مشروع من مشروعات بلدك، وعلى ظهره حقيقته الموثقة ومصدرها.',
            'Write a postcard from Jeddah to someone you love in Egypt. The stamp is one of your country’s projects, and its verified fact and source are printed on the back.'
          )}
        </p>

        {/* the postcard */}
        <div className="mx-auto mt-10 max-w-4xl" style={{ perspective: '1800px' }}>
          <div
            className="relative grid"
            style={{
              transformStyle: 'preserve-3d',
              transition: calm() ? 'none' : 'transform 0.7s cubic-bezier(0.22,1,0.36,1)',
              transform: flipped ? 'rotateY(180deg)' : 'none',
            }}
          >
            {/* front */}
            <div
              className="col-start-1 row-start-1 p-[14px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]"
              style={{
                backfaceVisibility: 'hidden',
                background: `repeating-linear-gradient(-45deg, ${C.red} 0 22px, ${C.paper} 22px 34px, ${C.blue} 34px 56px, ${C.paper} 56px 68px)`,
              }}
              aria-hidden={flipped}
            >
              <div className="grid min-h-[26rem] gap-6 p-5 sm:grid-cols-2 sm:p-8" style={{ background: C.paper }}>
                {/* message side */}
                <div className="flex flex-col sm:border-e sm:pe-6" style={{ borderColor: 'rgba(27,27,27,0.2)' }}>
                  <label className="flex-1">
                    <span className="sr-only">{tx('رسالتك', 'Your message')}</span>
                    <textarea
                      value={message}
                      maxLength={MAX}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={tx('اكتب هنا… مثلًا: وحشتوني، ورأيت اليوم صورة المتحف الكبير…', 'Write here… for example: I miss you all, and today I saw the Grand Egyptian Museum…')}
                      dir="auto"
                      className="h-full min-h-[14rem] w-full resize-none border-0 bg-transparent p-0 text-[1.65rem] leading-[2.9rem] focus:outline-none focus:ring-0"
                      style={{
                        fontFamily: hand,
                        color: C.blue,
                        backgroundImage: 'repeating-linear-gradient(transparent 0 2.75rem, rgba(29,63,187,0.18) 2.75rem 2.82rem)',
                      }}
                    />
                  </label>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <label className="min-w-0 flex-1">
                      <span className="block text-xs" style={{ color: C.mute }}>
                        {tx('التوقيع', 'Signed')}
                      </span>
                      <input value={from} maxLength={40} onChange={(e) => setFrom(e.target.value)} dir="auto" className={field} style={{ fontFamily: hand, fontSize: '1.4rem', color: C.blue, borderColor: 'rgba(27,27,27,0.35)' }} />
                    </label>
                    <span className="text-xs tabular-nums" style={{ fontFamily: mono, color: C.mute }} dir="ltr">
                      {message.length}/{MAX}
                    </span>
                  </div>
                </div>

                {/* address side */}
                <div className="flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <Stamp item={stamp} size="lg" />
                    <div className="relative mt-4 h-28 w-28 shrink-0 rounded-full border-[2.5px] text-center opacity-75" style={{ borderColor: C.ink }} aria-hidden="true">
                      <div className="absolute inset-2.5 rounded-full border-[2px]" style={{ borderColor: C.ink }} />
                      <p className="mt-6 text-xl font-bold leading-none" style={{ fontFamily: "'Reem Kufi', sans-serif" }}>
                        جدة
                      </p>
                      <p className="mt-1 text-[0.6875rem]" style={{ fontFamily: mono }}>
                        JEDDAH
                      </p>
                      <p className="text-[0.6875rem]" style={{ fontFamily: mono }}>
                        {date}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-4">
                    <label className="flex items-baseline gap-3">
                      <span className="w-10 shrink-0 text-sm" style={{ color: C.mute }}>
                        {tx('إلى:', 'To:')}
                      </span>
                      <input value={to} maxLength={40} onChange={(e) => setTo(e.target.value)} dir="auto" placeholder={tx('ماما، جدّي، صديقي…', 'Mum, Grandad, my friend…')} className={field} style={{ fontFamily: hand, fontSize: '1.4rem', borderColor: 'rgba(27,27,27,0.35)' }} />
                    </label>
                    <label className="flex items-baseline gap-3">
                      <span className="w-10 shrink-0 text-sm" style={{ color: C.mute }}>
                        {tx('في:', 'In:')}
                      </span>
                      <select value={gov} onChange={(e) => setGov(e.target.value)} className={`${field} min-h-[44px] cursor-pointer`} style={{ fontFamily: hand, fontSize: '1.3rem', borderColor: 'rgba(27,27,27,0.35)' }}>
                        <option value="">{tx('اختر المحافظة', 'Choose the governorate')}</option>
                        {GOVERNORATES.map((g) => (
                          <option key={g.key} value={g.key}>
                            {isAr ? g.ar : g.en}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p className="border-b pb-1.5 text-lg" style={{ fontFamily: hand, borderColor: 'rgba(27,27,27,0.35)' }}>
                      {tx('جمهورية مصر العربية', 'Arab Republic of Egypt')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* back: the stamp's verified fact */}
            <div
              className="col-start-1 row-start-1 flex flex-col justify-center p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] sm:p-12"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: C.paper }}
              aria-hidden={!flipped}
            >
              <p className="text-sm" style={{ fontFamily: mono, color: C.mute }}>
                {tx('على ظهر الطابع', 'On the back of the stamp')}
              </p>
              <h2 className="mt-2 text-3xl font-bold leading-tight sm:text-5xl" style={{ fontFamily: isAr ? "'Reem Kufi', sans-serif" : "'Libre Caslon Text', serif" }}>
                {t(stamp.title)}
              </h2>
              <p className="mt-4 text-2xl font-semibold" style={{ color: C.blue }}>
                {t(stamp.metric)}
              </p>
              {MESSAGES[stamp.id] && (
                <p className="mt-4 max-w-2xl text-lg leading-relaxed" style={{ color: C.ink }}>
                  {t(MESSAGES[stamp.id].scale)}
                </p>
              )}
              <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm" style={{ fontFamily: mono }}>
                <a href={stamp.source.url} target="_blank" rel="noopener noreferrer" tabIndex={flipped ? 0 : -1} className="inline-flex min-h-[44px] items-center gap-1 underline underline-offset-4" style={{ color: C.blue }}>
                  {tx('المصدر: ', 'Source: ')}
                  {t(stamp.source.publisher)}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button onClick={() => openItem(stamp)} tabIndex={flipped ? 0 : -1} className="inline-flex min-h-[44px] items-center underline underline-offset-4" style={{ color: C.ink }}>
                  {tx('اقرأ اللوحة كاملة', 'Read the full plaque')}
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* the stamp sheet */}
        <fieldset className="mx-auto mt-10 max-w-4xl">
          <legend className="text-sm font-semibold" style={{ color: C.ink }}>
            {tx('اختر الطابع', 'Choose the stamp')}
          </legend>
          <div className="-mx-1 mt-3 flex gap-3 overflow-x-auto px-1 pb-3">
            {STAMPS.map((s) => {
              const on = s.id === stamp.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setStampId(s.id)}
                  aria-pressed={on}
                  aria-label={t(s.title)}
                  className={`shrink-0 p-1.5 transition-transform duration-200 ${on ? '-translate-y-1.5' : 'opacity-80 hover:opacity-100'}`}
                  style={{ outline: on ? `2px solid ${C.blue}` : 'none', outlineOffset: 2 }}
                >
                  <Stamp item={s} />
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* actions */}
        <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center gap-3">
          <button onClick={() => setFlipped((v) => !v)} className={action} style={{ border: `1.5px solid ${C.ink}`, color: C.ink }}>
            <RotateCw className="h-4 w-4" aria-hidden="true" />
            {flipped ? tx('اقلبها إلى الوجه', 'Turn to the front') : tx('اقلب البطاقة', 'Turn the card over')}
          </button>
          <button onClick={share} disabled={!ready || busy} className={action} style={{ background: C.blue, color: '#fff' }}>
            <Send className="h-4 w-4" aria-hidden="true" />
            {tx('أرسلها', 'Send it')}
          </button>
          <button onClick={download} disabled={!ready || busy} className={action} style={{ border: `1.5px solid ${C.blue}`, color: C.blue }}>
            <Download className="h-4 w-4" aria-hidden="true" />
            {tx('نزّلها صورة', 'Download as a picture')}
          </button>
          {HAS_DB && (
            <button onClick={post} disabled={!ready || busy || posted} className={action} style={{ border: `1.5px solid ${C.ink}`, color: C.ink }}>
              {posted ? tx('أُرسلت للمراجعة', 'Sent for review') : tx('علّقها على جدار الرؤى', 'Pin it to the vision wall')}
            </button>
          )}
        </div>
        <p className="mx-auto mt-4 max-w-4xl text-xs leading-relaxed" style={{ color: C.mute }}>
          {tx(
            'الطوابع تصميم أصلي لهذا الموقع، وليست طوابع بريد رسمية. تُرسم البطاقة على جهازك. وإن علّقتها على الجدار فلا تظهر للزوار إلا بعد المراجعة، فلا تكتب فيها معلومات شخصية.',
            'The stamps are original designs for this site, not official postage. The card is drawn on your device. If you pin it to the wall, visitors see it only after review, so do not include personal details.'
          )}
        </p>
        <canvas ref={canvas} className="hidden" aria-hidden="true" />
      </div>
    </div>
  );
}
