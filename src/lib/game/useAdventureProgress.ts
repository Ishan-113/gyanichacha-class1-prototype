"use client";

/**
 * Adventure progression: stage, current stop, XP and earned stars.
 *
 * Scoring rules (prototype):
 * - XP is awarded **exactly once** per correctly completed activity.
 * - Incorrect answers never reduce XP and never lock the child out.
 * - Submissions are ignored while a celebration is showing, so rapid
 *   taps / repeated voice results cannot double-award.
 *
 * NOTE (production): this client-side score is for demonstration only.
 * Real XP and progress must be validated/issued by a trusted backend;
 * a client can always be tampered with.
 */

import { useCallback, useMemo, useRef, useState } from "react";
import type {
  AdventureStage,
  AnswerSource,
  FeedbackState,
  LearningActivity,
} from "@/types/game";
import { isCorrectLearningAnswer } from "@/lib/game/answerEvaluation";

export interface AdventureProgress {
  readonly stage: AdventureStage;
  readonly currentIndex: number;
  readonly currentActivity: LearningActivity | null;
  readonly xp: number;
  readonly totalXp: number;
  readonly starsEarned: readonly boolean[];
  readonly feedback: FeedbackState | null;
  readonly attemptsOnCurrent: number;
  readonly isCelebrating: boolean;
  readonly startAdventure: () => void;
  readonly submitAnswer: (
    rawAnswer: string,
    source: AnswerSource,
    messages: {
      readonly correctMessage: string;
      readonly incorrectMessage: string;
    },
  ) => boolean;
  readonly advance: () => void;
  readonly restart: () => void;
}

export function useAdventureProgress(
  activities: readonly LearningActivity[],
): AdventureProgress {
  const [stage, setStage] = useState<AdventureStage>("welcome");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [xp, setXp] = useState(0);
  const [completedIds, setCompletedIds] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [attemptsOnCurrent, setAttemptsOnCurrent] = useState(0);

  /** Guards against double XP from rapid taps / duplicate voice results. */
  const awardedRef = useRef<ReadonlySet<string>>(new Set());
  const celebratingRef = useRef(false);

  const totalXp = useMemo(
    () => activities.reduce((sum, activity) => sum + activity.xpReward, 0),
    [activities],
  );

  const currentActivity = activities[currentIndex] ?? null;

  const starsEarned = useMemo(
    () => activities.map((activity) => completedIds.includes(activity.id)),
    [activities, completedIds],
  );

  const startAdventure = useCallback(() => {
    awardedRef.current = new Set();
    celebratingRef.current = false;
    setXp(0);
    setCompletedIds([]);
    setCurrentIndex(0);
    setFeedback(null);
    setAttemptsOnCurrent(0);
    setStage("playing");
  }, []);

  const submitAnswer = useCallback(
    (
      rawAnswer: string,
      source: AnswerSource,
      messages: {
        readonly correctMessage: string;
        readonly incorrectMessage: string;
      },
    ): boolean => {
      const activity = activities[currentIndex];
      if (!activity || celebratingRef.current) return false;
      if (stage !== "playing") return false;

      const trimmed = rawAnswer.trim();
      if (!trimmed) return false;

      const correct = isCorrectLearningAnswer(trimmed, activity.correctAnswer, source);

      if (correct) {
        if (!awardedRef.current.has(activity.id)) {
          awardedRef.current = new Set([
            ...awardedRef.current,
            activity.id,
          ]);
          setXp((prev) => prev + activity.xpReward);
          setCompletedIds((prev) =>
            prev.includes(activity.id) ? prev : [...prev, activity.id],
          );
        }
        celebratingRef.current = true;
        setFeedback({
          kind: "correct",
          message: messages.correctMessage,
          source,
          heardText: source === "voice" ? trimmed : undefined,
        });
        return true;
      }

      setAttemptsOnCurrent((prev) => prev + 1);
      setFeedback({
        kind: "incorrect",
        message: messages.incorrectMessage,
        hint: activity.hintLine,
        source,
        heardText: source === "voice" ? trimmed : undefined,
      });
      return false;
    },
    [activities, currentIndex, stage],
  );

  const advance = useCallback(() => {
    celebratingRef.current = false;
    setFeedback(null);
    setAttemptsOnCurrent(0);
    if (currentIndex >= activities.length - 1) {
      setStage("complete");
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [activities.length, currentIndex]);

  const restart = useCallback(() => {
    startAdventure();
  }, [startAdventure]);

  return {
    stage,
    currentIndex,
    currentActivity,
    xp,
    totalXp,
    starsEarned,
    feedback,
    attemptsOnCurrent,
    isCelebrating: feedback?.kind === "correct",
    startAdventure,
    submitAnswer,
    advance,
    restart,
  };
}
