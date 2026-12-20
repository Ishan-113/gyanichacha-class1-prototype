import { MORU_CLIPS } from "./recordedHindiClips.ts";
import { GAJJU_CLIPS } from "./recordedMathClips.ts";
import { POLLY_CLIPS, TARA_CLIPS } from "./recordedTeacherClips.ts";
import { cancelSpeech, speakText } from "./speak.ts";

export type NarrationSubject = "math" | "english" | "hindi" | "evs";

const recordings: Record<NarrationSubject, ReadonlyMap<string, string>> = {
  math: new Map(GAJJU_CLIPS),
  english: new Map(POLLY_CLIPS),
  hindi: new Map(MORU_CLIPS),
  evs: new Map(TARA_CLIPS),
};

export function findRecordedClip(subject: NarrationSubject | undefined, text: string) {
  return subject ? recordings[subject].get(text.trim()) : undefined;
}

let activeClip: HTMLAudioElement | null = null;

function releaseClip(clip: HTMLAudioElement) {
  clip.onerror = null;
  clip.onended = null;
  clip.pause();
  if (activeClip === clip) activeClip = null;
}

export function stopLessonSpeech() {
  if (activeClip) releaseClip(activeClip);
  cancelSpeech();
}

export function playLessonSpeech(
  subject: NarrationSubject | undefined,
  text: string,
  options: Parameters<typeof speakText>[1],
): boolean {
  stopLessonSpeech();
  const path = findRecordedClip(subject, text);
  if (!path || typeof Audio === "undefined") return speakText(text, options);
  let clip: HTMLAudioElement;
  try {
    clip = new Audio(path);
  } catch {
    return speakText(text, options);
  }
  activeClip = clip;
  const fallback = () => {
    if (activeClip !== clip) return;
    releaseClip(clip);
    if (!speakText(text, options)) options?.onError?.();
  };
  clip.onerror = fallback;
  clip.onended = () => {
    if (activeClip !== clip) return;
    releaseClip(clip);
    options?.onEnd?.();
  };
  try {
    void clip.play().catch(fallback);
  } catch {
    fallback();
  }
  return true;
}
