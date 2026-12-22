// أَثَر | ATHAR | verified dataset.
// Every `source.url` below is an official State Information Service (SIS) page supplied
// with the project brief, plus the SIS reports on Sokhna Port (May 2026). Do not add a milestone without a primary official source.

import { MORE, MORE_IMAGES, MORE_REGIONS } from './more.js';

export const PILLARS = {
  identity: {
    ar: 'هويتي',
    en: 'My Identity',
    sub: { ar: 'الهوية والتراث', en: 'Identity & Heritage' },
    chapter: 'I',
  },
  belonging: {
    ar: 'انتمائي',
    en: 'My Belonging',
    sub: { ar: 'الانتماء والإنجاز الحديث', en: 'Belonging & Modern Milestones' },
    chapter: 'II',
  },
  future: {
    ar: 'حلمي للمستقبل',
    en: 'My Dream for the Future',
    sub: { ar: 'المستقبل ورؤية مصر 2030', en: 'Dream for the Future & Vision 2030' },
    chapter: 'III',
  },
};

// Map regions, lon/lat are projected onto the stylised SVG map in EgyptMap.jsx.
export const REGIONS = {
  giza: { ar: 'الجيزة', en: 'Giza', lon: 31.13, lat: 29.98 },
  capital: { ar: 'العاصمة الإدارية الجديدة', en: 'New Administrative Capital', lon: 31.75, lat: 30.02 },
  suez: { ar: 'قناة السويس', en: 'Suez Canal', lon: 32.3, lat: 30.6 },
  dabaa: { ar: 'الضبعة', en: 'El Dabaa', lon: 28.45, lat: 31.03 },
  sokhna: { ar: 'العين السخنة', en: 'Ain Sokhna Port', lon: 32.36, lat: 29.6 },
  aswan: { ar: 'أسوان', en: 'Aswan', lon: 32.9, lat: 24.09 },
  redsea: { ar: 'البحر الأحمر، تبوك', en: 'Red Sea, Tabuk Interconnection', lon: 36.57, lat: 28.38 },
  ...MORE_REGIONS,
};

const SIS = {
  ar: 'الهيئة العامة للاستعلامات',
  en: 'State Information Service (SIS)',
};

const CORE = [
  {
    id: 'gem',
    pillar: 'identity',
    regions: ['giza'],
    graphic: 'museum',
    image: {
      src: '/images/gem.jpg',
      position: 'center',
      alt: { ar: 'بهو الدرج العظيم داخل المتحف المصري الكبير', en: 'The Grand Staircase inside the Grand Egyptian Museum' },
      credit: { author: 'Amr F. Nagy', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:Grand_Egyptian_Museum_2025.jpg' },
    },
    title: { ar: 'المتحف المصري الكبير', en: 'Grand Egyptian Museum' },
    location: { ar: 'الجيزة، هضبة الأهرامات', en: 'Giza, Pyramids Plateau' },
    metric: { ar: '+100,000 قطعة أثرية على 490,000 م²', en: '100,000+ artifacts across 490,000 m²' },
    summary: {
      ar: 'أكبر متحف في العالم مخصص لحضارة واحدة، يطل على الأهرامات ويجمع كنوز مصر القديمة تحت سقف واحد.',
      en: 'The world’s largest museum devoted to a single civilisation, facing the Pyramids and uniting ancient Egypt’s treasures under one roof.',
    },
    overview: {
      ar: 'يقف المتحف المصري الكبير على بُعد خطوات من أهرامات الجيزة، جسرًا بين سبعة آلاف عام من الحضارة وأحدث معايير العرض المتحفي. يضم أكثر من مئة ألف قطعة أثرية، من بينها المجموعة الكاملة لكنوز الملك توت عنخ آمون معروضة معًا لأول مرة، ويستقبل زواره تمثال رمسيس الثاني في البهو العظيم. صُمم المبنى وفق مبادئ الاستدامة الحديثة في كفاءة الطاقة والمياه، ليقدّم نموذجًا يمزج التراث العريق بمسؤولية المستقبل.',
      en: 'Steps from the Giza Pyramids, the Grand Egyptian Museum bridges seven thousand years of civilisation with the latest standards of museum design. It holds more than 100,000 artifacts, including Tutankhamun’s complete collection, displayed together for the first time, while the colossal statue of Ramesses II greets visitors in the Grand Atrium. The building follows modern sustainability principles in energy and water efficiency, blending ancient heritage with responsibility for the future.',
    },
    stats: [
      { value: '100,000+', label: { ar: 'قطعة أثرية', en: 'Artifacts' } },
      { value: '490,000 m²', label: { ar: 'مساحة الموقع', en: 'Site area' } },
      { value: '5,000+', label: { ar: 'قطعة من كنوز توت عنخ آمون', en: 'Tutankhamun treasures' } },
    ],
    impact: {
      ar: 'يوفر آلاف فرص العمل في السياحة والترميم والخدمات، ويضم مركزًا للترميم يدرّب أجيالًا من المرممين المصريين، ويفتح أمام الطلاب والأسر نافذة حيّة على تاريخهم.',
      en: 'It creates thousands of jobs in tourism, conservation and services, hosts a conservation centre training new generations of Egyptian restorers, and gives students and families a living window onto their own history.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/news/grand-egyptian-museum-blends-ancient-heritage-with-modern-sustainability/',
      publisher: SIS,
    },
  },
  {
    id: 'arts',
    pillar: 'identity',
    regions: ['capital'],
    graphic: 'arts',
    title: { ar: 'مدينة الفنون والثقافة', en: 'City of Arts & Culture' },
    location: { ar: 'العاصمة الإدارية الجديدة', en: 'New Administrative Capital' },
    metric: { ar: 'أكبر مركز ثقافي في الشرق الأوسط', en: 'Largest cultural hub in the Middle East' },
    summary: {
      ar: 'صرح ثقافي متكامل في قلب العاصمة الجديدة يجمع دار الأوبرا والمسارح والمكتبة والمتاحف وقاعات الفنون.',
      en: 'An integrated cultural landmark at the heart of the new capital, bringing together an opera house, theatres, a library, museums and art halls.',
    },
    overview: {
      ar: 'تمثل مدينة الفنون والثقافة القلب الثقافي للعاصمة الإدارية الجديدة، إذ تضم دار أوبرا كبرى ومسارح متعددة ومكتبة مركزية ومتاحف وقاعات للعرض والموسيقى والفنون التشكيلية. صُممت لتكون منصة للمبدعين المصريين والعرب، ومساحة يلتقي فيها الإرث الفني المصري العريق بلغة العمارة المعاصرة، لتؤكد أن الثقافة ركيزة أساسية في بناء الجمهورية الجديدة.',
      en: 'The City of Arts & Culture is the cultural heart of the New Administrative Capital, housing a grand opera house, multiple theatres, a central library, museums and halls for music and the visual arts. It is designed as a stage for Egyptian and Arab creators, a place where Egypt’s deep artistic heritage meets contemporary architecture, affirming culture as a pillar of the new republic.',
    },
    stats: [
      { value: { ar: 'الأكبر', en: '#1' }, label: { ar: 'مركز ثقافي في الشرق الأوسط', en: 'Cultural hub in the Middle East' } },
      { value: { ar: 'أوبرا', en: 'Opera' }, label: { ar: 'دار أوبرا ومسارح متعددة', en: 'Opera house & multiple theatres' } },
      { value: { ar: 'متكاملة', en: 'All-in-one' }, label: { ar: 'مكتبة ومتاحف وقاعات فنون', en: 'Library, museums & art halls' } },
    ],
    impact: {
      ar: 'تتيح للشباب مسارح ومعارض وورش عمل بمعايير عالمية، وتمنح الفنانين المصريين منصة كبرى لعرض إبداعهم داخل وطنهم.',
      en: 'It gives young people world-class theatres, exhibitions and workshops, and offers Egyptian artists a major platform to present their work at home.',
    },
    source: {
      url: 'https://sis.gov.eg/en/egypt/culture/cultural-institutions/the-city-of-arts-and-culture-in-the-new-administrative-capital/',
      publisher: SIS,
    },
  },
  {
    id: 'suez-canal',
    pillar: 'identity',
    regions: ['suez'],
    graphic: 'canal',
    title: { ar: 'قناة السويس والقناة الجديدة', en: 'The Suez Canal & the New Canal' },
    location: { ar: 'السويس، الإسماعيلية، بورسعيد', en: 'Suez, Ismailia, Port Said' },
    metric: { ar: '26,434 سفينة وإيرادات قياسية 10.25 مليار دولار في 2023', en: '26,434 ships and a record $10.25 billion in 2023' },
    summary: {
      ar: 'أقصر طريق بين أوروبا وآسيا يمر من مصر. القناة الجديدة اختصرت زمن عبور قافلة الجنوب من 18 إلى 11 ساعة.',
      en: 'The shortest route between Europe and Asia runs through Egypt. The new canal cut southbound convoy transit from 18 hours to 11.',
    },
    overview: {
      ar: 'قناة السويس جزء من هوية مصر ومكانها في العالم: الممر الذي يختصر الطريق بين الشرق والغرب. شمل مشروع القناة الجديدة أعمالًا بطول 72 كيلومترًا، منها قناة جديدة من الكيلو 60 إلى الكيلو 95، فانخفض زمن عبور قافلة الجنوب من 18 إلى 11 ساعة. وتستوعب القناة 100% من سفن الحاويات و92.3% من أسطول سفن الصب العالمي. وسجلت عام 2023 أعلى إيرادات في تاريخها، 10.25 مليار دولار من 26,434 سفينة، قبل أن تتراجع الإيرادات إلى 3.991 مليار دولار عام 2024، وهو ما يذكّر بأهمية استقرار المنطقة لهذا الشريان العالمي.',
      en: 'The Suez Canal is part of Egypt’s identity and its place in the world: the passage that shortens the route between East and West. The new canal project covered 72 km of works, including a new channel from km 60 to km 95, cutting southbound convoy transit from 18 hours to 11. The canal can take 100% of container ships and 92.3% of the global bulk fleet. In 2023 it recorded the highest revenue in its history, $10.25 billion from 26,434 vessels, before revenue fell to $3.991 billion in 2024, a reminder of how much this global artery depends on regional stability.',
    },
    stats: [
      { value: '26,434', label: { ar: 'سفينة عبرت في 2023 (رقم قياسي)', en: 'Vessels in 2023 (record)' } },
      { value: { ar: '10.25 مليار $', en: '$10.25B' }, label: { ar: 'إيرادات 2023، الأعلى تاريخيًا', en: '2023 revenue, highest on record' } },
      { value: { ar: '18 ← 11 ساعة', en: '18 → 11 hrs' }, label: { ar: 'زمن عبور قافلة الجنوب', en: 'Southbound convoy transit' } },
    ],
    impact: {
      ar: 'إيرادات القناة بالعملة الصعبة تدعم اقتصاد كل بيت مصري، ومدن القناة الثلاث تعيش على فرص العمل التي تخلقها الملاحة والخدمات واللوجستيات.',
      en: 'The canal’s hard-currency revenue supports the economy of every Egyptian household, and the three canal cities live on the jobs that shipping, services and logistics create.',
    },
    source: {
      url: 'https://sis.gov.eg/en/economy-investment/economy/egyptian-economy-sectors/suez-canal/',
      publisher: SIS,
    },
  },
  {
    id: 'hayah-karima',
    pillar: 'belonging',
    regions: [],
    graphic: 'village',
    title: { ar: 'مبادرة حياة كريمة', en: 'Hayah Karima: Decent Life Initiative' },
    location: { ar: 'ريف مصر، على مستوى الجمهورية', en: 'Rural Egypt, nationwide' },
    metric: { ar: 'تطوير شامل للبنية التحتية والخدمات في الريف', en: 'Comprehensive rural infrastructure & service upgrade' },
    summary: {
      ar: 'مبادرة رئاسية لتطوير قرى الريف المصري بالكامل: مياه وصرف صحي وكهرباء ومدارس ووحدات صحية وطرق.',
      en: 'A presidential initiative to transform Egypt’s villages end-to-end: water, sanitation, power, schools, health units and roads.',
    },
    overview: {
      ar: 'أُطلقت مبادرة «حياة كريمة» عام 2019 لتحسين جودة الحياة في القرى الأكثر احتياجًا، ثم تحولت إلى أكبر مشروع تنموي في تاريخ الريف المصري. تعمل المبادرة على تطوير البنية التحتية من مياه الشرب والصرف الصحي والكهرباء والغاز والطرق، وبناء المدارس والوحدات الصحية ومراكز الشباب، إلى جانب برامج للتمكين الاقتصادي وفرص العمل، بما يقلّص الفجوة بين الريف والحضر.',
      en: 'Launched in 2019 to improve quality of life in Egypt’s most underserved villages, Hayah Karima grew into the largest development programme in the history of rural Egypt. It upgrades infrastructure, drinking water, sanitation, electricity, gas and roads, builds schools, health units and youth centres, and adds economic-empowerment and employment programmes to close the gap between rural and urban Egypt.',
    },
    stats: [
      { value: '2019', label: { ar: 'عام الإطلاق', en: 'Launched' } },
      { value: { ar: '~4,500', en: '~4,500' }, label: { ar: 'قرية مستهدفة', en: 'Villages targeted' } },
      { value: { ar: '58 مليون', en: '58M' }, label: { ar: 'مواطن مستفيد', en: 'Citizens benefiting' } },
    ],
    impact: {
      ar: 'تعني المبادرة أن طفلًا في قرية صغيرة يجد مدرسة قريبة ومياهًا نظيفة ووحدة صحية في قريته، كرامة يومية ملموسة لملايين الأسر.',
      en: 'It means a child in a small village finds a nearby school, clean water and a health unit at home, tangible, everyday dignity for millions of families.',
    },
    source: {
      url: 'https://sis.gov.eg/en/presidency/internal-affairs/presidential-initiatives/decent-life-initiative/',
      publisher: SIS,
    },
  },
  {
    id: 'health-100m',
    pillar: 'belonging',
    regions: [],
    graphic: 'health',
    title: { ar: 'مبادرة 100 مليون صحة', en: '100 Million Healthy Lives' },
    location: { ar: 'على مستوى الجمهورية', en: 'Nationwide' },
    metric: { ar: '+289 مليون خدمة طبية', en: '289 million+ medical services' },
    summary: {
      ar: 'مبادرات رئاسية للكشف المبكر والعلاج المجاني، بدأت بالقضاء على فيروس سي وامتدت لصحة المرأة والطفل والأمراض المزمنة.',
      en: 'Presidential initiatives for free early screening and treatment, starting with Hepatitis C and extending to women’s, children’s and chronic-disease care.',
    },
    overview: {
      ar: 'انطلقت مبادرة «100 مليون صحة» عام 2018 بأكبر حملة مسح طبي في العالم للكشف عن فيروس سي والأمراض غير السارية، وقدّمت العلاج بالمجان. ثم توسعت لتشمل مبادرات صحة المرأة، والكشف المبكر عن ضعف السمع لدى المواليد، وصحة طلاب المدارس، ومتابعة الأمراض المزمنة. وبحسب وزير الصحة، تجاوز إجمالي ما قدمته هذه المبادرات 289 مليون خدمة طبية.',
      en: 'Launched in 2018, 100 Million Healthy Lives began as the world’s largest screening campaign for Hepatitis C and non-communicable diseases, with free treatment. It expanded into women’s health, newborn hearing screening, school-student health and chronic-disease follow-up. According to the Minister of Health, these initiatives have delivered more than 289 million medical services.',
    },
    stats: [
      { value: { ar: '289 مليون+', en: '289M+' }, label: { ar: 'خدمة طبية مقدمة', en: 'Medical services delivered' } },
      { value: '2018', label: { ar: 'عام الإطلاق', en: 'Launched' } },
      { value: { ar: 'مجانًا', en: 'Free' }, label: { ar: 'كشف وعلاج للمواطنين', en: 'Screening & treatment' } },
    ],
    impact: {
      ar: 'أنقذت المبادرة أرواحًا كثيرة بالكشف المبكر، ورفعت عن الأسر عبء تكاليف العلاج، وجعلت الرعاية الصحية حقًا يصل إلى كل محافظة.',
      en: 'Early detection has saved countless lives, treatment costs have been lifted from families, and healthcare has become a right that reaches every governorate.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/news/health-minister-100-million-healthy-lives-initiatives-deliver-289-million-services/',
      publisher: SIS,
    },
  },
  {
    id: 'benban',
    pillar: 'belonging',
    regions: ['aswan'],
    graphic: 'solar',
    image: {
      src: '/images/benban.jpg',
      position: 'center',
      alt: { ar: 'صورة بالقمر الصناعي لمجمع بنبان', en: 'Satellite view of Benban Solar Park' },
      credit: { author: 'Copernicus Sentinel-2, ESA', license: 'Copernicus attribution', url: 'https://commons.wikimedia.org/wiki/File:Benban_Solar_Park.jpg' },
    },
    title: { ar: 'مجمع بنبان للطاقة الشمسية', en: 'Benban Solar Park' },
    location: { ar: 'أسوان', en: 'Aswan' },
    metric: { ar: '1,465 ميجاوات قيد التشغيل', en: '1,465 MW operational' },
    summary: {
      ar: 'من أكبر مجمعات الطاقة الشمسية في العالم، يحوّل شمس أسوان إلى كهرباء نظيفة للشبكة القومية.',
      en: 'One of the world’s largest solar parks, turning Aswan’s sunshine into clean electricity for the national grid.',
    },
    overview: {
      ar: 'يقع مجمع بنبان في صحراء أسوان، ويضم عشرات المحطات الشمسية التي تعمل بقدرة 1,465 ميجاوات، مع خطط للتوسع إلى 2,100 ميجاوات. تفقّده وزير الكهرباء ضمن جهود الدولة لزيادة مساهمة الطاقة المتجددة في مزيج الكهرباء، ويُعد المجمع نموذجًا ناجحًا للشراكة بين الدولة والقطاع الخاص والمؤسسات التمويلية الدولية في مجال الطاقة النظيفة.',
      en: 'Set in the Aswan desert, Benban brings together dozens of solar plants with 1,465 MW in operation and plans to expand to 2,100 MW. Inspected by the Minister of Electricity as part of the state’s push to raise renewables’ share of the power mix, the park is a model of partnership between the state, the private sector and international financiers in clean energy.',
    },
    stats: [
      { value: { ar: '1,465 م.و', en: '1,465 MW' }, label: { ar: 'قدرة قيد التشغيل', en: 'Operational capacity' } },
      { value: { ar: '2,100 م.و', en: '2,100 MW' }, label: { ar: 'القدرة المستهدفة بالتوسع', en: 'Expansion target' } },
      { value: { ar: '~37 كم²', en: '~37 km²' }, label: { ar: 'مساحة المجمع', en: 'Park area' } },
    ],
    impact: {
      ar: 'يمد مئات الآلاف من المنازل بكهرباء نظيفة، ويخفض الانبعاثات، ويوفر وظائف فنية لشباب الصعيد في صناعة المستقبل.',
      en: 'It powers hundreds of thousands of homes with clean electricity, cuts emissions, and creates technical jobs for young people in Upper Egypt in the industry of the future.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/news/electricity-minister-inspects-1-465-megawatt-benban-solar-park/',
      publisher: SIS,
    },
  },
  {
    id: 'monorail',
    pillar: 'belonging',
    regions: ['capital'],
    graphic: 'monorail',
    image: {
      src: '/images/monorail.jpg',
      position: 'center 30%',
      alt: { ar: 'قطار المونوريل أثناء التجارب على المسار المعلق', en: 'A monorail train during trial runs on the elevated track' },
      credit: { author: 'Walid777999', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Administrative_Capital_Monorail_Experiences.jpg' },
    },
    title: { ar: 'مونوريل شرق النيل', en: 'East Nile Monorail' },
    location: { ar: 'القاهرة، العاصمة الإدارية', en: 'Cairo, New Capital' },
    metric: { ar: '56.5 كم نقل آلي بدون سائق، 22 محطة', en: '56.5 km driverless transit, 22 stations' },
    summary: {
      ar: 'قطار معلّق آلي بالكامل يربط شرق القاهرة بالعاصمة الإدارية الجديدة بسرعة وأمان ودون انبعاثات مباشرة.',
      en: 'A fully automated elevated monorail linking East Cairo with the New Administrative Capital, fast, safe and emission-free at the point of use.',
    },
    overview: {
      ar: 'يمتد مونوريل شرق النيل لمسافة 56.5 كيلومترًا عبر 22 محطة، ليربط مدينة نصر وشرق القاهرة بالعاصمة الإدارية الجديدة. يعمل القطار آليًا بالكامل دون سائق، ويسير على مسار معلّق لا يزاحم حركة الشوارع، ضمن منظومة متكاملة للنقل الجماعي الحديث تشمل المترو والقطار الكهربائي الخفيف.',
      en: 'The East Nile Monorail runs 56.5 km across 22 stations, connecting Nasr City and East Cairo with the New Administrative Capital. Fully automated and driverless, it travels on an elevated guideway that never competes with street traffic, as part of an integrated modern mass-transit network alongside the metro and the light rail.',
    },
    stats: [
      { value: { ar: '56.5 كم', en: '56.5 km' }, label: { ar: 'طول المسار', en: 'Route length' } },
      { value: '22', label: { ar: 'محطة', en: 'Stations' } },
      { value: { ar: 'آلي 100%', en: '100%' }, label: { ar: 'تشغيل بدون سائق', en: 'Driverless operation' } },
    ],
    impact: {
      ar: 'يختصر زمن الرحلة اليومية للموظفين والطلاب، ويخفف الزحام وتلوث الهواء، ويقرّب فرص العمل في العاصمة الجديدة من سكان القاهرة.',
      en: 'It shortens daily commutes for workers and students, eases congestion and air pollution, and brings jobs in the new capital within reach of Cairo’s residents.',
    },
    source: {
      url: 'https://sis.gov.eg/en/presidency/internal-affairs/national-projects/east-nile-monorail/',
      publisher: SIS,
    },
  },
  {
    id: 'national-roads',
    pillar: 'belonging',
    regions: [],
    graphic: 'roads',
    title: { ar: 'المشروع القومي للطرق والكباري', en: 'National Roads & Bridges Project' },
    location: { ar: 'على مستوى الجمهورية', en: 'Nationwide' },
    metric: { ar: '6,500 كم من الطرق الجديدة من أصل 7,000 مخططة', en: '6,500 km of new roads built, of 7,000 planned' },
    summary: {
      ar: 'شبكة طرق ومحاور جديدة تربط المحافظات بالموانئ والمناطق الصناعية واللوجستية.',
      en: 'A new network of roads and axes linking the governorates with ports, industrial zones and logistics hubs.',
    },
    overview: {
      ar: 'يستهدف المشروع القومي للطرق إنشاء 7,000 كيلومتر من الطرق الجديدة، اكتمل منها 6,500 كيلومتر، إلى جانب 8,500 كيلومتر من الطرق القائمة ضمن خطة التطوير. تربط هذه الشبكة الموانئ البحرية والموانئ الجافة والمناطق اللوجستية بمراكز الإنتاج والاستهلاك، وتفتح الصحراء أمام مدن ومصانع ومزارع جديدة.',
      en: 'The National Roads Project targets 7,000 km of new roads, of which 6,500 km are complete, alongside 8,500 km of existing roads in the development plan. The network connects seaports, dry ports and logistics zones with centres of production and consumption, and opens the desert to new cities, factories and farms.',
    },
    stats: [
      { value: { ar: '6,500 كم', en: '6,500 km' }, label: { ar: 'طرق جديدة اكتملت', en: 'New roads completed' } },
      { value: { ar: '7,000 كم', en: '7,000 km' }, label: { ar: 'إجمالي المخطط', en: 'Total planned' } },
      { value: { ar: '8,500 كم', en: '8,500 km' }, label: { ar: 'طرق قائمة ضمن خطة التطوير', en: 'Existing roads in the plan' } },
    ],
    impact: {
      ar: 'رحلات أقصر وأكثر أمانًا بين المحافظات، وبضائع تصل أسرع وبتكلفة أقل، وفرص عمل تنشأ حيثما وصل الطريق.',
      en: 'Shorter, safer journeys between governorates, goods that arrive faster and cheaper, and jobs that appear wherever the road reaches.',
    },
    source: {
      url: 'https://sis.gov.eg/en/egyptians-abroad-portal/mega-projects/',
      publisher: SIS,
    },
  },
  {
    id: 'egypt-saudi-grid',
    pillar: 'future',
    regions: ['redsea'],
    graphic: 'grid',
    title: { ar: 'الربط الكهربائي المصري السعودي', en: 'Egypt-Saudi Electricity Interconnection' },
    location: { ar: 'عبر البحر الأحمر، بدر ↔ تبوك', en: 'Across the Red Sea, Badr ↔ Tabuk' },
    metric: { ar: '1,500 ميجاوات في المرحلة الأولى ترتفع إلى 3,000', en: '1,500 MW Phase 1, rising to 3,000 MW' },
    summary: {
      ar: 'أول ربط كهربائي بتقنية التيار المستمر عالي الجهد في المنطقة، يصل شبكتي مصر والسعودية عبر البحر الأحمر.',
      en: 'The region’s first high-voltage direct-current (HVDC) link, joining the Egyptian and Saudi grids across the Red Sea.',
    },
    overview: {
      ar: 'يربط المشروع الشبكة المصرية من محطة بدر شرق القاهرة بالشبكة السعودية في تبوك والمدينة المنورة، بخطوط هوائية وكابل بحري تحت مياه خليج العقبة. يبدأ بقدرة 1,500 ميجاوات في المرحلة الأولى وصولًا إلى 3,000 ميجاوات، ويستفيد من اختلاف أوقات ذروة الاستهلاك بين البلدين، ليكون نواة لسوق عربية مشتركة للكهرباء وجسرًا للطاقة بين آسيا وأفريقيا.',
      en: 'The project links Egypt’s grid at Badr, east of Cairo, with the Saudi grid at Tabuk and Madinah, via overhead lines and a submarine cable beneath the Gulf of Aqaba. It starts at 1,500 MW in Phase 1 and rises to 3,000 MW, exploiting the two countries’ different peak-demand hours, a nucleus for a common Arab electricity market and an energy bridge between Asia and Africa.',
    },
    stats: [
      { value: { ar: '1,500 م.و', en: '1,500 MW' }, label: { ar: 'المرحلة الأولى', en: 'Phase 1' } },
      { value: { ar: '3,000 م.و', en: '3,000 MW' }, label: { ar: 'القدرة الكاملة', en: 'Full capacity' } },
      { value: 'HVDC', label: { ar: 'تيار مستمر عالي الجهد', en: 'High-voltage direct current' } },
    ],
    impact: {
      ar: 'يرسّخ شراكة البلدين الشقيقين، ويعزز استقرار الكهرباء للأسر في مصر والمملكة، ويمهد لتصدير الطاقة النظيفة، وهو مشروع يعني الكثير للمصريين في جدة.',
      en: 'It deepens the partnership between two sister nations, strengthens power reliability for households in Egypt and the Kingdom, and paves the way for clean-energy exports, a project that means a great deal to Egyptians living in Jeddah.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/news/idsc-highlights-efforts-to-develop-electricity-and-renewable-energy-sector/',
      publisher: SIS,
    },
  },
  {
    id: 'sokhna-port',
    pillar: 'future',
    regions: ['sokhna'],
    graphic: 'port',
    title: { ar: 'ميناء السخنة ومحطة البحر الأحمر للحاويات', en: 'Sokhna Port & Red Sea Container Terminal' },
    location: { ar: 'العين السخنة، خليج السويس', en: 'Ain Sokhna, Gulf of Suez' },
    metric: { ar: 'محطة حاويات مؤتمتة بالكامل وأرصفة بطول 18 كم وعمق 18 م', en: 'Fully automated terminal · 18 km of berths, 18 m deep' },
    summary: {
      ar: 'بوابة مصر الجديدة على البحر الأحمر: محطة حاويات مؤتمتة بالكامل بدأت التشغيل التجاري في يناير 2026، ضمن ممر السخنة-الإسكندرية الذي يصل البحر الأحمر بالبحر المتوسط.',
      en: 'Egypt’s new Red Sea gateway: a fully automated container terminal in commercial operation since January 2026, on the Sokhna-Alexandria corridor linking the Red Sea with the Mediterranean.',
    },
    overview: {
      ar: 'في 15 يناير 2026 شهد رئيس مجلس الوزراء الدكتور مصطفى مدبولي بدء التشغيل التجاري لمحطة البحر الأحمر للحاويات (RSCT 1) بميناء السخنة، تنفيذًا لتوجيهات الرئيس عبد الفتاح السيسي بتطوير الموانئ المصرية، واستقبلت المحطة أولى سفنها «CMA CGM IRON» القادمة من بيروت. تديرها شراكة بين ثلاث مجموعات عالمية: هتشيسون بورتس وCMA CGM وكوسكو للشحن، واستقبلت 24 سفينة حتى مايو 2026. ويمتد مشروع تطوير الميناء على 29 كيلومترًا مربعًا، بخمسة أحواض جديدة وأرصفة بحرية بطول 18 كيلومترًا وعمق 18 مترًا اكتملت بنسبة 100%، ليصل إجمالي أطوال الأرصفة إلى 23 كيلومترًا، مع 17 كيلومترًا من خطوط السكك الحديدية المرتبطة بشبكة القطار الكهربائي السريع.',
      en: 'On 15 January 2026, Prime Minister Moustafa Madbouly witnessed the start of commercial operations at Red Sea Container Terminal 1 (RSCT 1) in Sokhna Port, carried out under President Abdel Fattah El Sisi’s directives to develop Egypt’s ports; the first vessel, CMA CGM IRON, arrived from Beirut. The terminal is run by a consortium of three global groups, Hutchison Ports, CMA CGM and COSCO Shipping, and had received 24 vessels by May 2026. The wider port development covers 29 km², with five new basins and 18 km of marine berths at 18 m depth, completed 100 percent, bringing total berth length to 23 km, plus 17 km of railway lines connected to the high-speed electric train network.',
    },
    unique: {
      ar: [
        'محطة حاويات مؤتمتة بالكامل تعمل وفق أعلى المعايير العالمية.',
        'تديرها شراكة نادرة تجمع ثلاث مجموعات عالمية للموانئ والشحن: هتشيسون بورتس وCMA CGM وكوسكو.',
        'أرصفة بعمق 18 مترًا، يصل إجمالي أطوالها في الميناء إلى 23 كيلومترًا.',
        'حلقة في ممر السخنة-الإسكندرية الذي يربط البحر الأحمر بالبحر المتوسط عبر السكك الحديدية والقطار الكهربائي السريع.',
      ],
      en: [
        'A fully automated container terminal operating to the highest global standards.',
        'Run by a rare consortium of three global port and shipping groups: Hutchison Ports, CMA CGM and COSCO Shipping.',
        'Berths 18 m deep, with 23 km of total berth length across the port.',
        'A link in the Sokhna-Alexandria corridor joining the Red Sea and the Mediterranean by rail and the high-speed electric train.',
      ],
    },
    stats: [
      { value: { ar: '18 كم', en: '18 km' }, label: { ar: 'أرصفة جديدة بعمق 18 م', en: 'New berths, 18 m deep' } },
      { value: { ar: '29 كم²', en: '29 km²' }, label: { ar: 'مساحة مشروع الميناء', en: 'Port project area' } },
      { value: '24', label: { ar: 'سفينة استقبلتها المحطة حتى مايو 2026', en: 'Vessels handled by May 2026' } },
    ],
    impact: {
      ar: 'يقرّب الميناء مصانع المنطقة الاقتصادية لقناة السويس من خطوط الملاحة العالمية، ويجعل التصدير والاستيراد أسرع وأقل تكلفة، ويفتح فرص عمل حديثة في التشغيل الآلي واللوجستيات لشباب مصر.',
      en: 'The port brings the Suez Canal Economic Zone’s factories closer to global shipping lines, makes exporting and importing faster and cheaper, and opens modern jobs in automated operations and logistics for young Egyptians.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/news/egypt-launches-fully-automated-mega-port-terminal-to-link-red-sea-mediterranean-trade/',
      publisher: SIS,
    },
  },
  {
    id: 'ports-network',
    pillar: 'future',
    regions: [],
    graphic: 'logistics',
    title: { ar: 'شبكة الموانئ والموانئ الجافة', en: 'Seaports & Dry Ports Network' },
    location: { ar: 'سواحل مصر وممراتها اللوجستية', en: 'Egypt’s coasts and logistics corridors' },
    metric: { ar: '100 كم من الأرصفة وهدف 40 مليون حاوية سنويًا', en: '100 km of berths, targeting 40 million containers a year' },
    summary: {
      ar: 'خطة لتحويل مصر إلى مركز عالمي للتجارة واللوجستيات: أرصفة أطول، وموانئ جافة، وممرات تربط البحرين.',
      en: 'A plan to make Egypt a global hub for trade and logistics: longer berths, dry ports and corridors linking two seas.',
    },
    overview: {
      ar: 'بحسب ملف الهيئة العامة للاستعلامات الصادر في نوفمبر 2023، تستهدف الدولة الوصول بإجمالي أطوال الأرصفة في الموانئ البحرية إلى 100 كيلومتر بعد إضافة 65 كيلومترًا جديدة، ورفع طاقة التداول من 185 إلى 400 مليون طن سنويًا، ومن 12 إلى 40 مليون حاوية مكافئة سنويًا. وتكمل المنظومةَ موانئُ جافة، افتُتح منها ميناء السادس من أكتوبر الجاف على مساحة 100 فدان.',
      en: 'According to a State Information Service file from November 2023, the state aims to bring total berth length in Egypt’s seaports to 100 km after adding 65 km of new berths, and to raise handling capacity from 185 to 400 million tons a year, and from 12 to 40 million TEUs a year. Dry ports complete the system; the Sixth of October dry port, on 100 acres, has already opened.',
    },
    stats: [
      { value: { ar: '100 كم', en: '100 km' }, label: { ar: 'إجمالي أطوال الأرصفة المستهدف', en: 'Target total berth length' } },
      { value: { ar: '40 مليون', en: '40M' }, label: { ar: 'حاوية سنويًا، ارتفاعًا من 12 مليونًا', en: 'TEUs a year, up from 12M' } },
      { value: { ar: '400 مليون طن', en: '400M tons' }, label: { ar: 'طاقة تداول سنوية، ارتفاعًا من 185', en: 'Yearly capacity, up from 185M' } },
    ],
    impact: {
      ar: 'كل حاوية إضافية تمر بميناء مصري تعني عملًا لسائق وعامل ومهندس ومخلّص جمركي، وتجعل المنتج المصري أقرب إلى أسواق العالم.',
      en: 'Every extra container through an Egyptian port means work for a driver, a docker, an engineer and a customs broker, and brings Egyptian products closer to world markets.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/files/how-will-egypt-become-a-global-hub-for-trade-and-logistics/',
      publisher: SIS,
    },
  },
  {
    id: 'high-speed-rail',
    pillar: 'future',
    regions: [],
    graphic: 'rail',
    title: { ar: 'شبكة القطار الكهربائي السريع', en: 'Electric High-Speed Rail Network' },
    location: { ar: 'من البحر الأحمر إلى المتوسط والصعيد', en: 'Red Sea to the Mediterranean and Upper Egypt' },
    metric: { ar: 'أكثر من 2,000 كم على ثلاثة خطوط بسرعة 250 كم/س', en: '2,000+ km on three lines at 250 km/h' },
    summary: {
      ar: 'ثلاثة خطوط كهربائية سريعة تربط سواحل مصر وصعيدها، وتنقل الركاب والبضائع بين الموانئ والمدن.',
      en: 'Three electric high-speed lines linking Egypt’s coasts with Upper Egypt, carrying passengers and freight between ports and cities.',
    },
    overview: {
      ar: 'تتكون الشبكة من ثلاثة خطوط: الأول بطول 660 كيلومترًا، والثاني 1,100 كيلومتر، والثالث 225 كيلومترًا، بإجمالي يتجاوز 2,000 كيلومتر، وبقطارات تصل سرعتها إلى 250 كم/س. ولا تقتصر الشبكة على الركاب، فهي مصممة لنقل ما بين 13 و15 مليون طن من البضائع سنويًا بين الموانئ البحرية والموانئ الجافة والأسواق، مقابل نحو 3 ملايين طن على الشبكة التقليدية. ومن المخطط افتتاح الخط الأول في ديسمبر 2026.',
      en: 'The network has three lines: Line 1 at 660 km, Line 2 at 1,100 km and Line 3 at 225 km, more than 2,000 km in total, with trains reaching 250 km/h. It is not only for passengers: it is designed to move 13 to 15 million tonnes of freight a year between seaports, dry ports and markets, against about 3 million on the conventional network. Line 1 is planned to open in December 2026.',
    },
    stats: [
      { value: { ar: '+2,000 كم', en: '2,000+ km' }, label: { ar: 'إجمالي أطوال الخطوط الثلاثة', en: 'Total length of three lines' } },
      { value: { ar: '250 كم/س', en: '250 km/h' }, label: { ar: 'السرعة القصوى للقطارات', en: 'Top train speed' } },
      { value: { ar: '13-15 مليون طن', en: '13-15M tonnes' }, label: { ar: 'بضائع سنويًا', en: 'Freight a year' } },
    ],
    impact: {
      ar: 'طالب من الصعيد يصل جامعته في ساعات بدل يوم كامل، وأسرة تزور أهلها دون عناء الطريق، ومصنع يشحن إنتاجه إلى الميناء بالكهرباء لا بالسولار.',
      en: 'A student from Upper Egypt reaches university in hours, not a full day; a family visits relatives without the strain of the road; a factory ships to port on electricity, not diesel.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/files/2025-yearender-from-roads-to-rails/',
      publisher: SIS,
    },
  },
  {
    id: 'gas-hub',
    pillar: 'future',
    regions: [],
    graphic: 'gas',
    title: { ar: 'مصر مركز إقليمي للطاقة والغاز', en: 'Egypt as a Regional Energy & Gas Hub' },
    location: { ar: 'شرق البحر المتوسط', en: 'Eastern Mediterranean' },
    metric: { ar: '102 كشفًا للبترول والغاز بين يوليو 2024 وأبريل 2026', en: '102 oil and gas discoveries, July 2024 to April 2026' },
    summary: {
      ar: 'موقع مصر بين البحرين، ومنتدى غاز شرق المتوسط الذي تأسس في القاهرة، يجعلانها ملتقى لتجارة الطاقة في المنطقة.',
      en: 'Egypt’s position between two seas, and the East Mediterranean Gas Forum founded in Cairo, make it a meeting point for the region’s energy trade.',
    },
    overview: {
      ar: 'شاركت مصر في اجتماعات منتدى غاز شرق المتوسط بواشنطن في يونيو 2026، مستندةً إلى موقعها عند ملتقى البحرين المتوسط والأحمر. وبحسب الهيئة العامة للاستعلامات، تحقق 102 كشف للبترول والغاز بين يوليو 2024 وأبريل 2026، أحدها يُقدَّر بنحو 2 تريليون قدم مكعب من الغاز و130 مليون برميل من المتكثفات، فيما بلغت طاقة وحدات التغييز العائمة 2.7 مليار قدم مكعب يوميًا.',
      en: 'Egypt took part in the East Mediterranean Gas Forum meetings in Washington in June 2026, building on its position at the crossroads of the Mediterranean and Red seas. According to the State Information Service, 102 oil and gas discoveries were made between July 2024 and April 2026, one of them estimated at about 2 trillion cubic feet of gas and 130 million barrels of condensates, while floating regasification capacity reached 2.7 billion cubic feet a day.',
    },
    stats: [
      { value: '102', label: { ar: 'كشف بترول وغاز في 22 شهرًا', en: 'Oil and gas discoveries in 22 months' } },
      { value: { ar: '2.7 مليار قدم³', en: '2.7 bcf' }, label: { ar: 'طاقة التغييز العائمة يوميًا', en: 'Floating regasification a day' } },
      { value: { ar: '2 تريليون قدم³', en: '2 tcf' }, label: { ar: 'غاز في كشف واحد جديد', en: 'Gas in one new discovery' } },
    ],
    impact: {
      ar: 'الطاقة المتاحة تعني مصانع تعمل وبيوتًا مضاءة، ودور مصر كملتقى للطاقة يجلب استثمارات ووظائف هندسية وفنية لشبابها.',
      en: 'Available energy means factories running and homes lit, and Egypt’s role as an energy crossroads brings investment and engineering and technical jobs for its young people.',
    },
    source: {
      url: 'https://sis.gov.eg/en/media-center/events/egypt-s-participation-in-the-east-mediterranean-gas-forum-emgf-in-washington/',
      publisher: SIS,
    },
  },
  {
    id: 'dabaa',
    pillar: 'future',
    regions: ['dabaa'],
    graphic: 'nuclear',
    title: { ar: 'محطة الضبعة النووية', en: 'El Dabaa Nuclear Power Plant' },
    location: { ar: 'الضبعة، مطروح، ساحل البحر المتوسط', en: 'El Dabaa, Matrouh, Mediterranean coast' },
    metric: { ar: '4 مفاعلات بقدرة إجمالية 4,800 ميجاوات', en: 'Four reactors, 4,800 MW in total' },
    summary: {
      ar: 'أول محطة نووية لتوليد الكهرباء في مصر: أربعة مفاعلات من طراز VVER-1200 على ساحل المتوسط.',
      en: 'Egypt’s first nuclear power plant: four VVER-1200 reactors on the Mediterranean coast.',
    },
    overview: {
      ar: 'تضم محطة الضبعة أربعة مفاعلات من طراز VVER-1200 بقدرة إجمالية 4,800 ميجاوات، ضمن خطة الدولة لتنويع مصادر الطاقة حتى 2030. ويوفر المشروع أكثر من 50,000 فرصة عمل. وبحسب الهيئة العامة للاستعلامات، من المستهدف ربط الوحدة الأولى بالشبكة بنهاية 2028 واكتمال المشروع في 2030.',
      en: 'El Dabaa comprises four VVER-1200 reactors with a total capacity of 4,800 MW, part of the state’s plan to diversify its energy sources to 2030. The project provides more than 50,000 job opportunities. According to the State Information Service, Unit 1 is targeted to connect to the grid by the end of 2028, with full completion targeted for 2030.',
    },
    stats: [
      { value: { ar: '4,800 م.و', en: '4,800 MW' }, label: { ar: 'القدرة الإجمالية', en: 'Total capacity' } },
      { value: '4', label: { ar: 'مفاعلات VVER-1200', en: 'VVER-1200 reactors' } },
      { value: '50,000+', label: { ar: 'فرصة عمل', en: 'Job opportunities' } },
    ],
    impact: {
      ar: 'المشروع يبني جيلًا من المهندسين والفنيين المصريين في تخصص لم يكن متاحًا من قبل، ويمنح البيوت والمصانع كهرباء مستقرة على مدار الساعة.',
      en: 'The project is raising a generation of Egyptian engineers and technicians in a field that did not exist here before, and gives homes and factories steady electricity around the clock.',
    },
    source: {
      url: 'https://sis.gov.eg/en/presidency/internal-affairs/national-projects/el-dabaa-nuclear-energy-plant-project/',
      publisher: SIS,
    },
  },
  {
    id: 'nac-sczone',
    pillar: 'future',
    regions: ['capital', 'suez'],
    graphic: 'city',
    image: {
      src: '/images/nac.jpg',
      position: 'center 40%',
      alt: { ar: 'البرج الأيقوني وأبراج حي المال والأعمال', en: 'The Iconic Tower and the Central Business District' },
      credit: { author: 'Mohamed Ouda', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Iconic_Tower_Egypt.jpg' },
    },
    title: {
      ar: 'العاصمة الإدارية والمنطقة الاقتصادية لقناة السويس',
      en: 'New Administrative Capital & SCZONE',
    },
    location: { ar: 'شرق القاهرة وقناة السويس', en: 'East Cairo & Suez Canal' },
    metric: { ar: 'مدينة ذكية على 688 كم² و+700 شركة صناعية', en: '688 km² smart city & 700+ industrial companies' },
    summary: {
      ar: 'محركان للمستقبل: عاصمة ذكية جديدة للحكم والأعمال، ومنطقة اقتصادية عالمية على أهم ممر ملاحي في العالم.',
      en: 'Two engines of the future: a new smart capital for government and business, and a global economic zone on the world’s most important shipping lane.',
    },
    overview: {
      ar: 'تمتد العاصمة الإدارية الجديدة على نحو 688 كيلومترًا مربعًا، وتضم الحي الحكومي وحي المال والأعمال والبرج الأيقوني، وتُدار بمنظومة مدينة ذكية متكاملة. وعلى ضفاف قناة السويس، تجذب المنطقة الاقتصادية لقناة السويس أكثر من 700 شركة صناعية عبر مناطقها الصناعية وموانيها، لتحوّل موقع مصر الفريد إلى مركز عالمي للصناعة والخدمات اللوجستية ضمن رؤية مصر 2030.',
      en: 'The New Administrative Capital spans about 688 km², home to the Government District, the Central Business District and the Iconic Tower, run on an integrated smart-city platform. On the banks of the Suez Canal, the Suez Canal Economic Zone (SCZONE) has attracted 700+ industrial companies across its industrial zones and ports, turning Egypt’s unique location into a global hub for manufacturing and logistics under Egypt Vision 2030.',
    },
    stats: [
      { value: { ar: '688 كم²', en: '688 km²' }, label: { ar: 'مساحة العاصمة الذكية', en: 'Smart-capital area' } },
      { value: '700+', label: { ar: 'شركة صناعية في المنطقة الاقتصادية', en: 'Industrial companies in SCZONE' } },
      { value: '2030', label: { ar: 'ضمن رؤية مصر', en: 'Egypt Vision horizon' } },
    ],
    impact: {
      ar: 'تخلق فرص عمل حديثة لجيل الشباب، وتجذب الاستثمار والتصنيع المحلي، وتقدم خدمات حكومية رقمية أسرع لكل مواطن، بما فيهم المصريون بالخارج.',
      en: 'They create modern jobs for a young generation, attract investment and local manufacturing, and deliver faster digital government services to every citizen, Egyptians abroad included.',
    },
    source: {
      url: 'https://sis.gov.eg/en/egyptians-abroad-portal/mega-projects/',
      publisher: SIS,
    },
  },
];

// Sector of each gallery milestone (the eight sectors live in sectors.js).
const CORE_SECTOR = {
  gem: 'culture', arts: 'culture', 'suez-canal': 'transport', 'hayah-karima': 'human', 'health-100m': 'human',
  benban: 'energy', monorail: 'transport', 'national-roads': 'transport', 'egypt-saudi-grid': 'energy',
  'sokhna-port': 'transport', 'ports-network': 'transport', 'high-speed-rail': 'transport', 'gas-hub': 'energy',
  dabaa: 'energy', 'nac-sczone': 'cities',
};

// The gallery walk shows the featured milestones; the index lists every project.
// Projects Egypt and Saudi Arabia carry out together, each described as such on its SIS page.
export const JOINT_IDS = ['egypt-saudi-grid', 'king-salman-university', 'acwa-wind', 'azhar-saudi', 'egypt-saudi-partnership'];

export const ACHIEVEMENTS = [
  ...CORE.map((a) => ({ ...a, image: a.image ?? MORE_IMAGES[a.id], sector: CORE_SECTOR[a.id], featured: true })),
  ...MORE.map((a) => ({ ...a, source: { ...a.source, publisher: SIS } })),
].map((a) => ({ ...a, joint: JOINT_IDS.includes(a.id) }));

export const SAMPLE_VISIONS = [
  {
    id: 'sample-1',
    sample: true,
    name: { ar: 'سارة أحمد', en: 'Sara Ahmed' },
    city: { ar: 'جدة، المملكة العربية السعودية', en: 'Jeddah, Saudi Arabia' },
    dream: {
      ar: 'أحلم بمصر تكون فيها كل قرية متصلة بالإنترنت السريع، وكل طالب في الصعيد يتعلم البرمجة كما نتعلمها هنا في جدة، حتى يصنع شبابنا التطبيقات بدل أن يستهلكوها.',
      en: 'I dream of an Egypt where every village has fast internet, and every student in Upper Egypt learns to code as we do here in Jeddah, so our young people build apps instead of only using them.',
    },
    date: '2026-11-20',
  },
  {
    id: 'sample-2',
    sample: true,
    name: { ar: 'يوسف محمود', en: 'Youssef Mahmoud' },
    city: { ar: 'جدة، المملكة العربية السعودية', en: 'Jeddah, Saudi Arabia' },
    dream: {
      ar: 'حلمي أن أعود مهندسًا في الطاقة المتجددة، وأن أشارك في توسعة بنبان والربط الكهربائي بين مصر والسعودية؛ جسرٌ يضيء البلدين اللذين كبرت بينهما.',
      en: 'My dream is to return as a renewable-energy engineer and take part in expanding Benban and the power link between Egypt and Saudi Arabia: a bridge that lights the two countries I grew up between.',
    },
    date: '2026-11-24',
  },
  {
    id: 'sample-3',
    sample: true,
    name: { ar: 'مريم خالد', en: 'Mariam Khaled' },
    city: { ar: 'جدة، المملكة العربية السعودية', en: 'Jeddah, Saudi Arabia' },
    dream: {
      ar: 'أريد أن يعرف كل طفل مصري في الغربة قصة أجداده من المتحف المصري الكبير، هويتنا ليست ماضيًا نحفظه فقط، بل مستقبل نبنيه.',
      en: 'I want every Egyptian child abroad to know the story of their ancestors from the Grand Egyptian Museum. Our identity is not only a past we memorise; it is a future we build.',
    },
    date: '2026-12-01',
  },
];
