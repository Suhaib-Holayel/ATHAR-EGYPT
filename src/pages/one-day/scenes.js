// The hours of the day. The family and its moments are imagined; every figure is read from
// achievements.js at runtime and never typed here. A side with no figure in the data is told
// in words only, and those words carry no numbers.

import { fitNoun, unitAfter } from '../../ar-count.js';

// "$900 to $40" or "900 إلى 40 دولاراً" -> ['$900', '$40'] / ['900 دولار', '40 دولاراً'].
// A bare first number borrows the second one's counted word, in the form its own number needs.
export function splitPair(value) {
  if (typeof value !== 'string') return null;
  const parts = value.split(/\s+(?:to|إلى)\s+/);
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const unit = /^[\d,]+(?:\.\d+)?$/.test(parts[0].trim()) ? unitAfter(parts[1]) : null;
  if (unit) parts[0] = fitNoun(`${parts[0].trim()} ${unit}`, 0, parts[0].trim());
  return parts;
}

const stat = (a, i, t) => (a.stats[i] ? { value: t(a.stats[i].value), label: t(a.stats[i].label) } : null);

export const HOURS = [
  {
    id: 'natural-gas-homes',
    time: '06:30',
    part: { ar: 'صباحًا', en: 'in the morning' },
    place: { ar: 'المطبخ', en: 'The kitchen' },
    moment: {
      ar: 'تُشعل منى الموقد لشاي الصباح، والبيت ما زال نائمًا.',
      en: 'Mona lights the stove for the morning tea while the house is still asleep.',
    },
    before: { ar: 'الغاز يأتي في أسطوانة تُحمل إلى المطبخ.', en: 'Gas comes in a cylinder carried up to the kitchen.' },
    now: { ar: 'الغاز يصل عبر الشبكة إلى الموقد مباشرة.', en: 'Gas reaches the stove straight from the grid.' },
    figures: (a, t) => ({ now: stat(a, 0, t) }),
  },
  {
    id: 'monorail',
    time: '07:40',
    part: { ar: 'صباحًا', en: 'in the morning' },
    place: { ar: 'الطريق إلى العمل', en: 'The way to work' },
    moment: {
      ar: 'تخرج منى من مدينة نصر إلى عملها في العاصمة الإدارية الجديدة.',
      en: 'Mona leaves Nasr City for her job in the New Administrative Capital.',
    },
    before: { ar: 'الطريق كله بالسيارة، وسط زحام الشوارع.', en: 'The whole way by car, through the street traffic.' },
    now: {
      ar: 'قطار معلّق بلا سائق، يعبر فوق الزحام ولا يزاحمه.',
      en: 'A driverless train on an elevated track, passing over the traffic instead of joining it.',
    },
    figures: (a, t) => ({ now: stat(a, 0, t), extra: stat(a, 1, t) }),
  },
  {
    id: 'digital-egypt',
    time: '10:15',
    part: { ar: 'صباحًا', en: 'in the morning' },
    place: { ar: 'مكتب منى', en: 'Mona’s desk' },
    moment: {
      ar: 'تحتاج الجدة سعاد إلى ورقة رسمية، فتطلبها منى من مكتبها.',
      en: 'Grandmother Soad needs an official paper, and Mona requests it from her desk.',
    },
    before: { ar: 'مشوار إلى المكتب الحكومي، ووقوف أمام الشبّاك.', en: 'A trip to the government office and a wait at the counter.' },
    now: { ar: 'الخدمة من الهاتف، والجدة في بيتها.', en: 'The service on a phone, and Grandmother stays at home.' },
    figures: (a, t) => ({ now: stat(a, 0, t), next: stat(a, 1, t) }),
  },
  {
    id: 'hepatitis-c',
    time: '12:30',
    part: { ar: 'ظهرًا', en: 'at midday' },
    place: { ar: 'عيادة الكبد', en: 'The liver clinic' },
    moment: {
      ar: 'تمرّ الجدة سعاد على العيادة لموعد المتابعة، وتعود قبل العصر.',
      en: 'Grandmother Soad stops at the clinic for her follow up and is home before the afternoon.',
    },
    before: { ar: 'تكلفة العلاج قبل تصنيع الدواء محليًا.', en: 'The cost of treatment before the medicine was made locally.' },
    now: { ar: 'التصنيع المحلي خفّض التكلفة.', en: 'Local manufacturing brought the cost down.' },
    figures: (a, t) => {
      const pair = splitPair(t(a.stats[1]?.value));
      const label = t(a.stats[1]?.label);
      return pair
        ? { before: { value: pair[0], label }, now: { value: pair[1], label }, extra: stat(a, 0, t) }
        : { now: stat(a, 1, t), extra: stat(a, 0, t) };
    },
  },
  {
    id: 'knowledge-bank',
    time: '18:30',
    part: { ar: 'مساءً', en: 'in the evening' },
    place: { ar: 'غرفة سلمى', en: 'Salma’s room' },
    moment: {
      ar: 'تفتح سلمى واجبها، وتبحث عن مرجع علمي لبحث الأحياء.',
      en: 'Salma opens her homework and looks for a scientific reference for her biology project.',
    },
    before: { ar: 'المراجع العلمية صعبة المنال، أو غالية الثمن.', en: 'Scientific sources are hard to find, or costly to buy.' },
    now: {
      ar: 'مكتبة رقمية وطنية من كتب ودوريات علمية، مفتوحة من البيت.',
      en: 'A national digital library of books and science journals, open from home.',
    },
    figures: (a, t) => ({ now: stat(a, 0, t) }),
  },
  {
    id: 'egypt-saudi-grid',
    time: '21:30',
    part: { ar: 'ليلًا', en: 'at night' },
    place: { ar: 'مكالمة من جدة', en: 'A call from Jeddah' },
    moment: {
      ar: 'يتصل أحمد من جدة بالفيديو كعادته كل مساء، فتجتمع العائلة حول الشاشة.',
      en: 'Ahmed video calls from Jeddah, as he does every evening, and the family gathers round the screen.',
    },
    coda: { ar: 'بيتان على ضفتين، وخط واحد بينهما.', en: 'Two homes on two shores, and one line between them.' },
    before: { ar: 'شبكة كهرباء هنا، وشبكة هناك، والبحر الأحمر بينهما.', en: 'One grid here, one grid there, and the Red Sea between them.' },
    now: {
      ar: 'ربط كهربائي يُبنى بين الشبكتين، من بدر شرق القاهرة إلى تبوك والمدينة المنورة، بكابل بحري تحت مياه خليج العقبة.',
      en: 'A power link being built between the two grids, from Badr east of Cairo to Tabuk and Madinah, with a submarine cable beneath the Gulf of Aqaba.',
    },
    figures: (a, t) => ({ now: stat(a, 0, t), extra: stat(a, 1, t) }),
  },
];

// Sky behind each hour: before the first hour, then one per hour, then the last page.
// Every colour keeps white text above 7:1. `sun` is [x, y] in % of the viewport.
export const SKIES = [
  { sky: '#1B2550', glow: 'rgba(245, 166, 35, 0.16)', sun: [92, 30], night: false },
  { sky: '#2A3A6E', glow: 'rgba(245, 166, 35, 0.28)', sun: [86, 22] },
  { sky: '#0D3B7A', glow: 'rgba(245, 196, 0, 0.24)', sun: [72, 14] },
  { sky: '#0E4A8C', glow: 'rgba(245, 196, 0, 0.22)', sun: [56, 9] },
  { sky: '#11589E', glow: 'rgba(255, 236, 160, 0.16)', sun: [44, 7] },
  { sky: '#4A2F5E', glow: 'rgba(232, 98, 44, 0.3)', sun: [16, 24] },
  { sky: '#0A1A36', glow: 'rgba(232, 230, 225, 0.1)', sun: [24, 12], night: true },
  { sky: '#0D3B7A', glow: 'rgba(245, 196, 0, 0.18)', sun: [90, 26] },
];
