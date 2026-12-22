import { ArrowLeftRight, ExternalLink, Link2, Shuffle } from 'lucide-react';
import { useApp } from '../app.js';
import Media from '../components/Media.jsx';
import Page from '../components/Page.jsx';
import { ACHIEVEMENTS, PILLARS } from '../data/achievements.js';
import { MESSAGES } from '../data/messages.js';
import { SECTORS } from '../data/sectors.js';
import { useLang } from '../i18n.js';
import { copyText, siteUrl } from '../share.js';

const find = (id) => ACHIEVEMENTS.find((a) => a.id === id);

// Two plaques side by side. The address carries both choices, so a comparison can be shared.
export default function Compare({ args }) {
  const { t, tx } = useLang();
  const { openPage, openItem, toast } = useApp();
  const a = find(args[0]) || find('benban');
  const b = find(args[1]) || find('dabaa');
  const pair = [a, b];

  const set = (side, id) => openPage('compare', side === 0 ? id : a.id, side === 1 ? id : b.id);
  const random = () => {
    const first = ACHIEVEMENTS[Math.floor(Math.random() * ACHIEVEMENTS.length)];
    const same = ACHIEVEMENTS.filter((x) => x.sector === first.sector && x.id !== first.id);
    const second = (same.length ? same : ACHIEVEMENTS.filter((x) => x.id !== first.id))[Math.floor(Math.random() * (same.length || ACHIEVEMENTS.length - 1))];
    openPage('compare', first.id, second.id);
  };
  const share = async () => {
    if (await copyText(siteUrl(`/compare/${a.id}/${b.id}`))) toast({ ar: 'نُسخ رابط هذه المقارنة.', en: 'A link to this comparison was copied.' });
  };

  const rows = [
    [tx('المحور', 'Pillar'), (x) => t(PILLARS[x.pillar])],
    [tx('القطاع', 'Sector'), (x) => t(SECTORS[x.sector])],
    [tx('المكان', 'Place'), (x) => t(x.location)],
    [tx('الرقم الأبرز', 'Headline figure'), (x) => <strong className="text-base text-nile">{t(x.metric)}</strong>],
    ...[0, 1, 2].map((i) => [
      tx(`مؤشر ${i + 1}`, `Figure ${i + 1}`),
      (x) => (
        <>
          <strong className="block text-lg leading-tight text-nile">{t(x.stats[i].value)}</strong>
          <span className="text-xs text-nile/65">{t(x.stats[i].label)}</span>
        </>
      ),
    ]),
    [tx('الحجم بلغة قريبة', 'In everyday terms'), (x) => (MESSAGES[x.id] ? t(MESSAGES[x.id].scale) : '')],
    [tx('الأثر', 'Impact'), (x) => t(x.impact)],
    [tx('لماذا يهم', 'Why it matters'), (x) => (MESSAGES[x.id] ? t(MESSAGES[x.id].sustain) : '')],
  ];

  const select = 'w-full rounded-sm border border-nile/50 bg-white px-3 py-2.5 text-sm font-bold text-nile focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';
  const action = 'chip inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-2 text-xs font-bold text-nile transition-colors duration-200 hover:border-nile/45';

  return (
    <Page
      title={tx('قارن مشروعين', 'Compare two projects')}
      lead={tx(
        'اختر أي مشروعين لتراهما جنبًا إلى جنب. الأرقام لا تُجمع ولا تُطرح هنا: لكل مشروع وحداته وتاريخه ومصدره.',
        'Choose any two projects to see them side by side. The figures are not added or subtracted here: each project has its own units, dates and source.'
      )}
    >
      <div className="flex flex-wrap gap-2">
        <button onClick={() => openPage('compare', b.id, a.id)} className={action}>
          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('بدّل الترتيب', 'Swap sides')}
        </button>
        <button onClick={random} className={action}>
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('مقارنة عشوائية من القطاع نفسه', 'Random pair from one sector')}
        </button>
        <button onClick={share} className={action}>
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('انسخ رابط المقارنة', 'Copy a link to this comparison')}
        </button>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[34rem] table-fixed border-collapse bg-white text-start">
          <colgroup>
            <col className="w-28 sm:w-40" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <td className="border border-hairline" />
              {pair.map((x, side) => (
                <th key={side} scope="col" className="border border-hairline p-3 text-start align-top sm:p-4">
                  <label className="block">
                    <span className="sr-only">{side === 0 ? tx('المشروع الأول', 'First project') : tx('المشروع الثاني', 'Second project')}</span>
                    <select className={select} value={x.id} onChange={(e) => set(side, e.target.value)}>
                      {Object.entries(SECTORS).map(([key, s]) => (
                        <optgroup key={key} label={t(s)}>
                          {ACHIEVEMENTS.filter((p) => p.sector === key).map((p) => (
                            <option key={p.id} value={p.id}>
                              {t(p.title)}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                  <Media item={x} plate className="mt-3 block h-32 w-full sm:h-44" sizes="(min-width: 640px) 420px, 50vw" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, cell]) => (
              <tr key={label}>
                <th scope="row" className="border border-hairline bg-alabaster p-3 text-start align-top text-xs font-bold text-nile/75 sm:p-4">
                  {label}
                </th>
                {pair.map((x, side) => (
                  <td key={side} className="border border-hairline p-3 align-top text-sm leading-relaxed text-nile/85 sm:p-4">
                    {cell(x)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="border border-hairline bg-alabaster p-3 text-start align-top text-xs font-bold text-nile/75 sm:p-4">
                {tx('المصدر', 'Source')}
              </th>
              {pair.map((x, side) => (
                <td key={side} className="border border-hairline p-3 align-top sm:p-4">
                  <a href={x.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-verified underline underline-offset-4">
                    {t(x.source.publisher)}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <button onClick={() => openItem(x)} className="mt-2 block text-sm font-bold text-link hover:underline">
                    {tx('اقرأ اللوحة كاملة', 'Read the full plaque')}
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Page>
  );
}
