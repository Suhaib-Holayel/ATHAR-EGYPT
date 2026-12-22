import { useMemo } from 'react';
import { useApp } from '../app.js';
import Page from '../components/Page.jsx';
import { ACHIEVEMENTS, PILLARS, REGIONS } from '../data/achievements.js';
import { SECTORS } from '../data/sectors.js';
import { HAS_DB, useTally } from '../db.jsx';
import { useInView } from '../hooks.js';
import { useLang } from '../i18n.js';
import { num } from '../text.js';

// One chart form for the whole page: a labelled horizontal bar, one series, one colour.
// Every bar carries its name and its value as text, so the chart reads the same without colour
// and to a screen reader (it is an ordinary list).
function Bars({ rows, unit, note }) {
  const [ref, seen] = useInView();
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div ref={ref}>
      <ol className="space-y-2.5">
        {rows.map((row, i) => {
          const Tag = row.onClick ? 'button' : 'div';
          return (
            <li key={row.key}>
              <Tag
                onClick={row.onClick}
                className={`group grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 text-start ${row.onClick ? 'cursor-pointer' : ''}`}
              >
                <span className={`truncate text-sm font-semibold text-nile ${row.onClick ? 'group-hover:text-link' : ''}`}>{row.label}</span>
                <span className="text-sm font-extrabold tabular-nums text-nile">
                  {num(row.value)}
                  {unit && <span className="ms-1 text-xs font-semibold text-nile/65">{unit}</span>}
                </span>
                <span className="col-span-2 block h-2.5 bg-nile/[0.07]" aria-hidden="true">
                  <span
                    className={`block h-full origin-[left] rounded-e-[3px] bg-nile transition-transform duration-700 ease-out rtl:origin-[right] ${row.onClick ? 'group-hover:bg-gold-dark' : ''}`}
                    style={{ width: `${Math.max(1.5, (row.value / max) * 100)}%`, transform: `scaleX(${seen ? 1 : 0})`, transitionDelay: `${i * 40}ms` }}
                  />
                </span>
              </Tag>
            </li>
          );
        })}
      </ol>
      {note && <p className="mt-4 text-xs leading-relaxed text-nile/65">{note}</p>}
    </div>
  );
}

function Figure({ title, takeaway, children }) {
  return (
    <section className="border-t border-hairline pt-8">
      <h2 className="font-display text-2xl leading-snug text-nile sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-nile/75">{takeaway}</p>
      <div className="mt-6 max-w-3xl">{children}</div>
    </section>
  );
}

export default function Numbers() {
  const { t, tx } = useLang();
  const { openItem } = useApp();
  const likes = useTally('like');

  const data = useMemo(() => {
    const count = (list, key) => list.reduce((m, a) => ({ ...m, [a[key]]: (m[a[key]] || 0) + 1 }), {});
    const sectors = count(ACHIEVEMENTS, 'sector');
    const pillars = count(ACHIEVEMENTS, 'pillar');
    const places = {};
    ACHIEVEMENTS.forEach((a) => a.regions.forEach((r) => (places[r] = (places[r] || 0) + 1)));
    // Megawatt figures exactly as they appear on the plaques (single values only, no ranges).
    const power = ACHIEVEMENTS.map((a) => {
      const hits = a.stats
        .map((s) => String(s.value.en ?? s.value))
        .filter((v) => /^[\d,.]+\s*MW$/.test(v.trim()))
        .map((v) => Number(v.replace(/[^\d.]/g, '')));
      return hits.length ? { item: a, value: Math.max(...hits) } : null;
    })
      .filter(Boolean)
      .sort((x, y) => y.value - x.value);
    return { sectors, pillars, places, power };
  }, []);

  const sectorRows = Object.entries(data.sectors)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({ key, label: t(SECTORS[key]), value }));
  const pillarRows = Object.keys(PILLARS).map((key) => ({ key, label: `${t(PILLARS[key])}: ${t(PILLARS[key].sub)}`, value: data.pillars[key] || 0 }));
  const placeRows = Object.entries(data.places)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([key, value]) => ({ key, label: t(REGIONS[key]), value }));
  const powerRows = data.power.map(({ item, value }) => ({ key: item.id, label: t(item.title), value, onClick: () => openItem(item) }));
  const likedRows = Object.entries(likes)
    .filter(([id, n]) => n > 0 && ACHIEVEMENTS.some((a) => a.id === id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, value]) => {
      const item = ACHIEVEMENTS.find((a) => a.id === id);
      return { key: id, label: t(item.title), value, onClick: () => openItem(item) };
    });

  const photos = ACHIEVEMENTS.filter((a) => a.image).length;
  const sources = new Set(ACHIEVEMENTS.map((a) => a.source.url)).size;
  const tiles = [
    [ACHIEVEMENTS.length, tx('مشروعًا في السجل', 'projects in the record')],
    [sources, tx('صفحة رسمية مختلفة مستشهد بها', 'different official pages cited')],
    [Object.keys(data.places).length, tx('موقعًا على الخريطة', 'places on the map')],
    [photos, tx('صورة حقيقية منسوبة لمصورها', 'real photos credited to their authors')],
  ];
  const top = sectorRows[0];

  return (
    <Page
      title={tx('مصر بالأرقام', 'Egypt in numbers')}
      lead={tx(
        'هذه الرسوم تُحسب مباشرة من لوحات المعرض. لا رقم فيها من خارج اللوحات، ولكل لوحة مصدرها الرسمي.',
        'These charts are computed straight from the gallery’s plaques. No figure here comes from outside them, and every plaque has its official source.'
      )}
    >
      <dl className="grid grid-cols-2 border-s border-t border-hairline bg-white lg:grid-cols-4">
        {tiles.map(([value, label]) => (
          <div key={label} className="border-b border-e border-hairline p-5 sm:p-6">
            <dd className="font-display text-5xl leading-none text-nile">{num(value)}</dd>
            <dt className="mt-3 text-sm leading-snug text-nile/75">{label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-12 space-y-12">
        <Figure
          title={tx('أين يتركز السجل؟', 'Where the record is densest')}
          takeaway={tx(
            `قطاع «${top.label}» هو الأكثر حضورًا بـ ${top.value} مشروعًا من ${ACHIEVEMENTS.length}. العدد يصف ما وُثّق في هذا المعرض، لا حجم الإنفاق ولا أهمية القطاع.`,
            `“${top.label}” has the most entries: ${top.value} of ${ACHIEVEMENTS.length} projects. The count describes what this gallery has documented, not spending or importance.`
          )}
        >
          <Bars rows={sectorRows} unit={tx('مشروعًا', 'projects')} />
        </Figure>

        <Figure
          title={tx('المحاور الثلاثة للمسابقة', 'The competition’s three pillars')}
          takeaway={tx('كل مشروع في السجل ينتمي إلى محور واحد من شعار المسابقة.', 'Every project in the record belongs to one pillar of the competition theme.')}
        >
          <Bars rows={pillarRows} unit={tx('مشروعًا', 'projects')} />
        </Figure>

        {powerRows.length > 1 && (
          <Figure
            title={tx('سلّم الميجاوات', 'The megawatt ladder')}
            takeaway={tx(
              'قدرات كهربائية كما وردت في لوحات المعرض. اضغط أي سطر لتقرأ لوحته ومصدره.',
              'Power capacities as they appear on the gallery’s plaques. Select any line to read its plaque and source.'
            )}
          >
            <Bars
              rows={powerRows}
              unit={tx('ميجاوات', 'MW')}
              note={tx(
                'تنبيه: الأرقام من مصادر وتواريخ مختلفة، وبعضها قدرة مستهدفة أو قدرة ربط لا قدرة توليد. المقارنة تقريبية.',
                'Note: the figures come from different sources and dates, and some are targets or link capacities, not generation. The comparison is approximate.'
              )}
            />
          </Figure>
        )}

        <Figure
          title={tx('أكثر المواقع مشاريع', 'The places with the most projects')}
          takeaway={tx('المواقع الثمانية الأولى على خريطة الأثر. المشاريع القومية التي تغطي الجمهورية كلها غير محسوبة هنا.', 'The top eight places on the impact map. Nationwide projects are not counted here.')}
        >
          <Bars rows={placeRows} unit={tx('مشروعًا', 'projects')} />
        </Figure>

        {HAS_DB && likedRows.length > 0 && (
          <Figure
            title={tx('ما أعجب الزوار أكثر', 'What visitors liked most')}
            takeaway={tx('إعجابات زوار المعرض حتى هذه اللحظة. الأرقام حيّة وتتغير مع كل زائر.', 'Likes from gallery visitors up to this moment. The numbers are live and change with every visitor.')}
          >
            <Bars rows={likedRows} unit={tx('إعجابًا', 'likes')} />
          </Figure>
        )}
      </div>
    </Page>
  );
}
