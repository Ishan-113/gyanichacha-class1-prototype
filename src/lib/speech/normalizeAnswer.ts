/**
 * Normalizes a child's spoken (or typed) answer into a number or `null`.
 *
 * Supports digits ("4", "04", "33") and English number words from zero to
 * twenty, ignoring case, punctuation and filler whitespace. The raw
 * transcript is judged as spoken — no repetition collapsing, no digit
 * rewriting: "33" stays 33, "44" stays 44.
 *
 * Evaluation takes the **last** number in the raw text, which matches how
 * Class 1 children actually answer within one tap-session:
 * - self-correction: "three… four!" → 4
 * - counting aloud: "1, 2, 3, 4, 5!" → 5
 * Tap answers are single tokens, so first/last coincide there.
 */

const NUMBER_WORDS: Readonly<Record<string, number>> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
};

function tokenize(raw: string): string[] {
  if (!raw.trim()) return [];
  const cleaned = raw
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned ? cleaned.split(" ") : [];
}

function tokenValue(token: string): number | null {
  if (/^\d+$/.test(token)) {
    const value = Number.parseInt(token, 10);
    return Number.isFinite(value) ? value : null;
  }
  return NUMBER_WORDS[token] ?? null;
}

/** Returns the first numeric value in `raw`, or `null` when none is found. */
export function parseNumberAnswer(raw: string): number | null {
  for (const token of tokenize(raw)) {
    const value = tokenValue(token);
    if (value !== null) return value;
  }
  return null;
}

/**
 * Returns the last numeric value in `raw` — the child's final intended
 * answer after any self-correction or counting aloud. Every token is
 * taken at face value ("33" → 33, "5 5" → 5 by last-token rule).
 */
export function parseLastNumberAnswer(raw: string): number | null {
  let last: number | null = null;

  for (const token of tokenize(raw)) {
    const value = tokenValue(token);
    if (value !== null) {
      last = value;
    }
  }

  return last;
}

/** True when the child's (final) answer equals the expected number. */
export function isCorrectNumberAnswer(raw: string, correctAnswer: number): boolean {
  return parseLastNumberAnswer(raw) === correctAnswer;
}

/** Spoken form helper for feedback copy ("You said four!"). */
export function numberWord(value: number): string {
  const entry = Object.entries(NUMBER_WORDS).find(([, v]) => v === value);
  return entry ? entry[0] : String(value);
}
