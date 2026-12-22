import { useEffect, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import Modal from './Modal.jsx';
import { useApp } from '../app.js';
import { PILLARS } from '../data/achievements.js';
import { MESSAGES } from '../data/messages.js';
import { SECTORS } from '../data/sectors.js';
import { useLang } from '../i18n.js';
import { canvasBlob, downloadBlob, siteUrl } from '../share.js';

// The project's infographic: one picture with the headline, three verified figures, the everyday
// comparison and the source. Drawn in the browser, downloadable as a PNG.
export default function PosterModal({ item, open, onClose }) {
  const { lang, t, tx } = useLang();
  const { toast } = useApp();
  const canvas = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open || !item) return undefined;
    let live = true;
    setReady(false);
    import('../poster.js').then(({ drawPoster }) => {
      if (!live || !canvas.current) return;
      drawPoster(canvas.current, {
        item,
        lang,
        scale: MESSAGES[item.id]?.scale,
        pillar: t(PILLARS[item.pillar]),
        sector: t(SECTORS[item.sector]),
      }).then(() => live && setReady(true));
    });
    return () => {
      live = false;
    };
  }, [open, item, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const file = () => `athar-${item.id}-${lang}.png`;
  const save = async () => {
    downloadBlob(await canvasBlob(canvas.current), file());
    toast({ ar: 'حُفظت الصورة المعلوماتية.', en: 'The infographic was saved.' });
  };
  const share = async () => {
    const blob = await canvasBlob(canvas.current);
    const data = { files: [new File([blob], file(), { type: 'image/png' })], title: t(item.title), text: `${t(item.title)}: ${t(item.metric)}`, url: siteUrl(item.id) };
    try {
      if (navigator.canShare?.(data)) await navigator.share(data);
      else save();
    } catch {
      /* the visitor closed the share sheet */
    }
  };

  const button =
    'inline-flex flex-1 items-center justify-center gap-2 rounded-sm px-4 py-3 text-sm font-bold transition-colors duration-200 disabled:opacity-50';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tx('الصورة المعلوماتية', 'Infographic')}
      sub={tx('كل ما فيها مأخوذ من اللوحة نفسها ومصدرها الرسمي.', 'Everything on it comes from the plaque itself and its official source.')}
    >
      <div className={`mx-auto w-full max-w-sm overflow-hidden border border-gold/40 bg-nile ${ready ? '' : 'shimmer'}`} style={{ aspectRatio: '4 / 5' }}>
        <canvas ref={canvas} className="h-full w-full" role="img" aria-label={item ? `${t(item.title)}: ${t(item.metric)}` : ''} />
      </div>
      <div className="mx-auto mt-4 flex max-w-sm gap-2">
        <button onClick={save} disabled={!ready} className={`${button} bg-accent text-white hover:bg-accent-hover`}>
          <Download className="h-4 w-4 text-gold" aria-hidden="true" />
          {tx('نزّل الصورة', 'Download PNG')}
        </button>
        <button onClick={share} disabled={!ready} className={`${button} border border-hairline bg-white text-nile hover:border-nile/45`}>
          <Share2 className="h-4 w-4 text-nile/65" aria-hidden="true" />
          {tx('شارك', 'Share')}
        </button>
      </div>
    </Modal>
  );
}
