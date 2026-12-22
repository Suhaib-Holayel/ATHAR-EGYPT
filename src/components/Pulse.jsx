import { Check, HandHeart, Radio } from 'lucide-react';
import { useApp } from '../app.js';
import { SECTORS } from '../data/sectors.js';
import { HAS_DB, dbError, useLive, useMarks, useMine, useTally } from '../db.jsx';
import { useLang } from '../i18n.js';
import { BLANK, K, setStored } from '../store.js';
import { num } from '../text.js';
import Reveal from './Reveal.jsx';

const PLEDGES = [
  ['learn', { ar: 'أتعلم هذا العام مهارة جديدة أخدم بها بلدي.', en: 'This year I will learn a new skill to serve my country with.' }],
  ['visit', { ar: 'أزور في إجازتي القادمة متحفًا أو معلمًا مصريًا وأحكي عنه لأصدقائي.', en: 'On my next holiday I will visit an Egyptian museum or landmark and tell my friends about it.' }],
  ['share', { ar: 'أشارك المعلومة الموثقة بمصدرها، ولا أنقل الشائعات.', en: 'I will share sourced facts, and I will not pass on rumours.' }],
  ['teach', { ar: 'أعطي ساعة من وقتي كل أسبوع لأعلّم غيري شيئًا أتقنه.', en: 'I will give one hour a week to teach someone a thing I am good at.' }],
  ['save', { ar: 'أرشّد استهلاك الماء والكهرباء في بيتي.', en: 'I will use water and electricity carefully at home.' }],
];

// Two ways to take part in ten seconds: a poll and a set of personal pledges, counted for everyone.
export default function Pulse() {
  const { t, tx } = useLang();
  const { toast } = useApp();
  const marks = useMarks();
  const votes = useTally('poll:sector');
  const voted = useMine('poll:sector')[0];
  const pledged = useMine('pledge');
  const pledges = useTally('pledge');
  const total = Object.values(votes).reduce((n, v) => n + v, 0);
  const live = useLive();
  const totals = useTally('total');
  const visits = useTally('visit');
  const likes = useTally('like');
  const liveCells = [
    [visits.site || 0, tx('زائرًا للمعرض', 'gallery visitors')],
    [Object.values(likes).reduce((n, v) => n + v, 0), tx('إعجابًا بالمشاريع', 'project likes')],
    [(totals.ideas || 0) + (totals.visions || 0), tx('فكرة وحلمًا منشورًا', 'ideas and dreams published')],
  ];
  const say = (err) => toast({ ar: dbError(err, (ar) => ar), en: dbError(err, (_, en) => en) });

  const vote = (key) => {
    setStored(K.acts, (a) => ({ ...a, poll: true }), BLANK);
    marks.choose('poll:sector', key).catch(say);
  };
  const pledge = (key) => {
    if (!pledged.includes(key)) setStored(K.acts, (a) => ({ ...a, pledge: true }), BLANK);
    marks.toggle('pledge', key).catch(say);
  };

  return (
    <section id="pulse" className="bg-vault py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <h2 className="font-display text-4xl leading-tight sm:text-6xl">{tx('نبض أثر: صوتك وتعهدك', 'Athar Pulse: your vote and your pledge')}</h2>
          <p className="mt-3 text-base leading-relaxed text-white/65">
            {HAS_DB
              ? tx('صوّت وتعهّد في عشر ثوانٍ. الأرقام هنا حيّة، تتغير أمامك مع كل زائر.', 'Vote and pledge in ten seconds. The numbers here are live and change in front of you with every visitor.')
              : tx('صوّت وتعهّد في عشر ثوانٍ. في هذه النسخة من الموقع يُحفظ اختيارك على جهازك.', 'Vote and pledge in ten seconds. In this copy of the site your choice is kept on this device.')}
          </p>
        </Reveal>

        {HAS_DB && (
          <p className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-2 border-y border-white/10 py-4 text-sm" aria-live="off">
            <span className="inline-flex items-center gap-1.5 self-center text-xs font-bold text-white/70">
              <Radio className={`h-3.5 w-3.5 ${live ? 'text-gold live-dot' : 'text-white/55'}`} aria-hidden="true" />
              {live ? tx('مباشر', 'Live') : tx('جارٍ الاتصال', 'Connecting')}
            </span>
            {liveCells.map(([value, label]) => (
              <span key={label} className="inline-flex items-baseline gap-1.5">
                <span className="text-lg font-extrabold tabular-nums text-gold">{num(value)}</span>
                <span className="text-white/70">{label}</span>
              </span>
            ))}
          </p>
        )}

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 className="text-lg font-extrabold">{tx('أي قطاع تراه الأهم لمستقبل مصر؟', 'Which sector matters most for Egypt’s future?')}</h3>
            <p className="mt-1 text-xs text-white/50">
              {voted ? tx('يمكنك تغيير اختيارك في أي وقت.', 'You can change your choice at any time.') : tx('اختر قطاعًا واحدًا لترى النتيجة.', 'Pick one sector to see the result.')}
              {HAS_DB && total > 0 && voted ? ` ${tx(`${num(total)} صوتًا حتى الآن.`, `${num(total)} votes so far.`)}` : ''}
            </p>
            <ul className="mt-5 space-y-2">
              {Object.entries(SECTORS).map(([key, s]) => {
                const n = votes[key] || 0;
                const share = voted && total ? Math.round((n / total) * 100) : 0;
                const mine = voted === key;
                return (
                  <li key={key}>
                    <button
                      onClick={() => vote(key)}
                      aria-pressed={mine}
                      className={`relative block w-full overflow-hidden rounded-sm border px-4 py-3 text-start transition-colors duration-200 ${
                        mine ? 'border-gold' : 'border-white/15 hover:border-white/40'
                      }`}
                    >
                      {/* the bar grows from the reading edge */}
                      <span
                        className="absolute inset-y-0 start-0 bg-gold/25 transition-[width] duration-700 ease-out"
                        style={{ width: `${voted && HAS_DB ? share : mine ? 100 : 0}%` }}
                        aria-hidden="true"
                      />
                      <span className="relative flex items-center justify-between gap-3 text-sm font-bold">
                        <span className="inline-flex items-center gap-2">
                          {mine && <Check className="h-4 w-4 text-gold" aria-hidden="true" />}
                          {t(s)}
                        </span>
                        {voted && HAS_DB && <span className="tabular-nums text-gold">{share}%</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold">
              <HandHeart className="h-5 w-5 text-gold" aria-hidden="true" />
              {tx('تعهدات صغيرة، أثرها كبير', 'Small pledges, a large effect')}
            </h3>
            <p className="mt-1 text-xs text-white/50">{tx('اختر ما تنوي فعله حقًا. يمكنك التراجع بضغطة ثانية.', 'Choose what you truly mean to do. A second tap takes it back.')}</p>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {PLEDGES.map(([key, text]) => {
                const on = pledged.includes(key);
                return (
                  <li key={key}>
                    <button onClick={() => pledge(key)} aria-pressed={on} className="group flex w-full items-center gap-4 py-4 text-start">
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border transition-colors duration-200 ${
                          on ? 'border-gold bg-gold text-vault' : 'border-white/30 text-transparent group-hover:border-nile/45'
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="h-4 w-4" strokeWidth={3} />
                      </span>
                      <span className={`flex-1 text-[0.9375rem] leading-relaxed ${on ? 'text-white' : 'text-white/75'}`}>{t(text)}</span>
                      {HAS_DB && (pledges[key] || 0) > 0 && (
                        <span className="shrink-0 text-xs font-bold tabular-nums text-gold">{tx(`${num(pledges[key])} تعهدوا`, `${num(pledges[key])} pledged`)}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
