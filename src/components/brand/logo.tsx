import { APP_NAME } from "@/config";
import { cn } from "@/lib/utils";

export function BrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("size-10", className)}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="18" fill="var(--color-brand)" />
      <path
        d="M32 16.5l2.6 7.1 7.4 2.6-7.4 2.6L32 36l-2.6-7.2-7.4-2.6 7.4-2.6z"
        fill="var(--color-accent)"
      />
      <path
        d="M14 27.5c6-3.2 12.4-3.2 18 .6v20.4c-5.6-3.6-12-3.6-18-.6z"
        fill="var(--color-canvas)"
      />
      <path d="M50 27.5c-6-3.2-12.4-3.2-18 .6v20.4c5.6-3.6 12-3.6 18-.6z" fill="#fff" />
      <path
        d="M32 29.2v19.3"
        stroke="var(--color-brand-strong)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

export interface LogoProps {
  readonly className?: string;
  readonly compact?: boolean;
  readonly tagline?: string;
}

/**
 * Provisional wordmark lockup. The brand name itself is never translated;
 * the tagline can be localized by the caller.
 */
export function Logo({ className, compact = false, tagline }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandIcon className={compact ? "size-9" : "size-10"} />
      {compact ? null : (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-ink sm:text-[1.35rem]">
            {APP_NAME}
          </span>
          {tagline ? (
            <span className="mt-1 hidden text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted md:block">
              {tagline}
            </span>
          ) : null}
        </span>
      )}
    </span>
  );
}
