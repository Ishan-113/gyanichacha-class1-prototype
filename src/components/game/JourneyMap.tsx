import type { LearningActivity } from "@/types/game";
import { cn } from "@/lib/utils";

interface JourneyMapProps {
  readonly activities: readonly LearningActivity[];
  readonly currentIndex: number;
  readonly completed: readonly boolean[];
  readonly isComplete: boolean;
}

/** Visual adventure trail: the lesson stops the child travels between. */
export function JourneyMap({ activities, currentIndex, completed, isComplete }: JourneyMapProps) {
  return (
    <nav aria-label="Adventure journey" className="rounded-[1.75rem] border border-border bg-surface/80 px-4 py-4 shadow-card sm:px-8">
        <ol className="relative flex items-start justify-between overflow-x-auto pb-1">
        <span
          aria-hidden="true"
          className="absolute top-7 right-[16%] left-[16%] border-t-4 border-dashed border-border-strong"
        />
        {activities.map((activity, index) => {
          const done = completed[index] ?? false;
          const isCurrent = !isComplete && index === currentIndex;
          return (
            <li key={activity.id}               className="relative z-10 flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-24 lg:w-32">
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex size-14 items-center justify-center rounded-full border-4 font-display text-xl font-extrabold shadow-card sm:size-16",
                  done && "border-success bg-success text-white",
                  isCurrent && "animate-pop border-brand bg-brand text-white",
                  !done && !isCurrent && "border-border bg-surface-muted text-muted",
                )}
              >
                {done ? (
                  <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true" focusable="false">
                    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  index + 1
                )}
                <span className="sr-only">
                  {done ? `${activity.title}, completed` : isCurrent ? `${activity.title}, you are here` : activity.title}
                </span>
              </span>
              <span className="leading-tight">
                <span className="block text-[0.7rem] font-bold tracking-[0.12em] text-muted uppercase">
                  {activity.stopLabel}
                </span>
                <span
                  className={cn(
                    "block font-display text-sm font-bold sm:text-base",
                    isCurrent ? "text-brand-strong" : "text-ink-soft",
                  )}
                >
                  {activity.locationName}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
