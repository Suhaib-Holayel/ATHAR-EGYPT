// Plain-language messages for young Egyptians, keyed by milestone id.
//
// `scale`, the official figures translated into something you can picture.
//             These are simplified estimates calculated from the verified numbers in
//             achievements.js (football pitch ≈ 7,140 m² / 105 m long; Egypt ≈ 107 million people;
//             Singapore ≈ 735 km²). Keep every comparison traceable to an official figure.
// `sustain`, why the project matters for a sustainable Egypt.

import { MORE_MESSAGES } from './more.js';

const CORE_MESSAGES = {
  gem: {
    scale: {
      ar: 'موقعه يعادل نحو 68 ملعب كرة قدم، ولو وقفت دقيقة واحدة أمام كل قطعة لاحتجت أكثر من 69 يومًا متواصلة لترى المجموعة كلها.',
      en: 'The site equals about 68 football pitches, and spending one minute at each artifact would take more than 69 days non-stop.',
    },
    sustain: {
      ar: 'السياحة الثقافية مورد متجدد لا ينضب: كل زائر يعني دخلًا بالعملة الصعبة وفرص عمل للشباب، والمبنى مصمم لتوفير الطاقة والمياه حتى يبقى تراثنا محفوظًا للأجيال القادمة.',
      en: 'Cultural tourism is a resource that never runs out: every visitor brings foreign currency and jobs for young people, and the building is designed to save energy and water so our heritage lasts for generations.',
    },
  },
  arts: {
    scale: {
      ar: 'تخيّل دار أوبرا ومسارح ومكتبة ومتاحف وقاعات فنون في مكان واحد، حيّ كامل مخصّص للإبداع، لا مبنى واحد.',
      en: 'Picture an opera house, theatres, a library, museums and art halls in one place, a whole district built for creativity, not a single building.',
    },
    sustain: {
      ar: 'الاقتصاد الإبداعي قطاع متنامٍ في العالم كله؛ والاستثمار في الثقافة يحمي هويتنا ويحوّل مواهب الشباب في الموسيقى والمسرح والفنون إلى مهن ومصادر دخل.',
      en: 'The creative economy is growing worldwide; investing in culture protects our identity and turns young talent in music, theatre and the arts into careers and income.',
    },
  },
  'hayah-karima': {
    scale: {
      ar: 'نحو 58 مليون مستفيد، أي أكثر من نصف المصريين. هذا ليس مشروعًا في قرية، بل في نصف وطن.',
      en: 'About 58 million beneficiaries, more than half of all Egyptians. This is not a project in a village; it is a project in half a nation.',
    },
    sustain: {
      ar: 'التنمية المستدامة تبدأ من القرية: حين تتوفر المياه النظيفة والصرف والمدرسة وفرصة العمل قرب البيت، يبقى الشباب في قراهم ويبنونها بدل الهجرة إلى المدن المزدحمة.',
      en: 'Sustainable development starts in the village: when clean water, sanitation, a school and a job are close to home, young people stay and build their villages instead of moving to crowded cities.',
    },
  },
  'health-100m': {
    scale: {
      ar: '289 مليون خدمة طبية تعني أكثر من خدمتين ونصف لكل مواطن مصري.',
      en: '289 million medical services means more than two and a half services for every Egyptian.',
    },
    sustain: {
      ar: 'شعب سليم هو أساس اقتصاد قوي: الكشف المبكر أرخص من العلاج المتأخر، ويحمي الأسر من الفقر بسبب المرض، ويُبقي الشباب قادرين على الدراسة والعمل.',
      en: 'A healthy people is the foundation of a strong economy: early detection costs less than late treatment, protects families from falling into poverty through illness, and keeps young people able to study and work.',
    },
  },
  benban: {
    scale: {
      ar: 'نحو 37 كم² من الألواح الشمسية، أي أكثر من 5,000 ملعب كرة قدم تحت شمس أسوان.',
      en: 'About 37 km² of solar panels, more than 5,000 football pitches under the Aswan sun.',
    },
    sustain: {
      ar: 'الشمس وقود لا ينفد ولا نستورده: كل ميجاوات من بنبان يوفّر غازًا يمكن تصديره، ويقلل الانبعاثات، ويقرّب مصر من أهدافها في الطاقة النظيفة.',
      en: 'The sun is a fuel that never runs out and is never imported: every megawatt from Benban saves gas that can be exported, cuts emissions and brings Egypt closer to its clean-energy goals.',
    },
  },
  monorail: {
    scale: {
      ar: '56.5 كيلومترًا معلّقة فوق الطريق، بلا سائق وبلا زحام، 22 محطة تصل شرق القاهرة بالعاصمة الجديدة.',
      en: '56.5 km suspended above the road, with no driver and no traffic, 22 stations linking East Cairo with the new capital.',
    },
    sustain: {
      ar: 'كل راكب يترك سيارته ويركب المونوريل يعني وقودًا أقل وهواءً أنقى وساعات أقل في الزحام؛ النقل الجماعي الكهربائي هو أساس المدن المستدامة.',
      en: 'Every rider who leaves the car for the monorail means less fuel, cleaner air and fewer hours in traffic; electric mass transit is the backbone of sustainable cities.',
    },
  },
  'egypt-saudi-grid': {
    scale: {
      ar: '3,000 ميجاوات تعادل أكثر من ضعف ما ينتجه مجمع بنبان اليوم، كهرباء تتبادلها مصر والمملكة في الاتجاهين.',
      en: '3,000 MW is more than twice what Benban produces today, electricity that Egypt and the Kingdom exchange in both directions.',
    },
    sustain: {
      ar: 'لأن ذروة الاستهلاك في البلدين تأتي في أوقات مختلفة، يتبادلان الكهرباء بدل بناء محطات جديدة، ويصبح تصدير فائض الطاقة النظيفة ممكنًا، ومصر تتحول إلى ممر للطاقة بين آسيا وأفريقيا.',
      en: 'Because peak demand comes at different hours in each country, they share power instead of building new plants, and exporting surplus clean energy becomes possible, turning Egypt into an energy bridge between Asia and Africa.',
    },
  },
  'sokhna-port': {
    scale: {
      ar: 'أرصفة جديدة بطول 18 كيلومترًا، كأن أكثر من 170 ملعب كرة قدم مصفوفة واحدًا بعد الآخر على شاطئ البحر الأحمر.',
      en: '18 km of new berths, like more than 170 football pitches laid end to end along the Red Sea shore.',
    },
    sustain: {
      ar: 'التجارة البحرية شريان الاقتصاد: ميناء عميق ومؤتمت يجذب خطوط الملاحة العالمية إلى مصر، فيتحول موقعها بين البحرين إلى صادرات ودخل وفرص عمل دائمة، بدل أن تمر السفن دون أن تتوقف.',
      en: 'Sea trade is the lifeline of the economy: a deep, automated port draws global shipping lines to Egypt, turning its position between two seas into exports, income and lasting jobs instead of ships that pass without stopping.',
    },
  },
  'nac-sczone': {
    scale: {
      ar: 'مساحة العاصمة الجديدة نحو 688 كم²، تقترب من مساحة دولة سنغافورة بأكملها.',
      en: 'The new capital covers about 688 km², close to the size of the entire country of Singapore.',
    },
    sustain: {
      ar: 'نقل الوزارات إلى مدينة ذكية يخفف الضغط عن القاهرة، والمنطقة الاقتصادية تجذب مصانع تنتج في مصر وتصدّر للعالم، وظائف لجيل كامل واقتصاد أقل اعتمادًا على الاستيراد.',
      en: 'Moving ministries to a smart city eases the pressure on Cairo, and the economic zone draws factories that make in Egypt and export to the world, jobs for a whole generation and an economy less dependent on imports.',
    },
  },
  'suez-canal': {
    scale: {
      ar: '26,434 سفينة في عام واحد تعني نحو 72 سفينة كل يوم، أي سفينة كل 20 دقيقة تقريبًا.',
      en: '26,434 ships in one year means about 72 ships every day, roughly one every 20 minutes.',
    },
    sustain: {
      ar: 'القناة مورد دائم لا يعتمد على ثروة تنضب، بل على موقع مصر نفسه. تطويرها المستمر يحافظ على مكانتها أمام الطرق المنافسة ويضمن دخلها للأجيال القادمة.',
      en: 'The canal is a lasting resource that depends on no finite reserve, only on Egypt’s own location. Developing it continuously keeps it ahead of rival routes and secures its income for coming generations.',
    },
  },
  'national-roads': {
    scale: {
      ar: '6,500 كيلومتر من الطرق الجديدة تعادل نحو ستة أضعاف المسافة من الإسكندرية إلى أسوان.',
      en: '6,500 km of new roads is about six times the distance from Alexandria to Aswan.',
    },
    sustain: {
      ar: 'الطريق أول شرط للتنمية: به تصل المدرسة والمستشفى والمصنع إلى أماكن لم يكن يصلها أحد، ويتوزع السكان والعمل خارج الوادي الضيق.',
      en: 'A road is the first condition of development: it carries the school, the hospital and the factory to places no one could reach, and spreads people and work beyond the narrow valley.',
    },
  },
  'ports-network': {
    scale: {
      ar: 'من 12 إلى 40 مليون حاوية سنويًا: أكثر من ثلاثة أضعاف ما تتداوله موانئ مصر.',
      en: 'From 12 to 40 million containers a year: more than three times what Egypt’s ports handle.',
    },
    sustain: {
      ar: 'اقتصاد يعتمد على التجارة والخدمات اللوجستية أكثر تنوعًا وأقدر على الصمود، ويحوّل موقع مصر إلى دخل دائم لا يتأثر بتقلب سلعة واحدة.',
      en: 'An economy built on trade and logistics is more diverse and more resilient, and turns Egypt’s location into lasting income that does not swing with a single commodity.',
    },
  },
  'high-speed-rail': {
    scale: {
      ar: 'أكثر من 2,000 كيلومتر: كأنك تسافر من الإسكندرية إلى أسوان ثم تعود، بسرعة تتجاوز ضعف السرعة القصوى على الطريق السريع.',
      en: 'More than 2,000 km: like travelling from Alexandria to Aswan and back, at more than twice the motorway speed limit.',
    },
    sustain: {
      ar: 'القطار الكهربائي ينقل الناس والبضائع بانبعاثات أقل كثيرًا من السيارات والشاحنات، ويخفف الضغط على الطرق، ويقرّب المدن الجديدة من القديمة.',
      en: 'Electric rail moves people and freight with far lower emissions than cars and trucks, takes pressure off the roads and brings new cities closer to old ones.',
    },
  },
  'gas-hub': {
    scale: {
      ar: '102 كشف في 22 شهرًا تعني كشفًا جديدًا كل أسبوع تقريبًا.',
      en: '102 discoveries in 22 months means roughly one new discovery every week.',
    },
    sustain: {
      ar: 'الغاز وقود انتقالي يؤمّن الكهرباء والصناعة إلى أن تكتمل مشروعات الطاقة النظيفة، ودور مصر كملتقى إقليمي يمنحها وزنًا في أمن الطاقة للمنطقة وأوروبا.',
      en: 'Gas is a transition fuel that secures electricity and industry while clean-energy projects are completed, and Egypt’s role as a regional crossroads gives it weight in energy security for the region and Europe.',
    },
  },
  dabaa: {
    scale: {
      ar: '4,800 ميجاوات تعادل أكثر من ثلاثة أضعاف ما ينتجه مجمع بنبان للطاقة الشمسية اليوم.',
      en: '4,800 MW is more than three times what Benban Solar Park produces today.',
    },
    sustain: {
      ar: 'الطاقة النووية تولد كهرباء ثابتة ليلًا ونهارًا دون انبعاثات كربونية مباشرة، فتكمل الشمس والرياح وتقلل الاعتماد على الوقود المستورد.',
      en: 'Nuclear power generates steady electricity day and night with no direct carbon emissions, complementing solar and wind and reducing reliance on imported fuel.',
    },
  },
};

export const MESSAGES = { ...CORE_MESSAGES, ...MORE_MESSAGES };
