import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../app.js';
import { useLang } from '../i18n.js';
import { TOOLS } from '../tools.js';
import Reveal from './Reveal.jsx';

// The experiences, each a door painted in its own room's colours; the utility tools follow as a
// quiet list. Each experience answers the competition theme in its own way.
export default function ToolsSection() {
  const { t, tx, isAr } = useLang();
  const { openPage } = useApp();
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  const experiences = TOOLS.filter((tool) => tool.exp);
  const tools = TOOLS.filter((tool) => !tool.exp);

  return (
    <section id="tools" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <h2 className="font-display text-4xl leading-tight text-nile sm:text-6xl">{tx('ادخل التجارب.', 'Step into the experiences.')}</h2>
          <p className="mt-4 text-lg leading-relaxed text-nile/65 sm:text-xl">
            {tx(
              `${experiences.length} تجارب، لكل منها عالمها: قطرة ماء تعبر مصر، ومكتب للتحقق من الأرقام، ومسلة تنقش عليها حلمك. وكل رقم فيها له مصدره الرسمي.`,
              `${experiences.length} experiences, each a world of its own: a drop of water crossing Egypt, a desk for checking figures, an obelisk that carries your dream. Every figure in them has its official source.`
            )}
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((tool, i) => (
            <Reveal as="li" key={tool.key} delay={(i % 3) * 60} className={i === 0 ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}>
              <button
                onClick={() => openPage(tool.key)}
                className="group flex h-full min-h-[15rem] w-full flex-col overflow-hidden rounded-[2rem] p-8 text-start transition-transform duration-300 ease-out hover:-translate-y-1 sm:p-9"
                style={{ background: tool.exp.bg, color: tool.exp.ink }}
              >
                <tool.icon className="h-8 w-8" strokeWidth={1.5} style={{ color: tool.exp.accent }} aria-hidden="true" />
                <span className={`mt-auto block pt-10 font-display leading-[1.05] ${i === 0 ? 'text-4xl sm:text-5xl' : 'text-3xl'}`}>{t(tool)}</span>
                <span className="mt-3 block text-base leading-relaxed" style={{ opacity: 0.82 }}>
                  {t(tool.sub)}
                </span>
                <span className="mt-5 inline-flex items-center gap-0.5 text-[1.0625rem] font-semibold group-hover:underline" style={{ color: tool.exp.accent }}>
                  {tx('ادخل', 'Enter')}
                  <Chevron className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </Reveal>
          ))}
        </ul>

        <div className="mt-16 border-t border-hairline pt-8">
          <h3 className="text-sm font-semibold text-nile/65">{tx('وأدوات للباحث', 'And tools for the curious')}</h3>
          <ul className="mt-4 grid gap-x-10 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <li key={tool.key}>
                <button onClick={() => openPage(tool.key)} className="group flex w-full items-baseline gap-3 border-b border-hairline py-4 text-start">
                  <span className="text-lg font-semibold text-nile group-hover:text-link">{t(tool)}</span>
                  <span className="hidden min-w-0 flex-1 truncate text-sm text-nile/65 xl:block">{t(tool.sub)}</span>
                  <Chevron className="ms-auto h-4 w-4 shrink-0 text-nile/40" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
