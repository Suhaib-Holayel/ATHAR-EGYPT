export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

// Address of a plaque or a tool page on whatever domain the site is served from.
export const siteUrl = (hash = '') => `${window.location.origin}${window.location.pathname}${hash ? `#${hash}` : ''}`;

export const waLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const xLink = (text, url) =>
  `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

export const canShare = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';
export async function shareNative(data) {
  try {
    await navigator.share(data);
    return true;
  } catch {
    return false; // dismissed or unsupported
  }
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
export const downloadText = (text, filename, type = 'text/plain') =>
  downloadBlob(new Blob(['\ufeff', text], { type: `${type};charset=utf-8` }), filename);

export const canvasBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
