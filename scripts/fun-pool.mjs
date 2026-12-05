// Pure helpers for build-fun-pool.mjs (kept separate so they can be tested).
import { normalize as norm } from '../src/lib/game.js';

// Pool item i always lands on POOL_START + i days.
export const POOL_START = '2026-12-04';
const DAY_MS = 86400000;

export function addDays(dateKey, n) {
  return new Date(Date.parse(`${dateKey}T12:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / DAY_MS);
}

export function dateRange(from, to) {
  const out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

// Earliest date the script may write: never before POOL_START, and never
// today or earlier (those puzzles are live or already played).
export function firstWritableDate(from, todayKey) {
  const tomorrow = addDays(todayKey, 1);
  return [from, POOL_START, tomorrow].sort().pop();
}

// Content rules for each pool item. Returns a list of problem strings.
export function checkPool(pool) {
  const problems = [];
  const seen = new Set();
  for (const p of pool) {
    const bad = (m) => problems.push(`${p.where} ${p.a}: ${m}`);
    const key = norm(p.a);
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
  return problems;
}

// Places pool items on dates from..to (pool offset from POOL_START) and keeps
// every existing date outside that range untouched. Returns { out, written, problems }.
export function placePool(existing, pool, from, to) {
  const kept = Object.entries(existing).filter(([d]) => d < from || d > to);
  const keptAnswers = new Map(kept.map(([d, v]) => [norm(v.answer), d]));
  const offset = daysBetween(POOL_START, from);
  const problems = [];
  const out = Object.fromEntries(kept);
  const written = [];
  dateRange(from, to).forEach((d, i) => {
    const p = pool[offset + i];
    if (!p) return;
    const usedOn = keptAnswers.get(norm(p.a));
    if (usedOn) problems.push(`${p.where} ${p.a}: already used on ${usedOn}`);
    out[d] = { answer: p.a, aliases: p.al || [], misspellings: p.m || [], clues: p.c };
    written.push(d);
  });
  const sorted = Object.fromEntries(Object.keys(out).sort().map((d) => [d, out[d]]));
  return { out: sorted, written, problems };
}
