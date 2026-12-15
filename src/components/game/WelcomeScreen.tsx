import type { ReactNode } from "react";
import { ChachaMascot } from "@/components/character/ChachaMascot";
import { SpeechBubble } from "@/components/character/SpeechBubble";
import { MATH_STRINGS } from "@/features/math/strings";

export function WelcomeScreen({
  onStart,
  companionMascot,
}: {
  readonly onStart: () => void;
  readonly companionMascot?: ReactNode;
}) {
  return (
    <section
      aria-labelledby="welcome-title"
      className="animate-rise overflow-hidden rounded-[2rem] border border-border bg-surface shadow-raised"
    >
      <div className="grid gap-6 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div className="flex flex-col items-center justify-center gap-5 text-center lg:items-start lg:text-left">
          <div className="flex w-full max-w-sm flex-col items-center gap-2">
            <div className="flex items-end justify-center gap-3">
              <ChachaMascot mood="happy" className="h-52 w-52 shrink-0 sm:h-64 sm:w-64" />
              {companionMascot}
            </div>
            <SpeechBubble className="w-full text-left">{MATH_STRINGS.welcomeLine}</SpeechBubble>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-6 text-center lg:text-left">
          <div>
            <p className="font-display text-sm font-extrabold tracking-[0.18em] text-brand uppercase">
              {MATH_STRINGS.welcomeSubtitle}
            </p>
            <h1
              id="welcome-title"
              className="mt-2 font-display text-4xl leading-tight font-extrabold text-ink sm:text-5xl"
            >
              {MATH_STRINGS.welcomeTitle}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-lg leading-relaxed text-ink-soft lg:mx-0">
              {MATH_STRINGS.welcomeBody}
            </p>
          </div>

          <ul className="space-y-3 text-left" aria-label={MATH_STRINGS.howToTitle}>
            <li className="flex items-center gap-3 rounded-2xl bg-surface-muted px-4 py-3">
              <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-brand shadow-card">
                <svg viewBox="0 0 24 24" className="size-6" focusable="false">
                  <rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" />
                  <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </span>
              <span className="font-display text-base font-bold text-ink">{MATH_STRINGS.howToSpeak}</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-surface-muted px-4 py-3">
              <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-brand shadow-card">
                <svg viewBox="0 0 24 24" className="size-6" focusable="false">
                  <path d="M9 11.5V5a1.8 1.8 0 0 1 3.6 0v5V4a1.8 1.8 0 0 1 3.6 0v6V5a1.8 1.8 0 0 1 3.6 0v7c0 5-3.2 8.5-7.5 8.5S6 18 5 14l-1.2-3.6c-.4-1.3 1-2.4 2.1-1.6L9 11.5z" fill="currentColor" opacity="0.9" />
                </svg>
              </span>
              <span className="font-display text-base font-bold text-ink">{MATH_STRINGS.howToTap}</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-surface-muted px-4 py-3">
              <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface shadow-card">
                <svg viewBox="0 0 24 24" className="size-6" focusable="false">
                  <path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.5l-5.9 3.2 1.3-6.6L2.5 9.5l6.6-.8z" fill="#FFB340" stroke="#D98A00" strokeWidth="1.2" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="font-display text-base font-bold text-ink">{MATH_STRINGS.howToEarn}</span>
            </li>
          </ul>

          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-16 items-center justify-center gap-3 self-center rounded-full bg-accent px-10 font-display text-xl font-extrabold text-on-accent shadow-raised transition hover:-translate-y-0.5 hover:bg-accent focus-visible:shadow-focus focus-visible:outline-none lg:self-start"
          >
            <span aria-hidden="true">▶</span>
            {MATH_STRINGS.startButton}
          </button>
        </div>
      </div>
    </section>
  );
}
