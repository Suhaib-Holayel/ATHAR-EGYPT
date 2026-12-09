import { MapPin, ShieldCheck } from 'lucide-react';
import SectorGraphic from './SectorGraphic.jsx';
import PillarBadge from './PillarBadge.jsx';
import { useLang } from '../i18n.js';

export default function AchievementCard({ item, onOpen, highlighted }) {
  const { t, tx } = useLang();
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift ${
        highlighted ? 'border-gold ring-2 ring-gold/30' : 'border-hairline'
      }`}
    >
      <button onClick={() => onOpen(item)} className="flex h-full flex-col text-start" aria-haspopup="dialog">
        <div className="relative">
          <SectorGraphic type={item.graphic} className="block aspect-[320/130] w-full" />
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <PillarBadge pillar={item.pillar} onDark />
            <span
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur"
              title={tx('مصدر رسمي موثق', 'Verified official source')}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              {tx('موثق', 'Verified')}
            </span>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-nile/55">
            <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            {t(item.location)}
          </p>
          <h3 className="mt-2 text-lg font-extrabold leading-snug text-nile">{t(item.title)}</h3>
          <p className="mt-3 border-s-2 border-gold ps-3 text-sm font-bold leading-relaxed text-gold-dark">
            {t(item.metric)}
          </p>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-nile/65">{t(item.summary)}</p>
          <span className="mt-auto pt-5 text-sm font-bold text-nile transition group-hover:text-gold-dark">
            {tx('اضغط للتفاصيل والمصدر الموثق ←', 'Click for details & verified source →')}
          </span>
        </div>
      </button>
    </article>
  );
}
