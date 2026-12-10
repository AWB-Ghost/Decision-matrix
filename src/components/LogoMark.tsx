/** The Triage mark: one path splitting into two — a decision. `animated` draws it in (splash screen). */
export function LogoMark({ size = 28, animated = false }: { size?: number; animated?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false" className={animated ? 'logo-anim' : undefined}>
      <rect width="64" height="64" rx="15" fill="#3567E8" className="logo-bg" />
      <path d="M32 50 V34 M32 34 L20 20 M32 34 L44 20" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="logo-path" />
      <circle cx="20" cy="18" r="4" fill="#fff" className="logo-dot-a" />
      <circle cx="44" cy="18" r="4" fill="#fff" fillOpacity="0.45" className="logo-dot-b" />
    </svg>
  );
}
