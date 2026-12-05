import { describe, it, expect } from 'vitest';
import { toLeaderboardScore } from './leaderboardScore';
import { sortRows, wouldQualify, LEADERBOARD_SIZE } from './leaderboard';

describe('toLeaderboardScore', () => {
  it('scores 6 minus the win clue with solve time as tiebreak', () => {
    expect(toLeaderboardScore(2, 75)).toEqual({ score: 4, tiebreak: 75, scoreDisplay: 'Clue 2 · 01:15' });
    expect(toLeaderboardScore(1, 5)).toEqual({ score: 5, tiebreak: 5, scoreDisplay: 'Clue 1 · 00:05' });
  });

  it('omits the time when unknown', () => {
    expect(toLeaderboardScore(5, null)).toEqual({ score: 1, tiebreak: null, scoreDisplay: 'Clue 5' });
  });
});

describe('sortRows / wouldQualify', () => {
  const config = { sort_direction: 'desc', tiebreak_direction: 'asc' };

  it('sorts by score desc then time asc', () => {
    const rows = [{ score: 3, tiebreak: 10 }, { score: 5, tiebreak: 90 }, { score: 5, tiebreak: 30 }];
    expect(sortRows(rows, config)).toEqual([{ score: 5, tiebreak: 30 }, { score: 5, tiebreak: 90 }, { score: 3, tiebreak: 10 }]);
  });

  it('qualifies while the board has room or the score beats enough rows', () => {
    expect(LEADERBOARD_SIZE).toBe(3);
    expect(wouldQualify(1, [{ score: 5 }], config)).toBe(true);
    const full = [{ score: 5 }, { score: 4 }, { score: 3 }];
    expect(wouldQualify(4, full, config)).toBe(true);
    expect(wouldQualify(2, full, config)).toBe(false);
  });
});
