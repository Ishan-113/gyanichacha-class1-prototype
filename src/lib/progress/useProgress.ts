"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProgressState, SubjectId } from "./types";
import {
  defaultState,
  getActiveStudent,
  loadState,
  markLessonCompleted,
  recordTestAttempt,
  saveState,
  setActiveStudent as setActiveStudentFn,
  upsertStudent,
  resetState,
} from "./progress";

export function useProgress() {
  const [state, setState] = useState<ProgressState>(() => defaultState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Load persisted state after mount to avoid SSR/localStorage mismatch.
    const loaded = loadState();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional one-time hydration from localStorage
    setState(loaded);
    setHydrated(true);
  }, []);

  const activeStudent = getActiveStudent(state);

  const completeLesson = useCallback(
    (subjectId: SubjectId, topicId: string) => {
      setState((prev) => {
        const next = markLessonCompleted(prev, prev.activeStudentId, subjectId, topicId);
        saveState(next);
        return next;
      });
    },
    [],
  );

  const submitTest = useCallback(
    (subjectId: SubjectId, topicId: string, correctAnswers: number, totalQuestions: number) => {
      let attemptResult: ReturnType<typeof recordTestAttempt>["attempt"] | null = null;
      setState((prev) => {
        const { state: next, attempt } = recordTestAttempt(prev, {
          studentId: prev.activeStudentId,
          subjectId,
          topicId,
          correctAnswers,
          totalQuestions,
        });
        attemptResult = attempt;
        saveState(next);
        return next;
      });
      return attemptResult;
    },
    [],
  );

  const switchStudent = useCallback((studentId: string) => {
    setState((prev) => {
      const next = setActiveStudentFn(prev, studentId);
      saveState(next);
      return next;
    });
  }, []);

  const addStudent = useCallback((name: string) => {
    setState((prev) => {
      const next = upsertStudent(prev, name);
      saveState(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    const next = resetState();
    setState(next);
  }, []);

  return {
    state,
    hydrated,
    activeStudent,
    completeLesson,
    submitTest,
    switchStudent,
    addStudent,
    clearAll,
  };
}
