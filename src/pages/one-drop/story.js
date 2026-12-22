import { ACHIEVEMENTS, REGIONS } from '../../data/achievements.js';

// "Silt and water": the page's own palette. Text sits in ink on silt (about 10:1); deep Nile is used
// only for large type (about 4.3:1, above the 3:1 floor for large text); clear water only for the
// drop and the water lines, never for text.
export const C = {
  silt: '#D9CBB3',
  land: '#CDBC9E',
  nile: '#1F5F8B',
  water: '#3FA7D6',
  ink: '#2A2118',
};

const byId = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
export const getItem = (id) => byId[id];
const at = (key) => [REGIONS[key].lon, REGIONS[key].lat];
const place = (key) => ({ ar: REGIONS[key].ar, en: REGIONS[key].en });

// Points along the way, in [lon, lat]. They place the drop on the map; they are not data.
const LAKE = [31.7, 22.45];
const TOSHKA_REACH = [32.2, 22.8];
const ASWAN_REACH = [32.9, 24.1];
const VALLEY = [31.2, 27.2];
const MIDDLE = [31.1, 29.07];
const APEX = [31.24, 30.05];
const SEA_WEST = [30.1, 31.8];
const SEA_MID = [31.3, 31.85];
const SEA_EAST = [32.9, 31.6];

export const USE_ORDINAL = {
  1: { ar: 'الاستخدام الأول', en: 'First use' },
  2: { ar: 'الاستخدام الثاني', en: 'Second use' },
};

export const timesWord = (n) =>
  n === 0
    ? { ar: 'لم تُستخدم بعد', en: 'not used yet' }
    : n === 1
      ? { ar: 'مرة واحدة', en: 'once' }
      : n === 2
        ? { ar: 'مرتين', en: 'twice' }
        : { ar: `${n} مرات`, en: `${n} times` };

// The first fork: what happens to the water a field did not take.
export const FORK_A = {
  key: 'forkA',
  kicker: { ar: 'المفترق', en: 'The fork' },
  story: {
    ar: 'أخذ الحقل حاجته، وما تبقّى من القطرة انساب إلى المصرف مع مياه الصرف الزراعي.',
    en: 'The field has taken what it needs, and what is left of the drop has run into the drain with the farm’s drainage water.',
  },
  question: { ar: 'إلى أين تذهب القطرة الآن؟', en: 'Where does the drop go now?' },
  options: [
    {
      value: 'drain',
      title: { ar: 'تمضي مع المصرف إلى البحر', en: 'Let it run with the drain to the sea' },
      sub: { ar: 'أقصر الطرق وأسهلها.', en: 'The shortest road, and the easiest.' },
    },
    {
      value: 'treat',
      title: { ar: 'تدخل محطة معالجة', en: 'Send it to a treatment plant' },
      sub: { ar: 'طريق أطول، لكنها قد تعيش حياة ثانية.', en: 'A longer road, but it might get a second life.' },
    },
  ],
};

// The second fork: which of the three plants named in the data the drop enters.
export const FORK_B = {
  key: 'forkB',
  kicker: { ar: 'المفترق الثاني', en: 'The second fork' },
  story: {
    ar: 'محطات كبرى تعالج مياه الصرف الزراعي لتُستخدم في الري من جديد. اختر المحطة التي تدخلها قطرتك.',
    en: 'Large plants treat farm drainage water so it can irrigate land again. Choose the one your drop enters.',
  },
  question: { ar: 'أيّ محطة؟', en: 'Which plant?' },
  options: [
    {
      value: 'hammam',
      title: { ar: 'محطة الحمام', en: 'El Hammam plant' },
      sub: { ar: `غربًا، نحو ${REGIONS['new-delta'].ar}`, en: `West, towards the ${REGIONS['new-delta'].en}` },
    },
    {
      value: 'baqar',
      title: { ar: 'محطة بحر البقر', en: 'Bahr El-Baqar plant' },
      sub: { ar: 'شرقًا، نحو سيناء', en: 'East, towards Sinai' },
    },
    {
      value: 'mahsama',
      title: { ar: 'محطة المحسمة', en: 'El Mahsama plant' },
      sub: { ar: 'عند قناة السويس، نحو سيناء', en: 'By the Suez Canal, towards Sinai' },
    },
  ],
};

const SCENE = {
  intro: {
    key: 'intro',
    kind: 'intro',
    point: LAKE,
    station: { ar: 'بحيرة ناصر', en: 'Lake Nasser' },
  },
  toshka: {
    key: 'toshka',
    kind: 'project',
    id: 'toshka-revival',
    stat: 1,
    line: 'scale',
    image: true,
    point: TOSHKA_REACH,
    marker: at('toshka'),
    place: place('toshka'),
    station: place('toshka'),
    story: {
      ar: 'تغادر القطرة البحيرة وتتجه شمالًا. أول ما تمرّ به صحراء في الجنوب تعود إليها الحياة.',
      en: 'The drop leaves the lake and heads north. The first thing it passes is a southern desert coming back to life.',
    },
  },
  oweinat: {
    key: 'oweinat',
    kind: 'project',
    id: 'east-oweinat',
    stat: 0,
    line: 'sustain',
    image: true,
    companion: 'feddan-1-5-million',
    point: ASWAN_REACH,
    marker: at('east-oweinat'),
    markerKind: 'ground',
    place: place('east-oweinat'),
    story: {
      ar: 'إلى الغرب، بعيدًا عن النهر، حقول قمح تسقيها مياه من تحت الأرض. قطرتنا تكمل طريقها شمالًا، أما هذه الحقول فتشرب من ماء آخر.',
      en: 'To the west, far from the river, wheat fields are watered from under the ground. Our drop carries on north; these fields drink from another water.',
    },
  },
  canal: {
    key: 'canal',
    kind: 'project',
    id: 'canal-lining',
    stat: 0,
    line: 'scale',
    use: 1,
    point: VALLEY,
    station: { ar: 'ترعة وحقل في الوادي', en: 'A canal and a field in the valley' },
    story: {
      ar: 'تدخل القطرة ترعة في الوادي. في الترعة الترابية قد تتسرب في الطين قبل أن تبلغ الحقل. في الترعة المبطّنة تصل، ويشرب منها الحقل.',
      en: 'The drop enters a canal in the valley. In an earthen canal it can seep into the mud before it reaches the field. In a lined canal it arrives, and a field drinks it.',
    },
  },
  forkA: { ...FORK_A, kind: 'fork', fork: 'a', point: MIDDLE },
  forkB: { ...FORK_B, kind: 'fork', fork: 'b', point: APEX },
};

const PLANT = {
  hammam: {
    key: 'plant-hammam',
    kind: 'project',
    id: 'water-treatment',
    stat: 1,
    line: 'impact',
    point: [30.45, 30.2],
    marker: at('new-delta'),
    kicker: place('new-delta'),
    place: { ar: 'محطة الحمام', en: 'El Hammam' },
    station: { ar: 'محطة الحمام', en: 'El Hammam plant' },
    story: {
      ar: 'تدخل القطرة محطة الحمام في الدلتا الجديدة، وتخرج منها صالحة للري من جديد.',
      en: 'The drop enters the El Hammam plant in the New Delta and comes out fit for irrigation again.',
    },
  },
  baqar: {
    key: 'plant-baqar',
    kind: 'project',
    id: 'water-treatment',
    stat: 0,
    line: 'scale',
    point: [32.2, 30.95],
    marker: at('port-said'),
    kicker: { ar: 'جنوب بورسعيد', en: 'South of Port Said' },
    place: { ar: 'بحر البقر', en: 'Bahr El-Baqar' },
    station: { ar: 'محطة بحر البقر', en: 'Bahr El-Baqar plant' },
    story: {
      ar: 'تدخل القطرة محطة بحر البقر جنوب بورسعيد، وتخرج منها صالحة للري من جديد.',
      en: 'The drop enters the Bahr El-Baqar plant south of Port Said and comes out fit for irrigation again.',
    },
  },
  mahsama: {
    key: 'plant-mahsama',
    kind: 'project',
    id: 'el-mahsama-plant',
    stat: 0,
    line: 'scale',
    point: at('suez'),
    marker: at('suez'),
    place: { ar: 'المحسمة', en: 'El Mahsama' },
    station: { ar: 'محطة المحسمة', en: 'El Mahsama plant' },
    story: {
      ar: 'تدخل القطرة محطة المحسمة، وتخرج منها ماءً للزراعة.',
      en: 'The drop enters the El Mahsama plant and comes out as farm water.',
    },
  },
};

const SINAI_USE = {
  kind: 'project',
  id: 'sinai-agriculture',
  stat: 0,
  line: 'scale',
  use: 2,
  point: at('north-sinai'),
  marker: at('north-sinai'),
  place: place('north-sinai'),
  station: { ar: 'حقل جديد في سيناء', en: 'A new field in Sinai' },
  story: {
    ar: 'تصل القطرة إلى سيناء، وتروي أرضًا كانت صحراء.',
    en: 'The drop reaches Sinai and waters land that used to be desert.',
  },
};

const USE = {
  hammam: {
    key: 'use-delta',
    kind: 'project',
    id: 'new-delta',
    stat: 0,
    line: 'scale',
    use: 2,
    image: true,
    point: at('new-delta'),
    marker: at('new-delta'),
    place: place('new-delta'),
    station: { ar: 'حقل في الدلتا الجديدة', en: 'A field in the New Delta' },
    story: {
      ar: 'تمضي القطرة غربًا إلى الصحراء، وتروي حقلًا في الدلتا الجديدة.',
      en: 'The drop travels west into the desert and waters a field in the New Delta.',
    },
  },
  baqar: { ...SINAI_USE, key: 'use-sinai-baqar' },
  mahsama: { ...SINAI_USE, key: 'use-sinai-mahsama' },
};

const seaScene = (choice) => ({
  key: `sea-${choice.a}-${choice.b || 'none'}`,
  kind: 'project',
  id: 'desalination',
  stat: 1,
  line: 'scale',
  sea: true,
  point: choice.a === 'drain' ? SEA_MID : choice.b === 'hammam' ? SEA_WEST : SEA_EAST,
  kicker: { ar: 'البحر المتوسط', en: 'The Mediterranean' },
  station: { ar: 'البحر المتوسط', en: 'The Mediterranean' },
  story:
    choice.a === 'drain'
      ? {
          ar: 'وصلت القطرة إلى البحر بعد استخدام واحد فقط. لكن البحر نفسه مصدر ثانٍ: على السواحل محطات تحوّل ماءه إلى ماء صالح للاستخدام.',
          en: 'The drop reached the sea after a single use. But the sea itself is a second source: along the coasts, plants turn its water into usable water.',
        }
      : {
          ar: 'ما تبقّى من القطرة يصل أخيرًا إلى البحر. والبحر نفسه مصدر ثانٍ: على السواحل محطات تحوّل ماءه إلى ماء صالح للاستخدام.',
          en: 'What is left of the drop finally reaches the sea. And the sea itself is a second source: along the coasts, plants turn its water into usable water.',
        },
});

// The route follows the visitor's choices; nothing past an unanswered fork exists yet.
export function buildScenes(choice) {
  const list = [SCENE.intro, SCENE.toshka, SCENE.oweinat, SCENE.canal, SCENE.forkA];
  if (choice.a === 'treat') {
    list.push(SCENE.forkB);
    if (!choice.b) return finish(list);
    list.push(PLANT[choice.b], USE[choice.b]);
  } else if (choice.a !== 'drain') {
    return finish(list);
  }
  const sea = seaScene(choice);
  list.push(sea, { key: `end-${sea.key}`, kind: 'end', point: sea.point });
  return finish(list);
}

// A project missing from the data is left out rather than shown half empty.
const finish = (list) => list.filter((s) => !s.id || getItem(s.id));
