"use client";

import { SubjectMascot } from "@/components/character/SubjectMascot";
import { getSubject } from "@/lib/progress/catalog";
import { getTopicStatus, getTopicProgress } from "@/lib/progress/progress";
import type { ProgressState, SubjectId, TopicStatus } from "@/lib/progress/types";

const STATUS_LABEL: Record<TopicStatus, string> = {
  not_started: "Not started",
  learning: "Learning",
  lesson_completed: "Lesson done",
  test_unlocked: "Test ready",
  test_attempted: "Test tried",
  mastered: "Mastered!",
};

const STATUS_STYLE: Record<TopicStatus, string> = {
  not_started: "bg-surface-muted text-muted",
  learning: "bg-brand-soft text-brand-strong",
  lesson_completed: "bg-success-soft text-success",
  test_unlocked: "bg-accent-soft text-accent-strong",
  test_attempted: "bg-brand-soft text-brand-strong",
  mastered: "bg-success-soft text-success",
};

export function SubjectScreen({
  subjectId,
  state,
  studentId,
  onOpenTopic,
}: {
  subjectId: SubjectId;
  state: ProgressState;
  studentId: string;
  onOpenTopic: (topicId: string) => void;
}) {
  const subject = getSubject(subjectId);
  const done = subject.topics.filter((t) => getTopicProgress(state, studentId, subjectId, t.id)?.lessonCompleted).length;

  return (
    <main className="flex flex-col gap-6">
      <section className="rounded-[2rem] border border-border bg-surface px-6 py-6 shadow-raised sm:px-8">
        <div className="flex flex-wrap items-center gap-5">
          <SubjectMascot subject={subject.mascot} mood="happy" className="h-28 w-28 sm:h-36 sm:w-36" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand uppercase">Subject</p>
            <h1 className="font-display text-4xl font-extrabold text-ink sm:text-5xl">{subject.title}</h1>
            <p className="mt-2 text-base font-semibold text-ink-soft">Pick a topic to learn.</p>
            <div className="mt-4 max-w-md">
              <div className="h-3 w-full overflow-hidden rounded-full bg-surface-muted">
                <div className={`h-full rounded-full ${subject.color === "brand" ? "bg-brand" : "bg-accent"}`} style={{ width: `${subject.topics.length ? (done / subject.topics.length) * 100 : 0}%` }} />
              </div>
              <p className="mt-2 text-sm font-semibold text-muted">{done} of {subject.topics.length} lessons completed</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="topics-heading">
        <h2 id="topics-heading" className="mb-3 font-display text-2xl font-extrabold text-ink">Pick a topic</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {subject.topics.map((topic, index) => {
            const status = getTopicStatus(state, studentId, subjectId, topic.id);
            const icon = status === "mastered" ? "🌟" : status === "test_attempted" ? "📝" : status === "lesson_completed" || status === "test_unlocked" ? "✅" : status === "learning" ? "📖" : "✨";
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onOpenTopic(topic.id)}
                className="group rounded-[1.75rem] border-2 border-border bg-surface p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand/50 focus-visible:shadow-focus focus-visible:outline-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-surface-muted font-display text-xl" aria-hidden="true">{icon}</span>
                  <span className={`rounded-full px-3 py-1 font-display text-xs font-extrabold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>
                </div>
                <p className="mt-3 font-display text-sm font-extrabold tracking-wide text-muted">Topic {index + 1}</p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-ink">{topic.title}</h3>
                <p className="mt-2 text-sm leading-relaxed font-semibold text-ink-soft">{topic.description}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-display text-base font-extrabold text-brand-strong">
                  {status === "not_started" ? "Open lesson" : status === "test_unlocked" || status === "lesson_completed" ? "Lesson and check" : "Open topic"} <span aria-hidden="true">→</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
