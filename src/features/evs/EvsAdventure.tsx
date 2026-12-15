"use client";

import { ChoiceAdventure } from "@/components/game/ChoiceAdventure";
import { EVS_ACTIVITIES } from "@/features/evs/activities";
import { EVS_STRINGS } from "@/features/evs/strings";
import { EVS_TOPICS } from "@/features/evs/topics";

/** EVS subject entry point on the shared choice-adventure shell. */
export function EvsAdventure() {
  return (
    <ChoiceAdventure
      activities={EVS_ACTIVITIES}
      topics={EVS_TOPICS}
      strings={EVS_STRINGS}
      subject="evs"
    />
  );
}
