import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, RotateCcw, Share2, X } from 'lucide-react';
import { useApp } from '../app.js';
import Page from '../components/Page.jsx';
import { ACHIEVEMENTS, PILLARS } from '../data/achievements.js';
import { layersOpen } from '../hooks.js';
import { useLang } from '../i18n.js';
import { copyText, siteUrl } from '../share.js';
import { BLANK, K, useStored } from '../store.js';

const LENGTH = 10;
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Every question is built from a plaque, so its answer always has an official source behind it.
function buildQuiz(pool, lang) {
  const pick = (v) => (v && typeof v === 'object' ? v[lang] : v);
  const others = (item, text, ok = () => true) => {
    // Wrong answers come from the same sector first: close enough to make the visitor think.
    const near = shuffle(ACHIEVEMENTS.filter((a) => a.id !== item.id && a.sector === item.sector && ok(a)));
    const far = shuffle(ACHIEVEMENTS.filter((a) => a.id !== item.id && a.sector !== item.sector && ok(a)));
    const seen = new Set([text(item)]);
    const out = [];
    for (const a of [...near, ...far]) {
      const value = text(a);
      if (seen.has(value)) continue;
      seen.add(value);
      out.push(value);
      if (out.length === 3) break;
    }
    return out;
  };
  const makers = [
    (item) => {
      const stat = shuffle(item.stats.filter((s) => /\d/.test(pick(s.value))))[0];
      if (!stat) return null;
      const title = (a) => pick(a.title);
      return {
        ask: lang === 'ar' ? 'أي مشروع يخصه هذا الرقم؟' : 'Which project does this figure belong to?',
        clue: `${pick(stat.value)} · ${pick(stat.label)}`,
        right: title(item),
        wrong: others(item, title),
      };
    },
    (item) => {
      if (!item.regions.length) return null;
      const place = (a) => pick(a.location);
      return {
        ask: lang === 'ar' ? `أين يقع: ${pick(item.title)}؟` : `Where is it: ${pick(item.title)}?`,
        right: place(item),
        wrong: others(item, place, (a) => a.regions.length > 0),
      };
    },
    (item) => {
      const metric = (a) => pick(a.metric);
      return {
        ask: lang === 'ar' ? `ما الرقم الأبرز في: ${pick(item.title)}؟` : `What is the headline figure of: ${pick(item.title)}?`,
        right: metric(item),
        wrong: others(item, metric),
      };
    },
  ];
  const questions = [];
  for (const item of shuffle(pool)) {
    const made = shuffle(makers).map((make) => make(item)).find((q) => q && q.wrong.length === 3);
    if (!made) continue;
    questions.push({ ...made, item, options: shuffle([made.right, ...made.wrong]) });
    if (questions.length === LENGTH) break;
  }
  return questions;
}

export default function Quiz() {
  const { lang, t, tx, isAr } = useLang();
  const { openItem, toast } = useApp();
  const [scope, setScope] = useState('all');
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [best, setBest] = useStored(K.quiz, BLANK);

  const pool = useMemo(() => (scope === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((a) => a.pillar === scope)), [scope]);
  const start = () => {
    setQuestions(buildQuiz(pool, lang));
    setIndex(0);
    setAnswers([]);
  };

  const q = questions?.[index];
  const chosen = answers[index];
  const done = questions && index >= questions.length;
  const score = questions ? answers.filter((a, i) => a === questions[i]?.right).length : 0;

  const choose = (option) => {
    if (chosen !== undefined) return;
    setAnswers((list) => [...list, option]);
  };
  const next = () => setIndex((i) => i + 1);

  // Keys 1 to 4 answer, Enter moves on.
  useEffect(() => {
    if (!q) return undefined;
    const onKey = (e) => {
      if (layersOpen() > 1 || e.target.closest?.('select, input, textarea')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) choose(q.options[n - 1]);
      else if (e.key === 'Enter' && chosen !== undefined) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!done || !questions.length) return;
    const full = questions.length === LENGTH;
    if (full && (!best.of || score > best.score)) setBest({ score, of: questions.length });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const share = async () => {
    const text = tx(
      `أجبت صحيحًا عن ${score} من ${questions.length} في اختبار معرض أثر عن مشروعات مصر. جرّب: ${siteUrl('/quiz')}`,
      `I got ${score} of ${questions.length} in the Athar gallery quiz on Egypt's projects. Try it: ${siteUrl('/quiz')}`
    );
    if (await copyText(text)) toast({ ar: 'نُسخت نتيجتك مع رابط الاختبار.', en: 'Your result and the quiz link were copied.' });
  };

  const Next = isAr ? ArrowLeft : ArrowRight;
  const primary = 'inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-base font-semibold text-white transition-colors duration-200 hover:bg-accent-hover';

  return (
    <Page
      title={tx('اختبر معلوماتك', 'Test yourself')}
      lead={tx(
        'عشرة أسئلة تتغير في كل جولة. كل سؤال مأخوذ من لوحة في المعرض، وكل إجابة تفتح مصدرها الرسمي.',
        'Ten questions that change every round. Each one is drawn from a plaque in the gallery, and each answer opens its official source.'
      )}
    >
      {!questions && (
        <div className="max-w-xl">
          <fieldset>
            <legend className="text-sm font-bold text-nile">{tx('اختر موضوع الأسئلة', 'Choose what the questions cover')}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {[['all', tx('كل المعرض', 'The whole gallery')], ...Object.entries(PILLARS).map(([key, p]) => [key, t(p)])].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setScope(key)}
                  aria-pressed={scope === key}
                  className={`chip rounded-sm border px-4 py-2 text-sm font-bold transition-colors duration-200 ${
                    scope === key ? 'border-nile bg-nile text-white' : 'border-hairline bg-white text-nile hover:border-nile/45'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <button onClick={start} className={`${primary} mt-8`}>
            {tx('ابدأ الاختبار', 'Start the quiz')}
            <Next className="h-4 w-4 text-gold" aria-hidden="true" />
          </button>
          {best.of > 0 && (
            <p className="mt-5 text-sm text-nile/65">
              {tx(`أفضل نتيجة لك: ${best.score} من ${best.of}.`, `Best result so far: ${best.score} of ${best.of}.`)}
            </p>
          )}
        </div>
      )}

      {q && (
        <div className="max-w-2xl">
          <div className="flex items-center justify-between text-sm font-bold text-nile/65">
            <span>{tx(`السؤال ${index + 1} من ${questions.length}`, `Question ${index + 1} of ${questions.length}`)}</span>
            <span>{tx(`الصحيح حتى الآن: ${score}`, `Correct so far: ${score}`)}</span>
          </div>
          <div className="mt-2 h-1 bg-hairline" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index}>
            <div className="h-full origin-[left] bg-gold transition-transform duration-300 ease-out rtl:origin-[right]" style={{ transform: `scaleX(${index / questions.length})` }} />
          </div>

          <h2 className="mt-8 font-display text-3xl leading-snug text-nile">{q.ask}</h2>
          {q.clue && <p className="mt-3 border-s-2 border-gold ps-4 text-xl font-extrabold text-nile">{q.clue}</p>}

          <ol className="mt-6 grid gap-3">
            {q.options.map((option, i) => {
              const answered = chosen !== undefined;
              const right = option === q.right;
              const picked = option === chosen;
              return (
                <li key={option}>
                  <button
                    onClick={() => choose(option)}
                    disabled={answered}
                    className={`flex w-full items-center gap-3 rounded-sm border px-4 py-3.5 text-start text-base font-semibold transition-colors duration-200 ${
                      answered && right
                        ? 'border-nile bg-nile text-white'
                        : answered && picked
                          ? 'border-red-700 bg-red-50 text-nile'
                          : answered
                            ? 'border-hairline bg-white text-nile/65'
                            : 'border-hairline bg-white text-nile hover:border-nile/45'
                    }`}
                  >
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-current text-xs font-bold" aria-hidden="true">
                      {answered && right ? <Check className="h-4 w-4" /> : answered && picked ? <X className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className="flex-1">{option}</span>
                    {answered && right && <span className="text-xs font-bold text-gold-dark">{tx('الإجابة الصحيحة', 'Correct answer')}</span>}
                    {answered && picked && !right && <span className="text-xs font-bold text-red-700">{tx('اختيارك', 'Your choice')}</span>}
                  </button>
                </li>
              );
            })}
          </ol>

          {chosen !== undefined && (
            <div className="mt-6 border-t border-hairline pt-5 animate-rise" aria-live="polite">
              <p className="text-base font-bold text-nile">{chosen === q.right ? tx('إجابة صحيحة.', 'That is right.') : tx('ليست هذه. الإجابة الصحيحة معلَّمة أعلاه.', 'Not this one. The right answer is marked above.')}</p>
              <p className="mt-2 text-sm leading-relaxed text-nile/75">{t(q.item.summary)}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button onClick={next} className={primary}>
                  {index + 1 === questions.length ? tx('اعرض النتيجة', 'See the result') : tx('السؤال التالي', 'Next question')}
                  <Next className="h-4 w-4 text-gold" aria-hidden="true" />
                </button>
                <button onClick={() => openItem(q.item)} className="text-sm font-bold text-link hover:underline">
                  {tx('اقرأ اللوحة', 'Read the plaque')}
                </button>
                <a href={q.item.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-verified underline underline-offset-4">
                  {tx('المصدر الرسمي', 'Official source')}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="max-w-xl animate-rise">
          <p className="text-sm font-bold text-gold-dark">{tx('نتيجتك', 'Your result')}</p>
          <p className="mt-2 font-display text-7xl leading-none text-nile" dir="ltr">
            {score} <span className="text-3xl text-nile/65">/ {questions.length}</span>
          </p>
          <p className="mt-4 text-base leading-relaxed text-nile/75">
            {score >= 8
              ? tx('ممتاز. تعرف مشروعات بلدك بأرقامها.', 'Excellent. You know your country’s projects by their numbers.')
              : score >= 5
                ? tx('جيد. جولة أخرى في المعرض وستعرف أكثر.', 'Good. One more walk through the gallery and you will know more.')
                : tx('بداية. اللوحات في المعرض قصيرة، وكل واحدة تضيف معلومة.', 'A start. The plaques are short, and each one adds something.')}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={start} className={primary}>
              <RotateCcw className="h-4 w-4 text-gold" aria-hidden="true" />
              {tx('جولة جديدة', 'New round')}
            </button>
            <button onClick={share} className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-5 py-3 text-base font-bold text-nile transition-colors duration-200 hover:border-nile/45">
              <Share2 className="h-4 w-4 text-nile/65" aria-hidden="true" />
              {tx('انسخ نتيجتك', 'Copy your result')}
            </button>
          </div>
          <h3 className="mt-10 text-sm font-bold text-nile">{tx('راجع إجاباتك', 'Review your answers')}</h3>
          <ol className="mt-3 divide-y divide-hairline overflow-hidden rounded-3xl bg-white">
            {questions.map((item, i) => (
              <li key={item.item.id}>
                <button onClick={() => openItem(item.item)} className="flex w-full items-center gap-3 p-3 text-start transition-colors duration-200 hover:bg-alabaster">
                  {answers[i] === item.right ? <Check className="h-4 w-4 shrink-0 text-nile/65" aria-label={tx('صحيحة', 'Correct')} /> : <X className="h-4 w-4 shrink-0 text-red-700" aria-label={tx('خاطئة', 'Wrong')} />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-nile">{t(item.item.title)}</span>
                    <span className="block truncate text-xs text-nile/65">{item.right}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Page>
  );
}
