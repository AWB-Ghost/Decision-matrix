/** The Triage mark: one path splitting into two — a decision. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false">
      <rect width="64" height="64" fill="#0A0A0A" />
      <path d="M32 50 V34 M32 34 L20 20 M32 34 L44 20" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="square" strokeLinejoin="miter" />
      <circle cx="20" cy="18" r="4.5" fill="#D42A24" />
      <circle cx="44" cy="18" r="4" fill="#fff" fillOpacity="0.45" />
    </svg>
  );
}
