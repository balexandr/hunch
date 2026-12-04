# Hunch

**[hunch.noodlegames.co](https://hunch.noodlegames.co)** · part of [NoodleGames](https://noodlegames.co)

A daily guessing game: one hidden answer (an animal, a food, a place, an
invention, sometimes a famous name) and five clues revealed hardest to
easiest. Guess or skip; you get five guesses. Score = 6 minus the clue you
solved on.

## Dev

```
npm install
npm run dev
```

## Puzzles

Puzzles live in `src/data/puzzles.json`, keyed by date. New-style puzzles
(from 2026-12-04) are written in `scripts/content/*.json` and placed by:

```
node scripts/build-fun-pool.mjs --check   # rules: no repeats, no answer in clues, length, wording
node scripts/build-fun-pool.mjs           # writes dates from --from (default 2026-12-04)
```

Design notes: [GAME_DESIGN.md](GAME_DESIGN.md).
