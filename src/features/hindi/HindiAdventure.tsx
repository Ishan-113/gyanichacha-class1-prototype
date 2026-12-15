"use client";

import { ChoiceAdventure } from "@/components/game/ChoiceAdventure";
import { HINDI_ACTIVITIES } from "@/features/hindi/activities";
import { HINDI_STRINGS } from "@/features/hindi/strings";
import { HINDI_SPEECH_LANG, HINDI_TOPICS } from "@/features/hindi/topics";

/**
 * Hindi subject entry point on the shared choice-adventure shell,
 * with subject-isolated hi-IN speech configuration (tap answers are
 * always available; recognition support varies by browser).
 */
export function HindiAdventure() {
  return (
    <ChoiceAdventure
      activities={HINDI_ACTIVITIES}
      topics={HINDI_TOPICS}
      strings={HINDI_STRINGS}
      speechLang={HINDI_SPEECH_LANG}
      ttsLang={HINDI_SPEECH_LANG}
      subject="hindi"
    />
  );
}
