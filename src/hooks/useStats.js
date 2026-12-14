import { useState, useCallback, useEffect } from 'react';
import { loadStats, saveStats, applyGameResult, expireStreak, getWinPct } from '../lib/stats';
import { syncStats, mergeStats } from '../lib/statsSync';
import { getTodayKey } from '../lib/game';

function loadCurrentStats() {
  const loaded = loadStats();
  const stats = expireStreak(loaded, getTodayKey());
  if (stats !== loaded) saveStats(stats);
  return stats;
}

export function useStats() {
  const [stats, setStats] = useState(loadCurrentStats);

  // Signed in: fold in this game's account history so streaks follow the
  // player across devices (hub STATS_SYNC_DESIGN.md).
  useEffect(() => {
    let live = true;
    syncStats('hunch').then((server) => {
      if (!live || !server) return;
      setStats((prev) => {
        const next = mergeStats(prev, server);
        if (next !== prev) saveStats(next);
        return next;
      });
    });
    return () => { live = false; };
  }, []);

  const recordGame = useCallback((dateKey, won, clueNumber) => {
    setStats((prev) => {
      const next = applyGameResult(prev, dateKey, won, clueNumber);
      if (next !== prev) saveStats(next);
      return next;
    });
  }, []);

  return { stats, winPct: getWinPct(stats), recordGame };
}
