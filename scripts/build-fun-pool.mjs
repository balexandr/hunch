// Builds the fun answer pool into src/data/puzzles.json.
//
// Reads scripts/content/*.json (arrays of { a, al, m, c }), checks every
// puzzle, and writes them onto dates starting at --from (default
// 2026-12-04). Dates before --from are never touched (already played).
//
//   node scripts/build-fun-pool.mjs            # check + write
//   node scripts/build-fun-pool.mjs --check    # check only
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '../src/data/puzzles.json');
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v = '1'] = a.replace(/^--/, '').split('='); return [k, v]; }));
const FROM = args.from || '2026-12-04';
const TO = args.to || '2027-12-31';

// Same normalization the game uses to compare guesses.
const norm = (s) => s.toLowerCase().trim()
  .replace(/['''`]/g, '').replace(/[-–—]/g, ' ').replace(/[^a-z0-9 ]/g, '')
  .replace(/\b(the|a|an|mr|mrs|dr|st|mt|mount|saint)\b/g, '').replace(/\s+/g, ' ').trim();

const existing = JSON.parse(fs.readFileSync(OUT, 'utf8'));
const played = Object.entries(existing).filter(([k]) => k < FROM);
const usedAnswers = new Set(played.map(([, v]) => norm(v.answer)));

const files = fs.readdirSync(path.join(here, 'content')).filter((f) => f.endsWith('.json')).sort();
const pool = [];
const problems = [];
for (const f of files) {
  const items = JSON.parse(fs.readFileSync(path.join(here, 'content', f), 'utf8'));
  items.forEach((p, i) => pool.push({ ...p, where: `${f}#${i + 1}` }));
}

const seen = new Set();
for (const p of pool) {
  const bad = (m) => problems.push(`${p.where} ${p.a}: ${m}`);
  const key = norm(p.a);
  if (usedAnswers.has(key)) bad('already used before launch of new pool');
  if (seen.has(key)) bad('duplicate answer in pool');
  seen.add(key);
  if (!Array.isArray(p.c) || p.c.length !== 5) { bad('needs exactly 5 clues'); continue; }
  // A clue must never contain the answer (or an alias) as words.
  const names = [p.a, ...(p.al || [])].map(norm).filter((n) => n.length >= 3);
  p.c.forEach((clue, i) => {
    const nc = ` ${norm(clue)} `;
    for (const n of names) if (nc.includes(` ${n} `)) bad(`clue ${i + 1} contains "${n}"`);
    if (clue.length < 22) bad(`clue ${i + 1} too short`);
    if (clue.length > 175) bad(`clue ${i + 1} too long (${clue.length})`);
    if (/reportedly|allegedly|legend has it|some say/i.test(clue)) bad(`clue ${i + 1} uses shaky wording`);
  });
}

const dayMs = 86400000;
const dates = [];
for (let d = new Date(`${FROM}T12:00:00Z`); d.toISOString().slice(0, 10) <= TO; d = new Date(d.getTime() + dayMs)) dates.push(d.toISOString().slice(0, 10));

console.log(`pool ${pool.length} puzzles, dates needed ${dates.length}, problems ${problems.length}`);
problems.forEach((m) => console.log('  ' + m));
if (args.check || problems.length) process.exit(problems.length ? 1 : 0);
if (pool.length < dates.length) { console.log(`short by ${dates.length - pool.length}; writing what we have`); }

const out = Object.fromEntries(played);
dates.forEach((d, i) => {
  const p = pool[i];
  if (!p) return;
  out[d] = { answer: p.a, aliases: p.al || [], misspellings: p.m || [], clues: p.c };
});
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(`wrote ${Math.min(pool.length, dates.length)} dates from ${FROM}; last date ${Object.keys(out).sort().pop()}`);
