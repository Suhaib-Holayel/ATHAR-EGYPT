import { useCallback, useSyncExternalStore } from 'react';

// Small values kept in the browser (favourites, passport stamps, settings). One cache, so every
// component that reads a key re-renders when it changes, in this tab or another one.
export const K = {
  seen: 'athar-seen-v1',
  recent: 'athar-recent-v1',
  settings: 'athar-settings-v1',
  quiz: 'athar-quiz-v1',
  name: 'athar-name-v1',
  acts: 'athar-acts-v1',
  draft: 'athar-idea-draft-v1',
  view: 'athar-index-view-v1',
};
export const NONE = Object.freeze([]);
export const BLANK = Object.freeze({});

const cache = new Map();
const subs = new Set();
const emit = () => subs.forEach((fn) => fn());

export function getStored(key, fallback) {
  if (cache.has(key)) return cache.get(key);
  let value = fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw != null) value = JSON.parse(raw) ?? fallback;
  } catch {
    /* blocked or corrupt storage: fall back */
  }
  // A list key must hold a list and an object key an object, whatever an old version stored.
  if (Array.isArray(fallback) !== Array.isArray(value) || typeof value !== typeof fallback) value = fallback;
  cache.set(key, value);
  return value;
}

export function setStored(key, next, fallback) {
  const value = typeof next === 'function' ? next(getStored(key, fallback)) : next;
  cache.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the value still lives for this visit */
  }
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key) cache.delete(e.key);
    else cache.clear();
    emit();
  });
}

const subscribe = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};

export function useStored(key, fallback) {
  const value = useSyncExternalStore(subscribe, () => getStored(key, fallback));
  const set = useCallback((next) => setStored(key, next, fallback), [key, fallback]);
  return [value, set];
}
