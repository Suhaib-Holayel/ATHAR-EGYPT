import { useApp } from '../app.js';
import Media from '../components/Media.jsx';
import Page from '../components/Page.jsx';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { useLang } from '../i18n.js';

const WITH = ACHIEVEMENTS.filter((a) => a.image);

// Every real photograph in the gallery, with its photographer and licence in plain view.
export default function Photos() {
  const { t, tx } = useLang();
  const { openPhoto, openItem, openFeedback } = useApp();
  return (
    <Page
      title={tx('جدار الصور', 'Photo wall')}
      lead={tx(
        `${WITH.length} صورة حقيقية من ويكيميديا كومنز بتراخيص حرة، مع اسم صاحب كل صورة. المشاريع الأخرى (${ACHIEVEMENTS.length - WITH.length}) تُعرض برسم توضيحي إلى أن تتوفر لها صورة حرة موثقة.`,
        `${WITH.length} real photographs from Wikimedia Commons under free licences, each with its author named. The other ${ACHIEVEMENTS.length - WITH.length} projects are shown with a drawing until a verified free photo exists.`
      )}
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {WITH.map((a) => (
          <li key={a.id} className="flex flex-col bg-white">
            <button
              onClick={() => openPhoto(a)}
              className="group block overflow-hidden"
              aria-label={tx(`كبّر صورة: ${t(a.title)}`, `Enlarge the photo: ${t(a.title)}`)}
            >
              <Media
                item={a}
                className="block aspect-[4/3] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
              />
            </button>
            <div className="flex flex-1 flex-col border-x border-b border-hairline p-4">
              <button onClick={() => openItem(a)} className="text-start text-base font-extrabold leading-snug text-nile hover:text-link">
                {t(a.title)}
              </button>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-nile/75">{t(a.image.alt)}</p>
              <a
                href={a.image.credit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 text-xs font-semibold text-nile/65 underline underline-offset-4 hover:text-nile"
                dir="ltr"
              >
                {a.image.credit.author} · {a.image.credit.license} · Wikimedia Commons
              </a>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-10 max-w-2xl border-s-2 border-gold ps-4 text-sm leading-relaxed text-nile/75">
        {tx(
          'هل التقطت صورة لأحد هذه المشاريع وتقبل نشرها بترخيص حر؟ أو تعرف صورة حرة موثقة؟',
          'Have you photographed one of these projects and are willing to release it under a free licence? Or do you know of a verified free photo?'
        )}{' '}
        <button onClick={() => openFeedback()} className="font-bold text-link hover:underline">
          {tx('أرسل رابطها', 'Send the link')}
        </button>
      </p>
    </Page>
  );
}
