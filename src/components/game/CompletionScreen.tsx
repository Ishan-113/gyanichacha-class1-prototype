import type { ReactNode } from "react";
import { ChachaMascot } from "@/components/character/ChachaMascot";
import { SpeechBubble } from "@/components/character/SpeechBubble";
import { APP_TAGLINE } from "@/config";
import { MATH_STRINGS } from "@/features/math/strings";
import { cn } from "@/lib/utils";

interface CompletionScreenProps {
  readonly xp: number;
  readonly totalXp: number;
  readonly starsEarned: readonly boolean[];
  readonly onRestart: () => void;
  readonly title?: string;
  readonly body?: string;
  readonly companionMascot?: ReactNode;
}

const CONFETTI = [
  { left: "8%", delay: "0s", color: "#6C50CD" },
  { left: "18%", delay: "0.4s", color: "#FFB340" },
  { left: "30%", delay: "0.9s", color: "#E4572E" },
  { left: "62%", delay: "0.2s", color: "#2F7FB8" },
  { left: "74%", delay: "0.7s", color: "#58B368" },
  { left: "86%", delay: "1.1s", color: "#FFB340" },
  { left: "45%", delay: "1.4s", color: "#6C50CD" },
  { left: "92%", delay: "0.5s", color: "#E4572E" },
] as const;

export function CompletionScreen({ xp, totalXp, starsEarned, onRestart, title, body, companionMascot }: CompletionScreenProps) {
  const earnedCount = starsEarned.filter(Boolean).length;

  return (
    <section
      aria-labelledby="completion-title"
      className="animate-rise relative overflow-hidden rounded-[2rem] border border-border bg-surface px-6 py-10 text-center shadow-raised sm:px-10"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {CONFETTI.map((piece, index) => (
          <span
            key={index}
            className="confetti-piece"
            style={{
              left: piece.left,
              animationDelay: piece.delay,
              backgroundColor: piece.color,
            }}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center gap-5">
        <div className="flex items-end justify-center gap-2">
          <ChachaMascot mood="celebrating" className="h-56 w-56 sm:h-64 sm:w-64" />
          {companionMascot}
        </div>
        <SpeechBubble className="max-w-md text-left">
          {body ?? MATH_STRINGS.completionBody}
        </SpeechBubble>

        <h2 id="completion-title" className="font-display text-4xl font-extrabold text-ink sm:text-5xl">
          {title ?? MATH_STRINGS.completionTitle}
        </h2>

        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="rounded-3xl bg-brand-soft px-6 py-4">
            <p className="text-xs font-extrabold tracking-[0.16em] text-brand-strong uppercase">
              {MATH_STRINGS.completionStars}
            </p>
            <p className="mt-2 flex items-center justify-center gap-1.5" aria-label={`${earnedCount} of ${starsEarned.length}`}>
              {starsEarned.map((earned, index) => (
                <svg
                  key={index}
                  viewBox="0 0 24 24"
                  className={cn("size-9", earned ? "animate-pop" : "opacity-30")}
                  style={{ animationDelay: `${index * 0.18}s` }}
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.5l-5.9 3.2 1.3-6.6L2.5 9.5l6.6-.8z"
                    fill="#FFB340"
                    stroke="#D98A00"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
              ))}
            </p>
          </div>

          <div className="rounded-3xl bg-accent-soft px-6 py-4">
            <p className="text-xs font-extrabold tracking-[0.16em] text-accent-strong uppercase">
              {MATH_STRINGS.completionXp}
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold text-ink">
              {xp} <span className="text-lg text-muted">/ {totalXp}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-16 items-center justify-center gap-3 rounded-full bg-brand px-10 font-display text-xl font-extrabold text-white shadow-raised transition hover:-translate-y-0.5 hover:bg-brand-strong focus-visible:shadow-focus focus-visible:outline-none"
          >
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" focusable="false">
              <path d="M4 5v6h6M20 19v-6h-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M20 12a8 8 0 0 0-14.9-3L4 11M4 12a8 8 0 0 0 14.9 3l1.1-2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Play again
          </button>
        </div>

        <p className="text-sm font-semibold text-muted">{MATH_STRINGS.backHomeNote ?? APP_TAGLINE}</p>
      </div>
    </section>
  );
}
