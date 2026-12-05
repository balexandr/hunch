import { describe, it, expect } from 'vitest';
import { POOL_START, addDays, daysBetween, firstWritableDate, checkPool, placePool } from './fun-pool.mjs';

const item = (a, n = 0) => ({ a, al: [], m: [], c: Array.from({ length: 5 }, (_, i) => `A perfectly fine clue number ${i + 1} ${n}`), where: `t#${a}` });

describe('date helpers', () => {
  it('adds and diffs days across month, year and DST', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-13', 2)).toBe('2027-03-15');
    expect(daysBetween('2026-12-04', '2027-12-31')).toBe(392);
  });
});

describe('firstWritableDate', () => {
  it('never allows today or earlier, or anything before the pool', () => {
    expect(firstWritableDate('2026-12-04', '2026-12-04')).toBe('2026-12-05');
    expect(firstWritableDate('2026-11-01', '2026-11-20')).toBe(POOL_START);
    expect(firstWritableDate('2027-02-01', '2026-12-04')).toBe('2027-02-01');
    expect(firstWritableDate('2026-12-10', '2027-01-15')).toBe('2027-01-16');
  });
});

describe('checkPool', () => {
  it('flags duplicates, clue count, answer leaks, length and shaky wording', () => {
    const leak = { ...item('Otter'), c: ['The otter is a very cute animal indeed', ...item('x').c.slice(1)] };
    const shaky = { ...item('Moose'), c: ['It reportedly loves swimming in lakes', ...item('x').c.slice(1)] };
    const problems = checkPool([item('Lynx'), item('lynx'), { ...item('Yak'), c: ['short'] }, leak, shaky]);
    expect(problems.some((p) => p.includes('duplicate'))).toBe(true);
    expect(problems.some((p) => p.includes('exactly 5'))).toBe(true);
    expect(problems.some((p) => p.includes('contains "otter"'))).toBe(true);
    expect(problems.some((p) => p.includes('shaky'))).toBe(true);
    expect(checkPool([item('Lynx')])).toEqual([]);
  });
});

describe('placePool', () => {
  const existing = {
    '2026-12-03': { answer: 'Old' },
    '2026-12-04': { answer: 'P0 placed' },
    '2026-12-05': { answer: 'P1 placed' },
  };
  const pool = [item('P0'), item('P1'), item('P2'), item('P3')];

  it('uses the pool offset for --from and never touches earlier dates', () => {
    const { out, written, problems } = placePool(existing, pool, '2026-12-06', '2026-12-07');
    expect(written).toEqual(['2026-12-06', '2026-12-07']);
    expect(out['2026-12-06'].answer).toBe('P2');
    expect(out['2026-12-07'].answer).toBe('P3');
    expect(out['2026-12-03']).toBe(existing['2026-12-03']);
    expect(out['2026-12-05']).toBe(existing['2026-12-05']);
    expect(problems).toEqual([]);
  });

  it('keeps dates after the range', () => {
    const later = { ...existing, '2027-01-01': { answer: 'Later' } };
    expect(placePool(later, pool, '2026-12-06', '2026-12-06').out['2027-01-01'].answer).toBe('Later');
  });

  it('flags a pool answer already used on a kept date', () => {
    const { problems } = placePool({ '2026-12-04': { answer: 'P2' } }, pool, '2026-12-06', '2026-12-06');
    expect(problems[0]).toContain('already used on 2026-12-04');
  });
});
