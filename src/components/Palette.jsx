import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, FileText, Info, Keyboard, Languages, MapPin, MessageSquarePlus, PlayCircle, Search, Shuffle } from 'lucide-react';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { SEARCH } from '../data/search.js';
import { SECTORS } from '../data/sectors.js';
import { useEscape, useLockScroll } from '../hooks.js';
import { useLang } from '../i18n.js';
import { K, NONE, useStored } from '../store.js';
import { norm } from '../text.js';
import { TOOLS } from '../tools.js';

// Quick search (Ctrl+K): every project, tool, section and action from one box.
export default function Palette({ open, onClose }) {
  const { lang, setLang, t, tx } = useLang();
  const app = useApp();
  const [recent] = useStored(K.recent, NONE);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const input = useRef(null);
  const list = useRef(null);
  useEscape(open, onClose);
  useLockScroll(open);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setCursor(0);
    setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  const fixed = useMemo(() => {
    const section = (id, ar, en) => ({ key: `s-${id}`, icon: MapPin, label: tx(ar, en), hint: tx('قسم', 'Section'), words: norm(`${ar} ${en}`), run: () => app.goSection(id) });
    return [
      ...TOOLS.map((tool) => ({
        key: `p-${tool.key}`,
        icon: tool.icon,
        label: t(tool),
        hint: tx('أداة', 'Tool'),
        words: norm(`${tool.ar} ${tool.en} ${tool.sub.ar} ${tool.sub.en}`),
        run: () => app.openPage(tool.key),
      })),
      section('gallery', 'معرض أثر', 'The Athar Gallery'),
      section('together', 'مصر والسعودية: نبني معًا', 'Egypt and Saudi Arabia, building together'),
      section('explore', 'الخريطة والفهرس', 'Map and index'),
      section('thinktank', 'مختبر أفكار الشباب', 'Youth Think Tank'),
      section('pulse', 'نبض أثر: التصويت والتعهدات', 'Athar Pulse: poll and pledges'),
      section('wall', 'جدار الرؤى', 'Vision Wall'),
      { key: 'a-random', icon: Shuffle, label: tx('فاجئني بلوحة لم أقرأها', 'Surprise me with a plaque I have not read'), hint: tx('إجراء', 'Action'), words: norm('فاجئني عشوائي random surprise'), run: app.surprise },
      { key: 'a-tour', icon: PlayCircle, label: tx('ابدأ الجولة المصحوبة', 'Start the guided tour'), hint: tx('إجراء', 'Action'), words: norm('جولة tour guided play'), run: app.startTour },
      { key: 'a-lang', icon: Languages, label: tx('Switch to English', 'التبديل إلى العربية'), hint: tx('إجراء', 'Action'), words: norm('لغة english عربي language arabic'), run: () => setLang(lang === 'ar' ? 'en' : 'ar') },
      { key: 'a-about', icon: Info, label: tx('عن أثر والمنهجية', 'About and methodology'), hint: tx('إجراء', 'Action'), words: norm('عن المنهجية about methodology sources مصادر'), run: app.openAbout },
      { key: 'a-fix', icon: MessageSquarePlus, label: tx('أرسل تصحيحًا أو اقترح مشروعًا', 'Send a correction or suggest a project'), hint: tx('إجراء', 'Action'), words: norm('تصحيح اقتراح correction suggest feedback'), run: () => app.openFeedback() },
      { key: 'a-keys', icon: Keyboard, label: tx('اختصارات لوحة المفاتيح', 'Keyboard shortcuts'), hint: tx('إجراء', 'Action'), words: norm('اختصارات keyboard shortcuts'), run: app.openHelp },
    ];
  }, [app, lang, setLang, t, tx]);

  const results = useMemo(() => {
    const project = (a) => ({
      key: a.id,
      icon: FileText,
      label: t(a.title),
      hint: t(SECTORS[a.sector]),
      run: () => app.openItem(a),
    });
    const words = norm(query).split(/\s+/).filter(Boolean);
    if (!words.length) {
      const last = recent.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean).slice(0, 4);
      return [...last.map(project), ...fixed];
    }
    const hit = (text) => words.every((w) => text.includes(w));
    return [...fixed.filter((f) => hit(f.words)), ...ACHIEVEMENTS.filter((a) => hit(SEARCH[a.id])).map(project)].slice(0, 14);
  }, [query, fixed, recent, app, t]);

  useEffect(() => setCursor(0), [query]);
  useEffect(() => {
    list.current?.querySelector('[data-on="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  if (!open) return null;

  const run = (item) => {
    onClose();
    item.run();
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(results.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && results[cursor]) {
      e.preventDefault();
      run(results[cursor]);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 animate-fade-in bg-black/30 backdrop-blur-md" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={tx('بحث سريع', 'Quick search')} className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-black/[0.06] bg-white/90 shadow-2xl backdrop-blur-2xl animate-rise">
        <div className="flex items-center gap-3 border-b border-hairline px-4">
          <Search className="h-5 w-5 shrink-0 text-nile/65" aria-hidden="true" />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder={tx('ابحث عن مشروع أو أداة أو قسم…', 'Search for a project, a tool or a section…')}
            className="h-14 w-full bg-transparent text-base text-nile placeholder:text-nile/65 focus:outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[cursor] ? `pal-${results[cursor].key}` : undefined}
          />
          <kbd className="hidden shrink-0 rounded-sm border border-hairline px-1.5 py-0.5 font-mono text-[0.6875rem] font-bold text-nile/65 sm:block">Esc</kbd>
        </div>
        <ul ref={list} id="palette-list" role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
          {results.map((item, i) => (
            <li key={item.key} id={`pal-${item.key}`} role="option" aria-selected={i === cursor} data-on={i === cursor}>
              <button
                onClick={() => run(item)}
                onMouseMove={() => setCursor(i)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start ${i === cursor ? 'bg-nile/[0.07]' : ''}`}
                tabIndex={-1}
              >
                <item.icon className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-nile">{item.label}</span>
                <span className="shrink-0 text-[0.6875rem] text-nile/65">{item.hint}</span>
                {i === cursor && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-nile/65 rtl:-scale-x-100" aria-hidden="true" />}
              </button>
            </li>
          ))}
          {!results.length && <li className="px-3 py-8 text-center text-sm text-nile/65">{tx('لا نتائج. جرّب كلمة أخرى.', 'Nothing found. Try another word.')}</li>}
        </ul>
      </div>
    </div>
  );
}
