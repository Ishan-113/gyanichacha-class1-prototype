"use client";

import { MATH_STRINGS } from "@/features/math/strings";
import { cn } from "@/lib/utils";

interface AnswerGridProps {
  readonly options: readonly string[];
  readonly correctAnswer: string;
  readonly selectedValue: string | null;
  readonly celebrating: boolean;
  readonly disabled: boolean;
  readonly onSelect: (value: string) => void;
}

/** Large tap targets — always available as the voice alternative. */
export function AnswerGrid({
  options,
  correctAnswer,
  selectedValue,
  celebrating,
  disabled,
  onSelect,
}: AnswerGridProps) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="sr-only">{MATH_STRINGS.chooseAnswer}</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" role="group" aria-label={MATH_STRINGS.chooseAnswer}>
        {options.map((value) => {
          const isCorrectPick = celebrating && value === correctAnswer;
          const isWrongPick = selectedValue === value && !celebrating;
          return (
            <button
              key={value}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(value)}
              aria-label={MATH_STRINGS.answerAriaLabel(value)}
              aria-pressed={selectedValue === value}
              className={cn(
                "flex min-h-16 items-center justify-center rounded-3xl border-2 font-display text-3xl font-extrabold shadow-card transition sm:min-h-20 sm:text-4xl",
                "focus-visible:shadow-focus focus-visible:outline-none",
                isCorrectPick
                  ? "animate-pop border-success bg-success text-white"
                  : isWrongPick
                    ? "border-warning bg-warning-soft text-ink"
                    : "border-border bg-surface text-ink hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand-soft",
                disabled && !isCorrectPick && "opacity-70",
              )}
            >
              {value}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
