import { useEffect, useRef, useState } from 'react';
import SectorGraphic from './SectorGraphic.jsx';
import { useInView } from '../hooks.js';
import { useLang } from '../i18n.js';

// Wikimedia serves a photo at several standard widths, so a phone downloads a small file and a
// large screen a sharp one.
const WIDTHS = [330, 500, 960, 1280];
const srcSet = (src) =>
  src.includes('Special:FilePath') ? WIDTHS.map((w) => `${src.replace(/width=\d+/, `width=${w}`)} ${w}w`).join(', ') : undefined;

// A drawn scene for projects that have no verified free photograph. With `plate` it carries the
// project's headline figure, so the picture informs instead of pretending to be a photo.
function Illustration({ item, className, plate }) {
  const { t } = useLang();
  const [ref, seen] = useInView();
  return (
    <div ref={ref} className={`relative overflow-hidden bg-nile ${className}`}>
      <SectorGraphic type={item.graphic} className={`absolute inset-0 h-full w-full ${seen ? 'art-draw' : ''}`} />
      {plate && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-vault/90 to-transparent px-4 pb-3 pt-8">
          <p className="text-sm font-extrabold leading-snug text-white">{t(item.metric)}</p>
        </div>
      )}
    </div>
  );
}

// Real photo when the milestone has one, otherwise the drawn scene.
export default function Media({ item, className = '', eager = false, small = false, plate = false, sizes }) {
  const { t } = useLang();
  const image = item.image;
  const [state, setState] = useState('loading');
  const img = useRef(null);

  useEffect(() => {
    setState(img.current?.complete && img.current.naturalWidth ? 'ready' : 'loading');
  }, [image?.src]);

  if (!image || state === 'failed') return <Illustration item={item} className={className} plate={plate} />;
  return (
    <div className={`relative overflow-hidden bg-nile ${state === 'loading' ? 'shimmer' : ''} ${className}`}>
      <img
        ref={img}
        src={(small && image.thumb) || image.src}
        srcSet={small ? undefined : srcSet(image.src)}
        sizes={small ? undefined : sizes || '(min-width: 1024px) 576px, 100vw'}
        alt={t(image.alt)}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setState('ready')}
        onError={() => setState('failed')}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`}
        style={{ objectPosition: image.position }}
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
      <span className={`text-[0.6875rem] font-semibold text-nile/65 ${className}`}>
        {tx('رسم توضيحي: لا توجد بعد صورة حرة موثقة لهذا المشروع', 'Illustration: no verified free photo of this project yet')}
      </span>
    );
  return (
    <a
      href={image.credit.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-[0.6875rem] font-semibold text-nile/65 hover:text-link ${className}`}
      dir="ltr"
    >
      {tx('صورة:', 'Photo:')} {image.credit.author} · {image.credit.license} · Wikimedia Commons
    </a>
  );
}
