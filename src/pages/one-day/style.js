// Styles for "One Day, Twice", scoped under .od so nothing leaks into the rest of the site.
// Palette: Cairo street-sign enamel. Every text pairing below is at least 4.5:1.
export const CSS = `
.od {
  --surface: #0D3B7A;
  --ink: #FFFFFF;
  --accent: #F5C400;
  --pavement: #E8E6E1;
  --dusk: #4B4239;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  color: var(--ink);
  font-family: var(--body);
  background: var(--sky);
  animation: od-in 0.45s var(--ease) both;
}
@keyframes od-in { from { opacity: 0; } to { opacity: 1; } }

.od :focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.od-last :focus-visible { outline-color: var(--surface); }

.od-sky { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  background-color: var(--sky); transition: background-color 1.4s ease; }
.od-glow { position: absolute; width: 90vmax; height: 90vmax; border-radius: 50%;
  transform: translate(-50%, -50%); transition: left 1.4s var(--ease), top 1.4s var(--ease); }
.od-sun { position: absolute; width: 3.25rem; height: 3.25rem; border-radius: 50%; opacity: 0.6;
  background: var(--accent); transform: translate(-50%, -50%);
  transition: left 1.4s var(--ease), top 1.4s var(--ease), background-color 1.4s ease, box-shadow 1.4s ease; }
.od-sun.is-night { background: transparent; box-shadow: inset 0.85rem -0.35rem 0 0 var(--pavement); opacity: 0.8; }
.od-bar { position: fixed; top: 0; inset-inline: 0; height: 3px; z-index: 30; background: var(--accent);
  transform: scaleX(0); transform-origin: var(--origin); pointer-events: none; }

.od-display { font-family: var(--display); font-weight: var(--dw); }
.od-title { font-family: var(--display); font-weight: var(--dw); font-size: clamp(4rem, 19vw, 12.5rem); line-height: 0.9; }
.od-time { display: block; font-family: var(--display); font-weight: var(--dw); font-size: clamp(5rem, 25vw, 15rem);
  line-height: 0.82; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.od-part { display: block; margin-top: 0.75rem; font-size: clamp(1.125rem, 2.4vw, 1.5rem); font-weight: 500; }
.od-kicker { font-size: 0.9375rem; font-weight: 700; line-height: 1.5; padding-inline-start: 0.75rem; border-inline-start: 4px solid var(--accent); }
.od-lead { font-size: clamp(1.125rem, 2.3vw, 1.5rem); line-height: 1.7; }
.od-family { font-size: 1.0625rem; line-height: 1.8; color: var(--pavement); }
.od-moment { font-size: clamp(1.25rem, 2.8vw, 2rem); line-height: 1.55; font-weight: 500; }
.od-coda { font-family: var(--display); font-weight: var(--dw); font-size: clamp(1.5rem, 3.4vw, 2.5rem); color: var(--accent); line-height: 1.3; }
.od-hint { font-size: 0.875rem; line-height: 1.6; }
.od-metric { font-size: clamp(1.0625rem, 2vw, 1.3125rem); line-height: 1.6; font-weight: 500; }

/* Enamel street plate: blue field, a white rule set in from the edge. */
.od-plate { background: var(--surface); color: #FFFFFF; border-radius: 0.5rem;
  box-shadow: inset 0 0 0 3px var(--surface), inset 0 0 0 5px #FFFFFF, 0 2px 0 rgba(0, 0, 0, 0.28); }
.od-sign { display: inline-flex; flex-direction: column; gap: 0.1rem; padding: 0.7rem 1.25rem 0.75rem;
  font-family: var(--display); font-weight: var(--dw); font-size: 1.375rem; line-height: 1.2; }
.od-sign small { font-family: var(--body); font-weight: 500; font-size: 0.8125rem; }
.od-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 2.75rem;
  padding: 0.6rem 1.3rem; font-weight: 700; font-size: 1rem; line-height: 1.3; cursor: pointer; transition: background-color 0.2s ease; }
.od-plate.od-btn:hover { background-color: #164C93; }
.od-btn-solid { background: var(--accent); color: var(--surface); border-radius: 0.5rem; }
.od-btn-solid:hover { background: #FFD21F; }
.od-btn:disabled { cursor: default; opacity: 0.75; }
.od-link { display: inline-flex; align-items: center; gap: 0.4rem; min-height: 2.75rem; font-weight: 700; font-size: 1rem;
  text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 2px; text-underline-offset: 0.35em; cursor: pointer; }
.od-link:hover { text-decoration-thickness: 4px; }

/* The split */
.od-stage { background: var(--surface); touch-action: pan-y; cursor: ew-resize; }
.od-before { background-color: var(--dusk); color: var(--pavement);
  background-image: radial-gradient(rgba(232, 230, 225, 0.08) 1px, transparent 1.4px); background-size: 7px 7px; }
.od-frame { box-shadow: inset 0 0 0 6px var(--surface), inset 0 0 0 9px #FFFFFF; }
.od-line { width: 3px; background: var(--accent); transform: translateX(-50%); }
.od-grip { position: absolute; top: 50%; left: 50%; width: 2.75rem; height: 2.75rem; border-radius: 50%;
  transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center;
  background: var(--accent); color: var(--surface); box-shadow: 0 0 0 3px #FFFFFF, 0 8px 20px rgba(0, 0, 0, 0.35); }
.od-glide .od-before { transition: clip-path 1s var(--ease), -webkit-clip-path 1s var(--ease); }
.od-glide .od-line { transition: left 1s var(--ease); }
.od-tag { align-self: flex-start; font-weight: 700; font-size: 0.8125rem; letter-spacing: 0.05em; padding: 0.3rem 0.65rem; border-radius: 0.25rem; }
.od-tag-now { background: var(--accent); color: var(--surface); }
.od-tag-before { box-shadow: inset 0 0 0 1.5px var(--pavement); color: var(--pavement); }
.od-sideline { font-size: clamp(1rem, 2.1vw, 1.375rem); line-height: 1.55; font-weight: 500; }
.od-figure { font-family: var(--display); font-weight: var(--dw); font-size: clamp(2.1rem, 8.2vw, 6.25rem); line-height: 1; overflow-wrap: anywhere; }
.od-figure-now { color: var(--accent); }
.od-figure-before { color: var(--pavement); }
.od-figlabel { font-size: 0.9375rem; font-weight: 500; line-height: 1.45; }
.od-extra { font-size: 0.9375rem; line-height: 1.5; }
.od-extra strong { font-weight: 700; color: var(--accent); }
.od-cap { font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.04em; }

.od-range { -webkit-appearance: none; appearance: none; height: 2.75rem; background: transparent; cursor: pointer; }
.od-range::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.6); }
.od-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 1.75rem; height: 1.75rem; margin-top: -0.75rem;
  border-radius: 50%; background: var(--accent); border: 3px solid #FFFFFF; }
.od-range::-moz-range-track { height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.6); }
.od-range::-moz-range-thumb { width: 1.4rem; height: 1.4rem; border-radius: 50%; background: var(--accent); border: 3px solid #FFFFFF; }

/* The last page: pavement paper, enamel ink. */
.od-last { background: var(--pavement); color: var(--surface); }
.od-last .od-kicker { border-color: var(--surface); }
.od-page { display: block; width: 100%; resize: vertical; min-height: 9rem; padding: 1rem 1.15rem; border-radius: 0.5rem;
  background: #FFFFFF; color: var(--surface); border: 2px solid var(--surface);
  font-family: var(--display); font-weight: var(--dw); font-size: clamp(1.25rem, 3vw, 1.75rem); line-height: 1.5; }
.od-page::placeholder, .od-field::placeholder { color: #55657E; opacity: 1; }
.od-field { display: block; width: 100%; min-height: 2.75rem; padding: 0.55rem 0.9rem; border-radius: 0.5rem;
  background: #FFFFFF; color: var(--surface); border: 2px solid var(--surface); font-size: 1rem; }
.od-alert { color: #8A1C1C; font-weight: 700; }
.od-done { font-weight: 700; }
.od-close { font-family: var(--display); font-weight: var(--dw); font-size: clamp(1.75rem, 4.5vw, 3.25rem); line-height: 1.3; }

@media (prefers-reduced-motion: reduce) {
  .od, .od * { animation: none !important; transition: none !important; }
}
html[data-calm='1'] .od, html[data-calm='1'] .od * { animation: none !important; transition: none !important; }
`;
