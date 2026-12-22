import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import Modal from './Modal.jsx';
import { useApp } from '../app.js';
import { dbError, useSendFeedback } from '../db.jsx';
import { useLang } from '../i18n.js';

// A correction to a plaque, or a project the visitor thinks is missing. It goes to the site owner only.
export default function FeedbackModal({ state, onClose }) {
  const { t, tx } = useLang();
  const { toast } = useApp();
  const send = useSendFeedback();
  const item = state?.item || null;
  const [kind, setKind] = useState('correction');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!state) return;
    setKind(item ? 'correction' : 'suggestion');
    setMessage('');
    setError('');
  }, [state, item]);

  const submit = async (e) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      setError(tx('اكتب 10 أحرف على الأقل.', 'Please write at least 10 characters.'));
      return;
    }
    setBusy(true);
    try {
      await send({ kind, projectId: item?.id || '', message: message.trim(), contact: contact.trim() });
      toast({ ar: 'وصلت رسالتك. شكرًا لمساعدتك في تدقيق السجل.', en: 'Your note was received. Thank you for helping keep the record accurate.' });
      onClose();
    } catch (err) {
      setError(dbError(err, tx));
    } finally {
      setBusy(false);
    }
  };

  const field =
    'w-full rounded-sm border border-nile/50 bg-white px-3.5 py-2.5 text-sm text-nile placeholder:text-nile/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';
  const label = 'mb-1.5 block text-xs font-bold text-nile/70';
  const kinds = [
    ['correction', tx('تصحيح معلومة', 'A correction')],
    ['suggestion', tx('اقتراح مشروع', 'A project to add')],
    ['other', tx('ملاحظة أخرى', 'Something else')],
  ];

  return (
    <Modal
      open={Boolean(state)}
      onClose={onClose}
      title={tx('ساعد في تدقيق السجل', 'Help keep the record accurate')}
      sub={item ? t(item.title) : tx('تصل رسالتك إلى صاحب الموقع فقط ولا تُنشر.', 'Your note goes to the site owner only and is never published.')}
    >
      {!send ? (
        <p className="text-sm leading-relaxed text-nile/75">
          {tx(
            'إرسال الملاحظات يحتاج إلى قاعدة البيانات المشتركة، وهي غير مفعّلة في هذه النسخة من الموقع.',
            'Sending notes needs the shared database, which is not switched on in this copy of the site.'
          )}
        </p>
      ) : (
        <form onSubmit={submit} noValidate>
          <div className="flex flex-wrap gap-2" role="group" aria-label={tx('نوع الرسالة', 'Kind of note')}>
            {kinds.map(([key, text]) => (
              <button
                type="button"
                key={key}
                onClick={() => setKind(key)}
                aria-pressed={kind === key}
                className={`chip rounded-sm border px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${
                  kind === key ? 'border-nile bg-nile text-white' : 'border-hairline bg-white text-nile hover:border-nile/45'
                }`}
              >
                {text}
              </button>
            ))}
          </div>
          <label className="mt-4 block">
            <span className={label}>
              {kind === 'correction'
                ? tx('ما المعلومة غير الدقيقة، وما مصدر التصحيح؟', 'What is inaccurate, and what is the source for the correction?')
                : tx('اكتب ملاحظتك، ومعها رابط المصدر الرسمي إن وُجد.', 'Write your note, with a link to the official source if there is one.')}
            </span>
            <textarea
              data-autofocus
              className={`${field} min-h-[130px] resize-y leading-relaxed`}
              value={message}
              maxLength={800}
              onChange={(e) => setMessage(e.target.value)}
              dir="auto"
            />
          </label>
          <label className="mt-4 block">
            <span className={label}>{tx('وسيلة للتواصل معك (اختياري)', 'A way to reach you (optional)')}</span>
            <input className={field} value={contact} maxLength={120} onChange={(e) => setContact(e.target.value)} dir="auto" />
          </label>
          {error && (
            <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent-hover disabled:opacity-60"
          >
            {tx('أرسل الملاحظة', 'Send the note')}
            <Send className="h-4 w-4 text-gold" aria-hidden="true" />
          </button>
        </form>
      )}
    </Modal>
  );
}
