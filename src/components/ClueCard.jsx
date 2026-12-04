import styles from './ClueCard.module.css';

// Face-down card stock until revealed, then flips over to a ruled index
// card. Clues run hardest (1) to easiest (5).
export function ClueCard({ clue, index, revealed, isNew }) {
  if (!revealed) {
    return (
      <div className={`${styles.card} ${styles.back}`} aria-label={`Clue ${index + 1}, hidden`}>
        <span className={styles.backNum}>{index + 1}</span>
        <span className={styles.backMark}>?</span>
      </div>
    );
  }

  return (
    <div className={`${styles.card} ${styles.face} ${isNew ? styles.flip : ''}`}>
      <span className={styles.badge}>{index + 1}</span>
      <span className={styles.text}>{clue}</span>
    </div>
  );
}
