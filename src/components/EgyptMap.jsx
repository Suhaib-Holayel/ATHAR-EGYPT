import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { REGIONS } from '../data/achievements.js';
import { useLang } from '../i18n.js';

// Simple equirectangular projection onto a 400 × 335 viewBox.
export const VB_W = 400;
export const VB_H = 335;
export const P = (lon, lat) => [(lon - 24) * 28, (32.6 - lat) * 30];
const path = (pts, close = true) =>
  pts.map(([lon, lat], i) => `${i ? 'L' : 'M'}${P(lon, lat).map((n) => n.toFixed(1)).join(' ')}`).join(' ') +
  (close ? ' Z' : '');

export const EGYPT = path([
  [25, 31.6], [27.3, 31.37], [28.5, 30.95], [29.9, 31.2], [30.4, 31.5], [31, 31.6], [31.8, 31.5],
  [32.3, 31.27], [33.4, 31.15], [34.22, 31.32], [34.9, 29.5], [34.6, 28.9], [34.43, 28.1],
  [34.25, 27.75], [33.75, 28.1], [33.2, 28.6], [32.6, 29.95], [32.45, 29.7], [32.7, 29.1],
  [33.25, 28.2], [33.85, 27.2], [34.3, 26.1], [34.95, 24.9], [35.5, 24.1], [35.8, 23.9],
  [36.9, 22], [31.4, 22], [25, 22], [25, 29.3], [24.7, 30.2],
]);
const SAUDI = path([
  [34.95, 29.4], [38.2, 29.4], [38.2, 23.6], [38.0, 24.1], [37.2, 24.9], [36.6, 25.8],
  [35.7, 27.2], [35.2, 28.1],
]);
export const NILE = path(
  [
    [31.4, 21.8], [32.2, 22.8], [32.9, 24.1], [32.9, 24.9], [32.65, 25.7], [32.7, 26.15],
    [31.9, 26.6], [31.2, 27.2], [30.75, 28.1], [31.1, 29.07], [31.24, 30.05],
  ],
  false
);
export const ROSETTA = path([[31.24, 30.05], [30.9, 30.6], [30.4, 31.45]], false);
export const DAMIETTA = path([[31.24, 30.05], [31.4, 30.7], [31.8, 31.45]], false);
const LAKE_NASSER = path([[31.4, 22.2], [32.0, 22.7], [32.6, 23.4], [32.85, 23.9]], false);
export const CANAL = path([[32.3, 31.25], [32.33, 30.6], [32.55, 29.95]], false);
export const INTERCONNECT = path([[31.75, 30.1], [33.6, 29.2], [34.9, 28.6], [36.57, 28.38]], false);

function Label({ lon, lat, children, size = 9, anchor = 'middle', rotate = 0 }) {
  const [x, y] = P(lon, lat);
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      fill="#1D1D1F"
      opacity="0.4"
      fontWeight="600"
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      style={{ letterSpacing: '0.04em' }}
    >
      {children}
    </text>
  );
}

const SHOWN = 9;

export default function EgyptMap({ selected, onSelect, counts, names = {} }) {
  const { t, tx } = useLang();
  const [hover, setHover] = useState(null);
  const [all, setAll] = useState(false);
  const shown = hover || selected;
  const here = shown ? names[shown] || [] : [];

  // Busiest places first; a place with nothing under the current filters is left off the list.
  const places = Object.entries(REGIONS)
    .filter(([key]) => counts[key] || key === selected)
    .sort((a, b) => (counts[b[0]] || 0) - (counts[a[0]] || 0));
  const listed = all ? places : places.slice(0, SHOWN);

  return (
    <div className="hairline-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-3.5">
        <div>
          <h3 className="text-sm font-bold text-nile">{tx('خريطة الأثر', 'Impact map')}</h3>
          <p className="text-xs text-nile/65">{tx('اضغط على أي دبوس لتصفية المشاريع. الدبوس الأكبر فيه مشاريع أكثر.', 'Tap a pin to filter the projects. A larger pin holds more projects.')}</p>
        </div>
        {selected && (
          <button
            onClick={() => onSelect(null)}
            className="inline-flex shrink-0 items-center gap-1.5 chip rounded-full bg-nile/[0.07] px-3 py-1.5 text-xs font-semibold text-nile transition-colors duration-200 hover:bg-nile/[0.12]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('إعادة ضبط الخريطة', 'Reset map filter')}
          </button>
        )}
      </div>

      <div className="relative bg-[#F5F5F7]" dir="ltr">
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full" role="img" aria-label={tx('خريطة مصر', 'Map of Egypt')}>
          <path d={SAUDI} fill="#F4F2EC" stroke="#D9D6CC" strokeWidth="0.8" />
          <path d={EGYPT} fill="#FFFFFF" stroke="#1D1D1F" strokeOpacity="0.35" strokeWidth="1" strokeLinejoin="round" />
          <path d={LAKE_NASSER} fill="none" stroke="#9FC3E0" strokeWidth="5" strokeLinecap="round" />
          <path d={NILE} fill="none" stroke="#6FA6D2" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <path d={ROSETTA} fill="none" stroke="#6FA6D2" strokeWidth="1.4" />
          <path d={DAMIETTA} fill="none" stroke="#6FA6D2" strokeWidth="1.4" />
          <path d={CANAL} fill="none" stroke="#6FA6D2" strokeWidth="1.6" />
          <path d={INTERCONNECT} fill="none" stroke="#C59B27" strokeWidth="1.6" className="flow-dash" />

          <Label lon={29.2} lat={32.15} size={10}>{tx('البحر المتوسط', 'MEDITERRANEAN SEA')}</Label>
          <Label lon={35.55} lat={25.6} size={9} rotate={-52}>{tx('البحر الأحمر', 'RED SEA')}</Label>
          <Label lon={28.2} lat={25.4} size={15}>{tx('مصر', 'EGYPT')}</Label>
          <Label lon={37.2} lat={27.2} size={8}>{tx('السعودية', 'SAUDI ARABIA')}</Label>
          <Label lon={30.6} lat={21.85} size={8}>{tx('السودان', 'SUDAN')}</Label>
          <Label lon={24.6} lat={26} size={8} rotate={-90}>{tx('ليبيا', 'LIBYA')}</Label>

          {Object.entries(REGIONS).map(([key, r]) => {
            const [x, y] = P(r.lon, r.lat);
            const n = counts[key] || 0;
            const isSel = selected === key;
            const dim = (selected && !isSel) || (!n && !isSel);
            const size = 3.6 + Math.min(3.2, n * 0.8);
            return (
              <g
                key={key}
                role="button"
                tabIndex={n || isSel ? 0 : -1}
                aria-label={`${t(r)} (${n})`}
                aria-pressed={isSel}
                className="map-pin cursor-pointer outline-none"
                onClick={() => onSelect(isSel ? null : key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(isSel ? null : key);
                  }
                }}
                onMouseEnter={() => setHover(key)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(key)}
                onBlur={() => setHover(null)}
                opacity={dim ? 0.35 : 1}
              >
                <circle cx={x} cy={y} r="11" fill="transparent" />
                {isSel && <circle cx={x} cy={y} r={size} fill="#C59B27" className="pin-pulse" />}
                <circle className="pin-dot" cx={x} cy={y} r={isSel ? size + 1.5 : size} fill="#C59B27" stroke="#FFFFFF" strokeWidth="1.6" />
                {isSel && <circle cx={x} cy={y} r={size + 5} fill="none" stroke="#1D1D1F" strokeWidth="1.4" />}
              </g>
            );
          })}
        </svg>

        {shown && REGIONS[shown] && (
          <div
            className="pointer-events-none absolute z-10 w-max max-w-[15rem] -translate-x-1/2 -translate-y-full rounded-2xl bg-nile/90 px-3.5 py-2.5 text-xs text-white shadow-lift backdrop-blur"
            style={{
              left: `${Math.min(74, Math.max(26, (P(REGIONS[shown].lon, REGIONS[shown].lat)[0] / VB_W) * 100))}%`,
              top: `calc(${(P(REGIONS[shown].lon, REGIONS[shown].lat)[1] / VB_H) * 100}% - 14px)`,
            }}
            dir={tx('rtl', 'ltr')}
          >
            <p className="font-bold">
              {t(REGIONS[shown])}
              <span className="ms-2 text-gold">
                {counts[shown] || 0} {tx('مشروع', counts[shown] === 1 ? 'project' : 'projects')}
              </span>
            </p>
            {here.slice(0, 3).map((name) => (
              <p key={name} className="mt-0.5 truncate text-white/75">
                {name}
              </p>
            ))}
            {here.length > 3 && <p className="mt-0.5 text-white/50">+{here.length - 3}</p>}
          </div>
        )}
      </div>

      {/* Accessible legend, doubles as a pin list on small screens */}
      <ul className="flex flex-wrap gap-2 border-t border-hairline px-4 py-3.5">
        {listed.map(([key, r]) => (
          <li key={key}>
            <button
              onClick={() => onSelect(selected === key ? null : key)}
              aria-pressed={selected === key}
              className={`chip inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors duration-200 ${
                selected === key ? 'border-nile bg-nile text-white' : 'border-hairline bg-white text-nile/75 hover:border-nile/45'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
              {t(r)}
              <span className={selected === key ? 'text-gold' : 'text-nile/65'}>{counts[key] || 0}</span>
            </button>
          </li>
        ))}
        {places.length > SHOWN && (
          <li>
            <button onClick={() => setAll((v) => !v)} className="px-2 py-1 text-xs font-bold text-nile underline underline-offset-4 hover:text-link">
              {all ? tx('أقل', 'Fewer') : tx(`كل المواقع (${places.length})`, `All places (${places.length})`)}
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
