import { describe, it, expect } from 'vitest';
import puzzles from './puzzles.json';
import { EPOCH, MAX_CLUES, getPuzzleNumber, normalize, checkAnswer } from '../lib/game';

// First date of the fun answer pool (scripts/build-fun-pool.mjs). Older dates
// were already played and are kept as-is, so stricter content rules apply
// only from here on.
const FUN_POOL_FROM = '2026-12-04';
const dates = Object.keys(puzzles).sort();
const entries = dates.map((d) => [d, puzzles[d]]);

describe('puzzles.json', () => {
  it('runs on consecutive days from the epoch with no gaps', () => {
    expect(dates[0]).toBe(EPOCH);
    dates.forEach((d, i) => expect(getPuzzleNumber(d)).toBe(i + 1));
  });

  it.each(entries)('%s is well formed and solvable', (date, p) => {
    expect(typeof p.answer).toBe('string');
    expect(normalize(p.answer)).not.toBe('');
    expect(checkAnswer(p.answer, p)).toBe(true);
    expect(p.clues).toHaveLength(MAX_CLUES);
    p.clues.forEach((c) => expect(c.trim()).not.toBe(''));
    for (const list of [p.aliases, p.misspellings]) {
      if (list === undefined) continue;
      expect(Array.isArray(list)).toBe(true);
      list.forEach((name) => expect(normalize(name)).not.toBe(''));
    }
  });

  it('never repeats an answer', () => {
    const seen = new Map();
    for (const [date, p] of entries) {
      const key = normalize(p.answer);
      expect(seen.get(key), `${date} repeats ${p.answer}`).toBeUndefined();
      seen.set(key, date);
    }
  });

  it('fun pool clues never contain the answer or an alias', () => {
    for (const [date, p] of entries.filter(([d]) => d >= FUN_POOL_FROM)) {
      const names = [p.answer, ...(p.aliases || [])].map(normalize).filter((n) => n.length >= 3);
      p.clues.forEach((clue, i) => {
        const nc = ` ${normalize(clue)} `;
        for (const n of names) expect(nc.includes(` ${n} `), `${date} clue ${i + 1} contains "${n}"`).toBe(false);
      });
    }
  });
});
