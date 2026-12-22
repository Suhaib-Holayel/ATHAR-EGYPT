import { useEffect } from 'react';

// Each experience loads its own typefaces when it opens, so the home page stays light.
// `query` is the part after "family=" in a Google Fonts CSS2 URL, for example
// 'Reem+Kufi:wght@500;700&family=Aref+Ruqaa:wght@400;700'.
export function loadFonts(query) {
  const id = `font-${query.replace(/[^a-z0-9]/gi, '').slice(0, 60)}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
  document.head.appendChild(link);
}

export function useFonts(query) {
  useEffect(() => loadFonts(query), [query]);
}
