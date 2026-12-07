# Hunch (formerly Zero In): Design Doc

**Status**: redesign decided and built 2026-12-03. Zero In felt stale; user picked a
lighter rebrand and a more fun answer pool. Core rules unchanged.

## What stays

- Daily: one hidden answer, 5 clues revealed hardest to easiest.
- Guess (free text) or skip to reveal the next clue; 5 guesses max.
- Score = 6 - clue solved on; leaderboard by score then time.
- localStorage keys are `hunch-*`. (Saved data is per-domain, so the move
  to hunch.noodlegames.co resets old streaks regardless of key names.)

## What changes (2026-12-03)

1. **Name: Hunch** (was Zero In). "Zero In" + "target acquired" + radar +
   "daily intel briefing" read as spy/military. Hunch = follow your gut
   from clue 1. hunch.noodlegames.co.
2. **Look: index cards.** Off-white page, sky-blue accent (an earlier
   rose/pastel pass was rejected as too candy; never purple, user rule), friendly
   rounded type instead of monospace, clue cards that flip over like
   playing cards. All radar/scanline/"classified" styling and copy removed.
3. **Fun answer pool.** Old pool was heavy on dead philosophers/scientists
   (Kant, Plato, Aristotle, Pythagoras, Confucius, Dante...). New puzzles
   mix animals, foods, inventions, landmarks, sports, everyday objects,
   nature, music/film, with famous people only occasionally. Clues shorter
   and punchier (old average ~156 chars); clue 1 is a surprising fun fact,
   clue 5 nearly gives it away. Facts must be well established; no shaky
   "reportedly" trivia.

## Considered, not chosen (for now)

- Warmer/colder structured feedback on wrong guesses (type/era/region).
- Points scoring (100 minus costs) and a first-letter lifeline.
- Showing the day's category up front.

## Content plan

- Replace not-yet-played dates 2026-12-04 .. 2026-12-31 with new-style
  puzzles and extend through 2027-12-31.
- No answer repeats anything already used since launch.
- Each puzzle: answer, aliases, common misspellings, 5 clues.

## As built (2026-12-03)

- Repo renamed zero_in -> hunch (GitHub too); hunch.noodlegames.co. Hub id,
  share-all id and leaderboard game_id are now 'hunch'. localStorage keys
  are 'hunch-*' (old-domain data can't be read on the new domain anyway).
- Look (second pass, same day): the first cream + rose + pastel + pink
  striped-card version read as "too candy cane girlie" to the user.
  Now index cards: off-white page #f6f4ef, ink #1d2226, sky-blue accent
  #0ea5e9 (Dial's old color, free since Dial was retired), revealed clues
  are white ruled index cards with a red top rule, face-down cards are
  plain card stock with the number and "?". Radar, scanlines,
  monospace and all spy copy removed. Result titles: "First-clue genius!",
  "Great hunch!", "Got it!", "So close!".
- Fun pool: 393 new puzzles 2026-12-04 .. 2027-12-31 in
  scripts/content/01..13.json, placed by scripts/build-fun-pool.mjs, which
  enforces: no repeat answers (including all played Zero In answers), 5
  clues, no clue containing the answer or an alias, length 22-175 chars,
  no "reportedly/allegedly/legend has it". Each batch was fact-checked by
  hand; folklore claims were replaced (e.g. Pizza Margherita origin story,
  coffee 'second most traded', kangaroo coat-of-arms reason, Columbus and
  pickles, opossum tick-eating study). Misspellings that are real other
  words were removed (mouse for moose, links for lynx). Average clue
  length dropped from ~156 to ~59 characters.

## Extended to 2028-03-31 (2026-12-07)

- User ask: every NoodleGame ends on the same date (2028-03-31).
- scripts/content/14..16.json: 91 puzzles for Jan-Mar 2028, same rules and
  mix. Seasonal days: Times Square (Jan 1), Groundhog (Feb 2), Cupid
  (Feb 14), Leap Year (Feb 29, 2028 is a leap year), Pi (Mar 14), Shamrock
  (Mar 17). Dragonfly moved from the end of 13.json (it was an unplaced
  2028-01-01 extra) to February so the seasonal days line up.
- Debated claims softened (tulip-mania prices). build-fun-pool.mjs now
  defaults to --to=2028-03-31.
