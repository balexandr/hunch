import { useState, useCallback } from 'react';
import { loadStats, saveStats, applyGameResult, expireStreak, getWinPct } from '../lib/stats';
import { getTodayKey } from '../lib/game';

function loadCurrentStats() {
  const loaded = loadStats();
  const stats = expireStreak(loaded, getTodayKey());
  if (stats !== loaded) saveStats(stats);
  return stats;
}

export function useStats() {
  const [stats, setStats] = useState(loadCurrentStats);

  const recordGame = useCallback((dateKey, won, clueNumber) => {
    setStats((prev) => {
      const next = applyGameResult(prev, dateKey, won, clueNumber);
      if (next !== prev) saveStats(next);
      return next;
    });
  }, []);

  return { stats, winPct: getWinPct(stats), recordGame };
}
