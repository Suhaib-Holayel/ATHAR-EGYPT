import Emblem from './Emblem.jsx';
import { useLang } from '../i18n.js';

export default function Footer({ onAbout }) {
  const { tx } = useLang();
  return (
    <footer className="bg-nile text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
        <div className="max-w-md">
          <div className="flex items-center gap-3">
            <Emblem className="h-11 w-11" />
            <p className="font-display text-2xl">
              أَثَر <span className="text-gold">|</span> <span className="font-sans text-lg font-extrabold tracking-[0.2em]">ATHAR</span>
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            {tx(
              'سجل رقمي موثق لإنجازات مصر — مشاركة في مسابقة «أبدع لوطنك 2» تحت شعار «مصر: هويتي وانتمائي وحلمي للمستقبل».',
              'A verified digital chronicle of Egypt’s milestones — an entry to «Ibdaa Li Watanak 2» under the theme “Egypt: My Identity, My Belonging, and My Dream for the Future.”'
            )}
          </p>
        </div>
        <div className="text-sm text-white/60 lg:text-end">
          <p>
            {tx('المصادر: ', 'Sources: ')}
            <a href="https://sis.gov.eg" target="_blank" rel="noopener noreferrer" className="font-semibold text-gold hover:underline">
              {tx('الهيئة العامة للاستعلامات', 'State Information Service')}
            </a>
          </p>
          <button onClick={onAbout} className="mt-2 font-semibold text-white hover:text-gold">
            {tx('عن أثر والمنهجية', 'About & Methodology')}
          </button>
          <p className="mt-6 max-w-sm text-xs leading-relaxed text-white/40 lg:ms-auto">
            {tx(
              'مشروع طلابي مستقل للمسابقة — ليس موقعًا رسميًا للقنصلية أو لأي جهة حكومية.',
              'An independent student project — not an official website of the Consulate or any government body.'
            )}
          </p>
          <p className="mt-2 text-xs text-white/40">© {new Date().getFullYear()} ATHAR</p>
        </div>
      </div>
    </footer>
  );
}
