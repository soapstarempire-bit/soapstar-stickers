import { CARDS } from "./cards";

export const SOAPLE_MAX_GUESSES = 6;
export const SOAPLE_MIN_LEN = 4;
export const SOAPLE_MAX_LEN = 8;

export type LetterState = "correct" | "present" | "absent";

export interface SoapleAnswer {
  word: string;
  stars: string[];
}

// Strip everything but A-Z and uppercase (handles names like O'Brien -> OBRIEN).
function normalise(word: string): string {
  return word.replace(/[^a-zA-Z]/g, "").toUpperCase();
}

// Build the pool of guessable answers from the soap-star cards. Only stickers
// 19–198 are used (a curated range of portrait stars). Each answer is a first or
// last name of a reasonable length, mapped to the full star name(s) it belongs to.
const SOAPLE_MIN_ID = 19;
const SOAPLE_MAX_ID = 198;

function buildPool(): SoapleAnswer[] {
  const byWord = new Map<string, Set<string>>();

  for (const card of CARDS) {
    if (card.id < SOAPLE_MIN_ID || card.id > SOAPLE_MAX_ID) continue;
    const fullName = card.name;
    for (const raw of fullName.split(/\s+/)) {
      const w = normalise(raw);
      if (w.length < SOAPLE_MIN_LEN || w.length > SOAPLE_MAX_LEN) continue;
      if (!byWord.has(w)) byWord.set(w, new Set());
      byWord.get(w)!.add(fullName);
    }
  }

  return Array.from(byWord.entries())
    .map(([word, stars]) => ({ word, stars: Array.from(stars).sort() }))
    .sort((a, b) => a.word.localeCompare(b.word));
}

export const SOAPLE_POOL: SoapleAnswer[] = buildPool();

// Local-time YYYY-MM-DD key for the current day.
export function soapleDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Deterministic hash so everyone gets the same puzzle on a given day.
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// The puzzle is deterministic per player per day: the same person always gets the
// same word on a given day (so refreshes keep their progress), but different
// players get different words, so nobody can share or post "today's answer".
// `playerSeed` is the player's username; an empty seed falls back to a shared word.
export function getDailyAnswer(
  dayKey: string = soapleDayKey(),
  playerSeed: string = "",
): SoapleAnswer {
  const idx = hashString(`${dayKey}|${playerSeed}`) % SOAPLE_POOL.length;
  return SOAPLE_POOL[idx];
}

// Wordle-style scoring with correct duplicate-letter handling.
export function scoreGuess(guess: string, answer: string): LetterState[] {
  const g = guess.toUpperCase();
  const a = answer.toUpperCase();
  const result: LetterState[] = new Array(g.length).fill("absent");
  const counts = new Map<string, number>();

  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);

  // First pass: exact matches.
  for (let i = 0; i < g.length; i++) {
    if (g[i] === a[i]) {
      result[i] = "correct";
      counts.set(g[i], (counts.get(g[i]) ?? 0) - 1);
    }
  }

  // Second pass: present-but-misplaced.
  for (let i = 0; i < g.length; i++) {
    if (result[i] === "correct") continue;
    const remaining = counts.get(g[i]) ?? 0;
    if (remaining > 0) {
      result[i] = "present";
      counts.set(g[i], remaining - 1);
    }
  }

  return result;
}

// Coins paid out for a win on the given (1-based) guess number, or a loss.
export function soapleReward(won: boolean, guessNumber: number): number {
  if (!won) return 5;
  if (guessNumber === 1) return 50;
  if (guessNumber <= 3) return 30;
  return 15;
}
