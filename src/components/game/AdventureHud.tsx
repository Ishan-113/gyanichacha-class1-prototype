"use client";

import { Logo } from "@/components/brand/logo";
import { APP_TAGLINE } from "@/config";
import { MATH_STRINGS } from "@/features/math/strings";
import { cn } from "@/lib/utils";

function StarGlyph({ filled }: { readonly filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-5", filled ? "text-accent-strong" : "text-border-strong")}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.5l-5.9 3.2 1.3-6.6L2.5 9.5l6.6-.8z"
        fill={filled ? "#FFB340" : "#E7DFD2"}
        stroke={filled ? "#D98A00" : "currentColor"}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface AdventureHudProps {
  readonly xp: number;
  readonly starsEarnedCount: number;
  readonly starsTotal: number;
  readonly muted: boolean;
  readonly showRestart: boolean;
  readonly onToggleMute: () => void;
  readonly onRestart: () => void;
  readonly onExit?: () => void;
  readonly exitLabel?: string;
}

export function AdventureHud({
  xp,
  starsEarnedCount,
  starsTotal,
  muted,
  showRestart,
  onToggleMute,
  onRestart,
  onExit,
  exitLabel = "Back",
}: AdventureHudProps) {
  return (
    <header className="flex flex-wrap items-center gap-3 rounded-[1.75rem] border border-border bg-surface/90 px-4 py-3 shadow-card backdrop-blur sm:px-6">
      <Logo tagline={APP_TAGLINE} className="mr-auto" />

      <div
        className="flex items-center gap-1.5 rounded-full bg-accent-soft py-2 pr-4 pl-3"
        aria-label={`${MATH_STRINGS.xpLabel}: ${xp}`}
      >
        <svg viewBox="0 0 24 24" className="size-5 text-accent-strong" aria-hidden="true" focusable="false">
          <path d="M13 2L4.5 13.5H11L9.5 22 19 9.5h-6.5z" fill="#FFB340" stroke="#D98A00" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
        <span className="font-display text-base font-extrabold text-ink">
          {xp} {MATH_STRINGS.xpLabel}
        </span>
      </div>

      <div
        className="flex items-center gap-1 rounded-full bg-brand-soft px-3 py-2"
        aria-label={`${MATH_STRINGS.starsLabel}: ${starsEarnedCount} of ${starsTotal}`}
      >
        {Array.from({ length: starsTotal }, (_, index) => (
          <StarGlyph key={index} filled={index < starsEarnedCount} />
        ))}
      </div>

      <button
        type="button"
        onClick={onToggleMute}
        aria-pressed={!muted}
        aria-label={muted ? MATH_STRINGS.soundOff : MATH_STRINGS.soundOn}
        className="flex min-h-12 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-display text-sm font-bold text-ink transition hover:border-brand/40 focus-visible:shadow-focus focus-visible:outline-none"
      >
        {muted ? (
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path d="M16 8.5c1.2 1 1.2 6 0 7M18.5 6c2 1.8 2 10.2 0 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        )}
        <span className="hidden sm:inline">{muted ? MATH_STRINGS.soundOff : MATH_STRINGS.soundOn}</span>
      </button>

      {showRestart ? (
        <button
          type="button"
          onClick={onRestart}
          aria-label={MATH_STRINGS.restartAriaLabel}
          className="flex min-h-12 items-center gap-2 rounded-full bg-brand px-4 py-2 font-display text-sm font-bold text-white shadow-card transition hover:bg-brand-strong focus-visible:shadow-focus focus-visible:outline-none"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false">
            <path d="M4 5v6h6M20 19v-6h-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 12a8 8 0 0 0-14.9-3L4 11M4 12a8 8 0 0 0 14.9 3l1.1-2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="hidden sm:inline">{MATH_STRINGS.restartButton}</span>
        </button>
      ) : null}
      {onExit ? (
        <button type="button" onClick={onExit} className="flex min-h-12 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-display text-sm font-bold text-ink shadow-card transition hover:border-brand/40 focus-visible:shadow-focus focus-visible:outline-none">
          <span aria-hidden="true">←</span><span className="hidden sm:inline">{exitLabel}</span>
        </button>
      ) : null}
    </header>
  );
}
