import { useRef, useState } from 'react';
import { Award, Check, Download, Lock } from 'lucide-react';
import { useApp } from '../app.js';
import Page from '../components/Page.jsx';
import { ACHIEVEMENTS, PILLARS } from '../data/achievements.js';
import { useLang } from '../i18n.js';
import { BADGES, usePassport } from '../passport.js';
import { canvasBlob, downloadBlob } from '../share.js';
import { K, NONE, setStored, useStored } from '../store.js';

export default function Passport() {
  const { lang, t, tx } = useLang();
  const { openItem, toast, surprise } = useApp();
  const pass = usePassport();
  const [name, setName] = useStored(K.name, '');
  const [drawn, setDrawn] = useState(false);
  const canvas = useRef(null);

  const certificate = async () => {
    const holder = name.trim();
    if (!holder) return;
    const { drawCertificate } = await import('../poster.js');
    await drawCertificate(canvas.current, {
      name: holder,
      seen: pass.seen,
      total: pass.total,
      best: pass.best,
      badges: pass.earned.length ? pass.earned.map((b) => t(b)).join(tx('، ', ', ')) : tx('لا أوسمة بعد', 'none yet'),
      lang,
      date: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    });
    setDrawn(true);
  };
  const save = async () => {
    downloadBlob(await canvasBlob(canvas.current), 'athar-certificate.png');
    toast({ ar: 'حُفظت الشهادة صورة.', en: 'The certificate was saved as a picture.' });
  };
  const reset = () => {
    if (!window.confirm(tx('هل تريد مسح كل الأختام والبدء من جديد؟ لا يمكن التراجع.', 'Clear every stamp and start again? This cannot be undone.'))) return;
    setStored(K.seen, NONE, NONE);
    setDrawn(false);
  };

  const share = pass.total ? Math.round((pass.seen / pass.total) * 100) : 0;
  return (
    <Page
      title={tx('جواز المعرض', 'Gallery passport')}
      lead={tx(
        'كل لوحة تفتحها تترك ختمًا هنا. الجواز محفوظ على جهازك وحده، ولا يُرسل إلى أي مكان.',
        'Every plaque you open leaves a stamp here. The passport is kept on this device only and is sent nowhere.'
      )}
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between gap-4">
            <p className="font-display text-6xl leading-none text-nile" dir="ltr">
              {pass.seen} <span className="text-2xl text-nile/65">/ {pass.total}</span>
            </p>
            <p className="text-sm font-bold text-nile/75">{tx(`${share}% من المعرض`, `${share}% of the gallery`)}</p>
          </div>
          <div className="mt-3 h-2 bg-nile/[0.07]" role="progressbar" aria-valuemin={0} aria-valuemax={pass.total} aria-valuenow={pass.seen} aria-label={tx('اللوحات المقروءة', 'Plaques read')}>
            <div className="h-full origin-[left] bg-gold transition-transform duration-700 ease-out rtl:origin-[right]" style={{ transform: `scaleX(${pass.seen / pass.total})` }} />
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-4">
            {pass.byPillar.map((p) => (
              <div key={p.key} className="border-s-2 border-gold ps-3">
                <dt className="text-xs font-bold text-nile/75">{t(PILLARS[p.key])}</dt>
                <dd className="mt-1 text-lg font-extrabold tabular-nums text-nile" dir="ltr">
                  {p.read} / {p.total}
                </dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 font-display text-2xl text-nile">{tx('الأختام', 'Stamps')}</h2>
          {pass.seen === 0 && (
            <p className="mt-2 text-sm leading-relaxed text-nile/75">
              {tx('لا أختام بعد. افتح أي لوحة لتحصل على أول ختم.', 'No stamps yet. Open any plaque to earn the first one.')}{' '}
              <button onClick={surprise} className="font-bold text-link hover:underline">
                {tx('افتح لوحة الآن', 'Open a plaque now')}
              </button>
            </p>
          )}
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ACHIEVEMENTS.map((a) => {
              const done = pass.seenIds.includes(a.id);
              return (
                <li key={a.id}>
                  <button
                    onClick={() => openItem(a)}
                    className={`flex h-full w-full items-start gap-2 rounded-sm border p-2.5 text-start text-xs font-semibold leading-snug transition-colors duration-200 ${
                      done ? 'border-gold bg-gold-soft text-nile' : 'border-dashed border-nile/30 bg-white text-nile/65 hover:border-nile/45 hover:text-nile'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${done ? 'border-gold-dark bg-gold-dark text-white' : 'border-nile/30'}`}
                      aria-hidden="true"
                    >
                      {done && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span>
                      {t(a.title)}
                      <span className="sr-only">{done ? tx(' (مختومة)', ' (stamped)') : tx(' (لم تُقرأ)', ' (not read)')}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {pass.seen > 0 && (
            <button onClick={reset} className="mt-6 text-xs font-bold text-nile/65 underline underline-offset-4 hover:text-nile">
              {tx('امسح الأختام وابدأ من جديد', 'Clear the stamps and start again')}
            </button>
          )}
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl text-nile">
            {tx('الأوسمة', 'Badges')}{' '}
            <span className="font-sans text-sm font-bold text-nile/65" dir="ltr">
              {pass.earned.length} / {BADGES.length}
            </span>
          </h2>
          <ul className="mt-4 divide-y divide-hairline overflow-hidden rounded-3xl bg-white">
            {BADGES.map((b) => {
              const got = pass.earned.includes(b);
              return (
                <li key={b.key} className="flex items-center gap-3 p-3">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${got ? 'bg-gold text-vault' : 'bg-nile/[0.06] text-nile/65'}`}
                    aria-hidden="true"
                  >
                    {got ? <Award className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm font-extrabold ${got ? 'text-nile' : 'text-nile/75'}`}>{t(b)}</span>
                    <span className="block text-xs text-nile/65">
                      {got ? tx('نلته', 'Earned') : tx('للحصول عليه:', 'To earn it:')} {got ? '' : t(b.hint)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>

          <h2 className="mt-10 font-display text-2xl text-nile">{tx('شهادة باسمك', 'A certificate in your name')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-nile/75">
            {tx(
              'شهادة رمزية تذكر ما قرأته فعلًا حتى الآن. تُرسم على جهازك، واسمك لا يغادره.',
              'A keepsake that states what you have actually read so far. It is drawn on this device, and the name never leaves it.'
            )}
          </p>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              certificate();
            }}
          >
            <label className="min-w-0 flex-1">
              <span className="sr-only">{tx('الاسم على الشهادة', 'Name on the certificate')}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 50))}
                placeholder={tx('اكتب اسمك', 'Enter a name')}
                dir="auto"
                className="w-full rounded-sm border border-nile/50 bg-white px-3.5 py-3 text-sm text-nile placeholder:text-nile/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
              />
            </label>
            <button
              type="submit"
              disabled={!name.trim()}
              className="shrink-0 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent-hover disabled:opacity-50"
            >
              {tx('أنشئ الشهادة', 'Create certificate')}
            </button>
          </form>
          <div className={`mt-4 overflow-hidden border border-gold/50 ${drawn ? '' : 'hidden'}`}>
            <canvas ref={canvas} className="block h-auto w-full" role="img" aria-label={tx(`شهادة استكشاف باسم ${name}`, `Certificate of exploration for ${name}`)} />
          </div>
          {drawn && (
            <button
              onClick={save}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-white px-5 py-3 text-sm font-bold text-nile transition-colors duration-200 hover:border-nile/45"
            >
              <Download className="h-4 w-4 text-nile/65" aria-hidden="true" />
              {tx('نزّل الشهادة', 'Download certificate')}
            </button>
          )}
        </div>
      </div>
    </Page>
  );
}
