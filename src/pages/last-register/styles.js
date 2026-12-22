// Scoped styles for "The Last Register". Everything hangs off .lr-root so nothing leaks into the
// rest of the site. The stone grain is drawn by SVG noise filters inlined as data URIs, no image files.

const noise = (matrix, freq, size = 220) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='${matrix}'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// Dark mica flecks, pale quartz flecks and a slow cloudy mottle: the three things that make granite read as granite.
const DARK_FLECKS = noise('0 0 0 0 0.12  0 0 0 0 0.09  0 0 0 0 0.08  4.2 0 0 0 -2.45', 0.78);
const PALE_FLECKS = noise('0 0 0 0 0.98  0 0 0 0 0.93  0 0 0 0 0.88  0 4 0 0 -2.5', 0.9, 180);
const MOTTLE = noise('0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.11  0 0 1.1 0 -0.42', 0.018, 420);
const SURFACE_GRAIN = noise('0 0 0 0 0.96  0 0 0 0 0.9  0 0 0 0 0.86  0 3.4 0 0 -2.15', 0.85, 200);

export const CSS = `
.lr-root {
  --lr-surface: #2B2624;
  --lr-rose: #C98B7B;
  --lr-faience: #6FA3A0;
  --lr-ink: #F0EDE6;
  --lr-cut: #2B2624;
  --lr-plinth: #211D1B;
  --lr-lip: rgba(255, 236, 226, 0.5);
  --lr-shade: rgba(20, 14, 12, 0.3);
  background-color: var(--lr-surface);
  background-image: ${SURFACE_GRAIN}, radial-gradient(120% 60% at 50% 0%, rgba(201, 139, 123, 0.10), transparent 60%);
  color: var(--lr-ink);
  font-family: var(--lr-text);
  overflow-x: hidden;
}
.lr-ar { --lr-display: 'Kufam', 'Noto Naskh Arabic', serif; --lr-text: 'Noto Naskh Arabic', 'Kufam', serif; }
.lr-en { --lr-display: 'EB Garamond', 'Kufam', Georgia, serif; --lr-text: 'Space Grotesk', 'Noto Naskh Arabic', system-ui, sans-serif; }
.lr-kufi { font-family: 'Kufam', 'Noto Naskh Arabic', serif; }
.lr-garamond { font-family: 'EB Garamond', Georgia, serif; }
.lr-caps { font-family: 'EB Garamond', Georgia, serif; font-variant-caps: small-caps; letter-spacing: 0.12em; }
.lr-root :focus-visible { outline: 3px solid var(--lr-faience); outline-offset: 3px; }
.lr-root ::selection { background: rgba(111, 163, 160, 0.45); color: inherit; }

/* ---- top bar ---- */
.lr-top {
  position: sticky; top: 0; z-index: 20;
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.375rem max(0.75rem, env(safe-area-inset-left));
  background: linear-gradient(to bottom, var(--lr-surface) 55%, rgba(43, 38, 36, 0));
}
.lr-back {
  display: inline-flex; align-items: center; gap: 0.5rem; min-height: 44px; padding-inline: 0.5rem;
  color: var(--lr-ink); font-size: 1rem; background: none; border: 0; cursor: pointer;
  text-decoration: underline; text-decoration-color: rgba(240, 237, 230, 0.35); text-underline-offset: 6px;
}
.lr-back:hover { text-decoration-color: var(--lr-faience); }
.lr-mark { font-size: 1.125rem; color: rgba(240, 237, 230, 0.8); }

/* ---- prologue on the granite floor ---- */
.lr-prologue { width: min(100% - 2.5rem, 38rem); margin: 2.5rem auto 0; text-align: center; }
.lr-title { display: block; font-family: 'Kufam', 'EB Garamond', serif; font-weight: 800; font-size: clamp(3rem, 16vw, 6.5rem); line-height: 1.1; color: var(--lr-ink); text-shadow: 0 2px 0 rgba(0, 0, 0, 0.45); }
.lr-en .lr-title-en { display: block; font-family: 'EB Garamond', Georgia, serif; font-weight: 600; font-variant-caps: small-caps; letter-spacing: 0.08em; font-size: clamp(2rem, 9vw, 3.5rem); line-height: 1.1; margin-top: 0.75rem; }
.lr-lead { margin-top: 1.75rem; font-size: 1.1875rem; line-height: 1.9; color: rgba(240, 237, 230, 0.88); }
.lr-en .lr-lead { line-height: 1.7; }
.lr-anchor { margin: 3.5rem auto 0; text-align: start; border-inline-start: 2px solid var(--lr-faience); padding-inline-start: 1.25rem; }
.lr-kicker { font-size: 0.9375rem; color: var(--lr-faience); letter-spacing: 0.04em; }
.lr-en .lr-kicker { font-family: 'EB Garamond', Georgia, serif; font-variant-caps: small-caps; letter-spacing: 0.14em; font-size: 1.0625rem; }
.lr-anchor-metric { margin-top: 0.5rem; font-family: var(--lr-display); font-weight: 700; font-size: clamp(1.5rem, 6vw, 2.125rem); line-height: 1.4; }
.lr-anchor-text { margin-top: 0.75rem; font-size: 1.0625rem; line-height: 1.85; color: rgba(240, 237, 230, 0.88); }
.lr-facts { margin-top: 1.25rem; display: grid; gap: 0.75rem; }
.lr-fact { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.25rem 0.75rem; border-top: 1px solid rgba(240, 237, 230, 0.16); padding-top: 0.75rem; }
.lr-fact dt { font-size: 0.9375rem; color: rgba(240, 237, 230, 0.78); min-width: 9rem; }
.lr-fact dd { font-family: var(--lr-display); font-weight: 700; font-size: 1.375rem; unicode-bidi: isolate; }
.lr-src { margin-top: 1.25rem; font-size: 0.9375rem; color: rgba(240, 237, 230, 0.78); display: flex; flex-wrap: wrap; align-items: center; column-gap: 0.5rem; }
.lr-link { color: var(--lr-faience); text-decoration: underline; text-underline-offset: 4px; display: inline-flex; align-items: center; min-height: 44px; }
.lr-link:hover { color: #8fc0bc; }
.lr-bridge { margin-top: 2.5rem; font-size: 1.0625rem; line-height: 1.85; color: rgba(240, 237, 230, 0.88); }
.lr-cue { margin: 2.5rem auto 0; display: flex; flex-direction: column; align-items: center; gap: 0.75rem; font-size: 0.9375rem; color: rgba(240, 237, 230, 0.8); }
.lr-cue-line { width: 1px; height: 4.5rem; background: linear-gradient(to bottom, var(--lr-faience), rgba(111, 163, 160, 0)); transform-origin: top; animation: lr-drop 2.6s ease-in-out infinite; }
@keyframes lr-drop { 0% { transform: scaleY(0); opacity: 1; } 70% { transform: scaleY(1); opacity: 1; } 100% { transform: scaleY(1); opacity: 0; } }

/* ---- buttons on the granite ---- */
.lr-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  min-height: 44px; padding: 0.5rem 1.25rem; border-radius: 0;
  border: 1px solid rgba(240, 237, 230, 0.55); background: transparent; color: var(--lr-ink);
  font-family: var(--lr-display); font-weight: 600; font-size: 1rem; cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}
.lr-en .lr-btn { font-variant-caps: small-caps; letter-spacing: 0.08em; font-size: 1.0625rem; }
.lr-btn:hover:not(:disabled) { background: rgba(240, 237, 230, 0.08); border-color: var(--lr-ink); }
.lr-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.lr-btn-stone { background: var(--lr-rose); color: var(--lr-cut); border-color: var(--lr-rose); }
.lr-btn-stone:hover:not(:disabled) { background: #d59a8b; border-color: #d59a8b; }

/* ---- the obelisk ---- */
.lr-obelisk { --taper: 5%; position: relative; width: min(100% - 1.5rem, 40rem); margin: 5rem auto 0; }
@media (min-width: 640px) { .lr-obelisk { --taper: 8%; } }
.lr-halo { position: absolute; inset-inline: 0; top: -6rem; height: 18rem; pointer-events: none; background: radial-gradient(40% 45% at 50% 40%, rgba(255, 226, 196, 0.18), transparent 70%); }
.lr-pyramidion {
  position: relative; width: calc(100% - 2 * var(--taper)); margin-inline: auto; aspect-ratio: 2 / 1.15;
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
  background-color: var(--lr-rose);
  background-image: ${DARK_FLECKS}, ${PALE_FLECKS},
    linear-gradient(to right, rgba(255, 238, 226, 0.22) 0 50%, rgba(43, 28, 24, 0.24) 50% 100%);
}
.lr-shaft {
  position: relative; isolation: isolate;
  clip-path: polygon(var(--taper) 0, calc(100% - var(--taper)) 0, 100% 100%, 0 100%);
  background-color: var(--lr-rose);
  background-image: ${DARK_FLECKS}, ${PALE_FLECKS}, ${MOTTLE},
    linear-gradient(to right, rgba(43, 28, 24, 0.24), rgba(43, 28, 24, 0) 11%, rgba(255, 240, 230, 0.05) 42%, rgba(43, 28, 24, 0) 78%, rgba(43, 28, 24, 0.28));
  padding: 0 calc(var(--taper) + 1.25rem) 3rem;
  color: var(--lr-cut);
}
.lr-shaft > :not(.lr-sun) { position: relative; z-index: 1; }
.lr-shaft :focus-visible { outline-color: var(--lr-cut); }
.lr-sun {
  position: absolute; inset-inline: 0; top: 0; height: 115vh; z-index: 0; pointer-events: none;
  background: radial-gradient(70% 45% at 50% 50%, var(--sun-c, rgba(255, 242, 226, 0.5)), rgba(255, 242, 226, 0) 72%);
  mix-blend-mode: soft-light; will-change: transform;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.lr-sun-still { height: auto; bottom: 0; transition: none; background: linear-gradient(to bottom, rgba(255, 242, 226, 0.42), rgba(255, 214, 180, 0.22)); }

/* carved letters: dark cut, a pale lip below where the light catches, a shadow inside the top edge */
.lr-cut { color: var(--lr-cut); text-shadow: 0 1px 0 var(--lr-lip), 0 -1px 0 var(--lr-shade); }
.lr-cut-deep { color: var(--lr-cut); text-shadow: 0 2px 0 var(--lr-lip), 0 -1px 1px rgba(20, 14, 12, 0.4); }
.lr-rule { height: 0; border-top: 1px solid rgba(43, 38, 36, 0.5); box-shadow: 0 1px 0 var(--lr-lip); }
.lr-rule-double { height: 5px; border-top: 1px solid rgba(43, 38, 36, 0.5); border-bottom: 1px solid rgba(43, 38, 36, 0.5); box-shadow: 0 1px 0 var(--lr-lip), inset 0 1px 0 var(--lr-lip); }

.lr-band { text-align: center; padding: 6rem 0 3rem; }
.lr-band-numeral { display: block; font-family: 'EB Garamond', Georgia, serif; font-weight: 600; font-size: 1.5rem; letter-spacing: 0.2em; }
.lr-band-kufi { display: block; font-family: 'Kufam', 'Noto Naskh Arabic', serif; font-weight: 800; font-size: clamp(2.5rem, 13vw, 6rem); line-height: 1.2; margin-top: 0.75rem; }
.lr-band-en { display: block; font-family: 'EB Garamond', Georgia, serif; font-weight: 600; font-variant-caps: small-caps; letter-spacing: 0.1em; font-size: clamp(1.5rem, 6.5vw, 2.25rem); line-height: 1.25; margin-top: 0.5rem; }
.lr-band-sub { margin: 1rem auto 0; max-width: 24rem; font-size: 1rem; line-height: 1.7; }

.lr-register {
  border: 1px solid rgba(43, 38, 36, 0.32);
  background: rgba(43, 38, 36, 0.035);
  box-shadow: inset 0 2px 0 rgba(20, 14, 12, 0.16), inset 0 -1px 0 var(--lr-lip), 0 1px 0 var(--lr-lip);
  padding: 0.5rem 0.5rem 1.75rem;
}
.lr-items { list-style: none; margin: 0; padding: 0; }
.lr-items > li + li::before {
  content: ''; display: block; width: 0.625rem; height: 0.625rem; margin: 0 auto; transform: rotate(45deg);
  border: 1px solid rgba(43, 38, 36, 0.55); box-shadow: 1px 1px 0 var(--lr-lip);
}
.lr-item {
  display: block; width: 100%; min-height: 44px; padding: 2.25rem 0.5rem; text-align: center;
  background: none; border: 0; color: inherit; font: inherit; cursor: pointer;
}
.lr-item:focus-visible { outline-offset: -4px; }
.lr-item-title { display: block; font-family: var(--lr-display); font-weight: 700; font-size: clamp(1.125rem, 4.8vw, 1.5rem); line-height: 1.5; }
.lr-en .lr-item-title { font-weight: 600; font-variant-caps: small-caps; letter-spacing: 0.05em; font-size: clamp(1.25rem, 5vw, 1.625rem); line-height: 1.3; }
.lr-item-figure { display: block; margin-top: 0.875rem; font-family: var(--lr-display); font-weight: 800; font-size: clamp(2.5rem, 12vw, 4.25rem); line-height: 1.15; font-variant-numeric: lining-nums; unicode-bidi: isolate; overflow-wrap: anywhere; }
.lr-en .lr-item-figure { font-weight: 600; }
.lr-item-label { display: block; margin-top: 0.375rem; font-family: var(--lr-text); font-size: 1rem; line-height: 1.6; }
.lr-item-joint { display: block; margin-top: 0.5rem; font-size: 0.875rem; font-family: var(--lr-text); }
.lr-item-more { display: inline-block; margin-top: 0.875rem; font-family: var(--lr-text); font-size: 0.9375rem; border-bottom: 1px solid currentColor; padding-bottom: 1px; }
.lr-item:hover .lr-item-more { border-bottom-width: 2px; }
.lr-item:hover .lr-item-title, .lr-item:hover .lr-item-figure { text-shadow: 0 2px 0 var(--lr-lip), 0 -1px 1px rgba(20, 14, 12, 0.5); }

/* a dark granite plate set into the stone: the museum label */
.lr-label {
  margin: 1.25rem auto 0; max-width: 26rem; padding: 0.875rem 1.25rem 0.75rem; text-align: start;
  background: var(--lr-plinth); color: var(--lr-ink);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 1px 0 var(--lr-lip), 0 -1px 0 rgba(20, 14, 12, 0.35);
}
.lr-label-head { font-size: 0.875rem; color: rgba(240, 237, 230, 0.8); }
.lr-en .lr-label-head { font-family: 'EB Garamond', Georgia, serif; font-variant-caps: small-caps; letter-spacing: 0.12em; font-size: 1rem; }
.lr-label-pub { font-size: 1rem; margin-top: 0.125rem; }
.lr-label ul { list-style: none; margin: 0.25rem 0 0; padding: 0; }
.lr-label .lr-link { font-size: 0.9375rem; line-height: 1.5; padding-block: 0.375rem; }
.lr-shaft .lr-label :focus-visible { outline-color: var(--lr-faience); }

/* the uncut register at the base */
.lr-slate {
  display: grid; min-height: 15rem; padding: 2.25rem 1rem; margin-top: 0.5rem;
  border: 1px solid rgba(43, 38, 36, 0.32);
  box-shadow: inset 0 3px 0 rgba(20, 14, 12, 0.16), inset 0 -1px 0 var(--lr-lip), 0 1px 0 var(--lr-lip);
  background: rgba(43, 38, 36, 0.03);
  cursor: text;
}
.lr-slate:focus-within { box-shadow: inset 0 3px 0 rgba(20, 14, 12, 0.16), inset 0 -1px 0 var(--lr-lip), 0 0 0 3px var(--lr-cut); }
.lr-slate > * { grid-area: 1 / 1; }
.lr-dream {
  margin: 0; padding: 0; border: 0; width: 100%; min-width: 0;
  font-family: 'Kufam', 'EB Garamond', serif; font-weight: 800; font-size: clamp(1.875rem, 8vw, 3rem);
  line-height: 1.65; letter-spacing: 0; text-align: center; white-space: pre-wrap; overflow-wrap: anywhere; word-break: normal;
}
.lr-en .lr-dream { font-family: 'EB Garamond', 'Kufam', serif; font-weight: 600; }
.lr-dream-m { font-size: clamp(1.5rem, 6.4vw, 2.25rem); }
.lr-dream-s { font-size: clamp(1.25rem, 5.2vw, 1.875rem); }
textarea.lr-dream {
  resize: none; overflow: hidden; background: transparent; color: transparent; caret-color: var(--lr-cut);
  outline: none; height: 100%;
}
textarea.lr-dream::placeholder { color: rgba(43, 38, 36, 0.72); text-shadow: none; }
textarea.lr-dream::selection { color: transparent; background: rgba(43, 38, 36, 0.22); }
.lr-ch { color: var(--lr-cut); text-shadow: 0 2px 0 var(--lr-lip), 0 -1px 1px rgba(20, 14, 12, 0.4); }
.lr-ch-new { animation: lr-incise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
@keyframes lr-incise {
  0% { color: rgba(255, 247, 238, 1); text-shadow: 0 0 0.45em rgba(255, 240, 226, 0.95), 0 0 0.12em rgba(255, 255, 255, 0.9); }
  35% { color: #7a5a50; text-shadow: 0 0 0.18em rgba(255, 236, 226, 0.55); }
  100% { color: var(--lr-cut); text-shadow: 0 2px 0 var(--lr-lip), 0 -1px 1px rgba(20, 14, 12, 0.4); }
}
.lr-count { margin-top: 0.75rem; text-align: center; font-size: 0.875rem; font-variant-numeric: tabular-nums; }
@media (forced-colors: active) {
  .lr-carved { display: none; }
  textarea.lr-dream { color: CanvasText; }
}

/* ---- the plinth ---- */
.lr-step { margin-inline: auto; background: var(--lr-plinth); }
.lr-step-1 { width: min(100% - 0.75rem, 43rem); height: 1.25rem; box-shadow: inset 0 1px 0 rgba(255, 236, 226, 0.12); }
.lr-plinth {
  width: min(100% - 0.25rem, 46rem); margin-inline: auto; padding: 2.25rem max(1.25rem, 6%) 2.75rem;
  background-color: var(--lr-plinth); background-image: ${SURFACE_GRAIN};
  box-shadow: inset 0 1px 0 rgba(255, 236, 226, 0.1);
}
.lr-plinth-head { font-family: var(--lr-display); font-weight: 700; font-size: 1.5rem; text-align: center; }
.lr-en .lr-plinth-head { font-variant-caps: small-caps; letter-spacing: 0.08em; font-weight: 600; font-size: 1.75rem; }
.lr-fields { margin-top: 1.5rem; display: grid; gap: 1rem; }
@media (min-width: 560px) { .lr-fields { grid-template-columns: 1fr 1fr; } }
.lr-field label { display: block; font-size: 0.9375rem; color: rgba(240, 237, 230, 0.82); }
.lr-field input {
  display: block; width: 100%; min-height: 44px; margin-top: 0.25rem; padding: 0.375rem 0.125rem; border-radius: 0;
  background: transparent; border: 0; border-bottom: 1px solid rgba(240, 237, 230, 0.5); color: var(--lr-ink);
  font-family: var(--lr-text); font-size: 1.0625rem;
}
.lr-field input::placeholder { color: rgba(240, 237, 230, 0.62); }
.lr-field input:focus-visible { outline-offset: 2px; border-bottom-color: var(--lr-faience); }
.lr-actions { margin-top: 1.75rem; display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; }
.lr-note { margin-top: 1rem; text-align: center; font-size: 0.9375rem; line-height: 1.7; color: rgba(240, 237, 230, 0.8); }
.lr-status { margin-top: 0.75rem; min-height: 1.5rem; text-align: center; font-size: 0.9375rem; line-height: 1.7; }
.lr-status-error { color: #f2b8a8; }

.lr-colophon { width: min(100% - 2.5rem, 34rem); margin: 4rem auto 0; padding-bottom: 6rem; text-align: center; }
.lr-colophon h2 { font-size: 1rem; color: var(--lr-faience); }
.lr-en .lr-colophon h2 { font-family: 'EB Garamond', Georgia, serif; font-variant-caps: small-caps; letter-spacing: 0.14em; font-size: 1.125rem; }
.lr-colophon p { margin-top: 0.75rem; font-size: 0.9375rem; line-height: 1.85; color: rgba(240, 237, 230, 0.8); }
.lr-colophon .lr-btn { margin-top: 2rem; }

@media (prefers-contrast: more) {
  .lr-sun { display: none; }
  .lr-lead, .lr-anchor-text, .lr-bridge, .lr-note, .lr-colophon p, .lr-fact dt { color: var(--lr-ink); }
}
`;
