# Hunch

**[hunch.noodlegames.co](https://hunch.noodlegames.co)** · part of [NoodleGames](https://noodlegames.co)

A daily guessing game: one hidden answer (an animal, a food, a place, an
invention, sometimes a famous name) and five clues revealed hardest to
easiest.

## How to play

- Clue 1 is face up. Type a guess, or skip to flip the next clue.
- Each wrong guess or skip uses one of your 5 guesses and reveals the next clue.
- Score = 6 minus the clue you solved on (5 for a first-clue solve).
- New puzzle at midnight US Eastern (an open tab rolls over on its own). Share your result as text (🟩 right,
  🟥 wrong, ⬛ skipped).

## Commands

```
npm install
npm run dev       # local dev server
npm test          # Vitest unit + puzzle data tests
npm run build     # production build to dist/
npm run deploy    # build and publish dist/ to gh-pages
```

The leaderboard and profile history need `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` in `.env` (see `.env.example`). Without them the
game still works; those features are skipped.

## Puzzles

Puzzles live in `src/data/puzzles.json`, keyed by `YYYY-MM-DD`; puzzle #1 is
2026-06-22. Dates from 2026-12-04 come from the fun answer pool in
`scripts/content/*.json` (arrays of `{ a, al, m, c }` = answer, aliases,
misspellings, clues). Pool item i always lands on 2026-12-04 + i days:

```
node scripts/build-fun-pool.mjs --check            # rules only: no repeat answers, 5 clues, no answer in clues, 22-175 chars, no shaky wording
node scripts/build-fun-pool.mjs                    # check, then write tomorrow .. 2027-12-31
node scripts/build-fun-pool.mjs --from=2027-03-01  # write from a later date (--to=YYYY-MM-DD also works)
```

The script never rewrites today or earlier (ET), or anything before `--from`. `npm test` also checks
every date in `puzzles.json` (no gaps, 5 clues, answer accepted, no repeats).

## Structure

```
src/
  App.jsx               layout, header, footer, result/leaderboard wiring
  hooks/useGameState.js today's puzzle, guesses, persistence (hunch-game-state)
  hooks/useStats.js     stats persistence (hunch-stats)
  lib/game.js           pure rules: date key, puzzle number, answer matching, score, share text
  lib/stats.js          pure stats/streak rules
  lib/supabase.js       Supabase client + shared hub login cookie
  lib/history.js        signed-in play history
  lib/auth.js           suite-shared hub sign-in helpers (not used by Hunch yet)
  utils/leaderboard*.js daily leaderboard client and Hunch's score
  utils/shareAll.js     suite-wide "Share all completed" (shared byte-for-byte across games)
  components/           clue cards, modals, icons, logos
  data/puzzles.json     every daily puzzle
scripts/
  build-fun-pool.mjs    CLI: validates and places scripts/content into puzzles.json
  fun-pool.mjs          its pure, tested helpers
  content/              fun pool source batches
```

Design notes: [GAME_DESIGN.md](GAME_DESIGN.md).
