// Inline SVG art for milestones without a free photo. Gold comes from the brand token via currentColor.
const G = 'currentColor';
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
  port: (
    <>
      <path d="M20 112 H300" stroke={W} strokeWidth="1" />
      {[70, 130].map((x) => (
        <g key={x}>
          <path d={`M${x} 112 V36 M${x - 10} 112 L${x} 70 L${x + 10} 112`} fill="none" stroke={W} strokeWidth="1.2" />
          <path d={`M${x - 34} 36 H${x + 46} M${x + 20} 36 V58`} stroke={G} strokeWidth="2" />
          <rect x={x + 14} y="58" width="12" height="7" fill={G} />
        </g>
      ))}
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5].map((c) => (
          <rect key={`${r}-${c}`} x={170 + c * 20} y={98 - r * 10} width="18" height="8" fill={(r + c) % 3 === 0 ? G : F} stroke={W} strokeWidth="0.6" />
        ))
      )}
      <path d="M160 112 L172 124 H296 L306 112" fill="none" stroke={G} strokeWidth="1.6" />
    </>
  ),
  canal: (
    <>
      <path d="M20 40 H300" stroke={W} strokeWidth="1" opacity="0.4" />
      <path d="M132 40 L56 124 M188 40 L264 124" stroke={W} strokeWidth="1.2" />
      <path d="M160 40 V124" stroke={G} strokeWidth="1" strokeDasharray="4 6" />
      <path d="M152 56 H168 L166 62 H154 Z" fill={W} opacity="0.7" />
      <rect x="146" y="80" width="28" height="14" fill={F} stroke={W} strokeWidth="1" />
      <path d="M134 94 H186 L178 110 H142 Z" fill={G} />
      <circle cx="252" cy="26" r="7" fill="none" stroke={G} strokeWidth="1.4" />
    </>
  ),
  roads: (
    <>
      <path d="M20 96 H300" stroke={W} strokeWidth="9" opacity="0.18" />
      <path d="M20 96 H300" stroke={G} strokeWidth="1.2" strokeDasharray="10 8" />
      <path d="M50 126 Q160 10 270 126" fill="none" stroke={W} strokeWidth="9" opacity="0.18" />
      <path d="M50 126 Q160 10 270 126" fill="none" stroke={W} strokeWidth="1.2" />
      {[104, 160, 216].map((x) => (
        <path key={x} d={`M${x} 96 V${x === 160 ? 70 : 84}`} stroke={W} strokeWidth="1.2" />
      ))}
    </>
  ),
  logistics: (
    <>
      <path d="M56 44 L122 92 L192 52 L252 96 L284 38 M122 92 L160 112 M192 52 L284 38" fill="none" stroke={W} strokeWidth="1.1" />
      {[[56, 44], [122, 92], [192, 52], [252, 96], [284, 38], [160, 112]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill={G} stroke="rgb(var(--c-nile))" strokeWidth="2" />
      ))}
      {[[70, 60], [206, 66], [232, 104]].map(([x, y]) => (
        <rect key={x} x={x} y={y} width="18" height="9" fill={F} stroke={W} strokeWidth="0.8" />
      ))}
    </>
  ),
  rail: (
    <>
      <path d="M20 100 H300" stroke={W} strokeWidth="2" />
      {[70, 150, 230].map((x) => (
        <path key={x} d={`M${x} 101 V124`} stroke={W} strokeWidth="1.2" />
      ))}
      <path d="M60 96 H214 Q250 96 262 84 Q240 62 200 62 H60 Z" fill={F} stroke={G} strokeWidth="1.8" />
      {[76, 106, 136, 166].map((x) => (
        <rect key={x} x={x} y="70" width="22" height="10" rx="1" fill={W} opacity="0.7" />
      ))}
      <path d="M204 70 Q226 70 240 82 H204 Z" fill={W} opacity="0.7" />
      <path d="M18 70 H46 M10 82 H46 M26 58 H46" stroke={G} strokeWidth="1.2" />
    </>
  ),
  gas: (
    <>
      <path d="M20 104 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke={W} strokeWidth="1" opacity="0.5" />
      <rect x="84" y="60" width="80" height="14" fill={F} stroke={W} strokeWidth="1.1" />
      <path d="M94 74 V112 M154 74 V112 M94 92 L154 74 M154 92 L94 74" fill="none" stroke={W} strokeWidth="1.1" />
      <path d="M112 60 V30 L140 60" fill="none" stroke={G} strokeWidth="1.6" />
      <path d="M112 30 q-7 -11 0 -20 q7 9 0 20" fill={G} />
      <path d="M200 92 H288 L278 106 H210 Z" fill={F} stroke={G} strokeWidth="1.5" />
      {[222, 244, 266].map((x) => (
        <path key={x} d={`M${x - 9} 92 a9 9 0 0 1 18 0`} fill={F} stroke={W} strokeWidth="1" />
      ))}
    </>
  ),
  nuclear: (
    <>
      <path d="M20 112 H300" stroke={W} strokeWidth="1" />
      {[60, 122].map((x) => (
        <path key={x} d={`M${x} 112 C${x + 8} 90 ${x + 8} 70 ${x + 3} 46 H${x + 37} C${x + 32} 70 ${x + 32} 90 ${x + 40} 112 Z`} fill={F} stroke={W} strokeWidth="1.2" />
      ))}
      <path d="M196 112 V80 a28 28 0 0 1 56 0 V112 Z" fill={F} stroke={G} strokeWidth="1.8" />
      <circle cx="224" cy="82" r="5" fill={G} />
      <rect x="260" y="86" width="30" height="26" fill={F} stroke={W} strokeWidth="1.1" />
      <path d="M74 38 q6 -8 0 -16 M136 38 q6 -8 0 -16" fill="none" stroke={W} strokeWidth="1" opacity="0.5" />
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
  farm: (
    <>
      <circle cx="92" cy="72" r="44" fill={F} stroke={W} strokeWidth="1.2" />
      <circle cx="92" cy="72" r="30" fill="none" stroke={W} strokeWidth="0.8" opacity="0.6" />
      <circle cx="92" cy="72" r="15" fill="none" stroke={W} strokeWidth="0.8" opacity="0.6" />
      <line x1="92" y1="72" x2="130" y2="50" stroke={G} strokeWidth="2" />
      <circle cx="92" cy="72" r="3.5" fill={G} />
      {[0, 1, 2, 3].map((r) => (
        <path key={r} d={`M170 ${58 + r * 16} Q215 ${50 + r * 16} 300 ${58 + r * 16}`} fill="none" stroke={r % 2 ? W : G} strokeWidth="1.4" opacity={r % 2 ? 0.6 : 1} />
      ))}
      {[190, 222, 254, 286].map((x) => (
        <path key={x} d={`M${x} 46 v-14 M${x} 38 q-6 -4 -6 -10 M${x} 38 q6 -4 6 -10`} fill="none" stroke={G} strokeWidth="1.4" />
      ))}
    </>
  ),
  water: (
    <>
      <circle cx="84" cy="74" r="34" fill={F} stroke={W} strokeWidth="1.2" />
      <circle cx="84" cy="74" r="20" fill="none" stroke={G} strokeWidth="1.4" />
      <line x1="50" y1="74" x2="118" y2="74" stroke={W} strokeWidth="1" />
      <circle cx="176" cy="74" r="26" fill={F} stroke={W} strokeWidth="1.2" />
      <circle cx="176" cy="74" r="14" fill="none" stroke={G} strokeWidth="1.4" />
      <path d="M118 74 H150 M202 74 H232" stroke={G} strokeWidth="2.4" />
      <path d="M232 62 q10 -8 20 0 t20 0 t20 0" fill="none" stroke={W} strokeWidth="1.4" />
      <path d="M232 76 q10 -8 20 0 t20 0 t20 0" fill="none" stroke={G} strokeWidth="1.6" />
      <path d="M232 90 q10 -8 20 0 t20 0 t20 0" fill="none" stroke={W} strokeWidth="1.4" opacity="0.6" />
    </>
  ),
  factory: (
    <>
      <path d="M40 112 V70 L72 86 V70 L104 86 V70 L136 86 V112 Z" fill={F} stroke={W} strokeWidth="1.2" />
      <rect x="150" y="38" width="14" height="74" fill={F} stroke={G} strokeWidth="1.6" />
      <rect x="176" y="52" width="14" height="60" fill={F} stroke={G} strokeWidth="1.6" />
      <path d="M157 30 q8 -8 16 -2 M183 44 q8 -8 16 -2" fill="none" stroke={W} strokeWidth="1.2" opacity="0.7" />
      <rect x="206" y="78" width="80" height="34" fill={F} stroke={W} strokeWidth="1.2" />
      {[216, 236, 256].map((x) => (
        <rect key={x} x={x} y="88" width="12" height="12" fill="none" stroke={G} strokeWidth="1.2" />
      ))}
      <line x1="30" y1="112" x2="296" y2="112" stroke={G} strokeWidth="1.6" />
    </>
  ),
  campus: (
    <>
      <path d="M70 62 L160 34 L250 62 Z" fill={F} stroke={G} strokeWidth="1.8" />
      <rect x="78" y="62" width="164" height="8" fill={F} stroke={W} strokeWidth="1" />
      {[92, 122, 152, 182, 212].map((x) => (
        <rect key={x} x={x} y="70" width="10" height="36" fill="none" stroke={W} strokeWidth="1.2" />
      ))}
      <rect x="70" y="106" width="180" height="6" fill={F} stroke={G} strokeWidth="1.4" />
      <path d="M262 112 V84 h30 V112" fill={F} stroke={W} strokeWidth="1.2" />
      <path d="M28 112 V84 h30 V112" fill={F} stroke={W} strokeWidth="1.2" />
      <circle cx="160" cy="50" r="4" fill={G} />
    </>
  ),
};

export default function SectorGraphic({ type, className = '' }) {
  return (
    <svg viewBox="0 0 320 130" className={`text-gold ${className}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={`grid-${type}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0 H0 V16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="320" height="130" className="fill-nile" />
      <rect width="320" height="130" fill={`url(#grid-${type})`} />
      {scenes[type]}
    </svg>
  );
}
