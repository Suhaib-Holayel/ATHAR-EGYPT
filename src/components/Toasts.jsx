import { Check } from 'lucide-react';
import { useLang } from '../i18n.js';

export default function Toasts({ items }) {
  const { t } = useLang();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex flex-col items-center gap-2 px-4 print:hidden" role="status" aria-live="polite">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex max-w-md items-center gap-2.5 rounded-full bg-nile/90 px-5 py-3 text-sm font-medium text-white shadow-lift backdrop-blur-xl animate-rise"
        >
          <Check className="h-4 w-4 shrink-0 text-white/75" aria-hidden="true" />
          {t(item.text)}
        </div>
      ))}
    </div>
  );
}
