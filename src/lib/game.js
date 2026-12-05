// Pure game rules: dates, answer matching, scoring, share text, saved state.
// No React here so it can be unit tested directly.

export const STORAGE_KEY = 'hunch-game-state';
export const EPOCH = '2026-06-22'; // Puzzle #1
export const MAX_CLUES = 5;
export const MAX_GUESSES = 5;
const DAY_MS = 86400000;

// Puzzles roll over at midnight US Eastern. en-CA formats as YYYY-MM-DD.
export function getTodayKey(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
}

export function getPuzzleNumber(dateKey) {
  return Math.floor((new Date(dateKey) - new Date(EPOCH)) / DAY_MS) + 1;
}

// Lowercase, drop punctuation and filler words ("the", "mount", "dr"...),
// so "Mt. Everest" and "everest" compare equal. build-fun-pool.mjs uses the
// same rules to keep answers out of clues.
export function normalize(str) {
  return str.toLowerCase().trim()
    .replace(/['\u2018\u2019`]/g, '')
    .replace(/[-\u2013\u2014]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\b(the|a|an|mr|mrs|dr|st|mt|mount|saint)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function checkAnswer(guess, puzzle) {
  const normGuess = normalize(guess);
  if (!normGuess) return false;
  return [puzzle.answer, ...(puzzle.aliases || []), ...(puzzle.misspellings || [])]
    .some((name) => normalize(name) === normGuess);
}

// 1-based clue the player solved on, or null if not won.
export function getWinClue(guesses, gameStatus) {
  return gameStatus === 'won' ? guesses.findIndex((g) => g.correct) + 1 : null;
}

export function getScore(winClue) {
  return winClue ? 6 - winClue : 0;
}

export function buildShareText(puzzleNumber, guesses, gameStatus) {
  const guessDisplay = gameStatus === 'won' ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  const squares = Array.from({ length: MAX_GUESSES }, (_, i) => {
    const g = guesses[i];
    if (!g) return '⬜';
    if (g.skipped) return '⬛';
    return g.correct ? '🟩' : '🟥';
  }).join('');
  return `Hunch #${puzzleNumber} ${guessDisplay}\n${squares}`;
}

const STATUSES = ['playing', 'won', 'lost'];

function isValidGuess(g) {
  return g && typeof g === 'object' && typeof g.correct === 'boolean'
    && (g.skipped === true || typeof g.text === 'string');
}

// Shape check for saved state, so corrupt storage can't crash the app.
export function isValidSavedState(saved) {
  return !!saved && typeof saved === 'object'
    && Array.isArray(saved.guesses) && saved.guesses.length <= MAX_GUESSES && saved.guesses.every(isValidGuess)
    && Number.isInteger(saved.cluesRevealed) && saved.cluesRevealed >= 1 && saved.cluesRevealed <= MAX_CLUES
    && STATUSES.includes(saved.gameStatus)
    && (saved.elapsedSecondsAtWin == null || Number.isFinite(saved.elapsedSecondsAtWin));
}

// Saved state is only valid for the day it was written and if well formed.
export function loadState(dateKey, storage = localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return saved?.dateKey === dateKey && isValidSavedState(saved) ? saved : null;
  } catch { return null; }
}

// Board state for a day: the saved game, or a fresh one. `recorded` marks
// that the finish side effects (stats, history, share cookie) already ran.
export function restoreState(saved) {
  return {
    guesses: saved?.guesses ?? [],
    cluesRevealed: saved?.cluesRevealed ?? 1,
    gameStatus: saved?.gameStatus ?? 'playing',
    elapsedSecondsAtWin: saved?.elapsedSecondsAtWin ?? null,
    // Saves from before this flag existed were already recorded if finished.
    recorded: saved ? (saved.recorded ?? saved.gameStatus !== 'playing') : false,
  };
}

export function saveState(state, storage = localStorage) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}
