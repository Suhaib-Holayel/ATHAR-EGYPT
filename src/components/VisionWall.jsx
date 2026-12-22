import { useState } from 'react';
import { Check, Clock, Copy, ImageDown, Quote, Send, Trash2 } from 'lucide-react';
import { useApp } from '../app.js';
import { SAMPLE_VISIONS } from '../data/achievements.js';
import { HAS_DB, dbError, useVisions } from '../db.jsx';
import Emblem from './Emblem.jsx';
import { useLang } from '../i18n.js';
import { canvasBlob, copyText, downloadBlob } from '../share.js';
import { BLANK, K, setStored } from '../store.js';

const MAX = 320;

function VisionCard({ v, onDelete, fresh }) {
  const { lang, t, tx } = useLang();
  const { toast } = useApp();
  const [copied, setCopied] = useState(false);
  // Sample cards carry both languages; visitors' cards are shown as written.
  v = { ...v, name: t(v.name), city: t(v.city), dream: t(v.dream) };
  const text = `«${v.dream}»\n${[v.name, v.city].filter(Boolean).join(tx('، ', ', '))}\n#أثر_مصر #أبدع_لوطنك`;

  const copy = async () => {
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };
  // The card as a square picture, ready for a status or a story.
  const picture = async () => {
    const { drawVision } = await import('../poster.js');
    const canvas = document.createElement('canvas');
    await drawVision(canvas, { dream: v.dream, name: v.name, city: v.city, lang });
    downloadBlob(await canvasBlob(canvas), 'athar-vision.png');
    toast({ ar: 'حُفظت بطاقتك صورة.', en: 'Your card was saved as a picture.' });
  };

  const round =
    'icon-btn inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-nile/65 transition-colors duration-200 hover:border-nile/45 hover:text-nile';
  return (
    <article className={`relative flex flex-col rounded-3xl bg-white p-7 ${fresh ? 'animate-fade-up' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[0.6875rem] font-extrabold text-gold-dark">
          <Emblem className="h-6 w-6" />
          {tx('بطاقة رؤية أثر', 'Athar Vision Card')}
        </span>
        {v.sample && <span className="rounded-sm bg-nile/5 px-2 py-0.5 text-[0.6875rem] font-bold text-nile/65">{tx('نموذج', 'Sample')}</span>}
        {v.pending && (
          <span className="inline-flex items-center gap-1 rounded-sm bg-nile/5 px-2 py-0.5 text-[0.6875rem] font-bold text-nile/70">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {v.rejected ? tx('لم تُنشر', 'Not published') : tx('بانتظار المراجعة', 'Awaiting review')}
          </span>
        )}
      </div>
      <Quote className="mt-4 h-6 w-6 text-gold/50" aria-hidden="true" />
      <p className="mt-2 flex-1 whitespace-pre-line text-[0.9375rem] leading-loose text-nile" dir="auto">
        {v.dream}
      </p>
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-hairline pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-nile" dir="auto">
            {v.name}
          </p>
          <p className="truncate text-xs text-nile/65" dir="auto">
            {v.city}
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          {onDelete && (
            <button onClick={onDelete} className={`${round} hover:border-red-300 hover:text-red-600`} aria-label={tx('حذف البطاقة', 'Delete card')}>
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button onClick={picture} className={round} aria-label={tx('نزّل البطاقة صورة', 'Download the card as a picture')}>
            <ImageDown className="h-4 w-4" />
          </button>
          <button
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-2 text-xs font-bold text-nile transition-colors duration-200 hover:border-nile/45"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-verified" /> : <Copy className="h-3.5 w-3.5 text-gold" />}
            {copied ? tx('تم النسخ', 'Copied') : tx('نسخ النص', 'Copy text')}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function VisionWall() {
  const { tx } = useLang();
  const { toast } = useApp();
  const { visions, submit, remove } = useVisions();
  const [freshId, setFreshId] = useState(null);
  const [form, setForm] = useState({ name: '', city: '', dream: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const dream = form.dream.trim();
    if (!name || dream.length < 10) {
      setError(tx('اكتب اسمك وحلمك (10 أحرف على الأقل).', 'Please add your name and a dream of at least 10 characters.'));
      return;
    }
    setBusy(true);
    try {
      const id = await submit({
        name: name.slice(0, 60),
        city: (form.city.trim() || tx('جدة، المملكة العربية السعودية', 'Jeddah, Saudi Arabia')).slice(0, 60),
        dream: dream.slice(0, MAX),
      });
      setFreshId(id);
      setForm({ name: '', city: '', dream: '' });
      setError('');
      setStored(K.acts, (a) => ({ ...a, dream: true }), BLANK);
      toast(
        HAS_DB
          ? { ar: 'أُرسلت بطاقتك للمراجعة. ستظهر على الجدار للجميع بعد قبولها.', en: 'Sent for review. The card appears on the wall for everyone once it is accepted.' }
          : { ar: 'عُلّقت بطاقتك على الجدار.', en: 'Your card is on the wall.' }
      );
    } catch (err) {
      setError(dbError(err, tx));
    } finally {
      setBusy(false);
    }
  };

  const drop = async (v) => {
    if (!window.confirm(tx('هل تريد حذف بطاقتك نهائيًا؟', 'Delete your card for good?'))) return;
    try {
      await remove(v.id);
    } catch (err) {
      toast({ ar: dbError(err, (ar) => ar), en: dbError(err, (_, en) => en) });
    }
  };

  const field =
    'w-full rounded-sm border border-nile/50 bg-white px-4 py-3 text-sm text-nile placeholder:text-nile/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';

  return (
    <section id="wall" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="mt-3 font-display text-4xl leading-tight text-nile sm:text-6xl">
            {tx('القاعة الأخيرة: حلمي لمصر', 'The final hall: My Dream for Egypt')}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-nile/65">
            {tx(
              'الإنجاز يبدأ بحلم. اكتب حلمك لمصر ليُعلَّق على الجدار بطاقةَ رؤية بإطار ذهبي، إلى جانب أحلام شباب مصريين في جدة، ثم نزّلها صورة وشاركها.',
              'Every milestone starts as a dream. Write yours for Egypt and it goes on the wall as a gold-framed vision card, beside the dreams of young Egyptians in Jeddah. Then download it as a picture and share it.'
            )}
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <form onSubmit={send} className="hairline-card h-fit p-6 lg:sticky lg:top-24 lg:col-span-4" noValidate>
            <h3 className="text-lg font-extrabold text-nile">{tx('أضف رؤيتك', 'Add your vision')}</h3>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-nile/70">{tx('الاسم', 'Name')}</span>
                <input className={field} value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={tx('اسمك', 'Your name')} dir="auto" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-nile/70">{tx('المدينة', 'City')}</span>
                <input
                  className={field}
                  value={form.city}
                  maxLength={60}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder={tx('جدة، المملكة العربية السعودية', 'Jeddah, Saudi Arabia')}
                  dir="auto"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex justify-between text-xs font-bold text-nile/70">
                  {tx('حلمي لمصر', 'My dream for Egypt')}
                  <span className="font-semibold text-nile/65" dir="ltr">
                    {form.dream.length}/{MAX}
                  </span>
                </span>
                <textarea
                  className={`${field} min-h-[130px] resize-y leading-relaxed`}
                  value={form.dream}
                  maxLength={MAX}
                  onChange={(e) => setForm({ ...form, dream: e.target.value })}
                  placeholder={tx('أحلم بمصر…', 'I dream of an Egypt where…')}
                  dir="auto"
                />
              </label>
            </div>
            {error && (
              <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-base font-semibold text-white transition-colors duration-200 hover:bg-accent-hover disabled:opacity-60"
            >
              {busy ? tx('جارٍ الإرسال…', 'Sending…') : HAS_DB ? tx('أرسلها للمراجعة', 'Send for review') : tx('انشر على الجدار', 'Post to the wall')}
              <Send className="h-4 w-4 text-gold" aria-hidden="true" />
            </button>
            <p className="mt-3 text-[0.6875rem] leading-relaxed text-nile/65">
              {HAS_DB
                ? tx(
                    'تُحفظ بطاقتك في قاعدة بيانات الموقع وتظهر لكل الزوار بعد مراجعتها. لا تكتب معلومات شخصية.',
                    'Your card is stored in the site’s database and shown to every visitor once it is reviewed. Do not include personal details.'
                  )
                : tx('في هذه النسخة من الموقع تُحفظ بطاقتك على جهازك فقط.', 'In this copy of the site your card is saved on this device only.')}
            </p>
          </form>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {(visions || []).map((v) => (
              <VisionCard key={v.id} v={v} fresh={v.id === freshId} onDelete={v.mine ? () => drop(v) : null} />
            ))}
            {SAMPLE_VISIONS.map((v) => (
              <VisionCard key={v.id} v={v} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
