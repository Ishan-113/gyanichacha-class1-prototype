"use client";

import type { ReactNode } from "react";

export function ChildNav({
  onHome,
  onBack,
  rightSlot,
  title,
  subtitle,
}: {
  onHome: () => void;
  onBack?: () => void;
  rightSlot?: ReactNode;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-[1.75rem] border border-border bg-surface/90 px-4 py-3 shadow-card backdrop-blur">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onHome}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-4 py-2 font-display text-sm font-extrabold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-brand-strong focus-visible:shadow-focus focus-visible:outline-none"
          aria-label="Go to Home"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false">
            <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1Z" fill="currentColor" />
          </svg>
          Home
        </button>
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-display text-sm font-extrabold text-ink shadow-card transition hover:border-brand/40 focus-visible:shadow-focus focus-visible:outline-none"
            aria-label="Go back"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false">
              <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </button>
        ) : null}
      </div>
      {(title || subtitle) ? (
        <div className="min-w-0 flex-1">
          {title ? <p className="truncate font-display text-lg font-extrabold text-ink">{title}</p> : null}
          {subtitle ? <p className="truncate text-sm font-semibold text-muted">{subtitle}</p> : null}
        </div>
      ) : <div className="flex-1" />}
      {rightSlot ? <div className="flex items-center gap-2">{rightSlot}</div> : null}
    </div>
  );
}
