// Pictures drawn in the visitor's browser: a project infographic, a vision card and the passport
// certificate. Nothing is uploaded; the canvas is saved straight to the device.

const NILE = '#1D1D1F';
const VAULT = '#000000';
const GOLD = '#C59B27';
const SOFT = '#F6EFD9';
const PAPER = '#FFFFFF';
const GREEN = '#059669';
const SANS = "'Inter', 'IBM Plex Sans Arabic', system-ui, sans-serif";
const SERIF = "'Inter', 'IBM Plex Sans Arabic', system-ui, sans-serif";

const hasArabic = (s) => /[؀-ۿ]/.test(String(s));

async function fonts() {
  try {
    await Promise.all(['700 60px Inter', '700 60px "IBM Plex Sans Arabic"', '600 24px "IBM Plex Sans Arabic"', '400 24px "IBM Plex Sans Arabic"', '600 24px Inter', '400 24px Inter'].map((f) => document.fonts.load(f, 'أثر Athar')));
  } catch {
    /* fall back to system fonts */
  }
}

// One pen per canvas: text is anchored to the reading edge, so the same layout serves Arabic and English.
function pen(canvas, w, h, rtl) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  const dir = (isRtl) => {
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textAlign = isRtl ? 'right' : 'left';
  };
  dir(rtl);
  return { ctx, dir };
}

function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

// Draws wrapped text and returns the y of the next line. Extra lines are cut with an ellipsis.
function block(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  let lines = wrap(ctx, text, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[\s،,.:؛]+$/, '')}…`;
  }
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return y + lines.length * lineHeight;
}

// Largest font size (between max and min) at which the text wraps into at most `lines` lines.
function sizeFor(ctx, text, family, weight, max, min, maxWidth, lines) {
  for (let size = max; size > min; size -= 4) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (wrap(ctx, text, maxWidth).length <= lines) return size;
  }
  ctx.font = `${weight} ${min}px ${family}`;
  return min;
}

function emblem(ctx, x, y, s, onDark = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 48, s / 48);
  if (!onDark) {
    ctx.fillStyle = NILE;
    ctx.beginPath();
    ctx.roundRect(1.5, 1.5, 45, 45, 4);
    ctx.fill();
  } else {
    ctx.strokeStyle = GOLD;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.strokeRect(1.5, 1.5, 45, 45);
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = GOLD;
  ctx.fillStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 10);
  ctx.lineTo(38, 36);
  ctx.lineTo(10, 36);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(17, 23.5);
  ctx.lineTo(31, 23.5);
  ctx.moveTo(13.6, 29.8);
  ctx.lineTo(34.4, 29.8);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(24, 18.5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const host = () => window.location.host || 'athar';

/* ---------------- project infographic, 1080 x 1350 ---------------- */

export async function drawPoster(canvas, { item, lang, scale, pillar, sector }) {
  await fonts();
  const W = 1080;
  const H = 1350;
  const M = 84;
  const rtl = lang === 'ar';
  const { ctx, dir } = pen(canvas, W, H, rtl);
  const X = rtl ? W - M : M;
  const inner = W - 2 * M;
  const pick = (v) => (v && typeof v === 'object' ? v[lang] : v);

  // ground
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, VAULT);
  g.addColorStop(0.45, NILE);
  g.addColorStop(1, NILE);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // a quiet pyramid in the wall
  ctx.strokeStyle = 'rgba(197,155,39,0.10)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(W / 2, 250 + i * 46);
    ctx.lineTo(W - 60 - i * 40, H - 300);
    ctx.lineTo(60 + i * 40, H - 300);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(197,155,39,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  // header
  emblem(ctx, rtl ? W - M - 64 : M, 78, 64);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 40px ${SERIF}`;
  ctx.fillText(rtl ? 'أَثَر  |  ATHAR' : 'ATHAR  |  أَثَر', rtl ? X - 84 : X + 84, 124);
  dir(!rtl);
  ctx.fillStyle = GOLD;
  ctx.font = `700 24px ${SANS}`;
  ctx.fillText(pillar, rtl ? M : W - M, 122);
  dir(rtl);

  // title
  ctx.fillStyle = GOLD;
  ctx.font = `600 26px ${SANS}`;
  let y = block(ctx, `${sector}  ·  ${pick(item.location)}`, X, 250, inner, 38, 2) + 44;
  ctx.fillStyle = '#FFFFFF';
  const titleSize = sizeFor(ctx, pick(item.title), SERIF, 700, 84, 52, inner, 3);
  y = block(ctx, pick(item.title), X, y + titleSize * 0.4, inner, titleSize * 1.25, 3);
  ctx.fillStyle = GOLD;
  ctx.fillRect(rtl ? X - 120 : X, y - titleSize * 0.55, 120, 4);
  y += 34;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `700 34px ${SANS}`;
  y = block(ctx, pick(item.metric), X, y, inner, 50, 2);

  // three figures
  const top = Math.max(y + 36, 690);
  const col = inner / 3;
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(M, top, inner, 250);
  item.stats.forEach((s, i) => {
    const edge = rtl ? W - M - i * col - 24 : M + i * col + 24;
    if (i) {
      ctx.fillStyle = 'rgba(197,155,39,0.45)';
      ctx.fillRect(rtl ? W - M - i * col : M + i * col, top + 26, 1.5, 198);
    }
    const value = String(pick(s.value));
    let size = 56;
    do {
      ctx.font = `800 ${size}px ${SANS}`;
      size -= 3;
    } while (ctx.measureText(value).width > col - 48 && size > 22);
    ctx.fillStyle = GOLD;
    dir(hasArabic(value));
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(value, edge, top + 96);
    dir(rtl);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = `400 24px ${SANS}`;
    block(ctx, pick(s.label), edge, top + 142, col - 48, 34, 3);
  });

  // the scale, in everyday terms
  y = top + 250 + 62;
  if (scale) {
    ctx.fillStyle = GOLD;
    ctx.font = `700 24px ${SANS}`;
    ctx.fillText(rtl ? 'الحجم بلغة قريبة منك' : 'The scale, in everyday terms', X, y);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 29px ${SANS}`;
    block(ctx, pick(scale), X, y + 48, inner, 44, 4);
  }

  // source line
  const base = H - 92;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(M, base - 58, inner, 1.5);
  ctx.fillStyle = GREEN;
  ctx.beginPath();
  ctx.arc(rtl ? X - 13 : X + 13, base - 9, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const cx = rtl ? X - 13 : X + 13;
  ctx.moveTo(cx - 6, base - 9);
  ctx.lineTo(cx - 1.5, base - 4);
  ctx.lineTo(cx + 6, base - 14);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 24px ${SANS}`;
  ctx.fillText(rtl ? 'مصدر رسمي موثق: الهيئة العامة للاستعلامات' : 'Verified official source: State Information Service', rtl ? X - 40 : X + 40, base);
  dir(false);
  ctx.textAlign = rtl ? 'left' : 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `600 22px ${SANS}`;
  ctx.fillText('sis.gov.eg', rtl ? M : W - M, base);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText(`${host()}/#${item.id}`, W / 2, H - 50);
  return canvas;
}

/* ---------------- vision card, 1080 x 1080 ---------------- */

export async function drawVision(canvas, { dream, name, city, lang }) {
  await fonts();
  const W = 1080;
  const M = 96;
  const rtl = hasArabic(dream);
  const { ctx, dir } = pen(canvas, W, W, rtl);
  const X = rtl ? W - M : M;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, W);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, W - 72, W - 72);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, W - 104, W - 104);

  emblem(ctx, rtl ? W - M - 64 : M, 100, 64, false);
  ctx.fillStyle = '#8A6A14';
  ctx.font = `800 26px ${SANS}`;
  ctx.fillText(lang === 'ar' ? 'بطاقة رؤية أثر' : 'Athar Vision Card', rtl ? X - 84 : X + 84, 142);

  ctx.fillStyle = 'rgba(197,155,39,0.45)';
  ctx.font = `700 170px ${SERIF}`;
  ctx.fillText(rtl ? '”' : '“', X, 330);

  ctx.fillStyle = NILE;
  const size = sizeFor(ctx, dream, SANS, 600, 46, 28, W - 2 * M, 9);
  block(ctx, dream, X, 380, W - 2 * M, size * 1.7, 10);

  ctx.fillStyle = 'rgba(11,31,58,0.15)';
  ctx.fillRect(M, W - 250, W - 2 * M, 1.5);
  ctx.fillStyle = NILE;
  dir(hasArabic(name));
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.font = `800 36px ${SANS}`;
  ctx.fillText(name, X, W - 188);
  ctx.fillStyle = 'rgba(11,31,58,0.6)';
  ctx.font = `400 26px ${SANS}`;
  if (city) {
    dir(hasArabic(city));
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(city, X, W - 146);
  }
  dir(false);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8A6A14';
  ctx.font = `700 22px ${SANS}`;
  ctx.fillText(`#أثر_مصر  #أبدع_لوطنك  ·  ${host()}`, W / 2, W - 84);
  return canvas;
}

/* ---------------- passport certificate, 1600 x 1130 ---------------- */

export async function drawCertificate(canvas, { name, seen, total, best, badges, lang, date }) {
  await fonts();
  const W = 1600;
  const H = 1130;
  const rtl = lang === 'ar';
  const { ctx, dir } = pen(canvas, W, H, rtl);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = NILE;
  ctx.lineWidth = 10;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(62, 62, W - 124, H - 124);
  ctx.fillStyle = SOFT;
  ctx.fillRect(64, 64, W - 128, 150);

  emblem(ctx, W / 2 - 42, 96, 84, false);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8A6A14';
  ctx.font = `800 28px ${SANS}`;
  ctx.fillText(rtl ? 'معرض أَثَر الرقمي: أثر مصر' : "The Athar digital gallery: Egypt's Impact Chronicle", W / 2, 286);
  ctx.fillStyle = NILE;
  ctx.font = `700 92px ${SERIF}`;
  ctx.fillText(rtl ? 'شهادة استكشاف' : 'Certificate of Exploration', W / 2, 410);
  ctx.fillStyle = 'rgba(11,31,58,0.7)';
  ctx.font = `400 32px ${SANS}`;
  ctx.fillText(rtl ? 'تشهد صفحات هذا المعرض أن' : 'The pages of this gallery record that', W / 2, 492);

  dir(hasArabic(name));
  ctx.textAlign = 'center';
  ctx.fillStyle = NILE;
  let size = 84;
  do {
    ctx.font = `700 ${size}px ${SERIF}`;
    size -= 4;
  } while (ctx.measureText(name).width > W - 360 && size > 40);
  ctx.fillText(name, W / 2, 606);
  ctx.fillStyle = GOLD;
  ctx.fillRect(W / 2 - 220, 640, 440, 3);

  dir(rtl);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(11,31,58,0.85)';
  ctx.font = `600 34px ${SANS}`;
  const lines = [
    rtl
      ? `قرأ ${seen} من ${total} لوحة موثقة بمصادرها الرسمية عن مشروعات مصر وإنجازاتها.`
      : `read ${seen} of ${total} plaques on Egypt's projects and milestones, each with its official source.`,
    best
      ? rtl
        ? `أفضل نتيجة في اختبار المعلومات: ${best.score} من ${best.of}. الأوسمة: ${badges}.`
        : `Best quiz result: ${best.score} of ${best.of}. Badges earned: ${badges}.`
      : rtl
        ? `الأوسمة التي نالها: ${badges}.`
        : `Badges earned: ${badges}.`,
  ];
  lines.forEach((line, i) => block(ctx, line, W / 2, 716 + i * 62, W - 320, 50, 1));

  ctx.fillStyle = 'rgba(11,31,58,0.6)';
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText(date, W / 2, 900);
  ctx.fillStyle = 'rgba(11,31,58,0.5)';
  ctx.font = `400 22px ${SANS}`;
  ctx.fillText(
    rtl
      ? 'شهادة رمزية من مشروع طلابي مستقل مشارك في مسابقة «أبدع لوطنك 2»، وليست وثيقة رسمية.'
      : 'A keepsake from an independent student project entered in «Ibdaa Li Watanak 2». It is not an official document.',
    W / 2,
    984
  );
  dir(false);
  ctx.textAlign = 'center';
  ctx.fillText(host(), W / 2, 1024);
  return canvas;
}
