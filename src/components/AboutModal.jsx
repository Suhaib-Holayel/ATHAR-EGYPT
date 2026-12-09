import { useEffect, useRef } from 'react';
import { Code2, Award, ShieldCheck, X } from 'lucide-react';
import Emblem from './Emblem.jsx';
import { useLang } from '../i18n.js';

export default function AboutModal({ open, onClose }) {
  const { tx } = useLang();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const sections = [
    {
      icon: ShieldCheck,
      color: 'text-verified',
      title: tx('سياسة التحقق من المصادر الأولية', 'Primary-source verification policy'),
      body: tx(
        'لا يُنشر أي إنجاز في «أثر» دون مصدر رسمي أولي. كل بطاقة مرتبطة مباشرةً بصفحة على موقع الهيئة العامة للاستعلامات (sis.gov.eg)، وتُنقل الأرقام كما وردت في المصدر أو في البيانات الحكومية المعلنة. لا روابط مخترعة، ولا صور من مصادر مجهولة: الصور الحقيقية مأخوذة من ويكيميديا كومنز بتراخيص حرة مع نسبتها لأصحابها، وما لا تتوفر له صورة حرة يُعرض برسم مُنفَّذ برمجيًا. أما المقارنات المبسّطة (ملاعب كرة القدم، نسبة السكان) فهي تقديرات محسوبة من تلك الأرقام الرسمية ومُشار إليها بوضوح.',
        'No milestone appears in Athar without a primary official source. Every card links directly to a page on the State Information Service website (sis.gov.eg), and figures are reported as published there or in official government statements. No invented links and no images of unknown origin: real photos come from Wikimedia Commons under free licences and are credited, and milestones without a free photo use artwork drawn in code. The “everyday terms” comparisons (football pitches, share of the population) are simplified estimates calculated from those official figures, and are labelled as such.'
      ),
    },
    {
      icon: Code2,
      color: 'text-gold',
      title: tx('البنية التقنية', 'Technical stack'),
      body: tx(
        'بُني الموقع باستخدام React وVite وTailwind CSS، مع أيقونات lucide-react وخريطة SVG مرسومة يدويًا، ومحرك ثنائي اللغة يبدّل الاتجاه (RTL/LTR) فورًا. يُستضاف على Vercel، ويحفظ جدار الرؤى بياناته محليًا على جهاز الزائر دون أي خادم.',
        'Built with React, Vite and Tailwind CSS, with lucide-react icons, a hand-drawn SVG map and a bilingual engine that switches direction (RTL/LTR) instantly. Hosted on Vercel; the Vision Wall stores its data locally on the visitor’s device, with no server.'
      ),
    },
    {
      icon: Award,
      color: 'text-gold',
      title: tx('عن المسابقة', 'About the competition'),
      body: tx(
        'هذا المشروع مشاركة في مسابقة «أبدع لوطنك 2» للبرمجة، التي تنظمها القنصلية العامة لجمهورية مصر العربية بجدة بالتعاون مع المكتب الثقافي والتعليمي المصري، تحت شعار «مصر: هويتي وانتمائي وحلمي للمستقبل».',
        'This project is an entry to the «Ibdaa Li Watanak 2» (Create for Your Homeland 2) programming competition, organised by the Consulate General of the Arab Republic of Egypt in Jeddah with the Egyptian Cultural & Educational Bureau, under the theme “Egypt: My Identity, My Belonging, and My Dream for the Future.”'
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-nile/50 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        className="relative max-h-[92vh] w-full max-w-2xl animate-fade-up overflow-y-auto rounded-t-3xl bg-alabaster shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-hairline bg-white px-6 py-5">
          <div className="flex items-center gap-3">
            <Emblem className="h-11 w-11" />
            <div>
              <h2 id="about-title" className="font-display text-2xl leading-none text-nile">
                {tx('عن أثر والمنهجية', 'About Athar & Methodology')}
              </h2>
              <p className="mt-1 text-xs text-nile/50">أَثَر | ATHAR | {tx('أثر مصر', "Egypt's Impact Chronicle")}</p>
            </div>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline bg-white hover:border-gold"
            aria-label={tx('إغلاق', 'Close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4 p-6">
          {sections.map(({ icon: Icon, color, title, body }) => (
            <section key={title} className="hairline-card p-5">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-nile">
                <Icon className={`h-5 w-5 ${color}`} aria-hidden="true" />
                {title}
              </h3>
              <p className="mt-2 text-sm leading-loose text-nile/75">{body}</p>
            </section>
          ))}
          <p className="px-1 text-xs leading-relaxed text-nile/45">
            {tx(
              'تنويه: «أثر» مشروع طلابي مستقل مقدَّم للمسابقة، وليس موقعًا رسميًا لأي جهة حكومية.',
              'Note: Athar is an independent student project submitted to the competition; it is not an official website of any government body.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
