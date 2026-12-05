import { describe, it, expect } from 'vitest';
import {
  STORAGE_KEY, getTodayKey, getPuzzleNumber, normalize, checkAnswer,
  getWinClue, getScore, buildShareText, loadState, saveState,
  isValidSavedState, restoreState,
} from './game';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    data,
  };
}

describe('getTodayKey', () => {
  it('formats as YYYY-MM-DD in US Eastern time', () => {
    // 03:00 UTC on Dec 5 is still Dec 4 in New York (UTC-5).
    expect(getTodayKey(new Date('2026-12-05T03:00:00Z'))).toBe('2026-12-04');
    expect(getTodayKey(new Date('2026-12-05T05:00:00Z'))).toBe('2026-12-05');
  });

  it('respects daylight saving time', () => {
    // July: UTC-4, so 03:59 UTC is still the previous day.
    expect(getTodayKey(new Date('2026-07-02T03:59:00Z'))).toBe('2026-07-01');
    expect(getTodayKey(new Date('2026-07-02T04:00:00Z'))).toBe('2026-07-02');
  });
});

describe('getPuzzleNumber', () => {
  it('starts at #1 on the epoch and counts days', () => {
    expect(getPuzzleNumber('2026-06-22')).toBe(1);
    expect(getPuzzleNumber('2026-06-23')).toBe(2);
    expect(getPuzzleNumber('2026-12-04')).toBe(166);
    expect(getPuzzleNumber('2027-12-31')).toBe(558);
  });

  it('is not thrown off by DST transitions', () => {
    expect(getPuzzleNumber('2026-11-02') - getPuzzleNumber('2026-11-01')).toBe(1);
    expect(getPuzzleNumber('2027-03-15') - getPuzzleNumber('2027-03-14')).toBe(1);
  });
});

describe('normalize', () => {
  it('lowercases, strips punctuation and filler words', () => {
    expect(normalize('  The Eiffel Tower! ')).toBe('eiffel tower');
    expect(normalize('Mt. Everest')).toBe('everest');
    expect(normalize('Mount Everest')).toBe('everest');
    expect(normalize('Dr. Seuss')).toBe('seuss');
  });

  it('treats straight and curly apostrophes alike', () => {
    expect(normalize("O'Keeffe")).toBe('okeeffe');
    expect(normalize('O\u2019Keeffe')).toBe('okeeffe');
  });

  it('turns hyphens and dashes into spaces', () => {
    expect(normalize('Jack-o-lantern')).toBe('jack o lantern');
    expect(normalize('Jack\u2013o\u2014lantern')).toBe('jack o lantern');
  });

  it('returns empty for filler-only input', () => {
    expect(normalize('the')).toBe('');
    expect(normalize('!!!')).toBe('');
  });
});

describe('checkAnswer', () => {
  const puzzle = { answer: 'The Eiffel Tower', aliases: ['La Dame de Fer'], misspellings: ['eifel tower'] };

  it('accepts the answer, aliases and misspellings', () => {
    expect(checkAnswer('eiffel tower', puzzle)).toBe(true);
    expect(checkAnswer('EIFFEL TOWER', puzzle)).toBe(true);
    expect(checkAnswer('la dame de fer', puzzle)).toBe(true);
    expect(checkAnswer('Eifel Tower', puzzle)).toBe(true);
  });

  it('rejects wrong and empty guesses', () => {
    expect(checkAnswer('big ben', puzzle)).toBe(false);
    expect(checkAnswer('the', puzzle)).toBe(false);
    expect(checkAnswer('', puzzle)).toBe(false);
  });

  it('works without aliases or misspellings', () => {
    expect(checkAnswer('octopus', { answer: 'Octopus' })).toBe(true);
    expect(checkAnswer('squid', { answer: 'Octopus' })).toBe(false);
  });
});

describe('scoring', () => {
  const wrong = { text: 'x', correct: false };
  const skip = { text: null, correct: false, skipped: true };
  const right = { text: 'y', correct: true };

  it('winClue is the 1-based guess that was correct', () => {
    expect(getWinClue([right], 'won')).toBe(1);
    expect(getWinClue([wrong, skip, right], 'won')).toBe(3);
    expect(getWinClue([wrong, wrong], 'playing')).toBe(null);
    expect(getWinClue([wrong, wrong, wrong, wrong, wrong], 'lost')).toBe(null);
  });

  it('score is 6 minus the win clue, 0 when not won', () => {
    expect(getScore(1)).toBe(5);
    expect(getScore(5)).toBe(1);
    expect(getScore(null)).toBe(0);
  });
});

describe('buildShareText', () => {
  const wrong = { text: 'x', correct: false };
  const skip = { text: null, correct: false, skipped: true };
  const right = { text: 'y', correct: true };

  it('shows guess count and squares for a win', () => {
    expect(buildShareText(166, [wrong, skip, right], 'won')).toBe('Hunch #166 3/5\n🟥⬛🟩⬜⬜');
    expect(buildShareText(1, [right], 'won')).toBe('Hunch #1 1/5\n🟩⬜⬜⬜⬜');
  });

  it('shows X/5 for a loss', () => {
    expect(buildShareText(7, [wrong, skip, wrong, skip, wrong], 'lost')).toBe('Hunch #7 X/5\n🟥⬛🟥⬛🟥');
  });
});

describe('loadState / saveState', () => {
  it('round-trips state under the hunch-game-state key', () => {
    const storage = memoryStorage();
    const state = { dateKey: '2026-12-04', guesses: [], cluesRevealed: 1, gameStatus: 'playing', elapsedSecondsAtWin: null };
    saveState(state, storage);
    expect(Object.keys(storage.data)).toEqual([STORAGE_KEY]);
    expect(STORAGE_KEY).toBe('hunch-game-state');
    expect(loadState('2026-12-04', storage)).toEqual(state);
  });

  it('ignores state from another day', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ dateKey: '2026-12-03' }) });
    expect(loadState('2026-12-04', storage)).toBe(null);
  });

  it('returns null for missing or corrupt data', () => {
    expect(loadState('2026-12-04', memoryStorage())).toBe(null);
    expect(loadState('2026-12-04', memoryStorage({ [STORAGE_KEY]: '{not json' }))).toBe(null);
    expect(loadState('2026-12-04', memoryStorage({ [STORAGE_KEY]: 'null' }))).toBe(null);
  });

  it('swallows storage errors', () => {
    const throwing = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
    expect(loadState('2026-12-04', throwing)).toBe(null);
    expect(() => saveState({}, throwing)).not.toThrow();
  });
});

describe('saved state validation', () => {
  const good = { dateKey: '2026-12-04', guesses: [{ text: 'x', correct: false }, { text: null, correct: false, skipped: true }], cluesRevealed: 3, gameStatus: 'playing', elapsedSecondsAtWin: null };
  const load = (obj) => loadState('2026-12-04', memoryStorage({ [STORAGE_KEY]: JSON.stringify(obj) }));

  it('accepts a well formed save', () => {
    expect(isValidSavedState(good)).toBe(true);
    expect(load(good)).toEqual(good);
  });

  it.each([
    ['guesses not an array', { guesses: 'oops' }],
    ['guesses with junk entries', { guesses: [null] }],
    ['guess missing text', { guesses: [{ correct: false }] }],
    ['too many guesses', { guesses: Array(6).fill({ text: 'x', correct: false }) }],
    ['bad cluesRevealed', { cluesRevealed: 9 }],
    ['unknown status', { gameStatus: 'paused' }],
    ['bad elapsed time', { elapsedSecondsAtWin: 'fast' }],
  ])('rejects %s', (_, patch) => {
    expect(load({ ...good, ...patch })).toBe(null);
  });
});

describe('restoreState', () => {
  it('gives a fresh board without a save (new day, midnight rollover)', () => {
    expect(restoreState(null)).toEqual({ guesses: [], cluesRevealed: 1, gameStatus: 'playing', elapsedSecondsAtWin: null, recorded: false });
  });

  it('restores a save and its recorded flag', () => {
    const saved = { guesses: [{ text: 'y', correct: true }], cluesRevealed: 1, gameStatus: 'won', elapsedSecondsAtWin: 12, recorded: true };
    expect(restoreState(saved)).toEqual(saved);
  });

  it('treats finished saves from before the recorded flag as already recorded', () => {
    expect(restoreState({ guesses: [], cluesRevealed: 1, gameStatus: 'lost' }).recorded).toBe(true);
    expect(restoreState({ guesses: [], cluesRevealed: 1, gameStatus: 'playing' }).recorded).toBe(false);
  });
});
