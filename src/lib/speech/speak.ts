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

export function cancelSpeech() {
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
}

export interface VoiceLike {
  readonly lang: string;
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
  const family = requested.split("-")[0] ?? requested;
  return (
    voices.find((voice) => voice.lang.toLowerCase().startsWith(requested)) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(family)) ??
    (requested.startsWith("en")
      ? voices.find((voice) => voice.lang.toLowerCase().startsWith("en"))
      : undefined)
  );
}

/** Speaks `text` once. Returns false when synthesis is unavailable. */
export function speakText(text: string, options?: SpeakOptions): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel(); // never queue overlapping questions

    const utterance = new SpeechSynthesisUtterance(text);
    const requestedLang = options?.lang ?? "en-IN";
    utterance.lang = requestedLang;
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    const voices = synth.getVoices();
    const preferred = pickPreferredVoice(voices, requestedLang);
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    }

    if (options?.onEnd) utterance.onend = options.onEnd;
    if (options?.onError) utterance.onerror = options.onError;

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
