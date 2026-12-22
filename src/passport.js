import { useMemo } from 'react';
import { ACHIEVEMENTS, PILLARS } from './data/achievements.js';
import { SECTORS } from './data/sectors.js';
import { useMine } from './db.jsx';
import { BLANK, K, NONE, useStored } from './store.js';

// Badges are earned from what the visitor has actually done on this device. Nothing is sent anywhere.
export const BADGES = [
  { key: 'first', ar: 'أول ختم', en: 'First stamp', hint: { ar: 'اقرأ لوحة واحدة', en: 'Read one plaque' }, test: (s) => s.seen >= 1 },
  { key: 'ten', ar: 'مستكشف', en: 'Explorer', hint: { ar: 'اقرأ 10 لوحات', en: 'Read 10 plaques' }, test: (s) => s.seen >= 10 },
  { key: 'thirty', ar: 'رحّالة', en: 'Voyager', hint: { ar: 'اقرأ 30 لوحة', en: 'Read 30 plaques' }, test: (s) => s.seen >= 30 },
  { key: 'all', ar: 'أمين المعرض', en: 'Keeper of the gallery', hint: { ar: 'اقرأ كل اللوحات', en: 'Read every plaque' }, test: (s) => s.seen >= s.total },
  { key: 'halls', ar: 'القاعات الثلاث', en: 'Three halls', hint: { ar: 'اقرأ لوحة من كل محور', en: 'Read a plaque from each pillar' }, test: (s) => s.pillars >= 3 },
  { key: 'sectors', ar: 'كل القطاعات', en: 'Every sector', hint: { ar: 'اقرأ لوحة من كل قطاع', en: 'Read a plaque from every sector' }, test: (s) => s.sectors >= Object.keys(SECTORS).length },
  { key: 'quiz', ar: 'عارف بالأرقام', en: 'Knows the figures', hint: { ar: 'أجب صحيحًا عن 8 من 10 في الاختبار', en: 'Score 8 out of 10 in the quiz' }, test: (s) => s.best && s.best.of >= 10 && s.best.score >= 8 },
  { key: 'fan', ar: 'صديق المعرض', en: 'Friend of the gallery', hint: { ar: 'أضف 5 مشاريع إلى المفضلة', en: 'Add 5 projects to favourites' }, test: (s) => s.likes >= 5 },
  { key: 'idea', ar: 'صاحب فكرة', en: 'Idea author', hint: { ar: 'ضع فكرة في مختبر الأفكار', en: 'Add an idea to the think tank' }, test: (s) => Boolean(s.acts.idea) },
  { key: 'dream', ar: 'صاحب حلم', en: 'Dreamer', hint: { ar: 'اكتب حلمك على جدار الرؤى', en: 'Write a dream on the vision wall' }, test: (s) => Boolean(s.acts.dream) },
  { key: 'voice', ar: 'صوت مسموع', en: 'A voice counted', hint: { ar: 'صوّت أو تعهّد في نبض أثر', en: 'Vote or pledge in Athar Pulse' }, test: (s) => Boolean(s.acts.poll || s.acts.pledge) },
];

export function usePassport() {
  const [seenIds] = useStored(K.seen, NONE);
  const [acts] = useStored(K.acts, BLANK);
  const [best] = useStored(K.quiz, BLANK);
  const liked = useMine('like');
  return useMemo(() => {
    const read = ACHIEVEMENTS.filter((a) => seenIds.includes(a.id));
    const state = {
      seen: read.length,
      total: ACHIEVEMENTS.length,
      pillars: new Set(read.map((a) => a.pillar)).size,
      sectors: new Set(read.map((a) => a.sector)).size,
      likes: liked.length,
      acts,
      best: best.of ? best : null,
    };
    const byPillar = Object.keys(PILLARS).map((key) => ({
      key,
      read: read.filter((a) => a.pillar === key).length,
      total: ACHIEVEMENTS.filter((a) => a.pillar === key).length,
    }));
    return { ...state, seenIds, liked, byPillar, earned: BADGES.filter((b) => b.test(state)) };
  }, [seenIds, acts, best, liked]);
}
