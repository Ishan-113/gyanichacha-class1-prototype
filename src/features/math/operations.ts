import type {
  ActivityVisualJoin,
  ActivityVisualPattern,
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

/**
 * Next shape in a repeating pattern such as circle, square, circle, square.
 * A pattern only counts when a smaller repeating unit explains every shown
 * unit; otherwise there is no safe prediction and `null` is returned.
 */
export function nextPatternShape(
  sequence: readonly ShapeKind[],
): ShapeKind | null {
  if (sequence.length < 2) return null;
  // A unit can be shorter than the shown run (e.g. circle, square, circle).
  for (let period = 1; period < sequence.length; period += 1) {
    let repeats = true;
    for (let index = 0; index < sequence.length; index += 1) {
      if (sequence[index] !== sequence[index % period]) {
        repeats = false;
        break;
      }
    }
    if (repeats) return sequence[sequence.length % period] ?? null;
  }
  return null;
}

export function answerForPatternVisual(
  visual: Pick<ActivityVisualPattern, "sequence">,
): ShapeKind | null {
  return nextPatternShape(visual.sequence);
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
