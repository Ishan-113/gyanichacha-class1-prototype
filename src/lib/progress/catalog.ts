import { MATH_ACTIVITIES } from "@/features/math/activities";
import { MATH_TOPICS } from "@/features/math/topics";
import { ENGLISH_ACTIVITIES } from "@/features/english/activities";
import { ENGLISH_TOPICS } from "@/features/english/topics";
import { EVS_ACTIVITIES } from "@/features/evs/activities";
import { EVS_TOPICS } from "@/features/evs/topics";
import { HINDI_ACTIVITIES } from "@/features/hindi/activities";
import { HINDI_TOPICS } from "@/features/hindi/topics";
import type { SubjectDefinition, SubjectId, TopicDefinition } from "./types";

const mathTopics: TopicDefinition[] = MATH_TOPICS.map((t) => ({
  ...t,
  description: t.concept,
}));
const englishTopics: TopicDefinition[] = ENGLISH_TOPICS.map((t) => ({
  ...t,
  description: t.concept,
}));
const evsTopics: TopicDefinition[] = EVS_TOPICS.map((t) => ({
  ...t,
  description: t.concept,
}));
const hindiTopics: TopicDefinition[] = HINDI_TOPICS.map((t) => ({
  ...t,
  description: t.concept,
}));

export const SUBJECTS: readonly SubjectDefinition[] = [
  {
    id: "math",
    title: "Mathematics",
    subtitle: "Numbers, shapes and puzzles",
    mascot: "math",
    color: "accent",
    topics: mathTopics,
    activities: MATH_ACTIVITIES,
  },
  {
    id: "english",
    title: "English",
    subtitle: "Sounds, words and stories",
    mascot: "english",
    color: "brand",
    topics: englishTopics,
    activities: ENGLISH_ACTIVITIES,
  },
  {
    id: "evs",
    title: "EVS",
    subtitle: "Me, nature and the world",
    mascot: "evs",
    color: "accent",
    topics: evsTopics,
    activities: EVS_ACTIVITIES,
  },
  {
    id: "hindi",
    title: "Hindi",
    subtitle: "Akshar, shabd aur kahaniyan",
    mascot: "hindi",
    color: "brand",
    topics: hindiTopics,
    activities: HINDI_ACTIVITIES,
  },
];

export function getSubject(id: SubjectId): SubjectDefinition {
  const found = SUBJECTS.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown subject: ${id}`);
  return found;
}

export function getTopic(subjectId: SubjectId, topicId: string) {
  const subject = getSubject(subjectId);
  const topic = subject.topics.find((t) => t.id === topicId);
  if (!topic) throw new Error(`Unknown topic: ${subjectId}/${topicId}`);
  return { subject, topic };
}

export function getLessonActivities(subjectId: SubjectId, topicId: string) {
  const { subject } = getTopic(subjectId, topicId);
  return subject.activities.filter(
    (a) => a.topicId === topicId && a.phase !== "assess",
  );
}

export function getTestActivities(subjectId: SubjectId, topicId: string) {
  const { subject } = getTopic(subjectId, topicId);
  return subject.activities.filter(
    (a) => a.topicId === topicId && a.phase === "assess",
  );
}

export function topicTotalStops(subjectId: SubjectId, topicId: string) {
  const { subject } = getTopic(subjectId, topicId);
  return subject.activities.filter((a) => a.topicId === topicId).length;
}
