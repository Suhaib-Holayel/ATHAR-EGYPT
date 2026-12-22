import { useState } from 'react';
import { useApp } from '../../app.js';
import { HAS_DB, dbError, useVisions } from '../../db.jsx';
import { copyText, siteUrl } from '../../share.js';

export const YEAR = 2040;
const MAX = 320; // the vision wall keeps up to this many characters

// The last hour is blank: the visitor writes it.
export default function Tomorrow({ tx }) {
  const { toast } = useApp();
  const { submit } = useVisions();
  const [dream, setDream] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState({ busy: false, sent: false, error: '' });

  const text = dream.trim();
  const shareText = () => `«${text}»\n${tx('يوم، مرّتين', 'One Day, Twice')}: ${siteUrl('/day')}`;

  const copy = async () => {
    if (!text) {
      setState((s) => ({ ...s, error: tx('اكتب جملتك أولًا.', 'Write your sentence first.') }));
      return;
    }
    const ok = await copyText(shareText());
    toast(ok ? { ar: 'نُسخت جملتك.', en: 'Your sentence is copied.' } : { ar: 'تعذّر النسخ.', en: 'Copying did not work.' });
  };

  const post = async () => {
    if (!name.trim() || text.length < 10) {
      setState((s) => ({
        ...s,
        error: tx('اكتب اسمك، وجملة من عشرة أحرف على الأقل.', 'Add your name and a sentence of at least ten characters.'),
      }));
      return;
    }
    setState({ busy: true, sent: false, error: '' });
    try {
      await submit({
        name: name.trim().slice(0, 60),
        city: (city.trim() || tx('جدة، المملكة العربية السعودية', 'Jeddah, Saudi Arabia')).slice(0, 60),
        dream: text.slice(0, MAX),
      });
      setState({ busy: false, sent: true, error: '' });
    } catch (e) {
      setState({ busy: false, sent: false, error: dbError(e, tx) });
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <label htmlFor="od-dream" className="od-figlabel block">
        {tx(`جملة واحدة عن يوم عائلتك في ${YEAR}`, `One sentence about your family’s day in ${YEAR}`)}
      </label>
      <textarea
        id="od-dream"
        value={dream}
        maxLength={MAX}
        rows={3}
        dir="auto"
        onChange={(e) => {
          setDream(e.target.value);
          if (state.error || state.sent) setState({ busy: false, sent: false, error: '' });
        }}
        placeholder={tx(`في ${YEAR}، تستيقظ عائلتي على…`, `In ${YEAR}, my family wakes up to…`)}
        className="od-page mt-3"
      />
      <p className="od-hint mt-2">
        {dream.length} / {MAX}
      </p>

      {HAS_DB && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="od-name" className="od-hint block">
              {tx('اسمك (للنشر على الجدار)', 'Your name (for the wall)')}
            </label>
            <input id="od-name" value={name} maxLength={60} dir="auto" onChange={(e) => setName(e.target.value)} className="od-field mt-2" />
          </div>
          <div>
            <label htmlFor="od-city" className="od-hint block">
              {tx('مدينتك', 'Your city')}
            </label>
            <input
              id="od-city"
              value={city}
              maxLength={60}
              dir="auto"
              onChange={(e) => setCity(e.target.value)}
              placeholder={tx('جدة', 'Jeddah')}
              className="od-field mt-2"
            />
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} className="od-plate od-btn">
          {tx('انسخ جملتك', 'Copy your sentence')}
        </button>
        {HAS_DB && (
          <button type="button" onClick={post} disabled={state.busy || state.sent} className="od-btn od-btn-solid">
            {state.busy ? tx('جارٍ الإرسال', 'Sending') : tx('انشرها على جدار الرؤى', 'Post it to the vision wall')}
          </button>
        )}
      </div>
      {HAS_DB && (
        <p className="od-hint mt-3">
          {tx('تظهر الجملة على الجدار بعد مراجعتها.', 'Your sentence appears on the wall after it is reviewed.')}
        </p>
      )}
      <div aria-live="polite" className="mt-3">
        {state.error && <p className="od-alert">{state.error}</p>}
        {state.sent && (
          <p className="od-done">
            {tx('وصلت جملتك، وستظهر على جدار الرؤى بعد المراجعة.', 'Your sentence has arrived and will appear on the vision wall after review.')}
          </p>
        )}
      </div>
    </div>
  );
}
