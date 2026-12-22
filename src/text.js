// Normalise Arabic (diacritics, alef/ya/ta-marbuta variants) and case for forgiving search.
export const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');

export const num = (n) => Number(n || 0).toLocaleString('en-US');

// Roughly how long a text takes to read aloud at a calm pace.
export const minutes = (text) => Math.max(1, Math.round(String(text).split(/\s+/).length / 170));
