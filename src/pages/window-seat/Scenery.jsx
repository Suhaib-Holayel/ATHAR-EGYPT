import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { SPACING, mix } from './route.js';

/* The land outside the window, drawn in layers that slide at different speeds. Sizes are in "units":
   one unit is a hundredth of the window's height, so the scene keeps its proportions on any screen.
   Geography is never mirrored: the train always travels west to east, so the land moves to the left. */

const HORIZON = 62;
const F = { far: 0.12, marks: 0.35, mid: 0.6, near: 1, poles: 1.8 };
const LAND = { far: '#C98C5C', mark: '#7E5138', markLight: '#A26B48', mid: '#8F5A37', near: '#5A3722', sea: '#3F7F8A', seaLight: '#7FB7BE' };
// Afternoon to dusk.
const SKY = { top: ['#7FB7BE', '#2B2340'], low: ['#F3DDB4', '#E07A3F'], sun: ['#FFF4D6', '#F2884A'] };

const svgUrl = (vb, body) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}' preserveAspectRatio='none'>${body}</svg>`)}")`;

const DUNES = svgUrl('0 0 160 18', `<path d='M0 18V11Q20 3 40 9T80 8T120 10T160 11V18Z' fill='${LAND.far}'/>`);
const SCRUB = svgUrl(
  '0 0 120 12',
  `<path d='M0 9Q30 7 60 9T120 9V12H0Z' fill='${LAND.mid}'/>` +
    [[12, 2.2], [31, 1.4], [47, 2.8], [78, 1.8], [96, 2.4], [109, 1.2]]
      .map(([x, r]) => `<ellipse cx='${x}' cy='${9 - r * 0.4}' rx='${r * 1.6}' ry='${r}' fill='#6F4A2E'/>`)
      .join('')
);
const BALLAST = svgUrl(
  '0 0 40 14',
  `<rect width='40' height='14' fill='${LAND.near}'/><rect width='40' height='1.2' fill='#7A4E33'/>` +
    [[3, 4], [11, 7], [17, 3], [24, 9], [30, 5], [36, 10], [7, 11], [21, 12]].map(([x, y]) => `<rect x='${x}' y='${y}' width='2.2' height='1.1' fill='#3E2617'/>`).join('')
);
const POLES = svgUrl('0 0 90 100', `<rect x='44' y='4' width='1.8' height='96' fill='#24180F'/><path d='M45 8.5H62' stroke='#24180F' stroke-width='1'/><path d='M60 8.5V11' stroke='#24180F' stroke-width='0.8'/>`);

// Landmarks: [viewBox width, height, svg body]. They stand on the horizon, centred on their stop.
const towers = [[18, 10, 8], [29, 6, 6], [38, 5, 34], [45, 5, 30], [52, 5, 36], [59, 5, 28], [66, 4, 24]];
const cairoBlocks = [[4, 8, 12], [13, 6, 18], [20, 9, 10], [31, 7, 15], [40, 10, 9], [52, 6, 20], [60, 8, 13], [70, 7, 17], [79, 9, 11], [90, 6, 14], [101, 8, 10], [110, 7, 16]];
const capitalBlocks = [[8, 7, 14], [16, 6, 22], [24, 8, 18], [33, 5, 28], [58, 6, 26], [66, 7, 20], [75, 8, 16], [85, 6, 12]];
const rect = (x, w, h, H, fill = LAND.mark) => `<rect x='${x}' y='${H - h}' width='${w}' height='${h}' fill='${fill}'/>`;
const palm = (x, h) =>
  `<path d='M${x} 30Q${x + 1} ${30 - h / 2} ${x + 2.5} ${30 - h}' stroke='${LAND.mark}' stroke-width='1.3' fill='none'/>` +
  [[-7, 3], [-5, -1], [5, -1], [7, 3], [0, -4]].map(([dx, dy]) => `<path d='M${x + 2.5} ${30 - h}Q${x + 2.5 + dx / 2} ${30 - h + dy - 2} ${x + 2.5 + dx} ${30 - h + dy + 2}' stroke='${LAND.mark}' stroke-width='1.2' fill='none'/>`).join('');

const MARKS = {
  coast: [80, 40, towers.map(([x, w, h]) => rect(x, w, h, 40)).join('')],
  pyramids: [
    110,
    30,
    `<path d='M10 30L36 4L62 30Z' fill='${LAND.mark}'/><path d='M36 4L62 30H46Z' fill='${LAND.markLight}'/>` +
      `<path d='M52 30L73 9L94 30Z' fill='${LAND.mark}'/><path d='M73 9L94 30H80Z' fill='${LAND.markLight}'/>` +
      `<path d='M90 30L99 21L108 30Z' fill='${LAND.mark}'/>`,
  ],
  cairo: [
    120,
    36,
    cairoBlocks.map(([x, w, h]) => rect(x, w, h, 36)).join('') +
      `<path d='M24 26A7 7 0 0 1 38 26Z' fill='${LAND.mark}'/><rect x='22' y='10' width='1.6' height='16' fill='${LAND.mark}'/><path d='M21.6 10L22.8 6L24 10Z' fill='${LAND.mark}'/>` +
      `<path d='M63 23A6 6 0 0 1 75 23Z' fill='${LAND.mark}'/><rect x='76' y='8' width='1.6' height='15' fill='${LAND.mark}'/><path d='M75.6 8L76.8 4L78 8Z' fill='${LAND.mark}'/>` +
      `<rect x='96' y='6' width='3' height='30' fill='${LAND.mark}'/><path d='M94 7Q97.5 0 101 7Z' fill='${LAND.mark}'/>`,
  ],
  capital: [100, 64, capitalBlocks.map(([x, w, h]) => rect(x, w, h, 64)).join('') + `<path d='M44 64L49.4 3H50.6L56 64Z' fill='${LAND.mark}'/><path d='M50 3L56 64H51Z' fill='${LAND.markLight}'/>`],
  canal: [
    120,
    16,
    `<path d='M28 16L31 11H94L91 16Z' fill='#4A3328'/>` +
      [[34, '#8E4F33'], [42, '#6E5A4C'], [50, '#A1603D'], [58, '#5E4A3E'], [66, '#8E4F33'], [74, '#6E5A4C']]
        .map(([x, c], i) => `<rect x='${x}' y='${i % 2 ? 6 : 4}' width='7.4' height='${i % 2 ? 5 : 7}' fill='${c}'/>`)
        .join('') +
      `<rect x='83' y='2' width='6' height='9' fill='#4A3328'/>`,
  ],
  palms: [90, 30, `<path d='M0 30Q22 22 45 27T90 30Z' fill='${LAND.markLight}'/>` + [[14, 20], [24, 24], [33, 17], [58, 22], [70, 26]].map(([x, h]) => palm(x, h)).join('')],
  mountains: [140, 34, `<path d='M0 34L14 18L22 24L36 6L48 20L58 12L72 26L84 10L98 22L110 16L126 28L140 34Z' fill='#8C5646'/><path d='M36 6L48 20L42 34H30Z' fill='#A36A55' opacity='0.7'/>`],
  sea: [200, 6, `<path d='M0 6Q30 1 60 3.6T120 2.8T200 4.6V6Z' fill='#B98F80' opacity='0.85'/>`],
};
// Coastal stops also get water between the horizon and the trackside scrub.
const WATER = { coast: [-60, 60], canal: [-60, 60], mountains: [-58, 62], sea: [-40, 460] };

function Landmark({ stop, k, u }) {
  const mark = MARKS[stop.scene];
  const water = WATER[stop.scene];
  const x = k * SPACING * F.marks;
  return (
    <>
      {water && (
        <div
          className="ws-water"
          style={{ left: (x + water[0]) * u, width: (water[1] - water[0]) * u, top: `${HORIZON - 0.4}%`, height: '13%' }}
        />
      )}
      {mark && (
        <svg
          viewBox={`0 0 ${mark[0]} ${mark[1]}`}
          preserveAspectRatio="none"
          style={{ position: 'absolute', left: (x - mark[0] / 2 + (stop.scene === 'sea' ? 80 : 0)) * u, width: mark[0] * u, height: mark[1] * u, bottom: `${100 - HORIZON}%` }}
          dangerouslySetInnerHTML={{ __html: mark[2] }}
        />
      )}
    </>
  );
}

const Scenery = forwardRef(function Scenery({ stops, signs, children }, ref) {
  const box = useRef(null);
  const layer = useRef({});
  const [size, setSize] = useState({ u: 4, w: 600 });
  const last = useRef({ cam: 0, t: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    const measure = () => setSize({ u: el.clientHeight / 100 || 4, w: el.clientWidth || 600 });
    measure();
    if (!('ResizeObserver' in window)) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const apply = (cam, t) => {
    last.current = { cam, t };
    const { u, w } = size;
    const L = layer.current;
    const slide = (el, f) => el && (el.style.transform = `translate3d(${(w / 2 - cam * f * u).toFixed(1)}px,0,0)`);
    const roll = (el, f) => el && (el.style.backgroundPositionX = `${(-cam * f * u).toFixed(1)}px`);
    roll(L.far, F.far);
    slide(L.marks, F.marks);
    roll(L.mid, F.mid);
    roll(L.near, F.near);
    slide(L.platforms, F.near);
    roll(L.poles, F.poles);
    slide(L.signs, F.near);
    const s = box.current?.style;
    if (s) {
      s.setProperty('--ws-sky-top', mix(SKY.top[0], SKY.top[1], t));
      s.setProperty('--ws-sky-low', mix(SKY.low[0], SKY.low[1], t));
      s.setProperty('--ws-sun', mix(SKY.sun[0], SKY.sun[1], t));
      s.setProperty('--ws-sun-y', `${(14 + t * 40).toFixed(2)}%`);
      s.setProperty('--ws-dusk', (t * 0.42).toFixed(3));
      s.setProperty('--ws-moon', Math.max(0, (t - 0.8) * 5).toFixed(3));
    }
  };
  useImperativeHandle(ref, () => ({ apply }));
  // A new size means new pixel offsets for the same position.
  useEffect(() => apply(last.current.cam, last.current.t)); // eslint-disable-line react-hooks/exhaustive-deps

  const { u } = size;
  const bg = (img, f) => ({ backgroundImage: img, backgroundSize: `${f}px 100%`, backgroundRepeat: 'repeat-x' });

  return (
    <div ref={box} className="ws-scene" dir="ltr">
      <div className="ws-sky" />
      <div className="ws-sun" />
      <div className="ws-moon" />
      <div ref={(el) => (layer.current.far = el)} className="ws-layer" style={{ top: '46%', height: '17%', ...bg(DUNES, 160 * u) }} />
      <div className="ws-land" style={{ top: `${HORIZON}%` }} />
      <div ref={(el) => (layer.current.marks = el)} className="ws-track">
        {stops.map((s, k) => (
          <Landmark key={s.key} stop={s} k={k} u={u} />
        ))}
      </div>
      <div ref={(el) => (layer.current.mid = el)} className="ws-layer" style={{ top: '74%', height: '12%', ...bg(SCRUB, 120 * u) }} />
      <div ref={(el) => (layer.current.near = el)} className="ws-layer" style={{ top: '86%', height: '14%', ...bg(BALLAST, 40 * u) }} />
      <div ref={(el) => (layer.current.platforms = el)} className="ws-track">
        {stops.map((s, k) => (
          <div key={s.key} className="ws-platform" style={{ left: (k * SPACING - 95) * u, width: 190 * u }} />
        ))}
      </div>
      <div ref={(el) => (layer.current.poles = el)} className="ws-layer" style={{ top: 0, height: '100%', ...bg(POLES, 90 * u) }} />
      <div className="ws-wire" style={{ top: '8.5%' }} />
      <div className="ws-wire" style={{ top: '11%', opacity: 0.6 }} />
      <div className="ws-dusk" />
      {children}
      <div ref={(el) => (layer.current.signs = el)} className="ws-track" aria-hidden="true">
        {signs.map((sign, k) =>
          sign ? (
            <div key={k} className="ws-sign" style={{ left: k * SPACING * u, top: 5 * u, maxWidth: size.w * 0.86 }}>
              <span className="ws-rod" style={{ height: 5 * u, insetInlineStart: '22%' }} />
              <span className="ws-rod" style={{ height: 5 * u, insetInlineEnd: '22%' }} />
              <span className="ws-sign-ar" lang="ar" dir="rtl">
                {sign.ar}
              </span>
              <span className="ws-sign-en" lang="en">
                {sign.en}
              </span>
            </div>
          ) : null
        )}
      </div>
      <div className="ws-glass" />
    </div>
  );
});

export default Scenery;
