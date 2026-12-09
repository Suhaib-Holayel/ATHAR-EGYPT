import SectorGraphic from './SectorGraphic.jsx';
import { useLang } from '../i18n.js';

// Real photo when the milestone has one (local file under /public/images), otherwise drawn SVG art.
export default function Media({ item, className = '', eager = false, small = false }) {
  const { t } = useLang();
  if (!item.image) return <SectorGraphic type={item.graphic} className={className} />;
  return (
    <div className={`relative overflow-hidden bg-nile ${className}`}>
      <img
        src={(small && item.image.thumb) || item.image.src}
        alt={t(item.image.alt)}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: item.image.position }}
      />
      {/* navy wash keeps the overlaid badges legible and the photo on-palette */}
      <div className="absolute inset-0 bg-gradient-to-b from-nile/55 via-nile/0 to-nile/35" aria-hidden="true" />
    </div>
  );
}

export function PhotoCredit({ image, className = '' }) {
  const { tx } = useLang();
  if (!image)
    return (
      <span className={`text-[10px] font-semibold text-nile/45 ${className}`}>
        {tx('رسم توضيحي: لا توجد بعد صورة حرة موثقة لهذا المشروع', 'Illustration: no verified free photo of this project yet')}
      </span>
    );
  return (
    <a
      href={image.credit.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-[10px] font-semibold text-nile/45 hover:text-gold-dark ${className}`}
      dir="ltr"
    >
      {tx('صورة:', 'Photo:')} {image.credit.author} · {image.credit.license} · Wikimedia Commons
    </a>
  );
}
