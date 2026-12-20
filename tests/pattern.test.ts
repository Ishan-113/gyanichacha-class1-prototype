import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";
import {
  answerForPatternVisual,
  nextPatternShape,
} from "../src/features/math/operations.ts";
import { isCorrectLearningAnswer } from "../src/lib/game/answerEvaluation.ts";

describe("shape pattern completion logic", () => {
  it("finds the next shape from the repeating unit", () => {
    assert.equal(nextPatternShape(["circle", "square", "circle", "square"]), "circle");
    assert.equal(nextPatternShape(["circle", "square", "circle"]), "square");
    assert.equal(
      nextPatternShape(["triangle", "circle", "square", "triangle", "circle", "square"]),
      "triangle",
    );
    assert.equal(nextPatternShape(["circle", "circle", "circle"]), "circle");
  });

  it("returns null when there is no reliable repeating unit", () => {
    assert.equal(nextPatternShape([]), null);
    assert.equal(nextPatternShape(["circle"]), null);
    assert.equal(nextPatternShape(["circle", "square", "triangle"]), null);
    assert.equal(nextPatternShape(["circle", "square", "square", "triangle"]), null);
  });

  it("derives the answer from a pattern visual", () => {
    assert.equal(
      answerForPatternVisual({
        sequence: ["circle", "square", "circle", "square"],
      }),
      "circle",
    );
  });
});

describe("Maths pattern assessment content", () => {
  it("includes a repeating pattern check with valid choices", () => {
    const patternStops = MATH_ACTIVITIES.filter((a) => a.visual.type === "pattern");
    assert.ok(patternStops.length >= 1);
    for (const activity of patternStops) {
      const visual = activity.visual;
      assert.equal(visual.type, "pattern");
      if (visual.type !== "pattern") continue;
      const expected = answerForPatternVisual(visual);
      assert.ok(expected, activity.id);
      assert.equal(activity.correctAnswer, expected, activity.id);
      assert.equal(new Set(visual.choices).size, visual.choices.length, activity.id);
      assert.ok(visual.choices.includes(expected), activity.id);
      assert.equal(new Set(activity.options).size, activity.options.length, activity.id);
      assert.equal(
        activity.options.filter((option) => option === expected).length,
        1,
        activity.id,
      );
      assert.equal(isCorrectLearningAnswer(activity.correctAnswer, activity.correctAnswer), true);
      assert.equal(isCorrectLearningAnswer("blue elephant", activity.correctAnswer), false);
    }
  });

  it("keeps the pattern check in the Shapes and Patterns topic after teaching", () => {
    const stops = MATH_ACTIVITIES.filter((a) => a.topicId === "shapes");
    const teachIndex = stops.findIndex((a) => a.phase === "teach");
    const patternIndex = stops.findIndex((a) => a.visual.type === "pattern");
    assert.ok(teachIndex >= 0);
    assert.ok(patternIndex > teachIndex);
    const pattern = stops[patternIndex];
    assert.ok(pattern);
    assert.equal(pattern.phase, "assess");
    assert.ok(pattern.hintLine.startsWith("Take your time"), pattern.id);
    assert.ok((pattern.teachSteps?.length ?? 0) === 0);
  });
});
