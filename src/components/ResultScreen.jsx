import { useState } from 'react';
import { IconClose, IconCheckmark, IconResultSquare, IconLeaderboard } from './Icons';
import styles from './ResultScreen.module.css';
import { withLink } from '../utils/shareLink';
import NextPuzzle from './NextPuzzle';
import PlayNext from './PlayNext';

export function ResultScreen({ gameStatus, puzzle, guesses, score, winClue, stats, winPct, generateShareText, onShowStats, onDismiss, onViewLeaderboard }) {
  const [copied, setCopied] = useState(false);

  const won = gameStatus === 'won';

  const squareStates = Array.from({ length: 5 }, (_, i) => {
    const g = guesses[i];
    if (!g) return 'unused';
    if (g.skipped) return 'skipped';
    return g.correct ? 'correct' : 'wrong';
  });

  async function handleShare() {
    const text = generateShareText();
    if (navigator.share) {
      try {
        await navigator.share({ text: withLink(text) });
        return;
      } catch {
        // cancelled or failed, fall through
      }
    }
    try {
      await navigator.clipboard.writeText(withLink(text));
    } catch {
      const ta = document.createElement('textarea');
      ta.value = withLink(text);
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onDismiss} aria-label="Close"><IconClose /></button>
        <div className={`${styles.status} ${won ? styles.statusWon : styles.statusLost}`}>
          {won ? (winClue === 1 ? 'First-clue genius!' : winClue <= 2 ? 'Great hunch!' : 'Got it!') : 'So close!'}
        </div>
        <div className={styles.answer}>{puzzle.answer}</div>
        {won && (
          <div className={styles.score}>
            Score <span className={styles.scoreVal}>{score}/5</span>
            &nbsp;· solved on clue {winClue}
          </div>
        )}
        {!won && (
          <div className={styles.score}>The answer was above. New puzzle tomorrow!</div>
        )}
        <div className={styles.squares}>
          {squareStates.map((state, i) => <IconResultSquare key={i} state={state} />)}
        </div>
        {stats && (
          <div className={styles.statsRow}>
            <div className={styles.stat}>
              <span className={styles.statValue}>{stats.gamesPlayed}</span>
              <span className={styles.statLabel}>Played</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{winPct}</span>
              <span className={styles.statLabel}>Win %</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{stats.currentStreak}</span>
              <span className={styles.statLabel}>Streak</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{stats.maxStreak}</span>
              <span className={styles.statLabel}>Best streak</span>
            </div>
          </div>
        )}
        <div className={styles.actions}>
          <button className={styles.btnShare} onClick={handleShare}>
            Share result
          </button>
          <button className={styles.btnStats} onClick={onShowStats}>
            Stats
          </button>
        </div>
        {won && (
          <button className={styles.btnLeaderboard} onClick={onViewLeaderboard}>
            <IconLeaderboard size={14} /> Today's leaderboard
          </button>
        )}
        <PlayNext current="hunch" />
        <NextPuzzle />
        {copied && <div className={styles.copied}><IconCheckmark size={13} /> Copied to clipboard</div>}
      </div>
    </div>
  );
}
