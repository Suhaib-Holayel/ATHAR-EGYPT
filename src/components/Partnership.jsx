import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { SECTORS } from '../data/sectors.js';
import { useLang } from '../i18n.js';
import Media from './Media.jsx';
import Reveal from './Reveal.jsx';

const JOINT = ACHIEVEMENTS.filter((a) => a.joint);
// The power link leads: it is the one project that physically joins the two countries.
const LEAD = JOINT.find((a) => a.id === 'egypt-saudi-grid') || JOINT[0];
const REST = JOINT.filter((a) => a !== LEAD);

// Projects Egypt and Saudi Arabia carry out together. The site is made in Jeddah, so this is
// the one section that speaks to both countries at once.
export default function Partnership() {
  const { t, tx, isAr } = useLang();
  const { openItem, goSection } = useApp();
  const Chevron = isAr ? ChevronLeft : ChevronRight;

  const showAll = () => {
    window.dispatchEvent(new Event('athar:joint'));
    goSection('explore');
  };

  return (
    <section id="together" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">{tx('من جدة إلى القاهرة', 'From Jeddah to Cairo')}</p>
          <h2 className="mt-2 font-display text-4xl leading-tight text-nile sm:text-6xl">{tx('مصر والسعودية: نبني معًا.', 'Egypt and Saudi Arabia, building together.')}</h2>
          <p className="mt-4 text-lg leading-relaxed text-nile/65 sm:text-xl">
            {tx(
              `${JOINT.length} مشروعات يشترك فيها البلدان: كهرباء تعبر البحر الأحمر، وجامعة في سيناء، وطاقة من الرياح، وترميم للجامع الأزهر.`,
              `${JOINT.length} projects the two countries share: power across the Red Sea, a university in Sinai, energy from the wind, and the restoration of Al-Azhar.`
            )}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-7 lg:row-span-4">
            <button onClick={() => openItem(LEAD)} className="group relative flex h-full min-h-[22rem] w-full flex-col overflow-hidden rounded-[2rem] bg-vault p-8 text-start text-white sm:p-10">
              <span className="absolute inset-0 opacity-70 transition-transform duration-700 ease-out group-hover:scale-[1.03]" aria-hidden="true">
                <Media item={LEAD} className="h-full w-full" sizes="(min-width: 1024px) 720px, 100vw" />
              </span>
              <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" aria-hidden="true" />
              <span className="relative mt-auto block">
                <span className="block text-sm font-semibold text-white/70">{t(SECTORS[LEAD.sector])}</span>
                <span className="mt-1 block font-display text-3xl leading-tight sm:text-5xl">{t(LEAD.title)}</span>
                <span className="mt-2 block text-lg text-white/80">{t(LEAD.metric)}</span>
                <span className="mt-5 inline-flex items-center gap-0.5 text-[1.0625rem] text-[#2997FF] group-hover:underline">
                  {tx('اقرأ اللوحة', 'Read the plaque')}
                  <Chevron className="h-4 w-4" aria-hidden="true" />
                </span>
              </span>
            </button>
          </Reveal>
          {REST.map((a, i) => (
            <Reveal key={a.id} delay={(i % 2) * 70} className="lg:col-span-5">
              <button onClick={() => openItem(a)} className="group flex h-full w-full items-center gap-5 rounded-[2rem] bg-white p-5 text-start transition-shadow duration-300 hover:shadow-lift sm:p-6">
                <Media item={a} small className="block h-20 w-20 shrink-0 rounded-2xl sm:h-24 sm:w-24" />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-gold-dark">{t(SECTORS[a.sector])}</span>
                  <span className="mt-1 block font-display text-xl leading-snug text-nile">{t(a.title)}</span>
                  <span className="mt-1 block text-sm leading-snug text-nile/65">{t(a.metric)}</span>
                </span>
                <Chevron className="h-5 w-5 shrink-0 text-nile/40 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
              </button>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center">
          <button onClick={showAll} className="inline-flex items-center gap-0.5 text-[1.0625rem] text-link hover:underline">
            {tx('اعرضها في الفهرس والخريطة', 'Show them in the index and map')}
            <Chevron className="h-4 w-4" aria-hidden="true" />
          </button>
        </p>
      </div>
    </section>
  );
}
