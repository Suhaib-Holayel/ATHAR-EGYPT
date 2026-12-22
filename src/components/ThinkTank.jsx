import { useMemo, useState } from 'react';
import { Award, Check, Clock, Copy, Download, ExternalLink, MessageCircle, Search, Send, Star, Trash2 } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { SAMPLE_IDEAS } from '../data/samples.js';
import { SECTORS } from '../data/sectors.js';
import { HAS_DB, dbError, useIdeas, useSampleStars } from '../db.jsx';
import { useLang } from '../i18n.js';
import { copyText, downloadText, waLink } from '../share.js';
import { BLANK, K, setStored, useStored } from '../store.js';
import { norm, num } from '../text.js';

const LIMITS = { name: 60, city: 60, title: 90, text: 400, link: 200 };
const EMPTY = Object.freeze({ name: '', city: '', title: '', sector: '', related: '', problem: '', solution: '', impact: '', step: '', link: '' });

function IdeaCard({ idea, onStar, onDelete, onOpen, fresh }) {
  const { t, tx } = useLang();
  const { toast } = useApp();
  const [copied, setCopied] = useState(false);
  const related = ACHIEVEMENTS.find((a) => a.id === idea.related);
  const parts = [
    [tx('المشكلة', 'The problem'), t(idea.problem)],
    [tx('الحل', 'The solution'), t(idea.solution)],
    [tx('الأثر المتوقع', 'Expected impact'), t(idea.impact)],
    [tx('الخطوة الأولى', 'First step'), t(idea.step)],
  ].filter(([, text]) => text);
  const author = [t(idea.name), t(idea.city)].filter(Boolean).join(tx('، ', ', '));

  // A one-page proposal the author can paste into an email or a document.
  const proposal = [
    `${tx('فكرة', 'Idea')}: ${t(idea.title)}`,
    `${tx('القطاع', 'Sector')}: ${t(SECTORS[idea.sector])}`,
    ...parts.map(([label, text]) => `${label}: ${text}`),
    related ? `${tx('تبني على', 'Builds on')}: ${t(related.title)} (${related.source.url})` : null,
    idea.link ? `${tx('رابط العمل', 'Work link')}: ${idea.link}` : null,
    `${tx('صاحب الفكرة', 'Author')}: ${author}`,
    '#أثر_مصر #حلمي_للمستقبل',
  ]
    .filter(Boolean)
    .join('\n');

  const copy = async () => {
    if (await copyText(proposal)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };
  const save = () => {
    downloadText(proposal, `athar-idea-${String(idea.id).slice(-6)}.txt`);
    toast({ ar: 'حُفظ المقترح ملفًا نصيًا.', en: 'The proposal was saved as a text file.' });
  };

  const action =
    'chip inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-2 text-xs font-bold text-nile transition-colors duration-200 hover:border-nile/45';

  return (
    <article className={`hairline-card flex flex-col p-5 ${fresh ? 'animate-fade-up ring-1 ring-gold' : ''} ${idea.featured ? 'ring-1 ring-gold' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="me-auto text-xs font-bold text-gold-dark">{t(SECTORS[idea.sector])}</p>
        {idea.featured && (
          <span className="inline-flex items-center gap-1 rounded-sm bg-gold-soft px-2 py-0.5 text-[0.6875rem] font-bold text-gold-dark">
            <Award className="h-3 w-3" aria-hidden="true" />
            {tx('اختيار المشرف', 'Editor’s pick')}
          </span>
        )}
        {idea.pending && (
          <span className="inline-flex items-center gap-1 rounded-sm bg-nile/5 px-2 py-0.5 text-[0.6875rem] font-bold text-nile/70">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {idea.rejected ? tx('لم تُنشر', 'Not published') : tx('بانتظار المراجعة، تظهر لك وحدك', 'Awaiting review, visible only to you')}
          </span>
        )}
        {idea.sample && <span className="rounded-sm bg-alabaster px-2 py-0.5 text-[0.6875rem] font-bold text-nile/65">{tx('نموذج', 'Sample')}</span>}
      </div>
      <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-nile" dir="auto">
        {t(idea.title)}
      </h3>

      <dl className="mt-4 space-y-3 border-s-2 border-gold ps-4">
        {parts.map(([label, text]) => (
          <div key={label}>
            <dt className="text-[0.6875rem] font-bold text-nile/65">{label}</dt>
            <dd className="whitespace-pre-line text-sm leading-relaxed text-nile/85" dir="auto">
              {text}
            </dd>
          </div>
        ))}
      </dl>

      {(related || idea.link) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
          {related && (
            <button onClick={() => onOpen(related)} className="text-start text-link hover:underline">
              {tx('تبني على:', 'Builds on:')} {t(related.title)}
            </button>
          )}
          {idea.link && (
            <a href={idea.link} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex items-center gap-1 text-nile underline underline-offset-4">
              {tx('رابط العمل', 'Work link')}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
        <p className="text-xs font-semibold text-nile/65" dir="auto">
          {author}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {!idea.pending && (
            <button onClick={onStar} className={action} aria-pressed={idea.starred}>
              <Star className={`h-3.5 w-3.5 ${idea.starred ? 'fill-gold text-gold' : 'text-gold-dark'}`} aria-hidden="true" />
              {idea.starred ? tx('أعجبتني', 'Starred') : tx('تعجبني', 'Star')}
              {idea.stars > 0 && !idea.sample && <span className="tabular-nums text-nile/65">{num(idea.stars)}</span>}
            </button>
          )}
          <button onClick={copy} className={action}>
            {copied ? <Check className="h-3.5 w-3.5 text-verified" /> : <Copy className="h-3.5 w-3.5 text-nile/65" />}
            {copied ? tx('تم النسخ', 'Copied') : tx('انسخ المقترح', 'Copy proposal')}
          </button>
          <button onClick={save} className={action} aria-label={tx('نزّل المقترح ملفًا', 'Download the proposal as a file')}>
            <Download className="h-3.5 w-3.5 text-nile/65" />
          </button>
          <a href={waLink(proposal)} target="_blank" rel="noopener noreferrer" className={action} aria-label={tx('شارك عبر واتساب', 'Share on WhatsApp')}>
            <MessageCircle className="h-3.5 w-3.5 text-nile/65" />
          </a>
          {onDelete && (
            <button onClick={onDelete} className={action} aria-label={tx('احذف فكرتي', 'Delete my idea')}>
              <Trash2 className="h-3.5 w-3.5 text-nile/65" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ThinkTank({ onOpen, onHall }) {
  const { t, tx } = useLang();
  const { toast } = useApp();
  const { ideas, submit, remove, star } = useIdeas();
  const [sampleStars, starSample] = useSampleStars();
  // The form is a draft kept in the browser, so a half-written idea survives a closed tab.
  const [form, setForm] = useStored(K.draft, EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [freshId, setFreshId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('new');
  const [find, setFind] = useState('');

  const all = useMemo(
    () => [...(ideas || []), ...SAMPLE_IDEAS.map((s) => ({ ...s, starred: sampleStars.includes(s.id), stars: 0, at: 0 }))],
    [ideas, sampleStars]
  );
  const used = useMemo(() => Object.keys(SECTORS).filter((s) => all.some((i) => i.sector === s)), [all]);
  const shown = useMemo(() => {
    const words = norm(find).split(/\s+/).filter(Boolean);
    const list = all.filter(
      (i) =>
        (filter === 'all' || i.sector === filter) &&
        words.every((w) => norm([t(i.title), t(i.problem), t(i.solution), t(i.name)].join(' ')).includes(w))
    );
    // A visitor's own waiting ideas stay on top, then editor's picks, then the chosen order.
    const rank = (i) => (i.pending ? 2 : i.featured ? 1 : 0);
    return [...list].sort((a, b) => rank(b) - rank(a) || (sort === 'stars' ? b.stars - a.stars : 0) || b.at - a.at);
  }, [all, filter, find, sort, t]);
  const projects = useMemo(() => ACHIEVEMENTS.filter((a) => !form.sector || a.sector === form.sector), [form.sector]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const dirty = Object.values(form).some(Boolean);
  const say = (err) => toast({ ar: dbError(err, (ar) => ar), en: dbError(err, (_, en) => en) });

  const send = async (e) => {
    e.preventDefault();
    const v = Object.fromEntries(Object.entries(form).map(([k, val]) => [k, String(val).trim()]));
    if (!v.name || v.title.length < 4 || !v.sector || v.problem.length < 15 || v.solution.length < 15) {
      setError(
        tx(
          'اكتب اسمك وعنوان الفكرة واختر القطاع، ثم صف المشكلة والحل في 15 حرفًا على الأقل لكل منهما.',
          'Add your name, an idea title and a sector, then describe the problem and the solution in at least 15 characters each.'
        )
      );
      return;
    }
    if (v.link && !/^https:\/\/\S+$/.test(v.link)) {
      setError(tx('رابط العمل يجب أن يبدأ بـ https://', 'The work link must start with https://'));
      return;
    }
    setBusy(true);
    try {
      const id = await submit({
        name: v.name.slice(0, LIMITS.name),
        city: v.city.slice(0, LIMITS.city),
        title: v.title.slice(0, LIMITS.title),
        sector: v.sector,
        related: v.related,
        problem: v.problem.slice(0, LIMITS.text),
        solution: v.solution.slice(0, LIMITS.text),
        impact: v.impact.slice(0, LIMITS.text),
        step: v.step.slice(0, LIMITS.text),
        link: v.link.slice(0, LIMITS.link),
      });
      setFreshId(id);
      setFilter('all');
      setFind('');
      setForm(EMPTY);
      setError('');
      setStored(K.acts, (a) => ({ ...a, idea: true }), BLANK);
      toast(
        HAS_DB
          ? { ar: 'أُرسلت فكرتك للمراجعة. ستظهر للجميع بعد قبولها.', en: 'Sent for review. Everyone will see the idea once it is accepted.' }
          : { ar: 'أُضيفت فكرتك إلى المختبر.', en: 'Your idea was added to the lab.' }
      );
    } catch (err) {
      setError(dbError(err, tx));
    } finally {
      setBusy(false);
    }
  };

  const drop = async (idea) => {
    if (!window.confirm(tx('هل تريد حذف فكرتك نهائيًا؟', 'Delete your idea for good?'))) return;
    try {
      await remove(idea.id);
    } catch (err) {
      say(err);
    }
  };
  const toggleStar = (idea) => (idea.sample ? starSample(idea.id) : star(idea.id).catch(say));

  const field =
    'w-full rounded-sm border border-nile/50 bg-white px-3.5 py-2.5 text-sm text-nile placeholder:text-nile/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';
  const label = 'mb-1.5 block text-xs font-bold text-nile/70';
  const chip = (on) =>
    `chip shrink-0 rounded-sm border px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${
      on ? 'border-nile bg-nile text-white' : 'border-hairline bg-white text-nile hover:border-nile/45'
    }`;

  const steps = [
    tx('اختر قطاعًا يهمّك، وإن شئت مشروعًا قوميًا تبني عليه.', 'Pick a sector you care about and, if you like, a national project to build on.'),
    tx('صف المشكلة، ثم حلّك، ثم من يستفيد.', 'Describe the problem, then your solution, then who benefits.'),
    tx('انسخ مقترحك الجاهز وشاركه مع معلمك أو أسرتك أو جهة تدعم الشباب.', 'Copy your finished proposal and share it with your teacher, family or a body that supports youth.'),
  ];

  return (
    <section id="thinktank" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-4xl leading-tight text-nile sm:text-6xl">
              {tx('حلمي للمستقبل: مختبر أفكار الشباب', 'My Dream for the Future: the Youth Think Tank')}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-nile/70">
              {tx(
                'كل مشروع كبير في هذا المعرض بدأ فكرة على ورقة. هنا يضع الشباب أفكارهم وإبداعاتهم في صورة مقترح واضح: مشكلة، وحل، وأثر، وخطوة أولى. فكرة اليوم قد تكون مشروع الغد.',
                'Every major project in this gallery began as an idea on paper. Here young people set out their ideas and creations as a clear proposal: a problem, a solution, an impact and a first step. Today’s idea may be tomorrow’s project.'
              )}
            </p>
            <button
              onClick={() => onHall?.('future')}
              className="mt-4 text-sm font-bold text-link hover:underline"
            >
              {tx('استلهم من قاعة المستقبل في المعرض', 'Get inspired by the Future hall in the gallery')}
            </button>
          </div>
          <ol className="space-y-2 lg:col-span-5">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm leading-relaxed text-nile/75">
                <span className="font-display text-xl leading-none text-gold-dark">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <form onSubmit={send} className="hairline-card h-fit p-6 lg:sticky lg:top-24 lg:col-span-5" noValidate>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold text-nile">{tx('ضع فكرتك', 'Add your idea')}</h3>
              {dirty && (
                <button type="button" onClick={() => setForm(EMPTY)} className="text-xs font-bold text-nile/65 underline underline-offset-4 hover:text-nile">
                  {tx('امسح المسودة', 'Clear draft')}
                </button>
              )}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={label}>{tx('الاسم', 'Name')}</span>
                <input className={field} value={form.name} maxLength={LIMITS.name} onChange={set('name')} placeholder={tx('اسمك', 'Your name')} dir="auto" />
              </label>
              <label className="block">
                <span className={label}>{tx('المدينة (اختياري)', 'City (optional)')}</span>
                <input className={field} value={form.city} maxLength={LIMITS.city} onChange={set('city')} placeholder={tx('جدة', 'Jeddah')} dir="auto" />
              </label>
              <label className="block sm:col-span-2">
                <span className={label}>{tx('عنوان الفكرة', 'Idea title')}</span>
                <input className={field} value={form.title} maxLength={LIMITS.title} onChange={set('title')} placeholder={tx('اسم قصير لفكرتك', 'A short name for your idea')} dir="auto" />
              </label>
              <label className="block">
                <span className={label}>{tx('القطاع', 'Sector')}</span>
                <select className={field} value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value, related: '' })}>
                  <option value="">{tx('اختر القطاع', 'Choose a sector')}</option>
                  {Object.entries(SECTORS).map(([key, s]) => (
                    <option key={key} value={key}>
                      {t(s)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={label}>{tx('تبني على مشروع (اختياري)', 'Builds on a project (optional)')}</span>
                <select className={field} value={form.related} onChange={set('related')}>
                  <option value="">{tx('بدون', 'None')}</option>
                  {projects.map((a) => (
                    <option key={a.id} value={a.id}>
                      {t(a.title)}
                    </option>
                  ))}
                </select>
              </label>
              {[
                ['problem', tx('ما المشكلة؟', 'What is the problem?'), tx('من يعاني منها وأين؟', 'Who faces it, and where?')],
                ['solution', tx('ما حلّك؟', 'What is your solution?'), tx('كيف تعمل فكرتك خطوة بخطوة؟', 'How does your idea work, step by step?')],
                ['impact', tx('من يستفيد؟ (اختياري)', 'Who benefits? (optional)'), tx('ماذا يتغير لو نُفذت؟', 'What changes if it is built?')],
                ['step', tx('الخطوة الأولى (اختياري)', 'First step (optional)'), tx('أصغر تجربة يمكن البدء بها', 'The smallest trial to start with')],
              ].map(([key, title, hint]) => (
                <label key={key} className="block sm:col-span-2">
                  <span className={`${label} flex justify-between`}>
                    {title}
                    <span className="font-semibold text-nile/65" dir="ltr">
                      {form[key].length}/{LIMITS.text}
                    </span>
                  </span>
                  <textarea
                    className={`${field} min-h-[72px] resize-y leading-relaxed`}
                    value={form[key]}
                    maxLength={LIMITS.text}
                    onChange={set(key)}
                    placeholder={hint}
                    dir="auto"
                  />
                </label>
              ))}
              <label className="block sm:col-span-2">
                <span className={label}>{tx('رابط لعملك أو نموذجك (اختياري)', 'Link to your work or prototype (optional)')}</span>
                <input className={field} value={form.link} maxLength={LIMITS.link} onChange={set('link')} placeholder="https://" dir="ltr" inputMode="url" />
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
              {busy ? tx('جارٍ الإرسال…', 'Sending…') : HAS_DB ? tx('أرسل الفكرة للمراجعة', 'Send the idea for review') : tx('أضف الفكرة إلى المختبر', 'Add the idea to the lab')}
              <Send className="h-4 w-4 text-gold" aria-hidden="true" />
            </button>
            <p className="mt-3 text-[0.6875rem] leading-relaxed text-nile/65">
              {HAS_DB
                ? tx(
                    'تُحفظ فكرتك في قاعدة بيانات الموقع وتظهر لكل الزوار بعد مراجعتها. لا تكتب أرقام هواتف أو عناوين أو أي معلومات شخصية.',
                    'Your idea is stored in the site’s database and shown to every visitor once it is reviewed. Do not include phone numbers, addresses or other personal details.'
                  )
                : tx(
                    'في هذه النسخة من الموقع تُحفظ فكرتك على جهازك فقط. استخدم «انسخ المقترح» لمشاركتها.',
                    'In this copy of the site your idea is saved on this device only. Use “Copy proposal” to share it.'
                  )}
            </p>
          </form>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative block min-w-[12rem] flex-1">
                <span className="sr-only">{tx('ابحث في الأفكار', 'Search the ideas')}</span>
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-nile/65" aria-hidden="true" />
                <input
                  type="search"
                  value={find}
                  onChange={(e) => setFind(e.target.value)}
                  placeholder={tx('ابحث في الأفكار…', 'Search the ideas…')}
                  className={`${field} ps-9`}
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-nile/70">
                {tx('الترتيب', 'Order')}
                <select className={`${field} w-auto py-2`} value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="new">{tx('الأحدث', 'Newest')}</option>
                  <option value="stars">{tx('الأكثر إعجابًا', 'Most starred')}</option>
                </select>
              </label>
            </div>
            <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible" role="group" aria-label={tx('تصفية الأفكار حسب القطاع', 'Filter ideas by sector')}>
              <button className={chip(filter === 'all')} onClick={() => setFilter('all')} aria-pressed={filter === 'all'}>
                {tx(`كل الأفكار (${all.length})`, `All ideas (${all.length})`)}
              </button>
              {used.map((s) => (
                <button key={s} className={chip(filter === s)} onClick={() => setFilter(s)} aria-pressed={filter === s}>
                  {t(SECTORS[s])}
                </button>
              ))}
            </div>
            {ideas === undefined && <p className="mt-5 text-sm font-semibold text-nile/65">{tx('جارٍ تحميل أفكار الزوار…', 'Loading visitors’ ideas…')}</p>}
            <div className="mt-5 grid gap-5">
              {shown.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  fresh={idea.id === freshId}
                  onStar={() => toggleStar(idea)}
                  onDelete={idea.mine && !idea.sample ? () => drop(idea) : null}
                  onOpen={onOpen}
                />
              ))}
              {!shown.length && <p className="hairline-card px-6 py-10 text-center text-sm text-nile/65">{tx('لا أفكار مطابقة لبحثك.', 'No ideas match your search.')}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
