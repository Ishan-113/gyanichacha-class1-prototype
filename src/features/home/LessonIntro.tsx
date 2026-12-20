import { ChachaMascot } from "@/components/character/ChachaMascot";
import { SpeechBubble } from "@/components/character/SpeechBubble";
import { SubjectMascot, SUBJECT_MASCOT_META } from "@/components/character/SubjectMascot";
import { getSubject } from "@/lib/progress/catalog";
import type { SubjectId } from "@/lib/progress/types";
import { LEARNING_PHASE_LABELS } from "@/features/math/topics";
import type { LearningActivity, LearningPhase } from "@/types/game";

interface LessonIntroProps {
  readonly subjectId: SubjectId;
  readonly topicTitle: string;
  readonly topicConcept: string;
  readonly activities: readonly LearningActivity[];
  readonly mode: "lesson" | "test";
  readonly onStart: () => void;
}

const PHASE_BADGE: Record<LearningPhase, string> = {
  teach: "bg-brand-soft text-brand-strong",
  explore: "bg-accent-soft text-accent-strong",
  practice: "bg-success-soft text-success",
  revision: "bg-accent-soft text-accent-strong",
  assess: "bg-accent-soft text-accent-strong",
};

const PHASE_DOT: Record<LearningPhase, string> = {
  teach: "bg-brand",
  explore: "bg-accent",
  practice: "bg-success",
  revision: "bg-accent",
  assess: "bg-accent",
};

export function LessonIntro({
  subjectId,
  topicTitle,
  topicConcept,
  activities,
  mode,
  onStart,
}: LessonIntroProps) {
  const subject = getSubject(subjectId);
  const mascot = SUBJECT_MASCOT_META[subject.mascot];
  const isTest = mode === "test";
  const hasExplore = activities.some((a) => a.phase === "explore");
  const practiceCount = activities.filter(
    (a) => a.phase === "practice" || a.phase === "revision",
  ).length;
  const teachCount = activities.filter(
    (a) => a.phase === "teach" || a.phase === "explore",
  ).length;

  const steps = isTest
    ? [
        {
          title: "Friendly check",
          body: `${activities.length} questions from ${topicTitle}. Every question uses a fresh picture or puzzle.`,
        },
        {
          title: "Take your time",
          body: "No timer and no lost points. If an answer feels tricky, try the next one and come back later.",
        },
        {
          title: "See how you did",
          body: "Your score is saved on this device. You can retake the check or revise the lesson anytime.",
        },
      ]
    : [
        {
          title: "Learn with GyaniChacha",
          body: `Introduction, explanation and a visual demonstration — ${teachCount} guided step${teachCount === 1 ? "" : "s"} where you tap and learn along.`,
        },
        {
          title: hasExplore ? "Explore and practise" : "Guided practice",
          body: `Try it yourself with ${mascot.name} beside you${practiceCount > 0 ? ` — ${practiceCount} practice stop${practiceCount === 1 ? "" : "s"} with helpful hints` : " and friendly hints"}.`,
        },
        {
          title: "Celebrate and save",
          body: "Earn a star for every stop, hear Chacha cheer, and unlock the topic test when the lesson is complete.",
        },
      ];

  const bubbleLine = isTest
    ? `Namaste! Ready for a friendly check on ${topicTitle}? There are ${activities.length} questions, no timer, and you can try again. I will be right here with ${mascot.name}.`
    : `Namaste! Today we will learn ${topicTitle} together. First I will explain and show you, then you will explore and practise with ${mascot.name}, and at the end we will celebrate your stars!`;

  return (
    <section
      aria-labelledby="lesson-intro-title"
      className="animate-rise relative overflow-hidden rounded-[2rem] border border-border bg-surface px-5 py-7 shadow-raised sm:px-9 sm:py-9"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
        <span className="absolute -top-20 -right-14 size-56 rounded-full bg-brand-soft blur-2xl" />
        <span className="absolute -bottom-24 -left-10 size-56 rounded-full bg-accent-soft blur-2xl" />
        <span className="absolute top-8 left-[8%] hidden font-display text-4xl font-extrabold text-brand/10 sm:block">+</span>
        <span className="absolute right-[10%] bottom-10 hidden font-display text-5xl font-extrabold text-accent-strong/10 sm:block">★</span>
      </div>

      <div className="relative grid gap-7 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10">
        <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <div className="flex items-end justify-center gap-2">
            <ChachaMascot mood="happy" className="h-40 w-40 shrink-0 sm:h-52 sm:w-52" />
            <SubjectMascot
              subject={subject.mascot}
              mood="curious"
              className="h-24 w-24 shrink-0 sm:h-32 sm:w-32"
            />
          </div>
          <SpeechBubble className="w-full max-w-lg text-left">{bubbleLine}</SpeechBubble>
          <div>
            <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand uppercase">
              {isTest ? "Topic test" : "Lesson introduction"} • {subject.title}
            </p>
            <h2 id="lesson-intro-title" className="mt-1 font-display text-3xl leading-tight font-extrabold text-ink sm:text-4xl">
              {isTest ? `Friendly check: ${topicTitle}` : topicTitle}
            </h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed font-semibold text-ink-soft">
              {isTest
                ? "A calm check of what you learned. Fresh questions, no timer, and every try is saved separately."
                : topicConcept}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="font-display text-sm font-extrabold tracking-[0.16em] text-brand-strong uppercase">
              {isTest ? "How the check works" : "Your learning journey"}
            </p>
            <ol className="mt-3 space-y-2.5">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-surface-muted/50 px-4 py-3"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand font-display text-base font-extrabold text-white shadow-card"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-display text-base font-extrabold text-ink">{step.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed font-semibold text-ink-soft">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-border bg-surface px-4 py-4 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-sm font-extrabold tracking-[0.14em] text-muted uppercase">
                {isTest ? "Questions in this check" : "Stops in this lesson"}
              </p>
              <span className="rounded-full bg-brand-soft px-3 py-1 font-display text-xs font-extrabold text-brand-strong">
                {activities.length} {activities.length === 1 ? "stop" : "stops"}
              </span>
            </div>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {activities.map((activity, index) => {
                const phase = activity.phase ?? "practice";
                return (
                  <li
                    key={activity.id}
                    className="flex items-center gap-2.5 rounded-xl bg-surface-muted/60 px-3 py-2"
                  >
                    <span
                      aria-hidden="true"
                      className={`size-2.5 shrink-0 rounded-full ${PHASE_DOT[phase]}`}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-extrabold text-ink">
                        {index + 1}. {activity.title}
                      </p>
                      <p className="text-xs font-bold text-muted">
                        {activity.stopLabel} •{" "}
                        <span className={`rounded-full px-1.5 py-0.5 ${PHASE_BADGE[phase]}`}>
                          {LEARNING_PHASE_LABELS[phase]}
                        </span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-16 items-center justify-center gap-3 self-center rounded-full bg-accent px-10 font-display text-xl font-extrabold text-on-accent shadow-raised transition hover:-translate-y-0.5 hover:bg-accent focus-visible:shadow-focus focus-visible:outline-none lg:self-start"
          >
            <span aria-hidden="true">▶</span>
            {isTest ? "Begin friendly check" : "Start lesson"}
          </button>
        </div>
      </div>
    </section>
  );
}
