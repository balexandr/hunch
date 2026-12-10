import { useEffect, useState } from 'react';
import './NextPuzzle.css';

// "Next puzzle in hh:mm:ss" on the result screen. Puzzles roll over at
// midnight New York time, wherever the player is.
function etKey(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(d);
}

export function msUntilNextPuzzle(now = new Date()) {
  const next = new Date(`${etKey(now)}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const nextKey = next.toISOString().slice(0, 10);
  for (const h of [4, 5]) {
    const t = next.getTime() + h * 3600000;
    if (etKey(new Date(t)) === nextKey && etKey(new Date(t - 1)) !== nextKey) return t - now.getTime();
  }
  return next.getTime() + 5 * 3600000 - now.getTime();
}

export function formatHms(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
}

export default function NextPuzzle() {
  const [ms, setMs] = useState(() => msUntilNextPuzzle());
  useEffect(() => {
    const id = setInterval(() => setMs(msUntilNextPuzzle()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="next-puzzle">
      <span className="next-puzzle__label">Next puzzle in</span>
      <span className="next-puzzle__time">{formatHms(ms)}</span>
    </div>
  );
}
