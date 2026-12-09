import { useEffect, useState } from 'react';
import { Check, Copy, Quote, Send, Trash2 } from 'lucide-react';
import { SAMPLE_VISIONS } from '../data/achievements.js';
import Emblem from './Emblem.jsx';
import { useLang } from '../i18n.js';

const STORAGE_KEY = 'athar-visions-v1';
const MAX = 320;

function loadVisions() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((v) => v && typeof v.dream === 'string') : [];
  } catch {
    return [];
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

function VisionCard({ v, onDelete, fresh }) {
  const { t, tx } = useLang();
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

  return (
    <article
      className={`relative flex flex-col rounded-2xl border border-gold bg-white p-6 shadow-card ${
        fresh ? 'animate-fade-up' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[11px] font-extrabold text-gold-dark">
          <Emblem className="h-6 w-6" />
          {tx('بطاقة رؤية أثر', 'Athar Vision Card')}
        </span>
        {v.sample && (
          <span className="rounded-sm bg-nile/5 px-2 py-0.5 text-[10px] font-bold text-nile/50">
            {tx('نموذج', 'Sample')}
          </span>
        )}
      </div>
      <Quote className="mt-4 h-6 w-6 text-gold/50" aria-hidden="true" />
      <p className="mt-2 flex-1 whitespace-pre-line text-[15px] leading-loose text-nile" dir="auto">
        {v.dream}
      </p>
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-hairline pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-nile" dir="auto">{v.name}</p>
          <p className="truncate text-xs text-nile/50" dir="auto">{v.city}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          {onDelete && (
            <button
              onClick={onDelete}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-nile/45 transition hover:border-red-300 hover:text-red-600"
              aria-label={tx('حذف البطاقة', 'Delete card')}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-sm border border-hairline px-3 py-2 text-xs font-bold text-nile transition hover:border-gold"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-verified" /> : <Copy className="h-3.5 w-3.5 text-gold" />}
            {copied ? tx('تم النسخ', 'Copied') : tx('نسخ نص الرؤية', 'Copy vision text')}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function VisionWall() {
  const { tx } = useLang();
  const [visions, setVisions] = useState(loadVisions);
  const [freshId, setFreshId] = useState(null);
  const [form, setForm] = useState({ name: '', city: '', dream: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(visions));
    } catch {
      /* storage full or blocked, the wall still works for this visit */
    }
  }, [visions]);

  const submit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const dream = form.dream.trim();
    if (!name || dream.length < 10) {
      setError(tx('اكتب اسمك وحلمك (10 أحرف على الأقل).', 'Please add your name and a dream of at least 10 characters.'));
      return;
    }
    const v = {
      id: `v-${Date.now()}`,
      name: name.slice(0, 60),
      city: (form.city.trim() || 'جدة، المملكة العربية السعودية').slice(0, 60),
      dream: dream.slice(0, MAX),
      date: new Date().toISOString().slice(0, 10),
    };
    setVisions((list) => [v, ...list]);
    setFreshId(v.id);
    setForm({ name: '', city: '', dream: '' });
    setError('');
  };

  const field =
    'w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-nile placeholder:text-nile/35 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25';

  return (
    <section id="wall" className="border-t border-hairline py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="mt-3 font-display text-4xl leading-tight text-nile sm:text-5xl">
            {tx('القاعة الأخيرة: حلمي لمصر', 'The final hall: My Dream for Egypt')}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-nile/65">
            {tx(
              'الإنجاز يبدأ بحلم. اكتب حلمك لمصر ليظهر فورًا على الجدار بطاقةَ رؤية بإطار ذهبي، إلى جانب أحلام شباب مصريين في جدة.',
              'Every milestone starts as a dream. Write yours for Egypt and it appears instantly on the wall as a gold-framed vision card, beside the dreams of young Egyptians in Jeddah.'
            )}
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <form onSubmit={submit} className="hairline-card h-fit p-6 lg:sticky lg:top-24 lg:col-span-4" noValidate>
            <h3 className="text-lg font-extrabold text-nile">{tx('أضف رؤيتك', 'Add your vision')}</h3>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-nile/70">{tx('الاسم', 'Name')}</span>
                <input
                  className={field}
                  value={form.name}
                  maxLength={60}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={tx('اسمك', 'Your name')}
                  dir="auto"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-nile/70">{tx('المدينة', 'City')}</span>
                <input
                  className={field}
                  value={form.city}
                  maxLength={60}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="جدة، المملكة العربية السعودية"
                  dir="auto"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex justify-between text-xs font-bold text-nile/70">
                  {tx('حلمي لمصر', 'My dream for Egypt')}
                  <span className="font-semibold text-nile/40" dir="ltr">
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
            {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
            <button
              type="submit"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-nile px-5 py-3.5 text-base font-bold text-white transition hover:bg-nile-700"
            >
              {tx('انشر على الجدار', 'Post to the wall')}
              <Send className="h-4 w-4 text-gold" aria-hidden="true" />
            </button>
            <p className="mt-3 text-[11px] leading-relaxed text-nile/45">
              {tx(
                'تُحفظ بطاقتك على جهازك فقط (localStorage) ولا تُرسل إلى أي خادم.',
                'Your card is saved on this device only (localStorage) and never sent to a server.'
              )}
            </p>
          </form>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {visions.map((v) => (
              <VisionCard
                key={v.id}
                v={v}
                fresh={v.id === freshId}
                onDelete={() => setVisions((list) => list.filter((x) => x.id !== v.id))}
              />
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
