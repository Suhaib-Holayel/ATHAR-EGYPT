import { useMemo, useState } from 'react';
import { Copy, Download, ExternalLink, Printer, Search } from 'lucide-react';
import { useApp } from '../app.js';
import Page from '../components/Page.jsx';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { matches } from '../data/search.js';
import { SECTORS } from '../data/sectors.js';
import { useLang } from '../i18n.js';
import { copyText, downloadText } from '../share.js';

// The bibliography: every project, its publisher and the exact official page behind it.
export default function Sources() {
  const { lang, t, tx } = useLang();
  const { openItem, toast } = useApp();
  const [find, setFind] = useState('');

  const groups = useMemo(
    () =>
      Object.keys(SECTORS)
        .map((key) => ({ key, items: ACHIEVEMENTS.filter((a) => a.sector === key && matches(a.id, find)) }))
        .filter((g) => g.items.length),
    [find]
  );
  const shown = groups.reduce((n, g) => n + g.items.length, 0);
  const pages = new Set(ACHIEVEMENTS.map((a) => a.source.url)).size;

  const asText = () =>
    groups
      .map((g) => `${t(SECTORS[g.key])}\n${g.items.map((a) => `- ${t(a.title)}. ${t(a.source.publisher)}. ${a.source.url}`).join('\n')}`)
      .join('\n\n');
  const copy = async () => {
    if (await copyText(asText())) toast({ ar: `نُسخ ${shown} مصدرًا.`, en: `${shown} sources copied.` });
  };
  const csv = () => {
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [['id', 'title_ar', 'title_en', 'sector', 'publisher', 'url'], ...ACHIEVEMENTS.map((a) => [a.id, a.title.ar, a.title.en, SECTORS[a.sector][lang], a.source.publisher[lang], a.source.url])];
    downloadText(rows.map((r) => r.map(cell).join(',')).join('\r\n'), 'athar-sources.csv', 'text/csv');
    toast({ ar: 'حُفظ سجل المصادر ملف جدول.', en: 'The source register was saved as a spreadsheet file.' });
  };

  const action = 'chip inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-2 text-xs font-bold text-nile transition-colors duration-200 hover:border-nile/45';
  return (
    <Page
      title={tx('سجل المصادر', 'Source register')}
      lead={tx(
        `${ACHIEVEMENTS.length} مشروعًا تستند إلى ${pages} صفحة رسمية مختلفة على موقع الهيئة العامة للاستعلامات. افتح أي رابط وتحقق بنفسك.`,
        `${ACHIEVEMENTS.length} projects rest on ${pages} different official pages of the State Information Service. Open any link and check for yourself.`
      )}
    >
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <label className="relative me-auto block min-w-[14rem] flex-1 sm:max-w-sm">
          <span className="sr-only">{tx('ابحث في المصادر', 'Search the sources')}</span>
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-nile/65" aria-hidden="true" />
          <input
            type="search"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder={tx('ابحث باسم المشروع أو القطاع…', 'Search by project or sector…')}
            className="w-full rounded-sm border border-nile/50 bg-white py-2.5 pe-3 ps-9 text-sm text-nile placeholder:text-nile/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
          />
        </label>
        <button onClick={copy} className={action}>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('انسخ القائمة', 'Copy the list')}
        </button>
        <button onClick={csv} className={action}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('نزّل ملف CSV', 'Download CSV')}
        </button>
        <button onClick={() => window.print()} className={action}>
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('اطبع', 'Print')}
        </button>
      </div>

      <div className="mt-8 space-y-10">
        {groups.map((g) => (
          <section key={g.key}>
            <h2 className="font-display text-2xl text-nile">
              {t(SECTORS[g.key])} <span className="font-sans text-sm font-bold text-nile/65">{g.items.length}</span>
            </h2>
            <ol className="mt-3 divide-y divide-hairline overflow-hidden rounded-3xl bg-white">
              {g.items.map((a) => (
                <li key={a.id} className="grid gap-1 p-3 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:p-4">
                  <button onClick={() => openItem(a)} className="text-start text-sm font-extrabold text-nile hover:text-link sm:col-span-4 print:pointer-events-none">
                    {t(a.title)}
                  </button>
                  <a
                    href={a.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-w-0 items-baseline gap-1.5 break-all font-mono text-xs leading-relaxed text-nile/75 underline decoration-nile/30 underline-offset-4 hover:text-nile sm:col-span-8"
                    dir="ltr"
                  >
                    {decodeURI(a.source.url)}
                    <ExternalLink className="h-3 w-3 shrink-0 self-center print:hidden" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
        {!groups.length && <p className="text-sm text-nile/75">{tx('لا مصادر مطابقة. جرّب كلمة أخرى.', 'No sources match. Try another word.')}</p>}
      </div>
    </Page>
  );
}
