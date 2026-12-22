import { useEffect, useRef, useState } from 'react';

// Visitors can ask for stillness in their system settings or in the site's own settings.
export const calm = () =>
  document.documentElement.dataset.calm === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Escape closes only the layer on top (photo viewer above plaque above page).
const layers = [];
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !layers.length) return;
    e.preventDefault();
    layers[layers.length - 1].current();
  });
}
export function useEscape(active, fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return undefined;
    layers.push(ref);
    return () => {
      const i = layers.indexOf(ref);
      if (i >= 0) layers.splice(i, 1);
    };
  }, [active]);  return ref;
}
// True when this layer (the value useEscape returned) is the one on top.
export const isTop = (ref) => layers[layers.length - 1] === ref;
export const layersOpen = () => layers.length;

// The page behind stays still while any layer is open.
let locks = 0;
export function useLockScroll(active) {
  useEffect(() => {
    if (!active) return undefined;
    if (locks++ === 0) document.body.style.overflow = 'hidden';
    return () => {
      if (--locks === 0) document.body.style.overflow = '';
    };
  }, [active]);
}

// True once the element has entered the viewport (stays true).
export function useInView(options) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, ...options }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]); // eslint-disable-line react-hooks/exhaustive-deps
  return [ref, seen];
}

// Counts from 0 to `value` once `start` is true.
export function useCountUp(value, start = true, duration = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return undefined;
    if (calm() || !value) {
      setN(value);
      return undefined;
    }
    let raf;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // A hidden tab pauses animation frames; never leave a half-counted number on screen.
    const done = setTimeout(() => setN(value), duration + 400);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
  }, [value, start, duration]);
  return n;
}

export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}
