"use client";

import { useState } from "react";
import { ChachaMascot } from "@/components/character/ChachaMascot";
import { SubjectMascot } from "@/components/character/SubjectMascot";
import { SpeechBubble } from "@/components/character/SpeechBubble";
import { Logo } from "@/components/brand/logo";
import { APP_TAGLINE } from "@/config";
import { EnglishAdventure } from "@/features/english/EnglishAdventure";
import { EvsAdventure } from "@/features/evs/EvsAdventure";
import { HindiAdventure } from "@/features/hindi/HindiAdventure";
import { ENGLISH_TOPICS } from "@/features/english/topics";
import { MathAdventure } from "@/features/math/MathAdventure";
import { MATH_TOPICS } from "@/features/math/topics";
import { ENGLISH_STRINGS } from "@/features/english/strings";
import { EVS_STRINGS } from "@/features/evs/strings";
import { EVS_TOPICS } from "@/features/evs/topics";
import { HINDI_STRINGS } from "@/features/hindi/strings";
import { HINDI_TOPICS } from "@/features/hindi/topics";
import { MATH_STRINGS } from "@/features/math/strings";

type SubjectId = "math" | "english" | "evs" | "hindi";

/**
 * Smallest subject-routing extension: a subject picker in front of the
 * existing per-subject adventures. Selecting a subject mounts that
 * adventure fresh; Mathematics behaviour is unchanged.
 */
export function SubjectHome() {
  const [subject, setSubject] = useState<SubjectId | null>(null);

  if (subject === "math" || subject === "english" || subject === "evs" || subject === "hindi") {
    return (
      <div>
        <div className="mx-auto flex w-full max-w-6xl justify-end px-4 pt-4 sm:px-6">
          <button
            type="button"
            onClick={() => setSubject(null)}
            className="rounded-full border border-border bg-surface px-5 py-2 font-display text-sm font-bold text-ink shadow-card transition hover:border-brand/50 focus-visible:shadow-focus focus-visible:outline-none"
          >
            ← {ENGLISH_STRINGS.changeSubject}
          </button>
        </div>
        {subject === "math" ? (
          <MathAdventure />
        ) : subject === "english" ? (
          <EnglishAdventure />
        ) : subject === "evs" ? (
          <EvsAdventure />
        ) : (
          <HindiAdventure />
        )}
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex justify-center">
        <Logo tagline={APP_TAGLINE} />
      </header>

      <section className="rounded-[2rem] border border-border bg-surface px-6 py-8 text-center shadow-raised sm:px-10">
        <div className="flex flex-col items-center gap-5">
          <ChachaMascot mood="happy" className="h-48 w-48 sm:h-56 sm:w-56" />
          <SpeechBubble className="max-w-md text-left">
            Hello, explorer! I am GyaniChacha — your learning friend. What shall we explore today?
          </SpeechBubble>
          <h1 className="font-display text-4xl font-extrabold text-ink sm:text-5xl">
            GyaniChacha
          </h1>
          <p className="max-w-xl text-base leading-relaxed font-semibold text-ink-soft">
            {APP_TAGLINE} — learn step by step with stories, games and friendly checks. No timers,
            no losing points.
          </p>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setSubject("math")}
          aria-label={`${MATH_STRINGS.welcomeTitle}: ${MATH_TOPICS.map((t) => t.title).join(", ")}`}
          className="rounded-[2rem] border-2 border-border bg-surface px-6 py-6 text-left shadow-raised transition hover:-translate-y-0.5 hover:border-brand/60 focus-visible:shadow-focus focus-visible:outline-none"
        >
          <SubjectMascot subject="math" mood="happy" className="h-20 w-20" />
          <span className="font-display text-3xl font-extrabold text-ink">
            {MATH_STRINGS.welcomeTitle}
          </span>
          <span className="mt-1 block text-sm font-bold text-muted">
            {MATH_STRINGS.welcomeSubtitle}
          </span>
          <span className="mt-4 flex flex-wrap gap-2">
            {MATH_TOPICS.map((topic) => (
              <span
                key={topic.id}
                className="rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent-strong"
              >
                {topic.title}
              </span>
            ))}
          </span>
          <span className="mt-5 block font-display text-lg font-extrabold text-brand-strong">
            Start Mathematics →
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubject("english")}
          aria-label={`${ENGLISH_STRINGS.welcomeTitle}: ${ENGLISH_TOPICS.map((t) => t.title).join(", ")}`}
          className="rounded-[2rem] border-2 border-border bg-surface px-6 py-6 text-left shadow-raised transition hover:-translate-y-0.5 hover:border-brand/60 focus-visible:shadow-focus focus-visible:outline-none"
        >
          <SubjectMascot subject="english" mood="happy" className="h-20 w-20" />
          <span className="font-display text-3xl font-extrabold text-ink">
            {ENGLISH_STRINGS.welcomeTitle}
          </span>
          <span className="mt-1 block text-sm font-bold text-muted">
            {ENGLISH_STRINGS.welcomeSubtitle}
          </span>
          <span className="mt-4 flex flex-wrap gap-2">
            {ENGLISH_TOPICS.map((topic) => (
              <span
                key={topic.id}
                className="rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand-strong"
              >
                {topic.title}
              </span>
            ))}
          </span>
          <span className="mt-5 block font-display text-lg font-extrabold text-brand-strong">
            Start English →
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubject("evs")}
          aria-label={`${EVS_STRINGS.welcomeTitle}: ${EVS_TOPICS.map((t) => t.title).join(", ")}`}
          className="rounded-[2rem] border-2 border-border bg-surface px-6 py-6 text-left shadow-raised transition hover:-translate-y-0.5 hover:border-brand/60 focus-visible:shadow-focus focus-visible:outline-none"
        >
          <SubjectMascot subject="evs" mood="happy" className="h-20 w-20" />
          <span className="font-display text-3xl font-extrabold text-ink">
            {EVS_STRINGS.welcomeTitle}
          </span>
          <span className="mt-1 block text-sm font-bold text-muted">
            {EVS_STRINGS.welcomeSubtitle}
          </span>
          <span className="mt-4 flex flex-wrap gap-2">
            {EVS_TOPICS.map((topic) => (
              <span
                key={topic.id}
                className="rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent-strong"
              >
                {topic.title}
              </span>
            ))}
          </span>
          <span className="mt-5 block font-display text-lg font-extrabold text-brand-strong">
            Start EVS →
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubject("hindi")}
          aria-label={`${HINDI_STRINGS.welcomeTitle}: ${HINDI_TOPICS.map((t) => t.title).join(", ")}`}
          className="rounded-[2rem] border-2 border-border bg-surface px-6 py-6 text-left shadow-raised transition hover:-translate-y-0.5 hover:border-brand/60 focus-visible:shadow-focus focus-visible:outline-none"
        >
          <SubjectMascot subject="hindi" mood="happy" className="h-20 w-20" />
          <span className="font-display text-3xl font-extrabold text-ink">
            {HINDI_STRINGS.welcomeTitle}
          </span>
          <span className="mt-1 block text-sm font-bold text-muted">
            {HINDI_STRINGS.welcomeSubtitle}
          </span>
          <span className="mt-4 flex flex-wrap gap-2">
            {HINDI_TOPICS.map((topic) => (
              <span
                key={topic.id}
                className="rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand-strong"
              >
                {topic.title}
              </span>
            ))}
          </span>
          <span className="mt-5 block font-display text-lg font-extrabold text-brand-strong">
            हिंदी शुरू करो →
          </span>
        </button>
      </div>
    </main>
  );
}
