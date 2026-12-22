import { useMemo } from 'react';
import { ConvexProvider, ConvexReactClient, useConvexConnectionState, useMutation, useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';
import { BLANK, NONE, getStored, setStored, useStored } from './store.js';

// The shared database (Convex). When the site is built without VITE_CONVEX_URL everything below
// falls back to this browser's own storage, so the site never breaks: it is simply not shared.
const DB_URL = import.meta.env.VITE_CONVEX_URL;
export const HAS_DB = Boolean(DB_URL);
const client = HAS_DB ? new ConvexReactClient(DB_URL) : null;

export function DbProvider({ children }) {
  return client ? <ConvexProvider client={client}>{children}</ConvexProvider> : children;
}

// A random id for this browser. It lets a visitor withdraw their own idea and keeps likes to one
// per browser, without accounts and without any personal data.
function deviceId() {
  const key = 'athar-device';
  try {
    let id = localStorage.getItem(key);
    if (!/^[A-Za-z0-9-]{16,64}$/.test(id || '')) {
      id = crypto.randomUUID ? crypto.randomUUID() : `d-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return `d-${Date.now()}-${Math.random().toString(36).slice(2)}-session`;
  }
}
export const DEVICE = deviceId();

// Turns a database refusal into a sentence for the visitor.
export function dbError(error, tx) {
  const d = error?.data;
  if (d?.kind === 'RateLimited')
    return tx('محاولات كثيرة في وقت قصير. انتظر قليلًا ثم حاول من جديد.', 'Too many attempts in a short time. Wait a little and try again.');
  const known = {
    TOO_SHORT: tx('النص أقصر من المطلوب.', 'The text is shorter than required.'),
    BAD_LINK: tx('الرابط يجب أن يبدأ بـ https://', 'The link must start with https://'),
    NOT_YOURS: tx('لا يمكن حذف مشاركة كتبها زائر آخر.', 'You cannot delete another visitor’s entry.'),
    NOT_ADMIN: tx('كلمة المرور غير صحيحة.', 'That passphrase is not correct.'),
    NOT_FOUND: tx('لم نجد هذه المشاركة. ربما حُذفت.', 'That entry was not found. It may have been removed.'),
  };
  return known[d?.code] || tx('تعذر الوصول إلى قاعدة البيانات. تحقق من الاتصال وحاول مرة أخرى.', 'Could not reach the database. Check your connection and try again.');
}

/* ---------------- ideas (the think tank) ---------------- */

const IDEAS_KEY = 'athar-ideas-v1';
const STARS_KEY = 'athar-idea-stars-v1';

function useIdeasRemote() {
  const ideas = useQuery(api.ideas.list, { device: DEVICE });
  const submit = useMutation(api.ideas.submit);
  const remove = useMutation(api.ideas.remove);
  const star = useMutation(api.ideas.toggleStar).withOptimisticUpdate((store, { id }) => {
    const list = store.getQuery(api.ideas.list, { device: DEVICE });
    if (!list) return;
    store.setQuery(
      api.ideas.list,
      { device: DEVICE },
      list.map((i) => (i.id === id ? { ...i, starred: !i.starred, stars: Math.max(0, i.stars + (i.starred ? -1 : 1)) } : i))
    );
  });
  return {
    ideas,
    submit: (fields) => submit({ device: DEVICE, ...fields }),
    remove: (id) => remove({ device: DEVICE, id }),
    star: (id) => star({ device: DEVICE, id }),
  };
}

function useIdeasLocal() {
  const [raw] = useStored(IDEAS_KEY, NONE);
  const [stars] = useStored(STARS_KEY, NONE);
  const ideas = useMemo(
    () =>
      raw
        .filter((i) => i && typeof i.title === 'string')
        .map((i) => ({ ...i, mine: true, pending: false, featured: false, at: Date.parse(i.date) || 0, starred: stars.includes(i.id), stars: stars.includes(i.id) ? 1 : 0 })),
    [raw, stars]
  );
  return {
    ideas,
    submit: async (fields) => {
      const id = `idea-${Date.now()}`;
      setStored(IDEAS_KEY, (list) => [{ ...fields, id, date: new Date().toISOString().slice(0, 10) }, ...list], NONE);
      return id;
    },
    remove: async (id) => setStored(IDEAS_KEY, (list) => list.filter((x) => x.id !== id), NONE),
    star: async (id) => toggleLocal(STARS_KEY, id),
  };
}
export const useIdeas = HAS_DB ? useIdeasRemote : useIdeasLocal;

// Stars on the built-in sample ideas stay in this browser in both modes.
export function useSampleStars() {
  const [stars] = useStored(STARS_KEY, NONE);
  return [stars, (id) => toggleLocal(STARS_KEY, id)];
}

function toggleLocal(key, option) {
  setStored(key, (list) => (list.includes(option) ? list.filter((x) => x !== option) : [...list, option]), NONE);
}

/* ---------------- visions (the wall) ---------------- */

const VISIONS_KEY = 'athar-visions-v1';

function useVisionsRemote() {
  const visions = useQuery(api.visions.list, { device: DEVICE });
  const submit = useMutation(api.visions.submit);
  const remove = useMutation(api.visions.remove);
  return {
    visions,
    submit: (fields) => submit({ device: DEVICE, ...fields }),
    remove: (id) => remove({ device: DEVICE, id }),
  };
}
function useVisionsLocal() {
  const [raw] = useStored(VISIONS_KEY, NONE);
  const visions = useMemo(
    () => raw.filter((v) => v && typeof v.dream === 'string').map((v) => ({ ...v, mine: true, pending: false })),
    [raw]
  );
  return {
    visions,
    submit: async (fields) => {
      const id = `v-${Date.now()}`;
      setStored(VISIONS_KEY, (list) => [{ ...fields, id }, ...list], NONE);
      return id;
    },
    remove: async (id) => setStored(VISIONS_KEY, (list) => list.filter((x) => x.id !== id), NONE),
  };
}
export const useVisions = HAS_DB ? useVisionsRemote : useVisionsLocal;

/* ---------------- shared counters: likes, views, polls, pledges ---------------- */

const marksKey = (scope) => `athar-marks-${scope.replace(':', '-')}`;

// { option: count } for a scope. Empty while loading and in device-only mode.
export const useTally = HAS_DB ? (scope) => useQuery(api.tallies.get, { scope }) ?? BLANK : () => BLANK;

// What this browser has liked, pledged or voted for.
export const useMine = HAS_DB
  ? (scope) => useQuery(api.tallies.mine, { scope, device: DEVICE }) ?? NONE
  : (scope) => useStored(marksKey(scope), NONE)[0];

function useMarksRemote() {
  const toggle = useMutation(api.tallies.toggle).withOptimisticUpdate((store, { scope, option }) => {
    const mine = store.getQuery(api.tallies.mine, { scope, device: DEVICE });
    if (!mine) return;
    const on = mine.includes(option);
    store.setQuery(api.tallies.mine, { scope, device: DEVICE }, on ? mine.filter((x) => x !== option) : [...mine, option]);
    const counts = store.getQuery(api.tallies.get, { scope });
    if (counts) store.setQuery(api.tallies.get, { scope }, { ...counts, [option]: Math.max(0, (counts[option] || 0) + (on ? -1 : 1)) });
  });
  const choose = useMutation(api.tallies.choose).withOptimisticUpdate((store, { scope, option }) => {
    const mine = store.getQuery(api.tallies.mine, { scope, device: DEVICE });
    const counts = store.getQuery(api.tallies.get, { scope });
    if (!mine || mine.includes(option)) return;
    store.setQuery(api.tallies.mine, { scope, device: DEVICE }, [option]);
    if (!counts) return;
    const next = { ...counts, [option]: (counts[option] || 0) + 1 };
    mine.forEach((old) => (next[old] = Math.max(0, (next[old] || 0) - 1)));
    store.setQuery(api.tallies.get, { scope }, next);
  });
  const touch = useMutation(api.tallies.touch);
  return useMemo(
    () => ({
      toggle: (scope, option) => toggle({ scope, option, device: DEVICE }),
      choose: (scope, option) => choose({ scope, option, device: DEVICE }),
      // Counting a view must never interrupt the visitor, so failures are dropped.
      touch: (scope, option) => touch({ scope, option, device: DEVICE }).catch(() => {}),
    }),
    [toggle, choose, touch]
  );
}
const LOCAL_MARKS = {
  toggle: async (scope, option) => toggleLocal(marksKey(scope), option),
  choose: async (scope, option) => setStored(marksKey(scope), [option], NONE),
  touch: async () => {},
};
export const useMarks = HAS_DB ? useMarksRemote : () => LOCAL_MARKS;

// Reads likes outside React (for the certificate, exports).
export const localMarks = (scope) => getStored(marksKey(scope), NONE);

/* ---------------- corrections and suggestions ---------------- */

export const useSendFeedback = HAS_DB
  ? () => {
      const send = useMutation(api.feedback.send);
      return (fields) => send({ device: DEVICE, ...fields });
    }
  : () => null;

/* ---------------- connection light ---------------- */

export const useLive = HAS_DB ? () => useConvexConnectionState().isWebSocketConnected : () => false;

/* ---------------- moderation (only used by the admin page) ---------------- */

export function useAdmin(key) {
  const ready = useQuery(api.admin.ready, {});
  const queue = useQuery(api.admin.queue, key ? { key } : 'skip');
  const decide = useMutation(api.admin.decide);
  const feature = useMutation(api.admin.feature);
  const handled = useMutation(api.admin.handled);
  return {
    ready,
    queue,
    decide: (table, id, status) => decide({ key, table, id, status }),
    feature: (id, featured) => feature({ key, id, featured }),
    handled: (id) => handled({ key, id }),
  };
}
