// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGameState } from './useGameState';
import { STORAGE_KEY } from '../lib/game';
import puzzles from '../data/puzzles.json';

describe('useGameState', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'] });
  });
  afterEach(() => vi.useRealTimers());

  it('resets to the new puzzle when the tab stays open past midnight ET', () => {
    vi.setSystemTime(new Date('2026-12-10T04:58:00Z')); // 23:58 ET on Dec 9
    const { result } = renderHook(() => useGameState());
    expect(result.current.dateKey).toBe('2026-12-09');
    act(() => result.current.skipGuess());
    act(() => result.current.skipGuess());
    expect(result.current.guesses).toHaveLength(2);

    act(() => { vi.setSystemTime(new Date('2026-12-10T05:01:00Z')); vi.advanceTimersByTime(60000); });
    expect(result.current.dateKey).toBe('2026-12-10');
    expect(result.current.puzzle).toEqual(puzzles['2026-12-10']);
    expect(result.current.guesses).toEqual([]);
    expect(result.current.cluesRevealed).toBe(1);
    expect(result.current.gameStatus).toBe('playing');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toMatchObject({ dateKey: '2026-12-10', guesses: [] });
  });

  it('falls back to a fresh game when the save is corrupt', () => {
    vi.setSystemTime(new Date('2026-12-10T15:00:00Z'));
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ dateKey: '2026-12-10', guesses: 'oops', cluesRevealed: 2, gameStatus: 'playing' }));
    const { result } = renderHook(() => useGameState());
    expect(result.current.initialized).toBe(true);
    expect(result.current.guesses).toEqual([]);
  });

  it('marks a finished game as recorded and keeps that across reloads', () => {
    vi.setSystemTime(new Date('2026-12-10T15:00:00Z'));
    const first = renderHook(() => useGameState());
    act(() => first.result.current.submitGuess(puzzles['2026-12-10'].answer));
    expect(first.result.current.gameStatus).toBe('won');
    expect(first.result.current.recorded).toBe(false);
    act(() => first.result.current.markRecorded());
    first.unmount();

    const again = renderHook(() => useGameState());
    expect(again.result.current.gameStatus).toBe('won');
    expect(again.result.current.recorded).toBe(true);
  });
});
