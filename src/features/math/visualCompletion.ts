/**
 * Pure completion predicates for Maths teach/explore visuals.
 * A teaching stop may only finish once its manipulation is actually
 * complete (all objects counted, both groups counted, every joined
 * part counted) — see ActivityVisuals wiring and MathAdventure gating.
 */

export function countingComplete(counted: number, total: number): boolean {
  return total > 0 && counted >= total;
}

export function bothGroupsComplete(leftDone: boolean, rightDone: boolean): boolean {
  return leftDone && rightDone;
}

export function allGroupsComplete(flags: readonly boolean[]): boolean {
  return flags.length > 0 && flags.every(Boolean);
}
