import type { ActivityVisualCompare, ComparisonMode } from "@/types/game";

/**
 * Comparison answers stay numeric (the larger count for "more", the
 * smaller for "fewer", the shared count for "same") so the existing
 * tap + voice number evaluation keeps working unchanged. The child
 * still has to count both groups and compare the two totals first.
 */
export function comparisonAnswer(
  mode: ComparisonMode,
  leftCount: number,
  rightCount: number,
): number | null {
  if (!isValidCount(leftCount) || !isValidCount(rightCount)) return null;
  if (mode === "more") return Math.max(leftCount, rightCount);
  if (mode === "fewer") return Math.min(leftCount, rightCount);
  return leftCount === rightCount ? leftCount : null;
}

export function answerForCompareVisual(
  visual: Pick<ActivityVisualCompare, "mode" | "leftCount" | "rightCount">,
): number | null {
  return comparisonAnswer(visual.mode, visual.leftCount, visual.rightCount);
}

function isValidCount(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}
