import Modal from './Modal.jsx';
import { useLang } from '../i18n.js';

export default function Shortcuts({ open, onClose }) {
  const { tx } = useLang();
  const rows = [
    ['Ctrl K', tx('البحث السريع في كل شيء', 'Quick search across everything')],
    ['/', tx('البحث في فهرس المشاريع', 'Search the project index')],
    ['R', tx('افتح لوحة عشوائية لم تقرأها', 'Open a random plaque you have not read')],
    ['L', tx('بدّل اللغة', 'Switch language')],
    ['← →', tx('اللوحة السابقة والتالية، والتجوّل في المعرض', 'Previous and next plaque, and walking the gallery')],
    ['+ − 0', tx('تكبير الصورة وتصغيرها وإعادتها', 'Zoom the photo in, out and back')],
    ['Esc', tx('أغلق النافذة التي في المقدمة', 'Close whatever is on top')],
    ['?', tx('هذه القائمة', 'This list')],
  ];
  return (
    <Modal open={open} onClose={onClose} title={tx('اختصارات لوحة المفاتيح', 'Keyboard shortcuts')}>
      <dl className="divide-y divide-hairline">
        {rows.map(([keys, text]) => (
          <div key={keys} className="flex items-center justify-between gap-4 py-3">
            <dd className="text-sm text-nile/80">{text}</dd>
            <dt className="shrink-0" dir="ltr">
              {keys.split(' ').map((k) => (
                <kbd key={k} className="ms-1 inline-block min-w-[2rem] rounded-sm border border-hairline bg-white px-2 py-1 text-center font-mono text-xs font-bold text-nile">
                  {k}
                </kbd>
              ))}
            </dt>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
