// Inline SVG header art for each achievement card — no external images.
const G = '#C59B27';
const W = 'rgba(255,255,255,0.85)';
const F = 'rgba(255,255,255,0.12)';

const scenes = {
  museum: (
    <>
      <path d="M40 112 L95 46 L150 112 Z" fill={F} stroke={W} strokeWidth="1.2" />
      <path d="M120 112 L160 64 L200 112 Z" fill={F} stroke={W} strokeWidth="1.2" />
      <path d="M185 112 L215 78 L245 112 Z" fill={F} stroke={W} strokeWidth="1.2" />
      <path d="M150 112 L300 112 L300 92 L170 70 Z" fill="none" stroke={G} strokeWidth="1.8" />
      {[190, 210, 230, 250, 270].map((x) => (
        <line key={x} x1={x} y1="80" x2={x} y2="112" stroke={G} strokeWidth="0.8" opacity="0.6" />
      ))}
      <circle cx="214" cy="40" r="8" fill={G} />
    </>
  ),
  arts: (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${70 + i * 40} 112 V72 a20 20 0 0 1 40 0 V112`}
          fill="none"
          stroke={i === 2 ? G : W}
          strokeWidth={i === 2 ? 2 : 1.1}
        />
      ))}
      <path d="M60 64 H280" stroke={G} strokeWidth="1.4" />
      <path d="M90 64 Q170 10 250 64" fill="none" stroke={W} strokeWidth="1.2" />
      <circle cx="170" cy="40" r="4" fill={G} />
    </>
  ),
  village: (
    <>
      <path d="M40 112 H290" stroke={W} strokeWidth="1" />
      {[
        [70, 30],
        [120, 38],
        [178, 30],
      ].map(([x, w]) => (
        <g key={x}>
          <rect x={x} y={112 - w} width={w + 10} height={w} fill={F} stroke={W} strokeWidth="1.1" />
          <path d={`M${x - 4} ${112 - w} L${x + (w + 10) / 2} ${100 - w} L${x + w + 14} ${112 - w}`} fill="none" stroke={W} strokeWidth="1.1" />
          <rect x={x + w / 2} y={98} width="8" height="14" fill={G} />
        </g>
      ))}
      <path d="M248 112 V62" stroke={G} strokeWidth="2" />
      {[-50, -20, 20, 50].map((a) => (
        <path key={a} d={`M248 62 q${a / 2} -14 ${a} -4`} fill="none" stroke={G} strokeWidth="1.6" />
      ))}
      <circle cx="275" cy="34" r="9" fill="none" stroke={G} strokeWidth="1.4" />
    </>
  ),
  health: (
    <>
      <rect x="128" y="34" width="64" height="64" rx="14" fill={F} stroke={W} strokeWidth="1.2" />
      <path d="M152 46 h16 v14 h14 v16 h-14 v14 h-16 v-14 h-14 v-16 h14 z" fill={G} />
      <path
        d="M30 80 H100 L110 60 L122 100 L130 80 H190 L200 70 L208 90 L214 80 H290"
        fill="none"
        stroke={W}
        strokeWidth="1.4"
        strokeLinejoin="round"
        opacity="0.6"
      />
    </>
  ),
  solar: (
    <>
      <circle cx="160" cy="34" r="12" fill={G} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line
          key={a}
          x1={160 + Math.cos((a * Math.PI) / 180) * 18}
          y1={34 + Math.sin((a * Math.PI) / 180) * 18}
          x2={160 + Math.cos((a * Math.PI) / 180) * 24}
          y2={34 + Math.sin((a * Math.PI) / 180) * 24}
          stroke={G}
          strokeWidth="1.6"
        />
      ))}
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <path
            key={`${r}-${c}`}
            d={`M${30 + c * 40 + r * 12} ${82 + r * 12} l30 0 l-6 -10 l-30 0 z`}
            fill={F}
            stroke={W}
            strokeWidth="0.9"
          />
        ))
      )}
    </>
  ),
  monorail: (
    <>
      <path d="M20 70 H300" stroke={W} strokeWidth="3" />
      {[50, 110, 170, 230, 290].map((x) => (
        <path key={x} d={`M${x} 73 V116 M${x - 8} 116 H${x + 8}`} stroke={W} strokeWidth="1.4" />
      ))}
      <rect x="70" y="40" width="150" height="26" rx="13" fill={F} stroke={G} strokeWidth="1.8" />
      {[90, 115, 140, 165, 190].map((x) => (
        <rect key={x} x={x} y="47" width="16" height="9" rx="2" fill={W} opacity="0.7" />
      ))}
      <path d="M230 53 H290" stroke={G} strokeWidth="1" strokeDasharray="4 5" />
    </>
  ),
  grid: (
    <>
      <path d="M20 112 Q160 96 300 112" fill="none" stroke={W} strokeWidth="1" opacity="0.5" />
      {[
        [60, 'L'],
        [260, 'R'],
      ].map(([x]) => (
        <g key={x}>
          <path d={`M${x - 16} 112 L${x} 40 L${x + 16} 112 M${x - 12} 92 H${x + 12} M${x - 8} 70 H${x + 8} M${x - 24} 56 H${x + 24}`} fill="none" stroke={W} strokeWidth="1.2" />
        </g>
      ))}
      <path d="M36 56 Q160 96 284 56" fill="none" stroke={G} strokeWidth="2" className="flow-dash" />
      <text x="60" y="30" fill={G} fontSize="11" fontWeight="700" textAnchor="middle">EG</text>
      <text x="260" y="30" fill={G} fontSize="11" fontWeight="700" textAnchor="middle">SA</text>
    </>
  ),
  city: (
    <>
      {[
        [40, 50],
        [62, 70],
        [84, 40],
        [106, 88],
        [130, 60],
        [152, 36],
      ].map(([x, h]) => (
        <rect key={x} x={x} y={112 - h} width="18" height={h} fill={F} stroke={W} strokeWidth="1" />
      ))}
      <path d="M128 112 V20 L134 14 L140 20 V112" fill="none" stroke={G} strokeWidth="1.8" />
      <path d="M180 112 H300" stroke={W} strokeWidth="1" />
      <path d="M200 100 H280 L270 112 H210 Z" fill={F} stroke={G} strokeWidth="1.6" />
      {[214, 232, 250].map((x) => (
        <rect key={x} x={x} y="88" width="14" height="12" fill="none" stroke={W} strokeWidth="1" />
      ))}
    </>
  ),
};

export default function SectorGraphic({ type, className = '' }) {
  return (
    <svg viewBox="0 0 320 130" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={`grid-${type}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0 H0 V16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="320" height="130" fill="#0B1F3A" />
      <rect width="320" height="130" fill={`url(#grid-${type})`} />
      {scenes[type]}
    </svg>
  );
}
