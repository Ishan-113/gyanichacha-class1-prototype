import type {
  ActivityVisualJoin,
  ActivityVisualShapes,
  ActivityVisualTakeAway,
  ShapeKind,
} from "@/types/game";

/**
 * Pure answer logic for the completion-sprint visuals. Answers stay
 * numeric so the existing tap + voice evaluation is unchanged.
 */

export function countTargetShapes(
  shapes: readonly ShapeKind[],
  targets: readonly ShapeKind[],
): number {
  const targetSet = new Set(targets);
  return shapes.filter((shape) => targetSet.has(shape)).length;
}

export function answerForShapesVisual(
  visual: Pick<ActivityVisualShapes, "shapes" | "targets">,
): number {
  return countTargetShapes(visual.shapes, visual.targets);
}

export function joinTotal(
  firstCount: number,
  secondCount: number,
): number | null {
  if (!isValidCount(firstCount) || !isValidCount(secondCount)) return null;
  return firstCount + secondCount;
}

export function answerForJoinVisual(
  visual: Pick<ActivityVisualJoin, "firstCount" | "secondCount">,
): number | null {
  return joinTotal(visual.firstCount, visual.secondCount);
}

export function remainingAfterTakeaway(
  startCount: number,
  takeCount: number,
): number | null {
  if (!isValidCount(startCount) || !isValidCount(takeCount)) return null;
  if (takeCount > startCount) return null;
  return startCount - takeCount;
}

export function answerForTakeAwayVisual(
  visual: Pick<ActivityVisualTakeAway, "startCount" | "takeCount">,
): number | null {
  return remainingAfterTakeaway(visual.startCount, visual.takeCount);
}

function isValidCount(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}
