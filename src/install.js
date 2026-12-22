import { useEffect, useState } from 'react';

// Browsers that can install the site as an app announce it with this event; keep it for the settings menu.
let prompt = null;
const subs = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e;
    subs.forEach((fn) => fn());
  });
  window.addEventListener('appinstalled', () => {
    prompt = null;
    subs.forEach((fn) => fn());
  });
}

export function useInstall() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((n) => n + 1);
    subs.add(fn);
    return () => subs.delete(fn);
  }, []);
  if (!prompt) return null;
  return async () => {
    const p = prompt;
    prompt = null;
    subs.forEach((fn) => fn());
    await p.prompt();
  };
}
