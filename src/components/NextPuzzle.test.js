import { describe, expect, it } from 'vitest';
import { msUntilNextPuzzle, formatHms } from './NextPuzzle';

describe('NextPuzzle', () => {
  it('counts to midnight New York time across DST', () => {
    expect(msUntilNextPuzzle(new Date('2026-12-09T04:59:00Z'))).toBe(60000);
    expect(msUntilNextPuzzle(new Date('2026-07-01T03:00:00Z'))).toBe(3600000);
    expect(msUntilNextPuzzle(new Date('2027-03-14T05:00:00Z'))).toBe(23 * 3600000);
  });
  it('formats hh:mm:ss', () => {
    expect(formatHms(4 * 3600000 + 12 * 60000 + 5000)).toBe('04:12:05');
    expect(formatHms(-1)).toBe('00:00:00');
  });
});
