import type {
  AchievementUnlock,
  ProgressState,
  StudentProfile,
  TestAttempt,
  TopicProgress,
  TopicStatus,
  SubjectId,
} from "./types";
import type { LearningPhase } from "@/types/game";
import {
  getLessonActivities,
  getSubject,
  getTestActivities,
  getTopic,
  SUBJECTS,
} from "./catalog";

export const STORAGE_KEY = "gyanichacha:v1:progress";

function now() {
  return new Date().toISOString();
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export function createDefaultStudent(name = "Explorer"): StudentProfile {
  return { id: "student_local_1", name, createdAt: "2026-01-01T00:00:00.000Z" };
}

export function defaultState(): ProgressState {
  const student = createDefaultStudent();
  return {
    version: 1,
    activeStudentId: student.id,
    students: [student],
    topicProgress: [],
    attempts: [],
    achievements: [],
  };
}

export function loadState(): ProgressState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as ProgressState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.students) || parsed.students.length === 0) {
      return defaultState();
    }
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveState(state: ProgressState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState(): ProgressState {
  const state = defaultState();
  saveState(state);
  return state;
}

export function getActiveStudent(state: ProgressState): StudentProfile {
  return state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0]!;
}

export function upsertStudent(state: ProgressState, name: string): ProgressState {
  const trimmed = name.trim() || "Explorer";
  const exists = state.students.find((s) => s.name.toLowerCase() === trimmed.toLowerCase());
  if (exists) return { ...state, activeStudentId: exists.id };
  const student: StudentProfile = { id: uid("student"), name: trimmed, createdAt: now() };
  return { ...state, students: [...state.students, student], activeStudentId: student.id };
}

export function setActiveStudent(state: ProgressState, studentId: string): ProgressState {
  if (!state.students.some((s) => s.id === studentId)) return state;
  return { ...state, activeStudentId: studentId };
}

export function getTopicProgress(state: ProgressState, studentId: string, subjectId: SubjectId, topicId: string): TopicProgress | undefined {
  return state.topicProgress.find(
    (p) => p.studentId === studentId && p.subjectId === subjectId && p.topicId === topicId,
  );
}

export function getTopicStatus(state: ProgressState, studentId: string, subjectId: SubjectId, topicId: string): TopicStatus {
  const p = getTopicProgress(state, studentId, subjectId, topicId);
  if (!p || (!p.lessonCompleted && p.attemptsCount === 0)) return "not_started";
  const best = p.bestScore ?? 0;
  if (p.lessonCompleted && p.attemptsCount > 0 && best >= 80) return "mastered";
  if (p.attemptsCount > 0) return "test_attempted";
  if (p.testUnlocked) return "test_unlocked";
  if (p.lessonCompleted) return "lesson_completed";
  return "learning";
}

export function markLessonCompleted(state: ProgressState, studentId: string, subjectId: SubjectId, topicId: string): ProgressState {
  const existing = getTopicProgress(state, studentId, subjectId, topicId);
  const next: TopicProgress = {
    studentId,
    subjectId,
    topicId,
    lessonCompleted: true,
    lessonCompletedAt: existing?.lessonCompletedAt ?? now(),
    testUnlocked: true,
    latestScore: existing?.latestScore,
    bestScore: existing?.bestScore,
    attemptsCount: existing?.attemptsCount ?? 0,
  };
  const others = state.topicProgress.filter((p) => !(p.studentId === studentId && p.subjectId === subjectId && p.topicId === topicId));
  return maybeUnlockAchievements({ ...state, topicProgress: [...others, next] }, studentId);
}

export function recordTestAttempt(
  state: ProgressState,
  input: { studentId: string; subjectId: SubjectId; topicId: string; correctAnswers: number; totalQuestions: number },
): { state: ProgressState; attempt: TestAttempt } {
  const prevAttempts = state.attempts.filter(
    (a) => a.studentId === input.studentId && a.subjectId === input.subjectId && a.topicId === input.topicId,
  );
  const attemptNumber = prevAttempts.length + 1;
  const score = input.totalQuestions > 0 ? Math.round((input.correctAnswers / input.totalQuestions) * 100) : 0;
  const attempt: TestAttempt = {
    attemptId: uid("attempt"),
    studentId: input.studentId,
    subjectId: input.subjectId,
    topicId: input.topicId,
    attemptNumber,
    startedAt: now(),
    completedAt: now(),
    score,
    correctAnswers: input.correctAnswers,
    totalQuestions: input.totalQuestions,
  };
  const existing = getTopicProgress(state, input.studentId, input.subjectId, input.topicId);
  const bestScore = Math.max(existing?.bestScore ?? 0, score);
  const nextProgress: TopicProgress = {
    studentId: input.studentId,
    subjectId: input.subjectId,
    topicId: input.topicId,
    lessonCompleted: existing?.lessonCompleted ?? true, // taking test implies access; keep safe
    lessonCompletedAt: existing?.lessonCompletedAt,
    testUnlocked: true,
    latestScore: score,
    bestScore,
    attemptsCount: attemptNumber,
  };
  const others = state.topicProgress.filter(
    (p) => !(p.studentId === input.studentId && p.subjectId === input.subjectId && p.topicId === input.topicId),
  );
  let nextState: ProgressState = {
    ...state,
    attempts: [...state.attempts, attempt],
    topicProgress: [...others, nextProgress],
  };
  nextState = maybeUnlockAchievements(nextState, input.studentId);
  return { state: nextState, attempt };
}

export function getAttempts(state: ProgressState, studentId: string, subjectId: SubjectId, topicId: string): TestAttempt[] {
  return state.attempts
    .filter((a) => a.studentId === studentId && a.subjectId === subjectId && a.topicId === topicId)
    .sort((a, b) => a.attemptNumber - b.attemptNumber);
}

export function getSubjectProgressSummary(state: ProgressState, studentId: string, subjectId: SubjectId) {
  const subject = getSubject(subjectId);
  const topicIds = subject.topics.map((t) => t.id);
  let lessonsCompleted = 0;
  let testsAttempted = 0;
  let mastered = 0;
  let stars = 0;
  for (const tid of topicIds) {
    const p = getTopicProgress(state, studentId, subjectId, tid);
    const status = getTopicStatus(state, studentId, subjectId, tid);
    if (p?.lessonCompleted) { lessonsCompleted++; stars += 1; }
    if ((p?.attemptsCount ?? 0) > 0) { testsAttempted++; stars += 1; }
    if (status === "mastered") { mastered++; stars += 1; }
  }
  const totalTopics = topicIds.length;
  const completionPercent = totalTopics === 0 ? 0 : Math.round((lessonsCompleted / totalTopics) * 100);
  return { totalTopics, lessonsCompleted, testsAttempted, mastered, stars, completionPercent };
}

export function getOverallSummary(state: ProgressState, studentId: string) {
  const perSubject = SUBJECTS.map((s) => ({ subjectId: s.id, ...getSubjectProgressSummary(state, studentId, s.id) }));
  const totalTopics = perSubject.reduce((n, s) => n + s.totalTopics, 0);
  const lessonsCompleted = perSubject.reduce((n, s) => n + s.lessonsCompleted, 0);
  const testsAttempted = perSubject.reduce((n, s) => n + s.testsAttempted, 0);
  const mastered = perSubject.reduce((n, s) => n + s.mastered, 0);
  const stars = perSubject.reduce((n, s) => n + s.stars, 0);
  return { perSubject, totalTopics, lessonsCompleted, testsAttempted, mastered, stars };
}

export function getWeakTopics(state: ProgressState, studentId: string) {
  const result: { subjectId: SubjectId; topicId: string; title: string; bestScore: number; attempts: number }[] = [];
  for (const subject of SUBJECTS) {
    for (const topic of subject.topics) {
      const p = getTopicProgress(state, studentId, subject.id, topic.id);
      if (p && p.attemptsCount > 0 && (p.bestScore ?? 0) < 60) {
        result.push({ subjectId: subject.id, topicId: topic.id, title: topic.title, bestScore: p.bestScore ?? 0, attempts: p.attemptsCount });
      }
    }
  }
  return result.sort((a, b) => a.bestScore - b.bestScore);
}

export interface SuggestedNextActivity {
  readonly subjectId: SubjectId;
  readonly topicId: string;
  readonly subjectTitle: string;
  readonly topicTitle: string;
  readonly activityId: string;
  readonly activityTitle: string;
  readonly stopLabel: string;
  readonly mode: "lesson" | "test";
  readonly reason: string;
  readonly actionLabel: string;
  readonly priority: "revision" | "test" | "lesson";
  readonly phase: LearningPhase;
}

function buildSuggestion(
  state: ProgressState,
  studentId: string,
  subjectId: SubjectId,
  topicId: string,
  mode: "lesson" | "test",
  priority: SuggestedNextActivity["priority"],
  reason: string,
  actionLabel: string,
): SuggestedNextActivity | null {
  // Only suggest a test once the lesson has unlocked it.
  if (mode === "test" && !isTestUnlocked(state, studentId, subjectId, topicId)) {
    return null;
  }
  const { subject, topic } = getTopic(subjectId, topicId);
  const activities =
    mode === "test"
      ? getTestActivities(subjectId, topicId)
      : getLessonActivities(subjectId, topicId);
  const activity = activities[0];
  if (!activity) return null;
  const phase: LearningPhase = activity.phase ?? (mode === "test" ? "assess" : "practice");
  return {
    subjectId,
    topicId,
    subjectTitle: subject.title,
    topicTitle: topic.title,
    activityId: activity.id,
    activityTitle: activity.title,
    stopLabel: activity.stopLabel,
    mode,
    reason,
    actionLabel,
    priority,
    phase,
  };
}

/**
 * Choose the single most helpful next thing for a learner: revisit weak
 * topics first, then almost-mastered topics, then tests unlocked by a
 * completed lesson, then the next new topic. Always returns an activity
 * (or null only if the catalog has no activities).
 */
export function getSuggestedNextActivity(
  state: ProgressState,
  studentId: string,
): SuggestedNextActivity | null {
  const weak = getWeakTopics(state, studentId);
  const weakest = weak[0];
  if (weakest) {
    const suggestion = buildSuggestion(
      state,
      studentId,
      weakest.subjectId,
      weakest.topicId,
      "lesson",
      "revision",
      `Best score ${weakest.bestScore}% — let's revisit this with GyaniChacha and make it stronger.`,
      "Revise lesson",
    );
    if (suggestion) return suggestion;
  }

  let almost: SuggestedNextActivity | null = null;
  let testReady: SuggestedNextActivity | null = null;
  let newTopic: SuggestedNextActivity | null = null;

  for (const subject of SUBJECTS) {
    for (const topic of subject.topics) {
      const p = getTopicProgress(state, studentId, subject.id, topic.id);
      const status = getTopicStatus(state, studentId, subject.id, topic.id);
      const attempts = p?.attemptsCount ?? 0;
      const best = p?.bestScore ?? 0;
      if (attempts > 0 && best >= 60 && best < 80 && !almost) {
        almost = buildSuggestion(
          state,
          studentId,
          subject.id,
          topic.id,
          "lesson",
          "revision",
          `You scored ${best}% — one more practice will help you reach 80% and master this topic.`,
          "Practise again",
        );
      }
      if (
        (status === "test_unlocked" || status === "lesson_completed") &&
        !testReady
      ) {
        testReady = buildSuggestion(
          state,
          studentId,
          subject.id,
          topic.id,
          "test",
          "test",
          "Lesson complete! It's time for the friendly topic test.",
          "Take test",
        );
      }
      if ((status === "not_started" || status === "learning") && !newTopic) {
        newTopic = buildSuggestion(
          state,
          studentId,
          subject.id,
          topic.id,
          "lesson",
          "lesson",
          p?.lessonCompleted
            ? "Keep going — a fresh topic is ready to explore."
            : "A new topic is ready to explore with GyaniChacha.",
          p?.lessonCompleted ? "Continue lesson" : "Start lesson",
        );
      }
    }
  }

  if (almost) return almost;
  if (testReady) return testReady;
  if (newTopic) return newTopic;

  // Every topic is mastered (or attempted): revisit the lowest score.
  let lowest: { subjectId: SubjectId; topicId: string; best: number } | null = null;
  for (const subject of SUBJECTS) {
    for (const topic of subject.topics) {
      const p = getTopicProgress(state, studentId, subject.id, topic.id);
      const best = p?.bestScore ?? 0;
      if (!lowest || best < lowest.best) {
        lowest = { subjectId: subject.id, topicId: topic.id, best };
      }
    }
  }
  if (lowest) {
    return buildSuggestion(
      state,
      studentId,
      lowest.subjectId,
      lowest.topicId,
      "lesson",
      "revision",
      "You've explored every topic! Revisit a favourite to keep your skills shining.",
      "Revise lesson",
    );
  }
  return null;
}

export function getNextSuggestedTopic(state: ProgressState, studentId: string): { subjectId: SubjectId; topicId: string } | null {
  const suggestion = getSuggestedNextActivity(state, studentId);
  return suggestion ? { subjectId: suggestion.subjectId, topicId: suggestion.topicId } : null;
}

export interface RevisionSuggestion {
  readonly subjectId: SubjectId;
  readonly topicId: string;
  readonly subjectTitle: string;
  readonly topicTitle: string;
  readonly bestScore: number | null;
  readonly attempts: number;
  readonly priority: "high" | "medium" | "low";
  readonly mode: "lesson" | "test";
  readonly actionLabel: string;
  readonly reason: string;
}

/**
 * Topic-level revision guidance for child and parent dashboards:
 * low test scores first, then almost-mastered topics, then tests that
 * are unlocked and waiting after a completed lesson.
 */
export function getRevisionSuggestions(
  state: ProgressState,
  studentId: string,
): RevisionSuggestion[] {
  const suggestions: RevisionSuggestion[] = [];
  for (const subject of SUBJECTS) {
    for (const topic of subject.topics) {
      const p = getTopicProgress(state, studentId, subject.id, topic.id);
      if (!p) continue;
      const attempts = p.attemptsCount;
      const best = p.bestScore ?? null;
      if (attempts > 0 && (best ?? 0) < 60) {
        suggestions.push({
          subjectId: subject.id,
          topicId: topic.id,
          subjectTitle: subject.title,
          topicTitle: topic.title,
          bestScore: best,
          attempts,
          priority: "high",
          mode: "lesson",
          actionLabel: "Revise lesson",
          reason: `Best test score is ${best ?? 0}%. Revisit the lesson with GyaniChacha, then try the test again.`,
        });
      } else if (attempts > 0 && (best ?? 0) < 80) {
        suggestions.push({
          subjectId: subject.id,
          topicId: topic.id,
          subjectTitle: subject.title,
          topicTitle: topic.title,
          bestScore: best,
          attempts,
          priority: "medium",
          mode: "lesson",
          actionLabel: "Practise again",
          reason: `Almost there — best score ${best ?? 0}%. A little more practice will get you to 80%.`,
        });
      } else if (p.lessonCompleted && attempts === 0) {
        suggestions.push({
          subjectId: subject.id,
          topicId: topic.id,
          subjectTitle: subject.title,
          topicTitle: topic.title,
          bestScore: null,
          attempts: 0,
          priority: "low",
          mode: "test",
          actionLabel: "Take test",
          reason: "Lesson complete! The friendly test is unlocked and ready.",
        });
      }
    }
  }
  const order = { high: 0, medium: 1, low: 2 } as const;
  return suggestions.sort(
    (a, b) => order[a.priority] - order[b.priority] || (a.bestScore ?? 0) - (b.bestScore ?? 0),
  );
}

export interface TopicSummary {
  readonly subjectId: SubjectId;
  readonly topicId: string;
  readonly title: string;
  readonly concept: string;
  readonly status: TopicStatus;
  readonly lessonCompleted: boolean;
  readonly testUnlocked: boolean;
  readonly attemptsCount: number;
  readonly bestScore?: number;
  readonly latestScore?: number;
}

/** Topic completion details for a single learner, grouped-friendly. */
export function getTopicSummaries(
  state: ProgressState,
  studentId: string,
  subjectId: SubjectId,
): TopicSummary[] {
  const subject = getSubject(subjectId);
  return subject.topics.map((topic) => {
    const p = getTopicProgress(state, studentId, subjectId, topic.id);
    return {
      subjectId,
      topicId: topic.id,
      title: topic.title,
      concept: topic.concept,
      status: getTopicStatus(state, studentId, subjectId, topic.id),
      lessonCompleted: p?.lessonCompleted ?? false,
      testUnlocked: p?.testUnlocked ?? false,
      attemptsCount: p?.attemptsCount ?? 0,
      bestScore: p?.bestScore,
      latestScore: p?.latestScore,
    };
  });
}

export interface RecentAttempt {
  readonly attemptId: string;
  readonly subjectId: SubjectId;
  readonly subjectTitle: string;
  readonly topicId: string;
  readonly topicTitle: string;
  readonly attemptNumber: number;
  readonly score: number;
  readonly correctAnswers: number;
  readonly totalQuestions: number;
  readonly completedAt: string;
}

export function getRecentAttempts(
  state: ProgressState,
  studentId: string,
  limit = 6,
): RecentAttempt[] {
  return state.attempts
    .filter((attempt) => attempt.studentId === studentId)
    .slice()
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .slice(0, limit)
    .map((attempt) => {
      const subject = getSubject(attempt.subjectId);
      const topic = subject.topics.find((entry) => entry.id === attempt.topicId);
      return {
        attemptId: attempt.attemptId,
        subjectId: attempt.subjectId,
        subjectTitle: subject.title,
        topicId: attempt.topicId,
        topicTitle: topic?.title ?? attempt.topicId,
        attemptNumber: attempt.attemptNumber,
        score: attempt.score,
        correctAnswers: attempt.correctAnswers,
        totalQuestions: attempt.totalQuestions,
        completedAt: attempt.completedAt,
      };
    });
}

const ACHIEVEMENTS: { id: string; label: string; test: (state: ProgressState, studentId: string) => boolean }[] = [
  { id: "first_lesson", label: "First Lesson", test: (s, id) => s.topicProgress.some((p) => p.studentId === id && p.lessonCompleted) },
  { id: "first_test", label: "First Test", test: (s, id) => s.attempts.some((a) => a.studentId === id) },
  { id: "three_mastered", label: "3 Topics Mastered", test: (s, id) => SUBJECTS.flatMap((sub) => sub.topics.map((t) => getTopicStatus(s, id, sub.id, t.id))).filter((st) => st === "mastered").length >= 3 },
  { id: "math_starter", label: "Math Starter", test: (s, id) => s.topicProgress.some((p) => p.studentId === id && p.subjectId === "math" && p.lessonCompleted) },
  { id: "all_subjects", label: "Tried All Subjects", test: (s, id) => SUBJECTS.every((sub) => s.topicProgress.some((p) => p.studentId === id && p.subjectId === sub.id && p.lessonCompleted)) },
];

function maybeUnlockAchievements(state: ProgressState, studentId: string): ProgressState {
  const unlocked = new Set(state.achievements.filter((a) => a.studentId === studentId).map((a) => a.achievementId));
  const additions: AchievementUnlock[] = [];
  for (const a of ACHIEVEMENTS) {
    if (!unlocked.has(a.id) && a.test(state, studentId)) {
      additions.push({ studentId, achievementId: a.id, unlockedAt: now() });
    }
  }
  if (additions.length === 0) return state;
  return { ...state, achievements: [...state.achievements, ...additions] };
}

export function getUnlockedAchievements(state: ProgressState, studentId: string) {
  return ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: state.achievements.some((u) => u.studentId === studentId && u.achievementId === a.id),
  }));
}

export function isLessonCompleteForTopic(state: ProgressState, studentId: string, subjectId: SubjectId, topicId: string) {
  const p = getTopicProgress(state, studentId, subjectId, topicId);
  return !!p?.lessonCompleted;
}

export function isTestUnlocked(state: ProgressState, studentId: string, subjectId: SubjectId, topicId: string) {
  const p = getTopicProgress(state, studentId, subjectId, topicId);
  return !!p?.testUnlocked;
}
