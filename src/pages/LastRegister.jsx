import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS, PILLARS } from '../data/achievements.js';
import { HAS_DB, dbError, useVisions } from '../db.jsx';
import { useFonts } from '../fonts.js';
import { calm, useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { canvasBlob, copyText, downloadBlob, siteUrl } from '../share.js';
import { BLANK, K, setStored } from '../store.js';
import { CSS } from './last-register/styles.js';
import { carveCanvas } from './last-register/carve.js';

// "The Last Register": the page is an obelisk read from the pyramidion down. Its registers carry
// the three pillars of the gallery; the base register is uncut stone where the visitor carves a line.

const FONTS = 'Kufam:wght@500;700;800&family=Noto+Naskh+Arabic:wght@400;600&family=EB+Garamond:wght@400;600&family=Space+Grotesk:wght@400;500';
const ORDER = ['identity', 'belonging', 'future'];
const PER_REGISTER = 5;
const MAX = 120; // one sentence
const MIN = 10; // the vision wall's own minimum
const ANCHOR = ACHIEVEMENTS.find((a) => a.id === 'tahrir-square');

// Featured projects first, joint Egyptian Saudi ones at the head of each register.
const REGISTERS = ORDER.map((key) => {
  const all = ACHIEVEMENTS.filter((a) => a.pillar === key);
  const ranked = [...all.filter((a) => a.featured && a.joint), ...all.filter((a) => a.featured && !a.joint), ...all.filter((a) => !a.featured)];
  return { key, items: ranked.slice(0, PER_REGISTER) };
});

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const graphemes = (s) => (segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s));

// The sentence of the overview that carries the obelisk's height: where it was found.
function findingSentence(item, t) {
  const text = t(item.overview) || '';
  const height = (String(t(item.stats[0]?.value) || '').match(/[\d.,]+/) || [])[0];
  const sentences = text.split(/(?<=[.!؟])\s+/);
  return sentences.find((s) => height && s.includes(height)) || t(item.summary);
}

// Gives each carved letter a stable identity, so only newly typed letters are incised.
function useLetterIds(segs) {
  const memory = useRef({ segs: [], ids: [], next: 0 });
  return useMemo(() => {
    const prev = memory.current;
    let p = 0;
    while (p < prev.segs.length && p < segs.length && prev.segs[p] === segs[p]) p += 1;
    let s = 0;
    while (s < prev.segs.length - p && s < segs.length - p && prev.segs[prev.segs.length - 1 - s] === segs[segs.length - 1 - s]) s += 1;
    let next = prev.next;
    const fresh = segs.slice(p, segs.length - s).map(() => (next += 1));
    const ids = [...prev.ids.slice(0, p), ...fresh, ...prev.ids.slice(prev.segs.length - s)];
    memory.current = { segs, ids, next };
    return ids;
  }, [segs]);
}

function Band({ pillar, id }) {
  const { tx, t, isAr } = useLang();
  const p = PILLARS[pillar];
  return (
    <header className="lr-band">
      <div className="lr-rule-double" aria-hidden="true" />
      <h2 id={id} className="mt-12">
        <span className="lr-band-numeral lr-cut" aria-hidden="true">
          {p.chapter}
        </span>
        <span className="lr-band-kufi lr-cut-deep" lang="ar">
          {p.ar}
        </span>
        {!isAr && <span className="lr-band-en lr-cut">{p.en}</span>}
      </h2>
      <p className="lr-band-sub lr-cut">{t(p.sub)}</p>
      <span className="sr-only">{tx('اختر مشروعًا لتقرأ لوحته كاملة.', 'Choose a project to read its full plaque.')}</span>
    </header>
  );
}

function Register({ register }) {
  const { tx, t } = useLang();
  const { openItem } = useApp();
  const headId = `lr-band-${register.key}`;
  const publishers = [...new Set(register.items.map((a) => t(a.source.publisher)).filter(Boolean))];
  return (
    <section aria-labelledby={headId}>
      <Band pillar={register.key} id={headId} />
      <div className="lr-register">
        <ul className="lr-items">
          {register.items.map((a) => {
            const stat = a.stats[0];
            return (
              <li key={a.id}>
                <button type="button" className="lr-item" onClick={() => openItem(a)}>
                  <span className="lr-item-title lr-cut">{t(a.title)}</span>
                  {stat && (
                    <>
                      <span className="lr-item-figure lr-cut-deep">{t(stat.value)}</span>
                      <span className="lr-item-label lr-cut">{t(stat.label)}</span>
                    </>
                  )}
                  {a.joint && <span className="lr-item-joint lr-cut">{tx('مشروع مصري سعودي مشترك', 'A joint Egyptian Saudi project')}</span>}
                  <span className="lr-item-more lr-cut">{tx('اقرأ اللوحة', 'Read the plaque')}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <aside className="lr-label" aria-label={tx('مصادر هذا السطر', 'Sources for this register')}>
          <p className="lr-label-head">{tx('المصدر', 'Source')}</p>
          {publishers.map((name) => (
            <p key={name} className="lr-label-pub">
              {name}
            </p>
          ))}
          <ul>
            {register.items.map((a) => (
              <li key={a.id}>
                <a className="lr-link" href={a.source.url} target="_blank" rel="noopener noreferrer">
                  {t(a.title)}
                  <span className="sr-only">{tx(' (يفتح في نافذة جديدة)', ' (opens in a new tab)')}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

function Prologue({ still }) {
  const { tx, t, isAr } = useLang();
  const { openItem } = useApp();
  const height = ANCHOR?.stats[0];
  const year = ANCHOR?.stats[2];
  return (
    <div className="lr-prologue">
      <h1 id="lr-title">
        <span className="lr-title" lang="ar">
          السطر الأخير
        </span>
        {!isAr && <span className="lr-title-en">The Last Register</span>}
      </h1>
      <p className="lr-lead">
        {tx(
          'على هذه الصفحة مسلّةٌ نقشنا على وجهها حكاية مصر: هويتَها، ثم انتماءَ أبنائها، ثم حلمَها. انزل معها سطرًا بعد سطر، وستجد قاعدتها حجرًا لم يُنقش بعد. السطر الأخير لك.',
          "On this page stands an obelisk carved with Egypt's story: its identity, then the belonging of its people, then its dream. Descend it register by register and you will find its base still uncut. The last line is yours."
        )}
      </p>

      {ANCHOR && (
        <section className="lr-anchor" aria-labelledby="lr-anchor-head">
          <p className="lr-kicker">{tx('من هنا نبدأ', 'Where we begin')}</p>
          <h2 id="lr-anchor-head" className="lr-anchor-metric">
            {t(ANCHOR.metric)}
          </h2>
          <p className="lr-anchor-text">{findingSentence(ANCHOR, t)}</p>
          <dl className="lr-facts">
            {[height, year].filter(Boolean).map((s) => (
              <div className="lr-fact" key={t(s.label)}>
                <dt>{t(s.label)}</dt>
                <dd>{t(s.value)}</dd>
              </div>
            ))}
            <div className="lr-fact">
              <dt>{tx('موقعها', 'Where it stands')}</dt>
              <dd>{t(ANCHOR.location)}</dd>
            </div>
          </dl>
          <p className="lr-src">
            <span>{tx('المصدر:', 'Source:')}</span>
            <a className="lr-link" href={ANCHOR.source.url} target="_blank" rel="noopener noreferrer">
              {t(ANCHOR.source.publisher)}
              <span className="sr-only">{tx(' (يفتح في نافذة جديدة)', ' (opens in a new tab)')}</span>
            </a>
          </p>
          <button type="button" className="lr-btn mt-2" onClick={() => openItem(ANCHOR)}>
            {tx('اقرأ لوحتها كاملة', 'Read its full plaque')}
          </button>
        </section>
      )}

      <p className="lr-bridge">
        {tx(
          'تلك مسلّةٌ حقيقية في قلب القاهرة. أما هذه فمسلّةٌ من كلمات وأرقام موثقة، تُقرأ من القمة إلى القاعدة.',
          'That is a real obelisk in the heart of Cairo. This one is made of words and verified figures, read from the summit down.'
        )}
      </p>
      <div className="lr-cue" aria-hidden="true">
        <span>{tx('انزل مع الضوء', 'Descend with the light')}</span>
        <span className="lr-cue-line" style={still ? { animation: 'none' } : undefined} />
      </div>
    </div>
  );
}

function Slate({ dream, setDream, still }) {
  const { tx, isAr } = useLang();
  const segs = useMemo(() => graphemes(dream), [dream]);
  const ids = useLetterIds(segs);
  const size = dream.length > 80 ? 'lr-dream-s' : dream.length > 40 ? 'lr-dream-m' : '';
  return (
    <section aria-labelledby="lr-band-last">
      <header className="lr-band">
        <div className="lr-rule-double" aria-hidden="true" />
        <h2 id="lr-band-last" className="mt-12">
          <span className="lr-band-kufi lr-cut-deep" lang="ar">
            السطر الأخير
          </span>
          {!isAr && <span className="lr-band-en lr-cut">The Last Register</span>}
        </h2>
        <label htmlFor="lr-dream" className="lr-band-sub lr-cut block">
          {tx(
            'هذا الحجر لم يُنقش بعد. اكتب حلمك لمصر في جملة واحدة، وسيُحفر حرفًا حرفًا.',
            'This stone is still uncut. Write your dream for Egypt in one sentence, and watch it carved letter by letter.'
          )}
        </label>
      </header>
      <div className="lr-slate">
        <p className={`lr-dream lr-carved ${size}`} aria-hidden="true" dir="auto">
          {segs.map((ch, i) => (
            <span key={ids[i]} className={still ? 'lr-ch' : 'lr-ch lr-ch-new'}>
              {ch}
            </span>
          ))}
        </p>
        <textarea
          id="lr-dream"
          className={`lr-dream ${size}`}
          dir="auto"
          rows={2}
          maxLength={MAX}
          value={dream}
          spellCheck={false}
          aria-describedby="lr-count"
          placeholder={tx('اكتب حلمك هنا', 'Write your dream here')}
          onChange={(e) => setDream(e.target.value.replace(/[\r\n]+/g, ' '))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault();
          }}
        />
      </div>
      <p id="lr-count" className="lr-count lr-cut">
        {tx(`${dream.length} من ${MAX} حرفًا`, `${dream.length} of ${MAX} characters`)}
      </p>
    </section>
  );
}

function Plinth({ dream }) {
  const { lang, tx } = useLang();
  const { toast } = useApp();
  const { submit } = useVisions();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState({ text: '', error: false });
  const [sentLine, setSentLine] = useState('');
  const line = dream.trim();
  const signature = [name.trim(), city.trim()].filter(Boolean).join(tx('، ', ', '));

  const save = async () => {
    setBusy('save');
    try {
      const canvas = await carveCanvas({
        dream: line,
        signature,
        lang,
        host: window.location.host,
        labels: { band: tx('السطر الأخير', 'The Last Register'), brand: tx('أثر · السطر الأخير', 'ATHAR · The Last Register') },
      });
      downloadBlob(await canvasBlob(canvas), 'athar-last-register.png');
      toast({ ar: 'حُفظت صورة نقشك.', en: 'Your carving is saved as an image.' });
    } finally {
      setBusy('');
    }
  };

  const copy = async () => {
    const text = [`«${line}»`, signature, siteUrl('/obelisk')].filter(Boolean).join('\n');
    const ok = await copyText(text);
    toast(ok ? { ar: 'نُسخ سطرك.', en: 'Your line is copied.' } : { ar: 'تعذّر النسخ. حدّد النص وانسخه يدويًا.', en: 'Copying failed. Select the text and copy it by hand.' });
  };

  const send = async () => {
    if (!name.trim()) {
      setStatus({ text: tx('اكتب اسمك أولًا؛ فكل سطر على الجدار يحمل اسم صاحبه.', "Add your name first: every line on the wall carries its author's name."), error: true });
      return;
    }
    if (line.length < MIN) {
      setStatus({ text: tx(`السطر قصير. اكتب ${MIN} أحرف على الأقل.`, `The line is short. Write at least ${MIN} characters.`), error: true });
      return;
    }
    setBusy('send');
    try {
      await submit({
        name: name.trim().slice(0, 60),
        city: (city.trim() || tx('جدة، المملكة العربية السعودية', 'Jeddah, Saudi Arabia')).slice(0, 60),
        dream: line,
      });
      setSentLine(line);
      setStatus({ text: tx('أُرسل سطرك للمراجعة، وسيظهر على جدار الأحلام بعد قبوله.', 'Sent for review. Your line appears on the vision wall once it is accepted.'), error: false });
      setStored(K.acts, (a) => ({ ...a, dream: true }), BLANK);
      toast({ ar: 'أُرسل سطرك للمراجعة.', en: 'Your line is sent for review.' });
    } catch (err) {
      setStatus({ text: dbError(err, tx), error: true });
    } finally {
      setBusy('');
    }
  };

  return (
    <div>
      <div className="lr-step lr-step-1" aria-hidden="true" />
      <section className="lr-plinth" aria-labelledby="lr-plinth-head">
        <h2 id="lr-plinth-head" className="lr-plinth-head">
          {tx('وقّع نقشك', 'Sign your carving')}
        </h2>
        <div className="lr-fields">
          <div className="lr-field">
            <label htmlFor="lr-name">{tx('اسمك', 'Your name')}</label>
            <input id="lr-name" value={name} maxLength={60} autoComplete="given-name" dir="auto" onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="lr-field">
            <label htmlFor="lr-city">{tx('مدينتك', 'Your city')}</label>
            <input id="lr-city" value={city} maxLength={60} dir="auto" placeholder={tx('جدة', 'Jeddah')} onChange={(e) => setCity(e.target.value)} />
          </div>
        </div>
        <div className="lr-actions">
          <button type="button" className="lr-btn lr-btn-stone" disabled={!line || Boolean(busy)} onClick={save}>
            {busy === 'save' ? tx('جارٍ الحفظ…', 'Saving…') : tx('احفظ النقش صورة', 'Save the carving as an image')}
          </button>
          <button type="button" className="lr-btn" disabled={!line} onClick={copy}>
            {tx('انسخ السطر', 'Copy the line')}
          </button>
          {HAS_DB && (
            <button type="button" className="lr-btn" disabled={!line || Boolean(busy) || sentLine === line} onClick={send}>
              {busy === 'send' ? tx('جارٍ الإرسال…', 'Sending…') : tx('أرسله إلى جدار الأحلام', 'Send it to the vision wall')}
            </button>
          )}
        </div>
        <p className="lr-note">
          {!line
            ? tx('انقش سطرك في الحجر أولًا، ثم احفظه أو انسخه.', 'Carve your line into the stone first, then save or copy it.')
            : HAS_DB
              ? tx('يظهر سطرك على جدار الأحلام في المعرض بعد مراجعته.', "Your line appears on the gallery's vision wall after review.")
              : tx('الصورة تُرسم في متصفحك وتُحفظ على جهازك مباشرة.', 'The picture is drawn in your browser and saved straight to your device.')}
        </p>
        <p className={`lr-status ${status.error ? 'lr-status-error' : ''}`} role="status" aria-live="polite">
          {status.text}
        </p>
      </section>
    </div>
  );
}

export default function LastRegister() {
  const { tx, isAr } = useLang();
  const { closePage } = useApp();
  const scroller = useRef(null);
  const shaft = useRef(null);
  const sun = useRef(null);
  const [dream, setDream] = useState('');
  const still = useMemo(() => calm(), []);
  useFonts(FONTS);
  useEscape(true, closePage);
  useLockScroll(true);

  useEffect(() => {
    scroller.current?.focus({ preventScroll: true });
  }, []);

  // The light lowers along the shaft as the visitor descends, warming from noon to late afternoon.
  useEffect(() => {
    const root = scroller.current;
    if (still || !root || !shaft.current || !sun.current) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = shaft.current?.getBoundingClientRect();
      const band = sun.current;
      if (!box || !band) return;
      const y = Math.min(Math.max(root.clientHeight * 0.42 - box.top, 0), box.height);
      const p = box.height ? y / box.height : 0;
      band.style.transform = `translate3d(0, ${Math.round(y - band.offsetHeight / 2)}px, 0)`;
      band.style.setProperty('--sun-c', `rgba(255, ${Math.round(242 - 50 * p)}, ${Math.round(226 - 92 * p)}, ${(0.52 - 0.1 * p).toFixed(2)})`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    root.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [still]);

  const Back = isAr ? ArrowRight : ArrowLeft;
  return (
    <div
      ref={scroller}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lr-title"
      className={`page-root lr-root ${isAr ? 'lr-ar' : 'lr-en'} fixed inset-0 z-[45] overflow-y-auto outline-none`}
    >
      <style>{CSS}</style>
      <div className="lr-top print:hidden">
        <button type="button" className="lr-back" onClick={closePage}>
          <Back className="h-4 w-4" aria-hidden="true" />
          {tx('العودة إلى المعرض', 'Back to the gallery')}
        </button>
        <span className="lr-mark lr-kufi" lang="ar" aria-hidden="true">
          أثر
        </span>
      </div>

      <Prologue still={still} />

      <div className="lr-obelisk">
        <div className="lr-halo" aria-hidden="true" />
        <div className="lr-pyramidion" aria-hidden="true" />
        <div ref={shaft} className="lr-shaft">
          <div ref={sun} className={still ? 'lr-sun lr-sun-still' : 'lr-sun'} aria-hidden="true" />
          {REGISTERS.map((r) => (
            <Register key={r.key} register={r} />
          ))}
          <Slate dream={dream} setDream={setDream} still={still} />
        </div>
      </div>
      <Plinth dream={dream} />

      <footer className="lr-colophon">
        <h2>{tx('عن هذه المسلة', 'About this obelisk')}</h2>
        <p>
          {tx(
            'الخط الكوفي المنقوش هنا عنصر تصميم حديث، وليس نقشًا أثريًا ولا محاكاةً للكتابة المصرية القديمة. كل رقم على الحجر مأخوذ من بيانات المعرض الموثقة، ولكل مشروع رابط إلى مصدره الرسمي.',
            "The Kufic carving here is a modern design device, not an ancient inscription and not an imitation of ancient Egyptian writing. Every figure on the stone comes from the gallery's verified data, and every project links to its official source."
          )}
        </p>
        <button type="button" className="lr-btn" onClick={closePage}>
          {tx('العودة إلى المعرض', 'Back to the gallery')}
        </button>
      </footer>
    </div>
  );
}
