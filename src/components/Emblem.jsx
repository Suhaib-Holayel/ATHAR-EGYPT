// Athar emblem: a pyramid traced in gold, with the "trace" (أثر) layers and a rising sun.
export default function Emblem({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="45" height="45" rx="12" fill="#0B1F3A" />
      <path d="M24 10 L38 36 H10 Z" fill="none" stroke="#C59B27" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M17 23.5 H31" stroke="#C59B27" strokeWidth="1.4" opacity=".7" />
      <path d="M13.6 29.8 H34.4" stroke="#C59B27" strokeWidth="1.4" opacity=".7" />
      <circle cx="24" cy="18.5" r="2.4" fill="#C59B27" />
    </svg>
  );
}
