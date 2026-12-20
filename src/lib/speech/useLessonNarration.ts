"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isSpeechSynthesisSupported } from "./speak";
import { findRecordedClip, playLessonSpeech, stopLessonSpeech, type NarrationSubject } from "./recordedLessonSpeech";

const subscribe = () => () => {};
const noSpeech = () => false;

// Autoplay where allowed. A teaching-step button also speaks in its click handler,
// so browsers requiring a gesture can play the new line without a second tap.
export function useLessonNarration(key: string | undefined, text: string, muted: boolean, lang: string, subject?: NarrationSubject) {
  const canSynthesize = useSyncExternalStore(subscribe, isSpeechSynthesisSupported, noSpeech);
  const supported = canSynthesize || Boolean(findRecordedClip(subject, text));
  const [speaking, setSpeaking] = useState(false);
  const autoKey = useRef<string | undefined>(undefined);

  const stop = useCallback(() => {
    stopLessonSpeech();
    setSpeaking(false);
  }, []);

  const play = useCallback((line: string, nextKey?: string) => {
    if (nextKey) autoKey.current = nextKey;
    if (muted || !line.trim()) return;
    setSpeaking(true);
    const done = () => setSpeaking(false);
    if (!playLessonSpeech(subject, line, { lang, onEnd: done, onError: done })) done();
  }, [lang, muted, subject]);

  useEffect(() => {
    let disposed = false;
    queueMicrotask(() => {
      if (disposed) return;
      if (!key || muted) {
        autoKey.current = undefined;
        stop();
      } else if (autoKey.current !== key) {
        play(text, key);
      }
    });
    return () => { disposed = true; };
  }, [key, muted, play, stop, text]);

  useEffect(() => stopLessonSpeech, []);
  return { supported, speaking, play, stop, reset: () => { autoKey.current = undefined; stop(); } };
}

export function addressLearner(line: string, name?: string) {
  if (!name || /^explorer$/i.test(name)) return line;
  return line.replace(/\b(?:sense |animal |home |healthy |community |neighbourhood )?explorer(?=[!,?.])/gi, () => name);
}
