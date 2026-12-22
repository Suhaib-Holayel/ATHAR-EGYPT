import { C } from './route.js';

/* The ticket stub as a picture, drawn on this device: one rubber stamp for every station the visitor
   actually stopped at, and a faint empty frame for the ones they skipped. */

const PAPER = C.ink;
const STAMP = '#B4532A';
const FAINT = '#8A7F74';

function wrap(ctx, text, width) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function drawStub(canvas, { lang, name, stations, visited, date, hosts, copy }) {
  try {
    await Promise.all(
      ['700 60px "El Messiri"', '400 26px "Almarai"', '700 26px "Almarai"', '800 60px "Big Shoulders Display"', '400 24px "Inter"', '600 24px "Inter"'].map((f) =>
        document.fonts.load(f, 'أثر Athar')
      )
    );
  } catch {
    /* system fonts */
  }
  const rtl = lang === 'ar';
  const W = 1600;
  const H = 900;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const display = rtl ? '"El Messiri", "Almarai", serif' : '"Big Shoulders Display", "Inter", sans-serif';
  const body = rtl ? '"Almarai", "Inter", sans-serif' : '"Inter", "Almarai", sans-serif';
  const start = rtl ? W - 90 : 90;
  const align = rtl ? 'right' : 'left';

  // the page behind, then the paper with notches at the tear line
  ctx.fillStyle = C.surface;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAPER;
  ctx.fillRect(40, 40, W - 80, H - 80);
  const tear = rtl ? 330 : W - 330;
  ctx.fillStyle = C.surface;
  [40, H - 40].forEach((y) => {
    ctx.beginPath();
    ctx.arc(tear, y, 26, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(26,20,16,0.35)';
  for (let y = 84; y < H - 70; y += 22) {
    ctx.beginPath();
    ctx.arc(tear, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // the band across the top
  const mainL = rtl ? tear + 40 : 40;
  const mainR = rtl ? W - 40 : tear - 40;
  ctx.fillStyle = C.surface;
  ctx.fillRect(rtl ? tear : 40, 40, rtl ? W - 40 - tear : tear - 40, 110);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = align;
  ctx.fillStyle = C.primary;
  ctx.font = `700 52px ${display}`;
  ctx.fillText(copy.title, start, 115);
  ctx.textAlign = rtl ? 'left' : 'right';
  ctx.fillStyle = C.ink;
  ctx.font = `700 26px ${body}`;
  ctx.fillText(copy.brand, rtl ? mainL + 40 : mainR - 40, 108);

  // passenger and route
  ctx.textAlign = align;
  ctx.fillStyle = '#5B5048';
  ctx.font = `400 24px ${body}`;
  ctx.fillText(copy.passengerLabel, start, 210);
  ctx.fillStyle = C.surface;
  ctx.font = `700 44px ${display}`;
  ctx.fillText(name || copy.passengerNone, start, 262);
  ctx.fillStyle = '#5B5048';
  ctx.font = `400 24px ${body}`;
  ctx.fillText(copy.routeLabel, start, 320);
  ctx.fillStyle = C.surface;
  ctx.font = `700 34px ${body}`;
  ctx.fillText(copy.route, start, 366);

  // the stamps
  const width = Math.abs(mainR - mainL) - 100;
  const cols = Math.min(4, stations.length);
  const cw = width / cols;
  const sw = cw - 30;
  const sh = 132;
  stations.forEach((s, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = rtl ? mainR - 50 - col * cw - cw / 2 : mainL + 50 + col * cw + cw / 2;
    const cy = 470 + row * (sh + 26);
    const on = visited.has(i);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(on ? (((i * 37) % 9) - 4) * 0.012 : 0);
    ctx.strokeStyle = on ? STAMP : FAINT;
    ctx.fillStyle = on ? STAMP : FAINT;
    ctx.lineWidth = on ? 4 : 2;
    ctx.setLineDash(on ? [] : [8, 8]);
    ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
    if (on) {
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-sw / 2 + 8, -sh / 2 + 8, sw - 16, sh - 16);
    }
    ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.globalAlpha = on ? 0.92 : 0.7;
    ctx.direction = 'rtl';
    ctx.font = `700 26px "El Messiri", "Almarai", serif`;
    const ar = wrap(ctx, s.name.ar, sw - 30).slice(0, 2);
    ar.forEach((l, k) => ctx.fillText(l, 0, -26 + k * 30 - (ar.length - 1) * 8));
    ctx.direction = 'ltr';
    const en = s.name.en.toUpperCase();
    let size = 22;
    do {
      ctx.font = `700 ${size}px "Big Shoulders Display", "Inter", sans-serif`;
      size -= 1;
    } while (size > 13 && ctx.measureText(en).width > sw - 24);
    ctx.fillText(en, 0, 30);
    ctx.font = `400 18px "Inter", sans-serif`;
    ctx.fillText(on ? date : copy.skipped, 0, 54);
    ctx.restore();
  });

  // the count, the honest line and where the facts come from
  const rows = Math.ceil(stations.length / cols);
  let y = 470 + rows * (sh + 26) + 10;
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = align;
  ctx.fillStyle = C.surface;
  ctx.font = `700 26px ${body}`;
  ctx.fillText(copy.count, start, Math.min(y, H - 150));
  y = Math.min(y + 40, H - 110);
  ctx.fillStyle = '#5B5048';
  ctx.font = `400 22px ${body}`;
  ctx.fillText(copy.honest, start, y);
  ctx.direction = 'ltr';
  ctx.font = `400 19px "Inter", sans-serif`;
  ctx.fillText(`${copy.sourcesLabel} ${hosts.join('  ·  ')}  ·  ${window.location.host}`, rtl ? mainR - 50 : mainL + 50, H - 72);

  // the stub end: seat and date, read sideways like a real stub
  const stubC = rtl ? (40 + tear) / 2 : (tear + W - 40) / 2;
  ctx.save();
  ctx.translate(stubC, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.fillStyle = C.surface;
  ctx.font = `700 64px ${display}`;
  ctx.fillText(copy.seat, 0, -20);
  ctx.fillStyle = STAMP;
  ctx.font = `700 30px ${body}`;
  ctx.fillText(copy.stubLine, 0, 34);
  ctx.direction = 'ltr';
  ctx.fillStyle = '#5B5048';
  ctx.font = `400 24px "Inter", sans-serif`;
  ctx.fillText(date, 0, 80);
  ctx.restore();
  return canvas;
}
