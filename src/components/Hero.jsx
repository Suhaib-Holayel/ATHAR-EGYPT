import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ShieldCheck } from 'lucide-react';
import { useLang } from '../i18n.js';
import { ACHIEVEMENTS } from '../data/achievements.js';

const N = ACHIEVEMENTS.length;

const STATS = [
  {
    value: 1465,
    suffix: { ar: ' ميجاوات', en: ' MW' },
    label: { ar: 'طاقة نظيفة في بنبان', en: 'Clean energy at Benban' },
  },
  {
    value: 289,
    suffix: { ar: ' مليون+', en: 'M+' },
    label: { ar: 'خدمة طبية في «100 مليون صحة»', en: 'Medical services delivered' },
  },
  {
    value: 100000,
    suffix: { ar: '+', en: '+' },
    label: { ar: 'قطعة أثرية في المتحف الكبير', en: 'Artifacts at the Grand Egyptian Museum' },
  },
  {
    value: 3000,
    suffix: { ar: ' ميجاوات', en: ' MW' },
    label: { ar: 'هدف الربط الكهربائي مع السعودية', en: 'Egypt-Saudi power grid target' },
  },
];

function Counter({ value, suffix, start }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(value);
      return undefined;
    }
    let raf;
    const t0 = performance.now();
    const duration = 1800;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, start]);

  return (
    <span className="tabular-nums">
      {n.toLocaleString('en-US')}
      <span className="text-gold">{suffix}</span>
    </span>
  );
}

export default function Hero({ onExplore }) {
  const { t, tx } = useLang();
  const barRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="top" className="relative overflow-hidden">

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="max-w-4xl animate-fade-up">
          <p className="eyebrow mb-5 flex items-center gap-2">
            <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
            {tx('أثر مصر: سجل الإنجاز الموثق', "Athar Misr: Egypt's Impact Chronicle")}
          </p>
          <h1 className="font-display text-[2.6rem] leading-[1.2] text-nile sm:text-6xl lg:text-7xl">
            {tx(
              <>
                مصر تصنع المستحيل:
                <span className="block text-gold">هويتي، انتمائي، وحلمي للمستقبل</span>
              </>,
              <>
                Egypt Making the Impossible:
                <span className="mt-1 block text-[0.62em] leading-[1.25] text-gold">
                  My Identity, My Belonging, and My Dream for the Future
                </span>
              </>
            )}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-nile/70 sm:text-xl">
            {tx(
              '«أَثَر» سجل رقمي موثق لإنجازات مصر الحديثة: كل رقم هنا مرتبط بمصدر رسمي يمكنك فتحه والتحقق منه بنفسك. نروي حكاية وطنٍ يبني، من كنوز الأجداد إلى شبكات الطاقة التي تصل مصر بالمملكة.',
              '“Athar” is Arabic for impact, trace and legacy. It is a verified digital chronicle of Egypt’s modern milestones. Every figure links to an official source you can open and check yourself: the story of a nation building, from ancestral treasures to power grids that connect Egypt with the Kingdom.'
            )}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={onExplore}
              className="inline-flex items-center gap-2 rounded-sm bg-nile px-6 py-3 text-base font-bold text-white shadow-lift transition hover:bg-nile-700"
            >
              {tx('ادخل المعرض', 'Enter the gallery')}
              <ArrowDown className="h-4 w-4 text-gold" aria-hidden="true" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-nile/60">
              <ShieldCheck className="h-4 w-4 text-verified" aria-hidden="true" />
              {tx(`${N} إنجازًا، لكلٍّ منها مصدر رسمي موثق`, `${N} milestones, ${N} verified official sources`)}
            </span>
          </div>
        </div>

        {/* Macro impact bar */}
        <div
          ref={barRef}
          className="mt-14 grid grid-cols-2 overflow-hidden rounded-3xl bg-nile text-white shadow-lift lg:grid-cols-4"
        >
          {STATS.map((s, i) => (
            <div
              key={i}
              className={`p-5 sm:p-7 ${i % 2 === 1 ? 'border-s border-white/10' : ''} ${
                i > 1 ? 'border-t border-white/10 lg:border-t-0' : ''
              } ${i === 2 ? 'lg:border-s' : ''}`}
            >
              <div className="text-2xl font-extrabold sm:text-4xl">
                <Counter value={s.value} suffix={t(s.suffix)} start={visible} />
              </div>
              <div className="mt-2 text-sm leading-snug text-white/65">{t(s.label)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
