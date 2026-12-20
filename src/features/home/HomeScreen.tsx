"use client";

import { ChachaMascot } from "@/components/character/ChachaMascot";
import { SubjectMascot } from "@/components/character/SubjectMascot";
import { Logo } from "@/components/brand/logo";
import { APP_TAGLINE } from "@/config";
import { SUBJECTS } from "@/lib/progress/catalog";
import { getSubjectProgressSummary } from "@/lib/progress/progress";
import type { ProgressState, SubjectId } from "@/lib/progress/types";

export function HomeScreen({
  state,
  studentName,
  onOpenSubject,
  onOpenDashboard,
  onOpenParent,
}: {
  state: ProgressState;
  studentName: string;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenDashboard: () => void;
  onOpenParent: () => void;
}) {
  const overall = SUBJECTS.map((s) => ({ s, p: getSubjectProgressSummary(state, state.activeStudentId, s.id) }));

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Logo tagline={APP_TAGLINE} />
        <div className="flex items-center gap-2">
          <button type="button" onClick={onOpenParent} className="rounded-full border border-border bg-surface px-4 py-2 font-display text-sm font-bold text-ink shadow-card hover:border-brand/40 focus-visible:shadow-focus focus-visible:outline-none">Parent / Teacher</button>
        </div>
      </header>

      <section className="flex items-center gap-4 rounded-3xl border border-border bg-surface px-4 py-3 shadow-card sm:px-6">
        <ChachaMascot mood="happy" className="size-16 shrink-0 sm:size-24" />
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold text-ink sm:text-4xl">Namaste, {studentName}!</h1>
          <p className="text-sm font-semibold text-ink-soft sm:text-base">Let’s learn with GyaniChacha.</p>
        </div>
      </section>

      <section aria-labelledby="subjects-heading">
        <h2 id="subjects-heading" className="mb-3 font-display text-2xl font-extrabold text-ink">Pick a subject</h2>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {overall.map(({ s, p }) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onOpenSubject(s.id)}
              aria-label={`Open ${s.title}`}
              className="group flex min-w-0 flex-col items-center gap-1 rounded-3xl border-2 border-border bg-surface px-2 py-3 text-center shadow-card hover:border-brand/60 focus-visible:shadow-focus focus-visible:outline-none sm:px-5 sm:py-5"
            >
              <SubjectMascot subject={s.mascot} mood="happy" className="size-16 sm:size-24" />
              <span className="font-display text-lg font-extrabold text-ink sm:text-2xl">{s.title}</span>
              {p.lessonsCompleted > 0 ? <span className="text-xs font-semibold text-muted">{p.lessonsCompleted} done</span> : null}
            </button>
          ))}
        </div>
      </section>

      <button type="button" onClick={onOpenDashboard} className="min-h-12 self-center rounded-full border border-border bg-surface px-6 font-bold text-ink focus-visible:shadow-focus focus-visible:outline-none">
        My Progress
      </button>
    </main>
  );
}
