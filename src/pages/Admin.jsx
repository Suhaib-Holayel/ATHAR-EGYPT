import { useEffect, useState } from 'react';
import { Award, Check, Download, EyeOff, X } from 'lucide-react';
import { useApp } from '../app.js';
import Page from '../components/Page.jsx';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { SECTORS } from '../data/sectors.js';
import { HAS_DB, dbError, useAdmin } from '../db.jsx';
import { useLang } from '../i18n.js';
import { downloadText } from '../share.js';

const btn = 'chip inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-bold transition-colors duration-200';

// Moderation: nothing a visitor writes becomes public until the owner approves it here.
function Desk({ passphrase, onWrong }) {
  const { t, tx } = useLang();
  const { toast } = useApp();
  const admin = useAdmin(passphrase);
  const q = admin.queue;
  // A wrong passphrase comes back as null: return to the form.
  useEffect(() => {
    if (passphrase && q === null) onWrong();
  }, [passphrase, q, onWrong]);

  if (admin.ready === false)
    return (
      <div className="max-w-2xl border-s-2 border-gold ps-4 text-sm leading-loose text-nile/85">
        <p className="font-bold text-nile">{tx('لم تُضبط كلمة مرور المشرف بعد.', 'No moderator passphrase has been set yet.')}</p>
        <p className="mt-2">
          {tx(
            'صاحب الموقع يضبطها بنفسه من لوحة تحكم Convex: Settings ثم Environment Variables، باسم ADMIN_KEY وقيمة من 12 حرفًا على الأقل. إلى أن تُضبط، تبقى هذه الصفحة مغلقة أمام الجميع، وتبقى مشاركات الزوار بانتظار المراجعة.',
            'The site owner sets it in the Convex dashboard: Settings, then Environment Variables, with the name ADMIN_KEY and a value of at least 12 characters. Until it is set, this page stays closed to everyone and visitors’ entries keep waiting for review.'
          )}
        </p>
      </div>
    );
  if (!passphrase || q === null) return null;
  if (q === undefined || admin.ready === undefined) return <p className="text-sm font-semibold text-nile/75">{tx('جارٍ التحميل…', 'Loading…')}</p>;

  const run = (promise, done) =>
    promise.then(() => done && toast(done)).catch((err) => toast({ ar: dbError(err, (ar) => ar), en: dbError(err, (_, en) => en) }));
  const project = (id) => ACHIEVEMENTS.find((a) => a.id === id);
  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['kind', 'status', 'name', 'city', 'title_or_dream', 'sector', 'problem', 'solution', 'impact', 'first_step', 'link', 'stars'],
      ...[...q.pendingIdeas, ...q.liveIdeas].map((i) => ['idea', i.status, i.name, i.city, i.title, i.sector, i.problem, i.solution, i.impact, i.step, i.link, i.stars]),
      ...[...q.pendingVisions, ...q.liveVisions].map((v) => ['dream', v.status, v.name, v.city, v.dream, '', '', '', '', '', '', '']),
    ];
    downloadText(rows.map((r) => r.map(cell).join(',')).join('\r\n'), 'athar-submissions.csv', 'text/csv');
  };

  const idea = (i, live) => (
    <li key={i._id} className="p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-base font-extrabold text-nile" dir="auto">
          {i.title}
        </p>
        <p className="text-xs text-nile/65" dir="auto">
          {[i.name, i.city].filter(Boolean).join(' · ')} · {t(SECTORS[i.sector])}
        </p>
      </div>
      {[i.problem, i.solution, i.impact, i.step].filter(Boolean).map((text) => (
        <p key={text} className="mt-2 whitespace-pre-line text-sm leading-relaxed text-nile/85" dir="auto">
          {text}
        </p>
      ))}
      {(i.link || i.related) && (
        <p className="mt-2 break-all text-xs text-nile/75" dir="ltr">
          {i.link} {project(i.related) ? `· ${project(i.related).title.en}` : ''}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!live && (
          <button onClick={() => run(admin.decide('ideas', i._id, 'approved'), { ar: 'نُشرت الفكرة.', en: 'Idea published.' })} className={`${btn} border-accent bg-accent text-white hover:bg-accent-hover`}>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('انشر', 'Publish')}
          </button>
        )}
        {!live && (
          <button onClick={() => run(admin.decide('ideas', i._id, 'rejected'), { ar: 'رُفضت الفكرة.', en: 'Idea declined.' })} className={`${btn} border-hairline bg-white text-nile hover:border-red-700`}>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('ارفض', 'Decline')}
          </button>
        )}
        {live && (
          <button onClick={() => run(admin.feature(i._id, !i.featured))} aria-pressed={i.featured} className={`${btn} ${i.featured ? 'border-gold bg-gold-soft text-nile' : 'border-hairline bg-white text-nile hover:border-nile/45'}`}>
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            {i.featured ? tx('أزل التمييز', 'Remove pick') : tx('ميّزها', 'Mark as pick')}
          </button>
        )}
        {live && (
          <button onClick={() => run(admin.decide('ideas', i._id, 'pending'), { ar: 'أُخفيت الفكرة وعادت للمراجعة.', en: 'Idea hidden and returned to review.' })} className={`${btn} border-hairline bg-white text-nile hover:border-nile/45`}>
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('أخفِها', 'Hide')}
          </button>
        )}
      </div>
    </li>
  );
  const vision = (v, live) => (
    <li key={v._id} className="p-4">
      <p className="whitespace-pre-line text-sm leading-relaxed text-nile/85" dir="auto">
        {v.dream}
      </p>
      <p className="mt-1 text-xs text-nile/65" dir="auto">
        {[v.name, v.city].filter(Boolean).join(' · ')}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {!live && (
          <>
            <button onClick={() => run(admin.decide('visions', v._id, 'approved'), { ar: 'نُشرت البطاقة.', en: 'Card published.' })} className={`${btn} border-accent bg-accent text-white hover:bg-accent-hover`}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('انشر', 'Publish')}
            </button>
            <button onClick={() => run(admin.decide('visions', v._id, 'rejected'), { ar: 'رُفضت البطاقة.', en: 'Card declined.' })} className={`${btn} border-hairline bg-white text-nile hover:border-red-700`}>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('ارفض', 'Decline')}
            </button>
          </>
        )}
        {live && (
          <button onClick={() => run(admin.decide('visions', v._id, 'pending'), { ar: 'أُخفيت البطاقة وعادت للمراجعة.', en: 'Card hidden and returned to review.' })} className={`${btn} border-hairline bg-white text-nile hover:border-nile/45`}>
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('أخفِها', 'Hide')}
          </button>
        )}
      </div>
    </li>
  );

  const block = (title, count, children) => (
    <section key={title}>
      <h2 className="font-display text-2xl text-nile">
        {title} <span className="font-sans text-sm font-bold text-nile/65">{count}</span>
      </h2>
      {count ? <ul className="mt-3 divide-y divide-hairline overflow-hidden rounded-3xl bg-white">{children}</ul> : <p className="mt-2 text-sm text-nile/75">{tx('لا شيء هنا.', 'Nothing here.')}</p>}
    </section>
  );

  return (
    <div className="space-y-10">
      <button onClick={exportCsv} className={`${btn} border-hairline bg-white text-nile hover:border-nile/45`}>
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        {tx('نزّل كل المشاركات ملف CSV', 'Download every entry as CSV')}
      </button>
      {block(tx('أفكار بانتظار المراجعة', 'Ideas awaiting review'), q.pendingIdeas.length, q.pendingIdeas.map((i) => idea(i, false)))}
      {block(tx('أحلام بانتظار المراجعة', 'Dreams awaiting review'), q.pendingVisions.length, q.pendingVisions.map((v) => vision(v, false)))}
      {block(
        tx('تصحيحات واقتراحات', 'Corrections and suggestions'),
        q.feedback.length,
        q.feedback.map((f) => (
          <li key={f._id} className="p-4">
            <p className="text-xs font-bold text-gold-dark">
              {f.kind} {project(f.projectId) ? `· ${t(project(f.projectId).title)}` : ''}
            </p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-nile/85" dir="auto">
              {f.message}
            </p>
            {f.contact && (
              <p className="mt-1 text-xs text-nile/65" dir="auto">
                {f.contact}
              </p>
            )}
            <button onClick={() => run(admin.handled(f._id))} className={`${btn} mt-3 border-hairline bg-white text-nile hover:border-nile/45`}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('تمت المعالجة', 'Mark as handled')}
            </button>
          </li>
        ))
      )}
      {block(tx('أفكار منشورة', 'Published ideas'), q.liveIdeas.length, q.liveIdeas.map((i) => idea(i, true)))}
      {block(tx('أحلام منشورة', 'Published dreams'), q.liveVisions.length, q.liveVisions.map((v) => vision(v, true)))}
    </div>
  );
}

// Shows the passphrase form only once a passphrase exists; otherwise explains how the owner sets one.
function Gate({ children }) {
  const { tx } = useLang();
  const { ready } = useAdmin('');
  if (ready === undefined) return <p className="text-sm font-semibold text-nile/75">{tx('جارٍ التحميل…', 'Loading…')}</p>;
  if (ready) return children;
  return (
    <div className="max-w-2xl border-s-2 border-gold ps-4 text-sm leading-loose text-nile/85">
      <p className="font-bold text-nile">{tx('لم تُضبط كلمة مرور المشرف بعد.', 'No moderator passphrase has been set yet.')}</p>
      <p className="mt-2">
        {tx(
          'صاحب الموقع يضبطها بنفسه من لوحة تحكم Convex: Settings ثم Environment Variables، باسم ADMIN_KEY وقيمة من 12 حرفًا على الأقل. إلى أن تُضبط، تبقى هذه الصفحة مغلقة أمام الجميع، وتبقى مشاركات الزوار بانتظار المراجعة.',
          'The site owner sets it in the Convex dashboard: Settings, then Environment Variables, with the name ADMIN_KEY and a value of at least 12 characters. Until it is set, this page stays closed to everyone and visitors’ entries keep waiting for review.'
        )}
      </p>
    </div>
  );
}

export default function Admin() {
  const { tx } = useLang();
  const [typed, setTyped] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [wrong, setWrong] = useState(false);

  return (
    <Page
      title={tx('صفحة المشرف', 'Moderator page')}
      lead={tx(
        'هنا يراجع صاحب الموقع أفكار الزوار وأحلامهم قبل أن تظهر للجميع.',
        'Here the site owner reviews visitors’ ideas and dreams before anyone else can see them.'
      )}
    >
      {!HAS_DB ? (
        <p className="max-w-2xl text-sm leading-relaxed text-nile/85">
          {tx('قاعدة البيانات المشتركة غير مفعّلة في هذه النسخة من الموقع، فلا توجد مشاركات للمراجعة.', 'The shared database is not switched on in this copy of the site, so there is nothing to review.')}
        </p>
      ) : passphrase ? (
        <Desk
          passphrase={passphrase}
          onWrong={() => {
            setPassphrase('');
            setWrong(true);
          }}
        />
      ) : (
        <Gate>
          <form
            className="flex max-w-md gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setWrong(false);
              setPassphrase(typed);
              setTyped('');
            }}
          >
            <label className="min-w-0 flex-1">
              <span className="mb-1.5 block text-xs font-bold text-nile/75">{tx('كلمة مرور المشرف', 'Moderator passphrase')}</span>
              <input
                type="password"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                dir="ltr"
                className="w-full rounded-sm border border-nile/50 bg-white px-3.5 py-3 text-sm text-nile focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
              />
            </label>
            <button type="submit" disabled={typed.length < 12} className="shrink-0 self-end rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent-hover disabled:opacity-50">
              {tx('ادخل', 'Enter')}
            </button>
          </form>
          {wrong && (
            <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
              {tx('كلمة المرور غير صحيحة. تأكد من القيمة المضبوطة في Convex.', 'That passphrase is not correct. Check the value set in Convex.')}
            </p>
          )}
        </Gate>
      )}
    </Page>
  );
}
