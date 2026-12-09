import { useEffect, useState } from 'react';
import { Info, Languages, Menu, X } from 'lucide-react';
import Emblem from './Emblem.jsx';
import { useLang } from '../i18n.js';

export default function Navbar({ onPillar, onAbout }) {
  const { lang, setLang, tx } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { key: 'identity', label: tx('هويتي', 'My Identity'), action: () => onPillar('identity') },
    { key: 'belonging', label: tx('انتمائي', 'My Belonging'), action: () => onPillar('belonging') },
    {
      key: 'future',
      label: tx('حلمي للمستقبل', 'My Dream'),
      action: () => document.getElementById('thinktank')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      key: 'index',
      label: tx('الخريطة والفهرس', 'Map & Index'),
      action: () => document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      key: 'wall',
      label: tx('جدار الرؤى', 'Vision Wall'),
      action: () => document.getElementById('wall')?.scrollIntoView({ behavior: 'smooth' }),
    },
  ];

  const go = (fn) => {
    setOpen(false);
    fn();
  };

  const toggleLang = () => setLang(lang === 'ar' ? 'en' : 'ar');

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 backdrop-blur-xl ${
        scrolled ? 'border-hairline bg-white/75' : 'border-transparent bg-alabaster/60'
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-3" aria-label="ATHAR">
          <Emblem className="h-10 w-10 shrink-0" />
          <span className="min-w-0">
            <span className="block font-display text-xl leading-none text-nile">
              أَثَر <span className="mx-0.5 text-gold">|</span>{' '}
              <span className="font-sans text-base font-extrabold tracking-[0.2em]">ATHAR</span>
            </span>
            <span className="mt-1 hidden truncate text-[11px] font-semibold text-nile/55 sm:block">
              {tx(
                'مشاركة مسابقة أبدع لوطنك 2، القنصلية المصرية بجدة',
                'Entry to «Ibdaa Li Watanak 2», Consulate of Egypt in Jeddah'
              )}
            </span>
          </span>
        </a>

        <ul className="ms-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.key}>
              <button
                onClick={l.action}
                className="rounded-sm px-3.5 py-2 text-sm font-semibold text-nile/75 transition hover:bg-nile/5 hover:text-nile"
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="ms-auto flex items-center gap-2 lg:ms-2">
          <button
            onClick={onAbout}
            className="hidden items-center gap-1.5 rounded-sm border border-hairline bg-white px-3.5 py-2 text-sm font-semibold text-nile transition hover:border-gold sm:inline-flex"
          >
            <Info className="h-4 w-4 text-gold" aria-hidden="true" />
            {tx('عن أثر والمنهجية', 'About & Methodology')}
          </button>
          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-sm bg-nile px-3.5 py-2 text-sm font-bold text-white transition hover:bg-nile-700"
            aria-label={tx('Switch to English', 'التبديل إلى العربية')}
          >
            <Languages className="h-4 w-4 text-gold" aria-hidden="true" />
            <span className={lang === 'en' ? 'text-white/45' : ''}>EN</span>
            <span className="text-white/30">/</span>
            <span className={lang === 'ar' ? 'text-white/45' : ''}>عربي</span>
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-white lg:hidden"
            aria-label={tx('القائمة', 'Menu')}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-hairline bg-white/95 px-4 pb-4 pt-2 lg:hidden">
          <ul className="grid gap-1">
            {links.map((l) => (
              <li key={l.key}>
                <button
                  onClick={() => go(l.action)}
                  className="w-full rounded-xl px-3 py-3 text-start text-base font-semibold text-nile hover:bg-nile/5"
                >
                  {l.label}
                </button>
              </li>
            ))}
            <li>
              <button
                onClick={() => go(onAbout)}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-start text-base font-semibold text-nile hover:bg-nile/5"
              >
                <Info className="h-4 w-4 text-gold" aria-hidden="true" />
                {tx('عن أثر والمنهجية', 'About & Methodology')}
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
