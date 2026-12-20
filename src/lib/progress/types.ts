import type { LearningActivity } from "@/types/game";

export type SubjectId = "math" | "english" | "evs" | "hindi";
export type TopicStatus = "not_started" | "learning" | "lesson_completed" | "test_unlocked" | "test_attempted" | "mastered";

export interface StudentProfile {
  readonly id: string;
  readonly name: string;
  readonly createdAt: string;
}

export interface TestAttempt {
  readonly attemptId: string;
  readonly studentId: string;
  readonly subjectId: SubjectId;
  readonly topicId: string;
  readonly attemptNumber: number;
  readonly startedAt: string;
  readonly completedAt: string;
  readonly score: number; // percent 0-100
  readonly correctAnswers: number;
  readonly totalQuestions: number;
}

export interface TopicProgress {
  readonly studentId: string;
  readonly subjectId: SubjectId;
  readonly topicId: string;
  readonly lessonCompleted: boolean;
  readonly lessonCompletedAt?: string;
  readonly testUnlocked: boolean;
  readonly latestScore?: number;
  readonly bestScore?: number;
  readonly attemptsCount: number;
}

export interface AchievementUnlock {
  readonly studentId: string;
  readonly achievementId: string;
  readonly unlockedAt: string;
}

export interface ProgressState {
  readonly version: 1;
  readonly activeStudentId: string;
  readonly students: readonly StudentProfile[];
  readonly topicProgress: readonly TopicProgress[];
  readonly attempts: readonly TestAttempt[];
  readonly achievements: readonly AchievementUnlock[];
}

export interface TopicDefinition {
  readonly id: string;
  readonly title: string;
  readonly concept: string;
  readonly description: string;
}

export interface SubjectDefinition {
  readonly id: SubjectId;
  readonly title: string;
  readonly subtitle: string;
  readonly mascot: SubjectId;
  readonly color: "brand" | "accent";
  readonly topics: readonly TopicDefinition[];
  readonly activities: readonly LearningActivity[];
}
