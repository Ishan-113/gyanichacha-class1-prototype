/**
 * Optional text-to-speech for reading questions aloud (useful for
 * pre-readers). Uses the browser's `speechSynthesis`; unsupported
 * browsers simply hide the Listen control. Speech is always triggered
 * by landing on a new question or by an explicit button tap — never
 * looped, and `cancelSpeech` stops it on navigation/restart.
 */

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window
  );
}

let currentUtterance = 0;

export function cancelSpeech() {
  currentUtterance += 1;
  try {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  } catch {
    /* nothing speaking */
  }
}

interface SpeakOptions {
  readonly onEnd?: () => void;
  readonly onError?: () => void;
  /** BCP-47 language for the utterance (default en-IN). */
  readonly lang?: string;
  readonly requireMatchingVoice?: boolean;
}

export interface VoiceLike {
  readonly lang: string;
  readonly name?: string;
  readonly default?: boolean;
}

/**
 * Pick a voice for a requested language: exact prefix match first
 * (en-in / hi-in), then the language family (en / hi). Pure and
 * exported for tests; browser voice lists vary, so callers fall back
 * to the utterance language when no voice matches.
 */
export function pickPreferredVoice<T extends VoiceLike>(
  voices: readonly T[],
  requestedLang: string,
): T | undefined {
  const requested = requestedLang.toLowerCase();
  const family = requested.split("-")[0];
  const suitable = voices.filter((voice) => voice.lang.toLowerCase().split("-")[0] === family);
  const exact = suitable.filter((voice) => voice.lang.toLowerCase() === requested);
  const candidates = exact.length ? exact : suitable;
  return candidates.find((voice) => /\b(natural|neural|enhanced|premium)\b/i.test(voice.name ?? ""))
    ?? candidates.find((voice) => voice.default)
    ?? candidates[0];
}

/** Speaks `text` once. Returns false when synthesis is unavailable. */
export function speakText(text: string, options?: SpeakOptions): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) return false;
  try {
    const synth = window.speechSynthesis;
    cancelSpeech(); // never queue overlapping questions
    const utteranceId = currentUtterance;

    const utterance = new SpeechSynthesisUtterance(text);
    const requestedLang = options?.lang ?? "en-IN";
    utterance.lang = requestedLang;
    utterance.rate = 0.9;
    utterance.pitch = 1;

    const voices = synth.getVoices();
    const preferred = pickPreferredVoice(voices, requestedLang);
    if (!preferred && options?.requireMatchingVoice) return false;
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    }

    utterance.onend = () => { if (utteranceId === currentUtterance) options?.onEnd?.(); };
    utterance.onerror = () => { if (utteranceId === currentUtterance) options?.onError?.(); };

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
