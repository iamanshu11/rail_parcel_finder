/**
 * Decorative hero backdrop: night sky, drifting glows, a dotted grid, a
 * signal light and a goods train running along the track. Entirely CSS/SVG,
 * aria-hidden, and frozen for people who prefer reduced motion.
 */
export function RailwayScene() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="hero-grid absolute inset-0" />
      <div className="absolute -left-24 -top-24 h-96 w-96 animate-float-a rounded-full bg-accent/30 blur-3xl" />
      <div className="absolute -right-16 top-10 h-80 w-80 animate-float-b rounded-full bg-saffron/25 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-64 w-64 animate-float-a rounded-full bg-teal/20 blur-3xl" />

      {/* Signal post */}
      <div className="absolute bottom-[54px] right-[8%] hidden flex-col items-center sm:flex">
        <div className="flex flex-col gap-1.5 rounded-lg bg-night/80 p-1.5 ring-1 ring-white/10">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 animate-blink rounded-full bg-amber shadow-[0_0_12px_3px] shadow-amber/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-teal shadow-[0_0_12px_3px] shadow-teal/60" />
        </div>
        <span className="h-10 w-1 bg-white/20" />
      </div>

      {/* Track */}
      <div className="absolute inset-x-0 bottom-6">
        <div className="motion-safe-only absolute bottom-3 left-0 animate-train-run">
          <Train />
        </div>
        <div className="rail-sleepers h-3 animate-sleepers" />
        <div className="h-0.5 bg-white/30" />
        <div className="mt-1 h-0.5 bg-white/20" />
      </div>
    </div>
  );
}

function Train() {
  return (
    <svg viewBox="0 0 300 44" className="h-9 w-[246px] drop-shadow-[0_0_14px_rgba(251,191,36,0.35)]">
      {/* Locomotive */}
      <path d="M240 8h34a10 10 0 0 1 10 10v14h-50V14a6 6 0 0 1 6-6z" fill="#fb923c" />
      <rect x="250" y="13" width="18" height="9" rx="2" fill="#0e1d3f" />
      <circle cx="284" cy="26" r="2.5" fill="#fde68a" />
      {/* Parcel vans */}
      <rect x="160" y="10" width="72" height="22" rx="4" fill="#1e3a8a" />
      <rect x="168" y="15" width="14" height="10" rx="1.5" fill="#fbbf24" />
      <rect x="188" y="15" width="14" height="10" rx="1.5" fill="#2dd4bf" />
      <rect x="208" y="15" width="16" height="10" rx="1.5" fill="#fbbf24" />
      <rect x="80" y="10" width="72" height="22" rx="4" fill="#1e40af" />
      <rect x="88" y="15" width="18" height="10" rx="1.5" fill="#2dd4bf" />
      <rect x="112" y="15" width="12" height="10" rx="1.5" fill="#fbbf24" />
      <rect x="130" y="15" width="14" height="10" rx="1.5" fill="#fb923c" />
      <rect x="0" y="10" width="72" height="22" rx="4" fill="#1e3a8a" />
      <rect x="8" y="15" width="56" height="10" rx="1.5" fill="#334155" />
      {/* Wheels */}
      {[12, 58, 92, 138, 172, 218, 248, 274].map((cx) => (
        <circle key={cx} cx={cx} cy="36" r="5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
      ))}
    </svg>
  );
}
