export type ClassValue = string | false | null | undefined;

/** Minimal class-name combiner. Keeps the foundation free of extra dependencies. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}

/** Formats a set of grades for display, collapsing a contiguous range. */
export function formatGradeRange(grades: readonly number[]): string {
  if (grades.length === 0) {
    return "No classes";
  }

  const sorted = [...grades].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  if (min === undefined || max === undefined) {
    return "No classes";
  }

  return min === max ? `Class ${min}` : `Classes ${min}–${max}`;
}
