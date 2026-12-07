// Builds the fun answer pool into src/data/puzzles.json.
//
// Reads scripts/content/*.json (arrays of { a, al, m, c }), checks every
// puzzle, and writes pool item i onto POOL_START + i days, for dates from
// --from to --to. Dates before --from, and today or earlier (ET), are never
// touched: those puzzles are live or already played.
//
//   node scripts/build-fun-pool.mjs                   # check + write tomorrow .. 2028-03-31
//   node scripts/build-fun-pool.mjs --from=2027-01-01 # check + write from a later date
//   node scripts/build-fun-pool.mjs --check           # check only
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getTodayKey } from '../src/lib/game.js';
import { POOL_START, addDays, checkPool, firstWritableDate, placePool } from './fun-pool.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '../src/data/puzzles.json');
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v = '1'] = a.replace(/^--/, '').split('='); return [k, v]; }));
const TO = args.to || '2028-03-31';
const requested = args.from || POOL_START;
const FROM = firstWritableDate(requested, getTodayKey());
if (FROM !== requested && args.from) console.log(`--from ${requested} is not writable; starting at ${FROM}`);

const existing = JSON.parse(fs.readFileSync(OUT, 'utf8'));
const files = fs.readdirSync(path.join(here, 'content')).filter((f) => f.endsWith('.json')).sort();
const pool = files.flatMap((f) =>
  JSON.parse(fs.readFileSync(path.join(here, 'content', f), 'utf8')).map((p, i) => ({ ...p, where: `${f}#${i + 1}` })));

const { out, written, problems: placeProblems } = placePool(existing, pool, FROM, TO);
const problems = [...checkPool(pool), ...placeProblems];
const lastPoolDate = addDays(POOL_START, pool.length - 1);

console.log(`pool ${pool.length} puzzles (covers ${POOL_START} .. ${lastPoolDate}), writing ${FROM} .. ${TO}, problems ${problems.length}`);
problems.forEach((m) => console.log('  ' + m));
if (args.check || problems.length) process.exit(problems.length ? 1 : 0);
if (lastPoolDate < TO) console.log(`pool ends ${lastPoolDate}, before ${TO}; writing what we have`);

fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(`wrote ${written.length} dates from ${FROM}; last date ${Object.keys(out).pop()}`);
