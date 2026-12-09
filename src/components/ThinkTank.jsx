import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Send, Star, Trash2 } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { SECTORS } from '../data/sectors.js';
import { useLang } from '../i18n.js';

const KEY = 'athar-ideas-v1';
const STAR_KEY = 'athar-idea-stars-v1';
const LIMITS = { name: 60, city: 60, title: 90, text: 400, link: 200 };

// Example ideas so the board is never empty. Written for this site and labelled as samples.
const SAMPLE_IDEAS = [
  {
    id: 'idea-sample-1',
    sample: true,
    sector: 'energy',
    related: 'benban',
    name: { ar: 'عمر حسن', en: 'Omar Hassan' },
    city: { ar: 'جدة', en: 'Jeddah' },
    title: { ar: 'سطح مدرستي محطة شمسية', en: 'My school roof is a solar station' },
    problem: {
      ar: 'أسطح آلاف المدارس فارغة تحت شمس قوية، وفواتير الكهرباء تأخذ من ميزانية التعليم.',
      en: 'Thousands of school roofs sit empty under strong sun while electricity bills eat into education budgets.',
    },
    solution: {
      ar: 'ألواح شمسية على سطح كل مدرسة يركّبها ويصونها طلاب التعليم الفني تحت إشراف مهندسين، ولوحة في الفناء تعرض الإنتاج اليومي.',
      en: 'Solar panels on every school roof, installed and maintained by technical-school students under engineers’ supervision, with a courtyard display of daily output.',
    },
    impact: {
      ar: 'فاتورة أقل للمدرسة، وتدريب عملي للطلاب على مهنة مطلوبة.',
      en: 'A lower bill for the school and hands-on training for students in a trade that is in demand.',
    },
    step: {
      ar: 'تجربة في مدرسة واحدة وقياس الإنتاج لفصل دراسي كامل.',
      en: 'A pilot in one school, measuring output for a full term.',
    },
  },
  {
    id: 'idea-sample-2',
    sample: true,
    sector: 'culture',
    related: 'gem',
    name: { ar: 'ليلى إبراهيم', en: 'Laila Ibrahim' },
    city: { ar: 'جدة', en: 'Jeddah' },
    title: { ar: 'جولة متحفية بالعربية لأطفال المصريين في الخارج', en: 'A museum tour in Arabic for Egyptian children abroad' },
    problem: {
      ar: 'أطفال المصريين في الخارج لا يزورون المتاحف المصرية إلا نادرًا، فتضعف صلتهم بتاريخهم.',
      en: 'Egyptian children abroad rarely get to visit Egypt’s museums, so their link to their history weakens.',
    },
    solution: {
      ar: 'جولة افتراضية قصيرة كل أسبوع يقدمها شباب متطوعون، قطعة أثرية واحدة في كل حلقة مع نشاط يصنعه الطفل في البيت.',
      en: 'A short weekly virtual tour led by young volunteers: one artefact per episode, with an activity the child makes at home.',
    },
    impact: {
      ar: 'طفل يعرف حضارته ويحكيها لأصدقائه بلغته.',
      en: 'A child who knows their civilisation and can tell its story to friends.',
    },
    step: {
      ar: 'تسجيل ثلاث حلقات تجريبية وعرضها على مدرسة مصرية واحدة في جدة.',
      en: 'Record three pilot episodes and show them to one Egyptian school in Jeddah.',
    },
  },
  {
    id: 'idea-sample-3',
    sample: true,
    sector: 'human',
    related: 'hayah-karima',
    name: { ar: 'كريم عادل', en: 'Karim Adel' },
    city: { ar: 'جدة', en: 'Jeddah' },
    title: { ar: 'ساعة مهارة لكل قرية', en: 'One skills hour for every village' },
    problem: {
      ar: 'شباب في قرى كثيرة لا يجدون من يعلّمهم البرمجة أو اللغات قرب بيوتهم.',
      en: 'Young people in many villages have nobody nearby to teach them coding or languages.',
    },
    solution: {
      ar: 'منصة تربط طلاب الجامعات والمصريين في الخارج بمراكز الشباب في القرى، كل متطوع يعطي ساعة واحدة أسبوعيًا عبر الإنترنت.',
      en: 'A platform linking university students and Egyptians abroad with village youth centres: each volunteer gives one online hour a week.',
    },
    impact: {
      ar: 'مهارة جديدة لشاب في قريته دون أن يسافر.',
      en: 'A new skill for a young person without leaving their village.',
    },
    step: {
      ar: 'خمسة متطوعين وقرية واحدة لمدة شهرين.',
      en: 'Five volunteers and one village for two months.',
    },
  },
];

function load(key, fallback) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    return raw ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the board still works for this visit */
  }
}

function IdeaCard({ idea, starred, onStar, onDelete, onOpen, fresh }) {
  const { t, tx } = useLang();
  const [copied, setCopied] = useState(false);
  const related = ACHIEVEMENTS.find((a) => a.id === idea.related);
  const parts = [
    [tx('المشكلة', 'The problem'), t(idea.problem)],
    [tx('الحل', 'The solution'), t(idea.solution)],
    [tx('الأثر المتوقع', 'Expected impact'), t(idea.impact)],
    [tx('الخطوة الأولى', 'First step'), t(idea.step)],
  ].filter(([, text]) => text);

  // A one-page proposal the author can paste into an email or a document.
  const proposal = [
    `${tx('فكرة', 'Idea')}: ${t(idea.title)}`,
    `${tx('القطاع', 'Sector')}: ${t(SECTORS[idea.sector])}`,
    ...parts.map(([label, text]) => `${label}: ${text}`),
    related ? `${tx('تبني على', 'Builds on')}: ${t(related.title)} (${related.source.url})` : null,
    idea.link ? `${tx('رابط العمل', 'Work link')}: ${idea.link}` : null,
    `${tx('صاحب الفكرة', 'Author')}: ${[t(idea.name), t(idea.city)].filter(Boolean).join(tx('، ', ', '))}`,
    '#أثر_مصر #حلمي_للمستقبل',
  ]
    .filter(Boolean)
    .join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(proposal);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(tx('انسخ المقترح', 'Copy the proposal'), proposal);
    }
  };

  const action =
    'inline-flex items-center gap-1.5 rounded-sm border border-hairline px-3 py-2 text-xs font-bold text-nile transition-colors duration-200 hover:border-gold';

  return (
    <article className={`hairline-card flex flex-col p-5 ${fresh ? 'animate-fade-up ring-1 ring-gold' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold text-gold-dark">{t(SECTORS[idea.sector])}</p>
        {idea.sample && (
          <span className="shrink-0 rounded-sm bg-alabaster px-2 py-0.5 text-[10px] font-bold text-nile/55">{tx('نموذج', 'Sample')}</span>
        )}
      </div>
      <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-nile">{t(idea.title)}</h3>

      <dl className="mt-4 space-y-3 border-s-2 border-gold ps-4">
        {parts.map(([label, text]) => (
          <div key={label}>
            <dt className="text-[11px] font-bold text-nile/55">{label}</dt>
            <dd className="text-sm leading-relaxed text-nile/85">{text}</dd>
          </div>
        ))}
      </dl>

      {(related || idea.link) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
          {related && (
            <button onClick={() => onOpen(related)} className="text-verified underline underline-offset-4 hover:text-nile">
              {tx('تبني على:', 'Builds on:')} {t(related.title)}
            </button>
          )}
          {idea.link && (
            <a href={idea.link} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-nile underline underline-offset-4">
              {tx('رابط العمل', 'Work link')}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
        <p className="text-xs font-semibold text-nile/60">
          {[t(idea.name), t(idea.city)].filter(Boolean).join(tx('، ', ', '))}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onStar} className={action} aria-pressed={starred}>
            <Star className={`h-3.5 w-3.5 ${starred ? 'fill-gold text-gold' : 'text-gold-dark'}`} aria-hidden="true" />
            {starred ? tx('أعجبتني', 'Starred') : tx('تعجبني', 'Star')}
          </button>
          <button onClick={copy} className={action}>
            {copied ? <Check className="h-3.5 w-3.5 text-verified" /> : <Copy className="h-3.5 w-3.5 text-gold-dark" />}
            {copied ? tx('تم النسخ', 'Copied') : tx('انسخ المقترح', 'Copy proposal')}
          </button>
          {onDelete && (
            <button onClick={onDelete} className={action} aria-label={tx('احذف فكرتي', 'Delete my idea')}>
              <Trash2 className="h-3.5 w-3.5 text-nile/55" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

const EMPTY = { name: '', city: '', title: '', sector: '', related: '', problem: '', solution: '', impact: '', step: '', link: '' };

export default function ThinkTank({ onOpen, onHall }) {
  const { t, tx } = useLang();
  const [ideas, setIdeas] = useState(() => {
    const raw = load(KEY, []);
    return Array.isArray(raw) ? raw.filter((i) => i && typeof i.title === 'string' && SECTORS[i.sector]) : [];
  });
  const [stars, setStars] = useState(() => {
    const raw = load(STAR_KEY, []);
    return Array.isArray(raw) ? raw : [];
  });
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [freshId, setFreshId] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => save(KEY, ideas), [ideas]);
  useEffect(() => save(STAR_KEY, stars), [stars]);

  const all = useMemo(() => [...ideas, ...SAMPLE_IDEAS], [ideas]);
  const used = useMemo(() => Object.keys(SECTORS).filter((s) => all.some((i) => i.sector === s)), [all]);
  const shown = filter === 'all' ? all : all.filter((i) => i.sector === filter);
  const projects = useMemo(
    () => ACHIEVEMENTS.filter((a) => !form.sector || a.sector === form.sector),
    [form.sector]
  );

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const v = Object.fromEntries(Object.entries(form).map(([k, val]) => [k, val.trim()]));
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
    const idea = {
      id: `idea-${Date.now()}`,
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
      date: new Date().toISOString().slice(0, 10),
    };
    setIdeas((list) => [idea, ...list]);
    setFreshId(idea.id);
    setFilter('all');
    setForm(EMPTY);
    setError('');
  };

  const field =
    'w-full rounded-sm border border-hairline bg-white px-3.5 py-2.5 text-sm text-nile placeholder:text-nile/35 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25';
  const label = 'mb-1.5 block text-xs font-bold text-nile/70';
  const chip = (on) =>
    `shrink-0 rounded-sm border px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${
      on ? 'border-nile bg-nile text-white' : 'border-hairline bg-white text-nile hover:border-gold'
    }`;

  const steps = [
    tx('اختر قطاعًا يهمّك، وإن شئت مشروعًا قوميًا تبني عليه.', 'Pick a sector you care about and, if you like, a national project to build on.'),
    tx('صف المشكلة، ثم حلّك، ثم من يستفيد.', 'Describe the problem, then your solution, then who benefits.'),
    tx('انسخ مقترحك الجاهز وشاركه مع معلمك أو أسرتك أو جهة تدعم الشباب.', 'Copy your finished proposal and share it with your teacher, family or a body that supports youth.'),
  ];

  return (
    <section id="thinktank" className="border-t border-hairline bg-white/40 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-4xl leading-tight text-nile sm:text-5xl">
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
              className="mt-4 text-sm font-bold text-nile underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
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
          <form onSubmit={submit} className="hairline-card h-fit p-6 lg:sticky lg:top-24 lg:col-span-5" noValidate>
            <h3 className="text-lg font-extrabold text-nile">{tx('ضع فكرتك', 'Add your idea')}</h3>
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
                <select className={field} value={form.sector} onChange={(e) => setForm((f) => ({ ...f, sector: e.target.value, related: '' }))}>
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
                    <span className="font-semibold text-nile/40" dir="ltr">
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
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-nile px-5 py-3.5 text-base font-bold text-white transition-colors duration-200 hover:bg-nile-700"
            >
              {tx('أضف الفكرة إلى المختبر', 'Add the idea to the lab')}
              <Send className="h-4 w-4 text-gold" aria-hidden="true" />
            </button>
            <p className="mt-3 text-[11px] leading-relaxed text-nile/55">
              {tx(
                'تُحفظ فكرتك على جهازك فقط ولا تُرسل إلى أي خادم. استخدم «انسخ المقترح» لمشاركتها.',
                'Your idea is saved on this device only and is never sent to a server. Use “Copy proposal” to share it.'
              )}
            </p>
          </form>

          <div className="lg:col-span-7">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label={tx('تصفية الأفكار حسب القطاع', 'Filter ideas by sector')}>
              <button className={chip(filter === 'all')} onClick={() => setFilter('all')} aria-pressed={filter === 'all'}>
                {tx(`كل الأفكار (${all.length})`, `All ideas (${all.length})`)}
              </button>
              {used.map((s) => (
                <button key={s} className={chip(filter === s)} onClick={() => setFilter(s)} aria-pressed={filter === s}>
                  {t(SECTORS[s])}
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-5">
              {shown.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  fresh={idea.id === freshId}
                  starred={stars.includes(idea.id)}
                  onStar={() => setStars((list) => (list.includes(idea.id) ? list.filter((x) => x !== idea.id) : [...list, idea.id]))}
                  onDelete={idea.sample ? null : () => setIdeas((list) => list.filter((x) => x.id !== idea.id))}
                  onOpen={onOpen}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
