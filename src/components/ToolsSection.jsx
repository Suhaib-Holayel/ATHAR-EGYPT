import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../app.js';
import { useLang } from '../i18n.js';
import { TOOLS } from '../tools.js';
import Reveal from './Reveal.jsx';

// The tool pages as a bento grid: two large tiles, four smaller ones.
export default function ToolsSection() {
  const { t, tx, isAr } = useLang();
  const { openPage } = useApp();
  const Chevron = isAr ? ChevronLeft : ChevronRight;
  return (
    <section id="tools" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-4xl leading-tight text-nile sm:text-6xl">{tx('جرّب. قارن. اختبر.', 'Try. Compare. Test.')}</h2>
          <p className="mt-4 text-lg leading-relaxed text-nile/65 sm:text-xl">
            {tx(
              'ست أدوات مبنية من بيانات المعرض نفسها. لا رقم فيها من خارج اللوحات، ولا لوحة بلا مصدر.',
              'Six tools built from the gallery’s own data. No figure in them comes from outside the plaques, and no plaque is without a source.'
            )}
          </p>
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {TOOLS.map((tool, i) => {
            const big = i < 2;
            return (
              <Reveal as="li" key={tool.key} delay={(i % 3) * 70} className={big ? 'lg:col-span-3' : 'sm:col-span-1 lg:col-span-2'}>
                <button
                  onClick={() => openPage(tool.key)}
                  className={`group flex h-full w-full flex-col rounded-[2rem] p-8 text-start transition-shadow duration-300 hover:shadow-lift sm:p-10 ${
                    i === 0 ? 'bg-vault text-white' : 'bg-white text-nile'
                  }`}
                >
                  <tool.icon className={`h-9 w-9 ${i === 0 ? 'text-gold' : 'text-nile'}`} strokeWidth={1.5} aria-hidden="true" />
                  <span className={`mt-6 block font-display leading-tight ${big ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>{t(tool)}</span>
                  <span className={`mt-2 block flex-1 leading-relaxed ${big ? 'text-lg' : 'text-base'} ${i === 0 ? 'text-white/70' : 'text-nile/65'}`}>{t(tool.sub)}</span>
                  <span className={`mt-6 inline-flex items-center gap-0.5 text-[1.0625rem] group-hover:underline ${i === 0 ? 'text-[#2997FF]' : 'text-link'}`}>
                    {tx('افتح', 'Open')}
                    <Chevron className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
