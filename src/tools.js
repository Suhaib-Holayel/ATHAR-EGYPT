import { BarChart3, BookMarked, Camera, Droplet, GitCompareArrows, HelpCircle, Landmark, Mail, Newspaper, Stamp, SunMoon, TrainFront } from 'lucide-react';

// The tool pages, listed once and reused by the navbar, the command palette, the home section and the footer.
export const TOOLS = [
  {
    key: 'letters',
    icon: Mail,
    ar: 'رسائل إلى البيت',
    en: 'Letters Home',
    sub: { ar: 'بطاقة من جدة إلى أهلك في مصر، طابعها مشروع من مشروعات بلدك.', en: 'A postcard from Jeddah to your family in Egypt, with a national project as its stamp.' },
  },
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
    key: 'facts',
    icon: Newspaper,
    ar: 'مكتب التحقّق',
    en: 'The Fact Desk',
    sub: { ar: 'عبارات عن مشروعات مصر، بعضها مُحرّف عمدًا: اختمها بحكمك ثم افتح المصدر.', en: "Claims about Egypt's projects, some altered on purpose: stamp your verdict, then open the source." },
  },
  {
    key: 'day',
    icon: SunMoon,
    ar: 'يوم، مرّتين',
    en: 'One Day, Twice',
    sub: { ar: 'يوم عائلة مصرية مرّتين: كما كان وكما صار. اسحب الخط لترى ما تغيّر.', en: 'One Egyptian family’s day, told twice: as it was and as it is. Drag the line to see what changed.' },
  },
  {
    key: 'drop',
    icon: Droplet,
    ar: 'قطرة واحدة',
    en: 'One Drop',
    sub: { ar: 'تتبّع قطرة من النيل حتى البحر، وقرّر بنفسك كم مرة تُستخدم.', en: 'Follow a drop from the Nile to the sea, and decide how many times it is used.' },
  },
  {
    key: 'obelisk',
    icon: Landmark,
    ar: 'السطر الأخير',
    en: 'The Last Register',
    sub: { ar: 'انزل على مسلّة نُقشت عليها حكاية مصر، واكتب في قاعدتها سطرك الأخير.', en: 'Descend an obelisk carved with Egypt’s story, and carve your own line at its base.' },
  },
  {
    key: 'train',
    icon: TrainFront,
    ar: 'مقعد بجوار النافذة',
    en: 'Window Seat',
    sub: { ar: 'رحلة متخيّلة من المتوسط إلى البحر الأحمر، تمرّ فيها مشروعات مصر خلف زجاج النافذة.', en: 'An imagined ride from the Mediterranean to the Red Sea, with Egypt’s projects passing outside the glass.' },
  },
];
