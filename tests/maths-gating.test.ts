import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";
import {
  allGroupsComplete,
  bothGroupsComplete,
  countingComplete,
} from "../src/features/math/visualCompletion.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const GATED_VISUAL_TYPES = new Set([
  "count",
  "sequence",
  "compare",
  "groups",
  "join",
  "takeaway",
  "shapes",
]);

describe("Maths visual completion predicates", () => {
  it("counting completes only when every object is counted", () => {
    assert.equal(countingComplete(0, 4), false);
    assert.equal(countingComplete(3, 4), false);
    assert.equal(countingComplete(4, 4), true);
    assert.equal(countingComplete(5, 4), true);
    assert.equal(countingComplete(0, 0), false);
  });

  it("comparison/joining require every group to be counted", () => {
    assert.equal(bothGroupsComplete(true, false), false);
    assert.equal(bothGroupsComplete(true, true), true);
    assert.equal(allGroupsComplete([true, true, false]), false);
    assert.equal(allGroupsComplete([true, true, true]), true);
    assert.equal(allGroupsComplete([]), false);
  });

  it("incorrect or partial attempts do not complete (retry stays possible)", () => {
    // A child who counted 3 of 4 apples has not completed; counting the
    // last apple (retry/continue tapping) completes without penalty.
    assert.equal(countingComplete(3, 4), false);
    assert.equal(countingComplete(4, 4), true);
  });
});

describe("Maths teaching-stop gating coverage", () => {
  it("the eight teach/explore stops use completion-signalling visuals", () => {
    const teachingStops = MATH_ACTIVITIES.filter(
      (a) => a.phase === "teach" || a.phase === "explore",
    );
    assert.equal(teachingStops.length, 8);
    assert.deepEqual(
      teachingStops.map((a) => a.id),
      [
        "math-chacha-garden-count",
        "math-counting-garden",
        "math-number-bridge",
        "math-more-apples",
        "math-shapes-circles-squares",
        "math-little-orchard",
        "math-join-apples",
        "math-takeaway-apples",
      ],
    );
    for (const stop of teachingStops) {
      assert.ok(
        GATED_VISUAL_TYPES.has(stop.visual.type),
        `${stop.id} visual ${stop.visual.type} must emit completion`,
      );
      assert.ok((stop.teachSteps?.length ?? 0) >= 2, stop.id);
    }
  });

  it("MathAdventure wires onComplete into gating and disables Continue until done", () => {
    const mathsShell = readFileSync(
      join(root, "src/features/math/MathAdventure.tsx"),
      "utf8",
    );
    assert.match(mathsShell, /onComplete=\{isTeachingStop \? handleTeachComplete : undefined\}/);
    assert.match(mathsShell, /disabled=\{isLastTeachStep && exploreDoneId !== activity\.id\}/);
    assert.match(mathsShell, /Finish the activity on the screen to continue\./);
    // Subject mascot appears in practice/assessment, Chacha while teaching.
    assert.match(mathsShell, /subject="math"/);
  });

  it("ChoiceAdventure gating for other subjects remains intact", () => {
    const shell = readFileSync(
      join(root, "src/components/game/ChoiceAdventure.tsx"),
      "utf8",
    );
    assert.match(shell, /COMPLETION_VISUAL_TYPES/);
    assert.match(shell, /disabled=\{isLastTeachStep && !exploreComplete\}/);
    assert.match(shell, /subject=\{subject\}/);
  });
});

describe("reduced motion", () => {
  it("global CSS disables animations under prefers-reduced-motion", () => {
    const css = readFileSync(join(root, "src/app/globals.css"), "utf8");
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  });
});
