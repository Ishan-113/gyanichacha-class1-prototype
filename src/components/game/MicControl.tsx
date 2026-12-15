"use client";

import { MATH_STRINGS } from "@/features/math/strings";
import type { SpeechErrorKind } from "@/lib/speech/useSpeechRecognition";
import { cn } from "@/lib/utils";

interface MicControlProps {
  /** `null` = still checking support. */
  readonly isSupported: boolean | null;
  readonly isListening: boolean;
  readonly transcript: string;
  readonly interimTranscript: string;
  readonly errorKind: SpeechErrorKind | null;
  readonly lastErrorCode: string | null;
  readonly disabled: boolean;
  readonly onStart: () => void;
  readonly onStop: () => void;
}

function errorMessage(kind: SpeechErrorKind): string {
  switch (kind) {
    case "permission":
      return MATH_STRINGS.voicePermission;
    case "no-speech":
      return MATH_STRINGS.voiceNoSpeech;
    case "cancelled":
      return MATH_STRINGS.voiceCancelled;
    case "network":
      return MATH_STRINGS.voiceNetwork;
    case "device":
      return MATH_STRINGS.voiceDevice;
    default:
      return MATH_STRINGS.voiceUnknown;
  }
}

function MicGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true" focusable="false">
      <rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" />
      <path
        d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MicControl({
  isSupported,
  isListening,
  transcript,
  interimTranscript,
  errorKind,
  lastErrorCode,
  disabled,
  onStart,
  onStop,
}: MicControlProps) {
  if (isSupported === false) {
    return (
      <div
        role="note"
        className="flex items-center gap-3 rounded-3xl border-2 border-dashed border-border bg-surface-muted px-5 py-4 text-left"
      >
        <svg viewBox="0 0 24 24" className="size-8 shrink-0 text-muted" aria-hidden="true" focusable="false">
          <rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M4 4l16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <p className="font-display text-base font-bold text-ink-soft">
          {MATH_STRINGS.voiceUnsupported}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center" aria-hidden={!isListening}>
        {isListening ? (
          <>
            <span className="listening-ring" />
            <span className="listening-ring listening-ring-delay-1" />
            <span className="listening-ring listening-ring-delay-2" />
          </>
        ) : null}
        <button
          type="button"
          disabled={disabled || isSupported === null}
          onClick={() => (isListening ? onStop() : onStart())}
          aria-pressed={isListening}
          aria-label={isListening ? MATH_STRINGS.stopListening : MATH_STRINGS.tapToTalk}
          className={cn(
            "relative z-10 flex size-20 items-center justify-center rounded-full text-white shadow-raised transition focus-visible:shadow-focus focus-visible:outline-none sm:size-24",
            isListening
              ? "bg-danger hover:bg-danger/90"
              : "bg-brand hover:-translate-y-0.5 hover:bg-brand-strong",
            disabled && "cursor-not-allowed opacity-60 hover:translate-y-0",
          )}
        >
          {isListening ? (
            <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true" focusable="false">
              <rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor" />
            </svg>
          ) : (
            <MicGlyph />
          )}
        </button>
      </div>

      <p className="text-center font-display text-base font-bold text-ink" aria-live="polite">
        {isListening ? MATH_STRINGS.listening : MATH_STRINGS.tapToTalk}
        <span className="mt-0.5 block text-sm font-semibold text-muted">
          {isListening ? MATH_STRINGS.listeningHint : MATH_STRINGS.tapPrompt}
        </span>
        {isSupported === null ? (
          <span className="mt-1 block text-sm font-semibold text-muted">{MATH_STRINGS.voiceChecking}</span>
        ) : null}
      </p>

      <div aria-live="polite" className="min-h-7 text-center">
        {interimTranscript && !transcript ? (
          <p className="font-display text-base font-semibold text-muted italic">“{interimTranscript}”</p>
        ) : transcript ? (
          <p className="font-display text-base font-bold text-brand-strong">
            {MATH_STRINGS.youSaid} “{transcript}”
          </p>
        ) : errorKind && !disabled ? (
          <div role="alert" className="max-w-md">
            <p className="font-display text-base font-bold text-warning">
              {errorMessage(errorKind)}
            </p>
            {lastErrorCode ? (
              <p className="mt-0.5 text-xs font-semibold text-muted">
                {MATH_STRINGS.voiceErrorCode(lastErrorCode)}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
