// Draws the visitor's carved register as a picture: the foot of the obelisk, their line cut into
// the stone, and the plinth below. Drawn in the browser and saved straight to the device.

const SURFACE = '#2B2624';
const ROSE = '#C98B7B';
const CUT = '#2B2624';
const PLINTH = '#211D1B';
const INK = '#F0EDE6';

export const hasArabic = (s) => /[\u0600-\u06FF]/.test(String(s));

// Small seeded random source, so the same line always gets the same stone.
function seeded(text) {
  let a = 0;
  for (const ch of text) a = (a * 31 + ch.codePointAt(0)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function flecks(ctx, rand, x, y, w, h, count, colours) {
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = colours[Math.floor(rand() * colours.length)];
    const r = 0.5 + rand() * 1.6;
    ctx.beginPath();
    ctx.arc(x + rand() * w, y + rand() * h, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  // A single word wider than the stone is split by characters.
  return lines.flatMap((l) => {
    if (ctx.measureText(l).width <= maxWidth) return [l];
    const parts = [];
    let part = '';
    for (const ch of Array.from(l)) {
      if (part && ctx.measureText(part + ch).width > maxWidth) {
        parts.push(part);
        part = ch;
      } else part += ch;
    }
    if (part) parts.push(part);
    return parts;
  });
}

// Incised text: a pale lip below where light catches the cut, a shadow inside the top edge, then the cut itself.
function carve(ctx, text, x, y, depth = 2) {
  ctx.fillStyle = 'rgba(255, 236, 226, 0.55)';
  ctx.fillText(text, x, y + depth);
  ctx.fillStyle = 'rgba(20, 14, 12, 0.45)';
  ctx.fillText(text, x, y - depth * 0.75);
  ctx.fillStyle = CUT;
  ctx.fillText(text, x, y);
}

function incisedLine(ctx, x1, x2, y) {
  ctx.fillStyle = 'rgba(43, 38, 36, 0.55)';
  ctx.fillRect(x1, y, x2 - x1, 1.5);
  ctx.fillStyle = 'rgba(255, 236, 226, 0.5)';
  ctx.fillRect(x1, y + 1.5, x2 - x1, 1.5);
}

async function ready(sample) {
  if (!document.fonts?.load) return;
  try {
    await Promise.all([
      document.fonts.load('800 64px Kufam', sample),
      document.fonts.load('700 40px Kufam', sample),
      document.fonts.load('600 64px "EB Garamond"', sample),
      document.fonts.load('400 30px "Noto Naskh Arabic"', sample),
      document.fonts.load('600 30px "Noto Naskh Arabic"', sample),
      document.fonts.load('400 26px "Space Grotesk"', sample),
    ]);
  } catch {
    /* the browser falls back to system fonts */
  }
}

// labels: { band, brand } in the page language. Returns the drawn canvas.
export async function carveCanvas({ dream, signature, labels, host, lang }) {
  await ready(`${dream} ${signature} ${labels.band} ${labels.brand} ${host}`);
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rand = seeded(dream);
  const pageRtl = lang === 'ar';
  const dreamRtl = hasArabic(dream) || (pageRtl && !/[A-Za-z]/.test(dream));

  // Granite floor.
  ctx.fillStyle = SURFACE;
  ctx.fillRect(0, 0, W, H);
  flecks(ctx, rand, 0, 0, W, H, 2600, ['rgba(240, 237, 230, 0.07)', 'rgba(201, 139, 123, 0.10)', 'rgba(0, 0, 0, 0.25)']);

  // The foot of the shaft: a tapering slab of rose granite running off the top of the picture.
  const base = H - 190;
  const stone = new Path2D();
  stone.moveTo(178, 0);
  stone.lineTo(W - 178, 0);
  stone.lineTo(W - 132, base);
  stone.lineTo(132, base);
  stone.closePath();
  ctx.save();
  ctx.clip(stone);
  ctx.fillStyle = ROSE;
  ctx.fillRect(0, 0, W, base);
  flecks(ctx, rand, 0, 0, W, base, 9000, ['rgba(43, 30, 26, 0.55)', 'rgba(43, 30, 26, 0.3)', 'rgba(255, 246, 238, 0.55)', 'rgba(150, 92, 80, 0.5)']);
  const side = ctx.createLinearGradient(132, 0, W - 132, 0);
  side.addColorStop(0, 'rgba(43, 28, 24, 0.3)');
  side.addColorStop(0.12, 'rgba(43, 28, 24, 0)');
  side.addColorStop(0.8, 'rgba(43, 28, 24, 0)');
  side.addColorStop(1, 'rgba(43, 28, 24, 0.32)');
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, W, base);
  // Late light sliding down the stone.
  const sun = ctx.createRadialGradient(W * 0.45, base * 0.42, 20, W * 0.45, base * 0.42, base * 0.7);
  sun.addColorStop(0, 'rgba(255, 222, 190, 0.28)');
  sun.addColorStop(1, 'rgba(255, 222, 190, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, base);

  // Inscription band at the top of the crop.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.direction = pageRtl ? 'rtl' : 'ltr';
  ctx.font = pageRtl ? '700 54px Kufam, "Noto Naskh Arabic", serif' : '600 52px "EB Garamond", Georgia, serif';
  carve(ctx, pageRtl ? labels.band : labels.band.toUpperCase(), W / 2, 132, 2);
  incisedLine(ctx, 230, W - 230, 184);
  incisedLine(ctx, 230, W - 230, 192);

  // The register frame.
  const fx1 = 220;
  const fx2 = W - 220;
  const fy1 = 240;
  const fy2 = base - 150;
  ctx.fillStyle = 'rgba(43, 38, 36, 0.04)';
  ctx.fillRect(fx1, fy1, fx2 - fx1, fy2 - fy1);
  ctx.strokeStyle = 'rgba(43, 38, 36, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(fx1, fy1, fx2 - fx1, fy2 - fy1);
  ctx.strokeStyle = 'rgba(255, 236, 226, 0.45)';
  ctx.strokeRect(fx1 + 2, fy1 + 2, fx2 - fx1, fy2 - fy1);

  // The line itself, sized to fill the frame.
  ctx.direction = dreamRtl ? 'rtl' : 'ltr';
  const family = dreamRtl ? 'Kufam, "EB Garamond", serif' : '"EB Garamond", Kufam, Georgia, serif';
  const weight = dreamRtl ? 800 : 600;
  const maxW = fx2 - fx1 - 90;
  const maxH = fy2 - fy1 - 110;
  let size = 88;
  let lines = [];
  for (; size >= 36; size -= 4) {
    ctx.font = `${weight} ${size}px ${family}`;
    lines = wrap(ctx, dream, maxW);
    if (lines.length * size * 1.6 <= maxH) break;
  }
  const lh = size * 1.6;
  const mid = (fy1 + fy2) / 2;
  let y = mid - ((lines.length - 1) * lh) / 2 + size * 0.35;
  for (const l of lines) {
    carve(ctx, l, W / 2, y, Math.max(1.5, size / 36));
    y += lh;
  }

  if (signature) {
    ctx.direction = hasArabic(signature) ? 'rtl' : 'ltr';
    ctx.font = hasArabic(signature) ? '600 34px "Noto Naskh Arabic", Kufam, serif' : '400 30px "Space Grotesk", system-ui, sans-serif';
    carve(ctx, signature, W / 2, fy2 + 82, 1.5);
  }
  ctx.restore();

  // Plinth: two steps of dark granite.
  ctx.fillStyle = PLINTH;
  ctx.fillRect(96, base, W - 192, 92);
  ctx.fillRect(40, base + 92, W - 80, H - base - 92);
  ctx.fillStyle = 'rgba(255, 236, 226, 0.12)';
  ctx.fillRect(96, base, W - 192, 2);
  ctx.fillRect(40, base + 92, W - 80, 2);
  flecks(ctx, rand, 40, base, W - 80, H - base, 900, ['rgba(240, 237, 230, 0.07)', 'rgba(0, 0, 0, 0.3)']);

  ctx.fillStyle = INK;
  ctx.direction = pageRtl ? 'rtl' : 'ltr';
  ctx.font = pageRtl ? '700 36px Kufam, "Noto Naskh Arabic", serif' : '600 38px "EB Garamond", Georgia, serif';
  ctx.fillText(labels.brand, W / 2, base + 60);
  ctx.direction = 'ltr';
  ctx.fillStyle = 'rgba(240, 237, 230, 0.8)';
  ctx.font = '400 26px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(host, W / 2, base + 150);

  return canvas;
}
