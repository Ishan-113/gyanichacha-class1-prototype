"use client";

import { ChoiceAdventure } from "@/components/game/ChoiceAdventure";
import { ENGLISH_ACTIVITIES } from "@/features/english/activities";
import { ENGLISH_STRINGS } from "@/features/english/strings";
import { ENGLISH_TOPICS } from "@/features/english/topics";

/** English subject entry point on the shared choice-adventure shell. */
export function EnglishAdventure() {
  return (
    <ChoiceAdventure
      activities={ENGLISH_ACTIVITIES}
      topics={ENGLISH_TOPICS}
      strings={ENGLISH_STRINGS}
      subject="english"
    />
  );
}
