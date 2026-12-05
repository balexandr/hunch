// Pure stats rules. Streak counts consecutive days won; a loss resets it.

export const STATS_KEY = 'hunch-stats';
const DAY_MS = 86400000;

export function getDefaultStats() {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    lastCompletedDate: null,
  };
}

export function loadStats(storage = localStorage) {
  try {
    const raw = storage.getItem(STATS_KEY);
    if (!raw) return getDefaultStats();
    const defaults = getDefaultStats();
    const parsed = JSON.parse(raw);
    return { ...defaults, ...parsed, distribution: { ...defaults.distribution, ...parsed.distribution } };
  } catch { return getDefaultStats(); }
}

export function saveStats(stats, storage = localStorage) {
  try { storage.setItem(STATS_KEY, JSON.stringify(stats)); } catch {}
}

// True when the two YYYY-MM-DD keys are exactly one day apart.
export function isConsecutiveDay(dateA, dateB) {
  if (!dateA || !dateB) return false;
  const diff = Math.abs(new Date(dateB) - new Date(dateA));
  return diff >= DAY_MS && diff < 2 * DAY_MS;
}

// Returns the next stats object, or prev unchanged if this day is already counted.
export function applyGameResult(prev, dateKey, won, clueNumber) {
  if (prev.lastCompletedDate === dateKey) return prev;
  const next = { ...prev, distribution: { ...prev.distribution } };
  next.gamesPlayed += 1;
  next.lastCompletedDate = dateKey;

  if (won) {
    next.gamesWon += 1;
    next.distribution[clueNumber] = (next.distribution[clueNumber] || 0) + 1;
    next.currentStreak = isConsecutiveDay(prev.lastCompletedDate, dateKey) ? prev.currentStreak + 1 : 1;
    next.maxStreak = Math.max(next.maxStreak, next.currentStreak);
  } else {
    next.currentStreak = 0;
  }
  return next;
}

// A streak is broken once a day is missed: if the last completed day is
// neither today nor yesterday, the current streak is 0. maxStreak is kept.
export function expireStreak(stats, todayKey) {
  const last = stats.lastCompletedDate;
  if (!stats.currentStreak || last === todayKey || isConsecutiveDay(last, todayKey)) return stats;
  return { ...stats, currentStreak: 0 };
}

export function getWinPct(stats) {
  return stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
}
