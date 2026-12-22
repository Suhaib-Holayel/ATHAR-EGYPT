import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Info, Keyboard, Menu, PlayCircle, Search, Settings2, Trash2, X } from 'lucide-react';
import Emblem from './Emblem.jsx';
import { useApp } from '../app.js';
import { useEscape } from '../hooks.js';
import { useLang } from '../i18n.js';
import { useInstall } from '../install.js';
import { K, useStored } from '../store.js';
import { TOOLS } from '../tools.js';

const SPY = ['gallery', 'explore', 'tools', 'thinktank', 'pulse', 'wall'];
const SETTINGS = { size: 0, calm: false };

function SettingsPanel() {
  const { tx } = useLang();
  const { openHelp } = useApp();
  const [settings, setSettings] = useStored(K.settings, SETTINGS);
  const install = useInstall();

  const clear = () => {
    const ok = window.confirm(
      tx(
        'سيُمحى من هذا الجهاز: جوازك وأختامك، والمفضلة، ونتائج الاختبار، والإعدادات. ما نشرته في قاعدة البيانات المشتركة يبقى. هل تريد المتابعة؟',
        'This removes from this device: your passport and stamps, favourites, quiz results and settings. Anything you posted to the shared database stays. Continue?'
      )
    );
    if (!ok) return;
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('athar-') && k !== 'athar-device' && k !== 'athar-lang')
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* nothing to clear */
    }
    window.location.reload();
  };

  const row = 'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm text-nile transition-colors duration-200 hover:bg-nile/[0.06]';
  return (
    <div>
      <p className="px-3 text-xs font-semibold text-nile/65">{tx('حجم النص', 'Text size')}</p>
      {/* a segmented control */}
      <div className="mx-3 mt-2 flex rounded-full bg-nile/[0.07] p-0.5" role="group" aria-label={tx('حجم النص', 'Text size')}>
        {[tx('عادي', 'Normal'), tx('أكبر', 'Larger'), tx('الأكبر', 'Largest')].map((name, i) => (
          <button
            key={name}
            onClick={() => setSettings({ ...settings, size: i })}
            aria-pressed={settings.size === i}
            className={`chip flex-1 rounded-full px-2 py-1.5 text-xs font-semibold transition-colors duration-200 ${
              settings.size === i ? 'bg-white text-nile shadow-sm' : 'text-nile/65 hover:text-nile'
            }`}
          >
            {name}
          </button>
        ))}
      </div>
      <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5">
        <span>
          <span className="block text-sm font-semibold text-nile">{tx('تهدئة الحركة', 'Calm motion')}</span>
          <span className="block text-xs text-nile/65">{tx('إيقاف الحركات الزخرفية والعدّادات', 'Stops decorative motion and counters')}</span>
        </span>
        <input
          type="checkbox"
          className="h-5 w-5 accent-[#0071E3]"
          checked={settings.calm}
          onChange={(e) => setSettings({ ...settings, calm: e.target.checked })}
        />
      </label>
      <div className="mt-1 border-t border-hairline px-1 pt-1">
        {install && (
          <button onClick={install} className={row}>
            <Download className="h-4 w-4 text-nile/65" aria-hidden="true" />
            {tx('ثبّت أثر كتطبيق', 'Install Athar as an app')}
          </button>
        )}
        <button onClick={openHelp} className={`${row} hidden lg:flex`}>
          <Keyboard className="h-4 w-4 text-nile/65" aria-hidden="true" />
          {tx('اختصارات لوحة المفاتيح', 'Keyboard shortcuts')}
        </button>
        <button onClick={clear} className={row}>
          <Trash2 className="h-4 w-4 text-nile/65" aria-hidden="true" />
          {tx('امسح البيانات المحفوظة على هذا الجهاز', 'Clear the data saved on this device')}
        </button>
      </div>
    </div>
  );
}

export default function Navbar({ onPillar, hall }) {
  const { lang, setLang, t, tx } = useLang();
  const { goSection, openPage, openAbout, openPalette, startTour } = useApp();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(null); // 'more' | 'settings'
  const [section, setSection] = useState('top');
  const fill = useRef(null);
  const header = useRef(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (fill.current) fill.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      // The section whose top has passed the upper third of the screen.
      let current = 'top';
      for (const id of SPY) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
      }
      setSection((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Popovers close on a click elsewhere or Escape.
  useEscape(Boolean(menu) || open, () => {
    setMenu(null);
    setOpen(false);
  });
  useEffect(() => {
    if (!menu) return undefined;
    const away = (e) => {
      if (!header.current?.contains(e.target)) setMenu(null);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [menu]);

  const inGallery = section === 'gallery';
  const links = [
    { key: 'identity', label: tx('هويتي', 'My identity'), action: () => onPillar('identity'), on: inGallery && hall === 'identity' },
    { key: 'belonging', label: tx('انتمائي', 'My belonging'), action: () => onPillar('belonging'), on: inGallery && hall === 'belonging' },
    {
      key: 'future',
      label: tx('حلمي للمستقبل', 'My dream'),
      action: () => goSection('thinktank'),
      on: section === 'thinktank' || section === 'pulse' || (inGallery && hall === 'future'),
    },
    { key: 'index', label: tx('الخريطة والفهرس', 'Map and index'), action: () => goSection('explore'), on: section === 'explore' || section === 'tools' },
    { key: 'wall', label: tx('جدار الرؤى', 'Vision wall'), action: () => goSection('wall'), on: section === 'wall' },
  ];

  const go = (fn) => {
    setOpen(false);
    setMenu(null);
    fn();
  };
  const toggleLang = () => setLang(lang === 'ar' ? 'en' : 'ar');
  // Navigation text is small and quiet, as in Apple's global bar; the current place is simply darker.
  const link = (on) => `rounded-full px-3 py-1.5 text-[0.8125rem] transition-colors duration-200 hover:text-nile ${on ? 'font-semibold text-nile' : 'text-nile/75'}`;
  const icon = 'icon-btn inline-flex h-9 w-9 items-center justify-center rounded-full text-nile/75 transition-colors duration-200 hover:bg-nile/[0.06] hover:text-nile';
  const item = 'flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-start transition-colors duration-200 hover:bg-nile/[0.06]';
  const sheet = 'absolute end-0 top-full mt-2 rounded-3xl border border-black/[0.06] bg-white/95 shadow-lift backdrop-blur-xl animate-rise';

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-black/[0.08] bg-white/75 backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex h-[52px] max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8" aria-label={tx('التنقل الرئيسي', 'Main navigation')}>
        <a href="#top" className="me-3 flex shrink-0 items-center gap-2.5" aria-label="ATHAR">
          <Emblem className="h-8 w-8 shrink-0" />
          <span className="flex items-baseline gap-2 text-nile">
            <span className="text-lg font-bold leading-none">أثر</span>
            <span className="text-[0.6875rem] font-semibold tracking-[0.18em] text-nile/65">ATHAR</span>
          </span>
        </a>

        <ul className="mx-auto hidden items-center lg:flex">
          {links.map((l) => (
            <li key={l.key}>
              <button onClick={l.action} aria-current={l.on ? 'true' : undefined} className={link(l.on)}>
                {l.label}
              </button>
            </li>
          ))}
          <li className="relative">
            <button
              onClick={() => setMenu(menu === 'more' ? null : 'more')}
              aria-expanded={menu === 'more'}
              aria-haspopup="true"
              className={`${link(false)} inline-flex items-center gap-1`}
            >
              {tx('التجارب والأدوات', 'Experiences')}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${menu === 'more' ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {menu === 'more' && (
              <div className={`${sheet} grid w-[40rem] grid-cols-[1.4fr_1fr] gap-2 p-2`}>
                <div>
                  <p className="px-3 pb-1 pt-2 text-xs font-semibold text-nile/65">{tx('التجارب', 'Experiences')}</p>
                  {TOOLS.filter((tool) => tool.exp).map((tool) => (
                    <button key={tool.key} onClick={() => go(() => openPage(tool.key))} className={item}>
                      <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: tool.exp.accent }} aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-semibold text-nile">{t(tool)}</span>
                        <span className="block text-xs leading-relaxed text-nile/65">{t(tool.sub)}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="border-s border-hairline ps-2">
                  <p className="px-3 pb-1 pt-2 text-xs font-semibold text-nile/65">{tx('أدوات', 'Tools')}</p>
                  {TOOLS.filter((tool) => !tool.exp).map((tool) => (
                    <button key={tool.key} onClick={() => go(() => openPage(tool.key))} className={item}>
                      <tool.icon className="mt-0.5 h-4 w-4 shrink-0 text-nile/65" strokeWidth={1.75} aria-hidden="true" />
                      <span className="text-sm font-semibold text-nile">{t(tool)}</span>
                    </button>
                  ))}
                <div className="mt-1 border-t border-hairline pt-1">
                  <button onClick={() => go(startTour)} className={item}>
                    <PlayCircle className="mt-0.5 h-5 w-5 shrink-0 text-nile/75" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-sm font-semibold text-nile">{tx('جولة مصحوبة في المعرض', 'Guided tour of the gallery')}</span>
                  </button>
                  <button onClick={() => go(openAbout)} className={item}>
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-nile/75" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-sm font-semibold text-nile">{tx('عن أثر والمنهجية', 'About and methodology')}</span>
                  </button>
                </div>
                </div>
              </div>
            )}
          </li>
        </ul>

        <div className="ms-auto flex items-center lg:ms-0">
          <button onClick={openPalette} className={icon} aria-label={tx('بحث سريع', 'Quick search')}>
            <Search className="h-[1.05rem] w-[1.05rem]" strokeWidth={1.9} aria-hidden="true" />
          </button>
          <div className="relative hidden lg:block">
            <button onClick={() => setMenu(menu === 'settings' ? null : 'settings')} aria-expanded={menu === 'settings'} className={icon} aria-label={tx('إعدادات القراءة', 'Reading settings')}>
              <Settings2 className="h-[1.05rem] w-[1.05rem]" strokeWidth={1.9} aria-hidden="true" />
            </button>
            {menu === 'settings' && (
              <div className={`${sheet} w-72 py-3`}>
                <SettingsPanel />
              </div>
            )}
          </div>
          <button
            onClick={toggleLang}
            className="chip ms-1 rounded-full px-3 py-1.5 text-[0.8125rem] font-semibold text-nile/75 transition-colors duration-200 hover:bg-nile/[0.06] hover:text-nile"
            aria-label={tx('Switch to English', 'التبديل إلى العربية')}
          >
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
          <button onClick={() => setOpen((v) => !v)} className={`${icon} lg:hidden`} aria-label={tx('القائمة', 'Menu')} aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* reading progress */}
      <div className="absolute inset-x-0 bottom-0 h-px translate-y-full" aria-hidden="true">
        <div ref={fill} className="h-full origin-[left] bg-nile/60 rtl:origin-[right]" style={{ transform: 'scaleX(0)' }} />
      </div>

      {open && (
        <div className="max-h-[calc(100vh-52px)] overflow-y-auto border-t border-hairline bg-white px-5 pb-8 pt-3 lg:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.key} className="border-b border-hairline">
                <button onClick={() => go(l.action)} className={`w-full py-3.5 text-start text-2xl font-semibold ${l.on ? 'text-nile' : 'text-nile/85'}`}>
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs font-semibold text-nile/65">{tx('الأدوات', 'Tools')}</p>
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {TOOLS.map((tool) => (
              <li key={tool.key}>
                <button onClick={() => go(() => openPage(tool.key))} className="flex h-full w-full items-center gap-2 rounded-2xl bg-alabaster px-3 py-3.5 text-start text-sm font-semibold text-nile">
                  <tool.icon className="h-4 w-4 shrink-0 text-nile/75" aria-hidden="true" />
                  {t(tool)}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-1">
            <button onClick={() => go(startTour)} className="flex items-center gap-2 py-3 text-start text-base text-link">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              {tx('جولة مصحوبة في المعرض', 'Guided tour of the gallery')}
            </button>
            <button onClick={() => go(openAbout)} className="flex items-center gap-2 py-3 text-start text-base text-link">
              <Info className="h-4 w-4" aria-hidden="true" />
              {tx('عن أثر والمنهجية', 'About and methodology')}
            </button>
          </div>
          <div className="mt-4 border-t border-hairline pt-4">
            <SettingsPanel />
          </div>
        </div>
      )}
    </header>
  );
}
