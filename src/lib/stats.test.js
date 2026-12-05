import { describe, it, expect } from 'vitest';
import { STATS_KEY, getDefaultStats, loadStats, saveStats, isConsecutiveDay, applyGameResult, expireStreak, getWinPct } from './stats';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}

describe('isConsecutiveDay', () => {
  it('is true only for dates one day apart', () => {
    expect(isConsecutiveDay('2026-12-03', '2026-12-04')).toBe(true);
    expect(isConsecutiveDay('2026-12-31', '2027-01-01')).toBe(true);
    expect(isConsecutiveDay('2026-12-04', '2026-12-04')).toBe(false);
    expect(isConsecutiveDay('2026-12-02', '2026-12-04')).toBe(false);
    expect(isConsecutiveDay(null, '2026-12-04')).toBe(false);
  });
});

describe('applyGameResult', () => {
  it('records a first win', () => {
    const s = applyGameResult(getDefaultStats(), '2026-12-04', true, 2);
    expect(s).toMatchObject({ gamesPlayed: 1, gamesWon: 1, currentStreak: 1, maxStreak: 1, lastCompletedDate: '2026-12-04' });
    expect(s.distribution[2]).toBe(1);
  });

  it('extends the streak on consecutive wins and tracks max', () => {
    let s = getDefaultStats();
    s = applyGameResult(s, '2026-12-01', true, 1);
    s = applyGameResult(s, '2026-12-02', true, 3);
    s = applyGameResult(s, '2026-12-03', true, 3);
    expect(s.currentStreak).toBe(3);
    expect(s.maxStreak).toBe(3);
    expect(s.distribution).toEqual({ 1: 1, 2: 0, 3: 2, 4: 0, 5: 0 });
  });

  it('resets the streak on a loss without touching distribution', () => {
    let s = applyGameResult(getDefaultStats(), '2026-12-01', true, 1);
    s = applyGameResult(s, '2026-12-02', false, 5);
    expect(s).toMatchObject({ gamesPlayed: 2, gamesWon: 1, currentStreak: 0, maxStreak: 1 });
    expect(s.distribution).toEqual({ 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 });
  });

  it('restarts the streak at 1 after a missed day', () => {
    let s = applyGameResult(getDefaultStats(), '2026-12-01', true, 1);
    s = applyGameResult(s, '2026-12-03', true, 1);
    expect(s.currentStreak).toBe(1);
  });

  it('counts each day only once', () => {
    const once = applyGameResult(getDefaultStats(), '2026-12-04', true, 1);
    expect(applyGameResult(once, '2026-12-04', true, 1)).toBe(once);
  });

  it('does not mutate the previous stats', () => {
    const prev = getDefaultStats();
    applyGameResult(prev, '2026-12-04', true, 1);
    expect(prev).toEqual(getDefaultStats());
  });
});

describe('getWinPct', () => {
  it('rounds and handles zero games', () => {
    expect(getWinPct(getDefaultStats())).toBe(0);
    expect(getWinPct({ gamesPlayed: 3, gamesWon: 2 })).toBe(67);
  });
});

describe('loadStats / saveStats', () => {
  it('round-trips under the hunch-stats key', () => {
    const storage = memoryStorage();
    const s = applyGameResult(getDefaultStats(), '2026-12-04', true, 4);
    saveStats(s, storage);
    expect(STATS_KEY).toBe('hunch-stats');
    expect(loadStats(storage)).toEqual(s);
  });

  it('fills in missing fields from defaults', () => {
    const storage = memoryStorage({ [STATS_KEY]: JSON.stringify({ gamesPlayed: 2, distribution: { 3: 1 } }) });
    const s = loadStats(storage);
    expect(s.gamesPlayed).toBe(2);
    expect(s.maxStreak).toBe(0);
    expect(s.distribution).toEqual({ 1: 0, 2: 0, 3: 1, 4: 0, 5: 0 });
  });

  it('falls back to defaults on missing or corrupt data', () => {
    expect(loadStats(memoryStorage())).toEqual(getDefaultStats());
    expect(loadStats(memoryStorage({ [STATS_KEY]: '{bad' }))).toEqual(getDefaultStats());
  });
});

describe('expireStreak', () => {
  const s = { ...getDefaultStats(), currentStreak: 4, maxStreak: 9, lastCompletedDate: '2026-12-02' };

  it('keeps the streak when the last game was today or yesterday', () => {
    expect(expireStreak({ ...s, lastCompletedDate: '2026-12-04' }, '2026-12-04').currentStreak).toBe(4);
    expect(expireStreak({ ...s, lastCompletedDate: '2026-12-03' }, '2026-12-04').currentStreak).toBe(4);
  });

  it('zeroes the streak after a missed day but keeps maxStreak', () => {
    const next = expireStreak(s, '2026-12-04');
    expect(next.currentStreak).toBe(0);
    expect(next.maxStreak).toBe(9);
    expect(s.currentStreak).toBe(4);
  });

  it('returns the same object when nothing changes', () => {
    const zero = { ...s, currentStreak: 0 };
    expect(expireStreak(zero, '2026-12-04')).toBe(zero);
  });
});
