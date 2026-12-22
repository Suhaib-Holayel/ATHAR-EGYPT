import { BarChart3, BookMarked, Camera, GitCompareArrows, HelpCircle, Stamp, SunMoon } from 'lucide-react';

// The tool pages, listed once and reused by the navbar, the command palette, the home section and the footer.
export const TOOLS = [
  {
    key: 'quiz',
    icon: HelpCircle,
    ar: 'اختبر معلوماتك',
    en: 'Test yourself',
    sub: { ar: 'أسئلة تتغير في كل جولة، وكل إجابة معها مصدرها الرسمي.', en: 'Questions change every round, and every answer comes with its official source.' },
  },
  {
    key: 'compare',
    icon: GitCompareArrows,
    ar: 'قارن مشروعين',
    en: 'Compare two projects',
    sub: { ar: 'ضع أي مشروعين جنبًا إلى جنب: الأرقام والأثر والمصدر.', en: 'Put any two projects side by side: figures, impact and source.' },
  },
  {
    key: 'numbers',
    icon: BarChart3,
    ar: 'مصر بالأرقام',
    en: 'Egypt in numbers',
    sub: { ar: 'رسوم معلوماتية مبنية من بيانات المعرض نفسها.', en: 'Infographics built from the gallery’s own data.' },
  },
  {
    key: 'passport',
    icon: Stamp,
    ar: 'جواز المعرض',
    en: 'Gallery passport',
    sub: { ar: 'ختم لكل لوحة تقرؤها، وأوسمة، وشهادة باسمك.', en: 'A stamp for every plaque you read, badges, and a certificate in your name.' },
  },
  {
    key: 'photos',
    icon: Camera,
    ar: 'جدار الصور',
    en: 'Photo wall',
    sub: { ar: 'كل الصور الحقيقية في مكان واحد، مع أسماء مصوريها.', en: 'Every real photograph in one place, with its photographer credited.' },
  },
  {
    key: 'sources',
    icon: BookMarked,
    ar: 'سجل المصادر',
    en: 'Source register',
    sub: { ar: 'قائمة بكل مصدر رسمي يستند إليه المعرض، قابلة للنسخ والطباعة.', en: 'A list of every official source behind the gallery, ready to copy or print.' },
  },
  {
    key: 'day',
    icon: SunMoon,
    ar: 'يوم، مرّتين',
    en: 'One Day, Twice',
    sub: { ar: 'يوم عائلة مصرية مرّتين: كما كان وكما صار. اسحب الخط لترى ما تغيّر.', en: 'One Egyptian family’s day, told twice: as it was and as it is. Drag the line to see what changed.' },
  },
];
