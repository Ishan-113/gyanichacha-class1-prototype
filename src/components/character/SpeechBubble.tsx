import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The guide's spoken line, presented as a friendly speech bubble. */
export function SpeechBubble({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      className={cn(
        "relative rounded-3xl border-2 border-border bg-surface px-5 py-4 shadow-card",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -bottom-2 left-10 size-5 rotate-45 border-r-2 border-b-2 border-border bg-surface"
      />
      <p className="relative font-display text-lg leading-snug font-bold text-ink sm:text-xl">
        {children}
      </p>
    </div>
  );
}
