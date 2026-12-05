import { useState, useCallback, useEffect, useRef } from 'react';
import puzzles from '../data/puzzles.json';
import {
  MAX_CLUES, MAX_GUESSES, getTodayKey, getPuzzleNumber, checkAnswer,
  getWinClue, getScore, buildShareText, loadState, saveState, restoreState,
} from '../lib/game';

// Re-reads today's date key every minute and when the tab becomes visible,
// so a tab left open past midnight ET rolls over to the new puzzle.
function useTodayKey() {
  const [dateKey, setDateKey] = useState(getTodayKey);
  useEffect(() => {
    const refresh = () => setDateKey(getTodayKey());
    const id = setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  return dateKey;
}

export function useGameState() {
  const dateKey = useTodayKey();
  const puzzle = puzzles[dateKey] || null;
  const puzzleNumber = getPuzzleNumber(dateKey);

  const [guesses, setGuesses] = useState([]);
  const [cluesRevealed, setCluesRevealed] = useState(1);
  const [gameStatus, setGameStatus] = useState('playing');
  const [recorded, setRecorded] = useState(false);
  // The date the board state above belongs to; saving waits until it matches.
  const [loadedKey, setLoadedKey] = useState(null);
  const [shaking, setShaking] = useState(false);
  // Leaderboard tiebreak: solve time, read back only at the instant of a
  // winning guess. Restarts on a reload mid-puzzle, persisted once a win
  // happens so a later reload keeps the real time.
  const startTimeRef = useRef(null);
  const [elapsedSecondsAtWin, setElapsedSecondsAtWin] = useState(null);

  // Load (or reset to a fresh board) whenever the day changes.
  useEffect(() => {
    const state = restoreState(puzzle ? loadState(dateKey) : null);
    setGuesses(state.guesses);
    setCluesRevealed(state.cluesRevealed);
    setGameStatus(state.gameStatus);
    setElapsedSecondsAtWin(state.elapsedSecondsAtWin);
    setRecorded(state.recorded);
    startTimeRef.current = state.gameStatus === 'playing' ? performance.now() : null;
    setLoadedKey(dateKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateKey]);

  const initialized = loadedKey === dateKey;

  useEffect(() => {
    if (!initialized || !puzzle) return;
    saveState({ dateKey, guesses, cluesRevealed, gameStatus, elapsedSecondsAtWin, recorded });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guesses, cluesRevealed, gameStatus, elapsedSecondsAtWin, recorded, initialized]);

  const submitGuess = useCallback((text) => {
    if (!puzzle || gameStatus !== 'playing') return { result: 'invalid' };
    if (guesses.length >= MAX_GUESSES) return { result: 'invalid' };

    const correct = checkAnswer(text, puzzle);
    const newGuesses = [...guesses, { text, correct }];

    if (correct) {
      setGuesses(newGuesses);
      setGameStatus('won');
      setElapsedSecondsAtWin(
        startTimeRef.current ? Math.round((performance.now() - startTimeRef.current) / 1000) : null
      );
      return { result: 'correct' };
    }

    setCluesRevealed(Math.min(cluesRevealed + 1, MAX_CLUES));
    setGuesses(newGuesses);

    if (newGuesses.length >= MAX_GUESSES) {
      setGameStatus('lost');
      return { result: 'lost' };
    }

    setShaking(true);
    setTimeout(() => setShaking(false), 500);
    return { result: 'wrong' };
  }, [puzzle, gameStatus, guesses, cluesRevealed]);

  const skipGuess = useCallback(() => {
    if (!puzzle || gameStatus !== 'playing') return;
    if (guesses.length >= MAX_GUESSES) return;

    const newGuesses = [...guesses, { text: null, correct: false, skipped: true }];
    setCluesRevealed(Math.min(cluesRevealed + 1, MAX_CLUES));
    setGuesses(newGuesses);

    if (newGuesses.length >= MAX_GUESSES) {
      setGameStatus('lost');
    }
  }, [puzzle, gameStatus, guesses, cluesRevealed]);

  const markRecorded = useCallback(() => setRecorded(true), []);

  const winClue = getWinClue(guesses, gameStatus);
  const score = getScore(winClue);

  const generateShareText = useCallback(
    () => (puzzle ? buildShareText(puzzleNumber, guesses, gameStatus) : ''),
    [puzzle, guesses, gameStatus, puzzleNumber],
  );

  return {
    puzzle,
    puzzleNumber,
    dateKey,
    guesses,
    cluesRevealed,
    gameStatus,
    initialized,
    recorded,
    markRecorded,
    shaking,
    winClue,
    score,
    elapsedSecondsAtWin,
    submitGuess,
    skipGuess,
    generateShareText,
    maxGuesses: MAX_GUESSES,
    maxClues: MAX_CLUES,
  };
}
