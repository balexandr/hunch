import { IconResultSquare } from './Icons';
import Tutorial from './Tutorial';
import styles from './HowToPlay.module.css';

const KINDS = ['an animal', 'a food', 'a place', 'an invention', 'a famous name'];

function Hidden() {
  return (
    <div className={styles.card}>
      <span className={styles.q}>?</span>
      <span className={styles.kinds}>
        {KINDS.map((k, i) => <span key={k} style={{ '--i': i }}>{k}</span>)}
      </span>
    </div>
  );
}

// Clues for ZEBRA, hardest to easiest; each flips over in turn.
function Clues() {
  const clues = ['Black and white', 'Has stripes', 'Like a horse'];
  return (
    <div className={styles.clues}>
      {clues.map((c, i) => (
        <div key={c} className={styles.flipWrap}>
          <div className={`${styles.flip} ${i === 0 ? styles.faceUp : ''}`} style={{ '--d': `${i * 0.9}s` }}>
            <span className={`${styles.face} ${styles.front}`}><b>{i + 1}</b>{c}</span>
            <span className={`${styles.face} ${styles.back}`}>{i + 1}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Score() {
  const states = ['wrong', 'correct', 'unused', 'unused', 'unused'];
  return (
    <div className={styles.score}>
      <div className={styles.squares}>
        {states.map((s, i) => (
          <span key={i} className={styles.sq} style={{ '--d': `${0.3 + i * 0.25}s` }}>
            <IconResultSquare state={s} size={34} />
          </span>
        ))}
      </div>
      <span className={styles.answer}>ZEBRA</span>
    </div>
  );
}

export function HowToPlay({ onClose }) {
  const cards = [
    { demo: <Hidden />, title: 'One hidden answer', text: 'An animal, a food, a place, a thing, a name.' },
    { demo: <Clues />, title: 'Clues get easier', text: 'A wrong guess or a skip flips the next card.' },
    { demo: <Score />, title: 'Trust your hunch', text: 'Fewer clues used, higher score. You get 5 guesses.' },
  ];
  return <Tutorial cards={cards} onClose={onClose} />;
}
