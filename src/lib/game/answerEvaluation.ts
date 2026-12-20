import { parseLastNumberAnswer } from "../speech/normalizeAnswer.ts";

/**
 * Unified answer judging for tap + voice answers.
 * - Numeric correct answers ("4") use the number-word normalizer, so
 *   digits, number words and count-aloud self-correction all work.
 * - Text answers (words/letters) compare normalised tokens: the whole
 *   normalised answer, a matching token/phrase inside it, or a spoken
 *   letter name ("bee" for the letter b) as the last token.
 * Tap answers always remain an accessible alternative to speech.
 */

const LETTER_NAMES: Readonly<Record<string, string>> = {
  ay: "a",
  bee: "b",
  cee: "c",
  dee: "d",
  ee: "e",
  ef: "f",
  gee: "g",
  aitch: "h",
  eye: "i",
  jay: "j",
  kay: "k",
  el: "l",
  em: "m",
  en: "n",
  oh: "o",
  pee: "p",
  cue: "q",
  ar: "r",
  ess: "s",
  tee: "t",
  you: "u",
  vee: "v",
  "double-u": "w",
  ex: "x",
  why: "y",
  zee: "z",
};

/**
 * Transliterated Hindi letter names (Latin tokens a recogniser might
 * return) mapped to the Devanagari letter. Tap answers remain primary;
 * this is only a forgiving spoken alternative.
 */
const HINDI_LETTER_NAMES: Readonly<Record<string, string>> = {
  a: "अ",
  aa: "आ",
  i: "इ",
  ee: "ई",
  u: "उ",
  oo: "ऊ",
  ri: "ऋ",
  e: "ए",
  ai: "ऐ",
  o: "ओ",
  au: "औ",
  ka: "क",
  kha: "ख",
  ga: "ग",
  gha: "घ",
  nga: "ङ",
  cha: "च",
  chha: "छ",
  ja: "ज",
  jha: "झ",
  ta: "ट",
  tha: "ठ",
  da: "ड",
  dha: "ढ",
  na: "ण",
  tabla: "त",
  thaa: "थ",
  pa: "प",
  pha: "फ",
  ba: "ब",
  bha: "भ",
  ma: "म",
  ya: "य",
  ra: "र",
  la: "ल",
  va: "व",
  sha: "श",
  shha: "ष",
  sa: "स",
  ha: "ह",
};

export function normalizeTextAnswer(raw: string): string {
  // Unicode-safe: keep letters in any script plus combining marks
  // (Devanagari मात्रा signs, virama/conjunct marks) and joiners.
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s\u200C\u200D-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrectTextAnswer(raw: string, correctAnswer: string): boolean {
  const target = normalizeTextAnswer(correctAnswer);
  const spoken = normalizeTextAnswer(raw);
  if (!target || !spoken) return false;
  if (spoken === target) return true;

  const targetTokens = target.split(" ").filter(Boolean);
  const spokenTokens = spoken.split(" ").filter(Boolean);

  // Spoken letter name as any token ("it is bee" -> b), single-letter targets.
  if (targetTokens.length === 1 && targetTokens[0] && /^[a-z]$/.test(targetTokens[0])) {
    const last = spokenTokens[spokenTokens.length - 1];
    if (last && LETTER_NAMES[last] === targetTokens[0]) return true;
    if (spokenTokens.includes(targetTokens[0])) return true;
  }

  // Spoken Hindi letter name (transliterated or Devanagari) for a single
  // Devanagari letter target, e.g. "ka" -> क.
  if (
    targetTokens.length === 1 &&
    targetTokens[0] &&
    /^[\u0900-\u097F]$/u.test(targetTokens[0])
  ) {
    const last = spokenTokens[spokenTokens.length - 1];
    if (last && HINDI_LETTER_NAMES[last] === targetTokens[0]) return true;
    if (spokenTokens.includes(targetTokens[0])) return true;
  }

  // Contiguous phrase match inside a longer spoken answer.
  for (let start = 0; start + targetTokens.length <= spokenTokens.length; start += 1) {
    const slice = spokenTokens.slice(start, start + targetTokens.length).join(" ");
    if (slice === target) return true;
  }
  return false;
}

export function isCorrectLearningAnswer(raw: string, correctAnswer: string, source: "tap" | "voice" = "voice"): boolean {
  // Tapped buttons and collected sets describe the entire response, not a transcript.
  if (source === "tap") {
    const target = normalizeTextAnswer(correctAnswer);
    return target !== "" && normalizeTextAnswer(raw) === target;
  }
  if (/^\d+$/.test(correctAnswer.trim())) {
    return parseLastNumberAnswer(raw) === Number.parseInt(correctAnswer, 10);
  }
  return isCorrectTextAnswer(raw, correctAnswer);
}
