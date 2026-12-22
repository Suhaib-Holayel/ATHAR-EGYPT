import Emblem from './Emblem.jsx';
import { useApp } from '../app.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { HAS_DB } from '../db.jsx';
import { useLang } from '../i18n.js';
import { canShare, copyText, shareNative, siteUrl } from '../share.js';
import { TOOLS } from '../tools.js';

// Small, quiet and complete, like the foot of an Apple page: every destination, in 12 px.
export default function Footer() {
  const { t, tx } = useLang();
  const { openAbout, openPage, goSection, openFeedback, openHelp, toast } = useApp();

  const share = async () => {
    const data = {
      title: 'أَثَر | ATHAR',
      text: tx(`أثر: ${ACHIEVEMENTS.length} مشروعًا مصريًا موثقًا بمصادرها الرسمية.`, `Athar: ${ACHIEVEMENTS.length} Egyptian projects, each with its official source.`),
      url: siteUrl(),
    };
    if (canShare() && (await shareNative(data))) return;
    if (await copyText(data.url)) toast({ ar: 'نُسخ رابط الموقع.', en: 'The site link was copied.' });
  };

  const link = 'py-1 text-start text-xs text-nile/75 transition-colors duration-200 hover:text-nile hover:underline';
  const head = 'text-xs font-semibold text-nile';
  return (
    <footer className="border-t border-hairline bg-alabaster text-nile">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="border-b border-hairline py-5 text-xs leading-relaxed text-nile/65">
          {tx(
            'أثر سجل رقمي موثق لإنجازات مصر، مشاركة في مسابقة «أبدع لوطنك 2» تحت شعار «مصر: هويتي وانتمائي وحلمي للمستقبل». مشروع طلابي مستقل، ليس موقعًا رسميًا للقنصلية أو لأي جهة حكومية.',
            'Athar is a verified digital chronicle of Egypt’s milestones, an entry to «Ibdaa Li Watanak 2» under the theme “Egypt: My Identity, My Belonging, and My Dream for the Future.” An independent student project, not an official website of the Consulate or any government body.'
          )}
        </p>

        <nav className="grid grid-cols-2 gap-8 py-8 sm:grid-cols-4" aria-label={tx('خريطة الموقع', 'Site map')}>
          <div>
            <p className={head}>{tx('المعرض', 'The gallery')}</p>
            <ul className="mt-2">
              {[
                ['gallery', tx('القاعات الثلاث', 'The three halls')],
                ['top', tx('ضفّتان: من جدة إلى البيت', 'Two Shores: from Jeddah to home')],
                ['explore', tx('الخريطة والفهرس', 'Map and index')],
                ['thinktank', tx('مختبر أفكار الشباب', 'Youth Think Tank')],
                ['pulse', tx('التصويت والتعهدات', 'Poll and pledges')],
                ['wall', tx('جدار الرؤى', 'Vision wall')],
              ].map(([id, label]) => (
                <li key={id}>
                  <button onClick={() => goSection(id)} className={link}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={head}>{tx('الأدوات', 'Tools')}</p>
            <ul className="mt-2">
              {TOOLS.map((tool) => (
                <li key={tool.key}>
                  <button onClick={() => openPage(tool.key)} className={link}>
                    {t(tool)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={head}>{tx('عن الموقع', 'About')}</p>
            <ul className="mt-2">
              <li>
                <button onClick={openAbout} className={link}>
                  {tx('عن أثر والمنهجية', 'About and methodology')}
                </button>
              </li>
              <li>
                <button onClick={() => openFeedback()} className={link}>
                  {tx('أرسل تصحيحًا أو اقتراحًا', 'Send a correction or a suggestion')}
                </button>
              </li>
              <li>
                <button onClick={share} className={link}>
                  {tx('شارك الموقع', 'Share the site')}
                </button>
              </li>
              <li className="hidden lg:block">
                <button onClick={openHelp} className={link}>
                  {tx('اختصارات لوحة المفاتيح', 'Keyboard shortcuts')}
                </button>
              </li>
              {HAS_DB && (
                <li>
                  <button onClick={() => openPage('admin')} className={link}>
                    {tx('صفحة المشرف', 'Moderator page')}
                  </button>
                </li>
              )}
            </ul>
          </div>
          <div>
            <p className={head}>{tx('المزيد', 'More')}</p>
            <ul className="mt-2">
              <li>
                <a href="https://sis.gov.eg" target="_blank" rel="noopener noreferrer" className={`${link} inline-block`}>
                  {tx('الهيئة العامة للاستعلامات', 'State Information Service')}
                </a>
              </li>
              <li>
                <a href="/drive.html" className={`${link} inline-block`}>
                  {tx('جولة ثلاثية الأبعاد (15 محطة)', '3D drive (15 milestones)')}
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div className="flex flex-col gap-3 border-t border-hairline py-5 text-xs text-nile/65 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <Emblem className="h-5 w-5" />
            {tx(`حقوق النشر © ${new Date().getFullYear()} أثر. المصادر: الهيئة العامة للاستعلامات.`, `Copyright © ${new Date().getFullYear()} Athar. Sources: State Information Service.`)}
          </p>
          <p>{tx('جدة، المملكة العربية السعودية', 'Jeddah, Saudi Arabia')}</p>
        </div>
      </div>
    </footer>
  );
}
