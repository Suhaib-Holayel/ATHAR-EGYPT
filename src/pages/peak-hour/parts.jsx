import { useMemo } from 'react';
import { EGYPT, INTERCONNECT, NILE, P } from '../../components/EgyptMap.jsx';
import { HOURS, hourState } from './sim.js';

export const C = {
  surface: '#101010',
  ink: '#E8E5DC',
  accent: '#FF5A1F',
  stable: '#39D98A',
  dim: 'rgba(232,229,220,0.68)',
  rule: 'rgba(232,229,220,0.22)',
};

const W = 960;
const H = 200;
const BIN = W / HOURS;

// Smooth line through points (Catmull-Rom as cubic Beziers).
function smooth(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* One lane of the live chart: a grid's illustrative demand, its own supply, and its supply after the
   exchange, hour by hour. Time runs in the reading direction. No numbers on the axis, on purpose. */
export function Lane({ day, grid, flows, hour, cap, full, rtl, id }) {
  const g = day[grid];
  const sign = grid === 'egypt' ? -1 : 1; // a positive flow leaves Egypt and reaches Saudi Arabia
  const [lo, hi] = useMemo(() => {
    const min = Math.min(...g.demand, g.supply - full);
    const max = Math.max(...g.demand, g.supply + full);
    const pad = (max - min) * 0.06;
    return [min - pad, max + pad];
  }, [g, full]);
  const y = (v) => H - ((v - lo) / (hi - lo)) * H;
  const left = (h) => (rtl ? W - (h + 1) * BIN : h * BIN);
  const mid = (h) => left(h) + BIN / 2;

  const wrap = (g.demand[0] + g.demand[HOURS - 1]) / 2;
  const pts = [[rtl ? W : 0, y(wrap)], ...g.demand.map((v, h) => [mid(h), y(v)]), [rtl ? 0 : W, y(wrap)]];
  const demand = smooth(pts);

  const eff = flows.map((f, h) => g.supply + sign * hourState(day, h, f, cap).flow);
  let after = '';
  eff.forEach((v, h) => {
    const a = rtl ? left(h) + BIN : left(h);
    const b = rtl ? left(h) : left(h) + BIN;
    after += `${h ? 'L' : 'M'}${a.toFixed(1)} ${y(v).toFixed(1)} L${b.toFixed(1)} ${y(v).toFixed(1)} `;
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={`${id}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="rgba(255,90,31,0.16)" />
          <line x1="0" y1="0" x2="0" y2="8" stroke={C.accent} strokeWidth="3" />
        </pattern>
      </defs>
      {Array.from({ length: 5 }, (_, i) => (
        <line key={i} x1={(i * W) / 4} x2={(i * W) / 4} y1="0" y2={H} stroke={C.rule} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      <rect x={left(hour)} y="0" width={BIN} height={H} fill="rgba(232,229,220,0.08)" />
      {g.demand.map((v, h) =>
        v > eff[h] + 1e-6 ? <rect key={h} x={left(h)} width={BIN} y={y(v)} height={y(eff[h]) - y(v)} fill={`url(#${id}-hatch)`} /> : null
      )}
      <line x1="0" x2={W} y1={y(g.supply)} y2={y(g.supply)} stroke={C.ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
      <path d={after} fill="none" stroke={C.stable} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <path d={demand} fill="none" stroke={C.ink} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      <line x1={left(hour)} x2={left(hour)} y1="0" y2={H} stroke={C.ink} strokeOpacity="0.6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1={left(hour) + BIN} x2={left(hour) + BIN} y1="0" y2={H} stroke={C.ink} strokeOpacity="0.6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// Clock face. Always clockwise, midnight at the top: it is a clock, not a timeline.
export function Dial({ hour, marks }) {
  const R = 70;
  const at = (h, r) => {
    const a = (h / HOURS) * 2 * Math.PI - Math.PI / 2;
    return [80 + r * Math.cos(a), 80 + r * Math.sin(a)];
  };
  const [hx, hy] = at(hour + 0.5, 52);
  return (
    <svg viewBox="0 0 160 160" className="block h-full w-full" aria-hidden="true">
      <circle cx="80" cy="80" r={R + 6} fill="none" stroke={C.rule} strokeWidth="1" />
      {marks.map((m, h) => {
        const [x1, y1] = at(h + 0.5, R - (m === 'dark' ? 14 : 8));
        const [x2, y2] = at(h + 0.5, R);
        const color = m === 'lit' ? C.stable : m === 'dark' ? C.accent : 'rgba(232,229,220,0.3)';
        return <line key={h} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={m === 'dark' ? 5 : 3} strokeLinecap="butt" />;
      })}
      <line x1="80" y1="80" x2={hx} y2={hy} stroke={C.ink} strokeWidth="2.5" />
      <circle cx="80" cy="80" r="4" fill={C.ink} />
    </svg>
  );
}

// A small skyline. Short of power, windows go dark (hollow), and the next ones in line dim slowly.
const TOWERS = [
  [6, 34, 4], [46, 22, 6], [76, 40, 3], [118, 26, 5], [152, 42, 4],
];
const WINDOWS = (() => {
  const list = [];
  TOWERS.forEach(([x, w, rows]) => {
    const cols = w > 30 ? 3 : 2;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) list.push({ x: x + 5 + c * ((w - 10) / cols), y: 86 - (r + 1) * 13, w: (w - 10) / cols - 4 });
    }
  });
  // spread the darkness across the towers
  return list.map((wnd, i) => ({ ...wnd, order: (i * 7) % list.length }));
})();

export function CityLights({ dark }) {
  return (
    <svg viewBox="0 0 200 92" className="block h-auto w-full" aria-hidden="true">
      {TOWERS.map(([x, w, rows]) => (
        <rect key={x} x={x} y={86 - rows * 13 - 6} width={w} height={rows * 13 + 6} fill="none" stroke="rgba(232,229,220,0.4)" strokeWidth="1" />
      ))}
      <line x1="0" x2="200" y1="86.5" y2="86.5" stroke="rgba(232,229,220,0.5)" strokeWidth="1" />
      {WINDOWS.map((wnd, i) => {
        const off = wnd.order < dark;
        const flicker = !off && dark > 0 && wnd.order < dark + 3;
        return (
          <rect
            key={i}
            x={wnd.x}
            y={wnd.y}
            width={wnd.w}
            height="7"
            className={flicker ? 'ph-flicker' : undefined}
            fill={off ? 'none' : '#F3E3B5'}
            stroke={off ? 'rgba(232,229,220,0.35)' : 'none'}
            strokeWidth="1"
          />
        );
      })}
    </svg>
  );
}
export const WINDOW_COUNT = WINDOWS.length;

// The status mark: a solid circle when stable, a triangle when short. Shape and word, not colour alone.
export function StatusMark({ ok }) {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" aria-hidden="true">
      {ok ? <circle cx="10" cy="10" r="7" fill={C.stable} /> : <path d="M10 2 L19 18 H1 Z" fill={C.accent} />}
      {!ok && <rect x="9" y="7.5" width="2" height="5.5" fill={C.surface} />}
      {!ok && <rect x="9" y="14.3" width="2" height="2" fill={C.surface} />}
    </svg>
  );
}

// Saudi outline near the link, the same coordinates the gallery map uses.
const SAUDI = [
  [34.95, 29.4], [38.2, 29.4], [38.2, 23.6], [38.0, 24.1], [37.2, 24.9], [36.6, 25.8], [35.7, 27.2], [35.2, 28.1],
]
  .map(([lon, lat], i) => `${i ? 'L' : 'M'}${P(lon, lat).map((n) => n.toFixed(1)).join(' ')}`)
  .join(' ') + ' Z';

const BADR = P(31.75, 30.1);
const TABUK = P(36.57, 28.38);
const ARROW_A = P(33.6, 29.2);
const ARROW_B = P(34.9, 28.6);

// Never mirrored: Egypt stays on the left, Saudi Arabia on the right, in both languages.
export function LinkMap({ flow, full, still, tx }) {
  const dir = flow > 0 ? 1 : flow < 0 ? -1 : 0;
  const angle = (Math.atan2(ARROW_B[1] - ARROW_A[1], ARROW_B[0] - ARROW_A[0]) * 180) / Math.PI + (dir < 0 ? 180 : 0);
  const mx = (ARROW_A[0] + ARROW_B[0]) / 2;
  const my = (ARROW_A[1] + ARROW_B[1]) / 2;
  const speed = dir ? (2.6 - (1.9 * Math.abs(flow)) / full).toFixed(2) : 0;
  return (
    <div dir="ltr">
      <svg viewBox="130 10 270 230" className="block h-auto w-full" role="img" aria-label={tx('خريطة الربط: من بدر في مصر إلى تبوك في السعودية', 'Map of the link: from Badr in Egypt to Tabuk in Saudi Arabia')}>
        <path d={EGYPT} fill="rgba(232,229,220,0.07)" stroke="rgba(232,229,220,0.45)" strokeWidth="1" />
        <path d={SAUDI} fill="rgba(232,229,220,0.07)" stroke="rgba(232,229,220,0.45)" strokeWidth="1" />
        <path d={NILE} fill="none" stroke="rgba(232,229,220,0.35)" strokeWidth="1.5" />
        <path d={INTERCONNECT} fill="none" stroke="rgba(232,229,220,0.3)" strokeWidth="5" />
        {dir !== 0 && (
          <path
            d={INTERCONNECT}
            fill="none"
            stroke={C.stable}
            strokeWidth="3"
            strokeDasharray="7 9"
            className={still ? undefined : dir > 0 ? 'ph-flow' : 'ph-flow ph-flow-back'}
            style={still ? undefined : { animationDuration: `${speed}s` }}
          />
        )}
        {dir !== 0 && <path d="M-7 -6 L6 0 L-7 6 Z" fill={C.ink} transform={`translate(${mx} ${my - 12}) rotate(${angle})`} />}
        <rect x={BADR[0] - 4} y={BADR[1] - 4} width="8" height="8" fill={C.ink} />
        <rect x={TABUK[0] - 4} y={TABUK[1] - 4} width="8" height="8" fill={C.ink} />
        <text x={BADR[0] - 6} y={BADR[1] + 22} fontSize="15" fill={C.ink} textAnchor="end" fontWeight="600">
          {tx('بدر', 'Badr')}
        </text>
        <text x={TABUK[0]} y={TABUK[1] + 24} fontSize="15" fill={C.ink} textAnchor="middle" fontWeight="600">
          {tx('تبوك', 'Tabuk')}
        </text>
        <text x="180" y="190" fontSize="17" fill={C.dim} textAnchor="middle">
          {tx('مصر', 'Egypt')}
        </text>
        <text x="362" y="205" fontSize="15" fill={C.dim} textAnchor="middle">
          {tx('السعودية', 'Saudi Arabia')}
        </text>
      </svg>
    </div>
  );
}
