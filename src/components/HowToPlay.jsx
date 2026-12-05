import { IconClose, IconResultSquare } from './Icons';
import styles from './HowToPlay.module.css';

export function HowToPlay({ onClose }) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.close} onClick={onClose} aria-label="Close"><IconClose /></button>
        <div className={styles.title}>How to play</div>
        <div className={styles.body}>
          <p>Every day there&apos;s one hidden answer: an animal, a food, a place, an invention, a famous name… You get <strong>5 clues</strong>, from hardest to easiest.</p>
          <p>Clue 1 is face up. A wrong guess (or a skip) flips the next card. You get <strong>5 guesses</strong>.</p>
          <p>Got a hunch? Go for it early. The fewer clues you need, the higher your score.</p>
          <div className={styles.examples}>
            <div className={styles.exRow}>
              <IconResultSquare state="correct" />
              <span>Right</span>
            </div>
            <div className={styles.exRow}>
              <IconResultSquare state="wrong" />
              <span>Wrong</span>
            </div>
            <div className={styles.exRow}>
              <IconResultSquare state="skipped" />
              <span>Skipped</span>
            </div>
            <div className={styles.exRow}>
              <IconResultSquare state="unused" />
              <span>Not used</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
