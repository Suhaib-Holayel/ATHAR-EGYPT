import { PILLARS } from '../data/achievements.js';
import { useLang } from '../i18n.js';

const STYLES = {
  identity: 'bg-gold text-white',
  belonging: 'bg-white text-nile',
  future: 'bg-nile-700 text-white ring-1 ring-gold/60',
};
const STYLES_LIGHT = {
  identity: 'bg-gold-soft text-gold-dark',
  belonging: 'bg-nile/5 text-nile',
  future: 'bg-nile text-white',
};

export default function PillarBadge({ pillar, onDark = false }) {
  const { t } = useLang();
  const p = PILLARS[pillar];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-[0.6875rem] font-bold ${
        (onDark ? STYLES : STYLES_LIGHT)[pillar]
      }`}
    >
      <span className="opacity-60">{p.chapter}</span>
      {t(p)}
    </span>
  );
}
