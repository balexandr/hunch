// Hunch mark: a ruled index card with a "?", another card peeking behind.
// Same drawing lives in the hub as HunchIcon.
export function GameLogo({ size = 26 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="10" y="6" width="32" height="24" rx="3" fill="#e9e5dc" transform="rotate(8 26 18)"/>
      <rect x="6" y="14" width="34" height="26" rx="3" fill="#ffffff" stroke="#c9c5bc" strokeWidth="1"/>
      <rect x="6" y="14" width="34" height="3.5" rx="1.5" fill="#e06a6a"/>
      <line x1="9" y1="25" x2="37" y2="25" stroke="#bcd3f5" strokeWidth="1"/>
      <line x1="9" y1="32" x2="37" y2="32" stroke="#bcd3f5" strokeWidth="1"/>
      <text x="23" y="36" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="17" fill="#0ea5e9">?</text>
    </svg>
  );
}
