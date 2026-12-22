import { CANAL, DAMIETTA, EGYPT, NILE, P, ROSETTA, VB_H, VB_W } from '../../components/EgyptMap.jsx';
import { useLang } from '../../i18n.js';
import { C } from './story.js';

// Same course as Lake Nasser on the gallery map, in the same projection.
const LAKE = [[31.4, 22.2], [32.0, 22.7], [32.6, 23.4], [32.85, 23.9]];
const line = (pts) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${P(p[0], p[1]).map((n) => n.toFixed(1)).join(' ')}`).join(' ');

// The drop: a plain tear shape with a soft highlight. Its round end is centred on (0, 0).
export function DropShape({ stroke = true }) {
  return (
    <>
      <path
        d="M0 -11 C 2.5 -6.5 6 -3.2 6 0.6 A 6 6 0 0 1 -6 0.6 C -6 -3.2 -2.5 -6.5 0 -11 Z"
        fill={C.water}
        stroke={stroke ? C.ink : 'none'}
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <ellipse cx="-2.3" cy="0.2" rx="1.3" ry="2.3" fill="#fff" opacity="0.6" />
    </>
  );
}

export function DropIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="-8 -12 16 20" className={className} aria-hidden="true" focusable="false">
      <DropShape />
    </svg>
  );
}

// A slim map of Egypt that is never mirrored: the wrapper is always left to right.
export default function DropMap({ scenes, active, dropRef, compact = false }) {
  const { t, tx } = useLang();
  const cur = scenes[Math.min(active, scenes.length - 1)];
  const trail = scenes.slice(0, active + 1).map((s) => s.point);
  const [dx, dy] = P(cur.point[0], cur.point[1]);
  const mark = cur.marker ? P(cur.marker[0], cur.marker[1]) : null;
  const k = compact ? 1.7 : 1;

  return (
    <div dir="ltr" className="h-full w-full">
      <svg
        viewBox={compact ? '150 8 150 316' : `0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={tx('خريطة مصر وموقع القطرة الآن', 'Map of Egypt showing where the drop is now') + (cur.place ? `: ${t(cur.place)}` : '')}
        className="block h-full w-full"
      >
        <path d={EGYPT} fill={C.land} stroke={C.ink} strokeOpacity="0.35" strokeWidth={0.8 * k} strokeLinejoin="round" />
        <path d={line(LAKE)} fill="none" stroke={C.nile} strokeWidth={5 * k} strokeLinecap="round" strokeLinejoin="round" />
        {[NILE, ROSETTA, DAMIETTA].map((d) => (
          <path key={d} d={d} fill="none" stroke={C.nile} strokeWidth={2 * k} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <path d={CANAL} fill="none" stroke={C.nile} strokeWidth={1.2 * k} strokeLinecap="round" />
        {trail.length > 1 && (
          <path
            d={line(trail)}
            fill="none"
            stroke={C.water}
            strokeWidth={2.6 * k}
            strokeDasharray={`0.1 ${5 * k}`}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {mark && (
          <g>
            <circle
              cx={mark[0]}
              cy={mark[1]}
              r={7 * k}
              fill="none"
              stroke={cur.markerKind === 'ground' ? C.ink : C.nile}
              strokeWidth={1.4 * k}
              strokeDasharray={cur.markerKind === 'ground' ? `${2 * k} ${2 * k}` : undefined}
            />
            <circle cx={mark[0]} cy={mark[1]} r={1.8 * k} fill={cur.markerKind === 'ground' ? C.ink : C.nile} />
            {!compact && cur.place && (
              <text
                x={mark[0]}
                y={mark[1] - 12}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill={C.ink}
                stroke={C.land}
                strokeWidth="3"
                paintOrder="stroke"
              >
                {t(cur.place)}
              </text>
            )}
          </g>
        )}
        <g ref={dropRef} transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`}>
          <g transform={`scale(${compact ? 2 : 1.15})`}>
            <DropShape />
          </g>
        </g>
      </svg>
    </div>
  );
}
