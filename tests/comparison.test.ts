import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";
import {
  answerForCompareVisual,
  comparisonAnswer,
} from "../src/features/math/comparison.ts";
import {
  isCorrectNumberAnswer,
  parseLastNumberAnswer,
} from "../src/lib/speech/normalizeAnswer.ts";

describe("comparison logic", () => {
  it("more returns the larger count, whichever side it is on", () => {
    assert.equal(comparisonAnswer("more", 3, 6), 6);
    assert.equal(comparisonAnswer("more", 7, 4), 7);
    assert.equal(comparisonAnswer("more", 5, 5), 5);
  });

  it("fewer returns the smaller count, whichever side it is on", () => {
    assert.equal(comparisonAnswer("fewer", 3, 6), 3);
    assert.equal(comparisonAnswer("fewer", 7, 4), 4);
    assert.equal(comparisonAnswer("fewer", 5, 5), 5);
  });

  it("same returns the shared count only when equal", () => {
    assert.equal(comparisonAnswer("same", 5, 5), 5);
    assert.equal(comparisonAnswer("same", 0, 0), 0);
    assert.equal(comparisonAnswer("same", 5, 4), null);
  });

  it("rejects invalid counts", () => {
    assert.equal(comparisonAnswer("more", -1, 3), null);
    assert.equal(comparisonAnswer("fewer", 2.5, 3), null);
  });
});

describe("voice answer normalization for comparison lessons", () => {
  it("accepts digits and number words", () => {
    assert.equal(isCorrectNumberAnswer("six", 6), true);
    assert.equal(isCorrectNumberAnswer("Four!", 4), true);
    assert.equal(isCorrectNumberAnswer("8", 8), true);
    assert.equal(isCorrectNumberAnswer("seven", 8), false);
  });

  it("uses the last number when a child counts aloud", () => {
    assert.equal(parseLastNumberAnswer("one, two, three, four"), 4);
    assert.equal(parseLastNumberAnswer("three... five!"), 5);
  });
});

describe("activity data integrity (all lessons, incl. previous)", () => {
  it("every activity has unique options with exactly one correct answer", () => {
    for (const activity of MATH_ACTIVITIES) {
      const unique = new Set(activity.options);
      assert.equal(unique.size, activity.options.length, activity.id);
      assert.equal(
        activity.options.filter((option) => option === activity.correctAnswer).length,
        1,
        activity.id,
      );
    }
  });

  it("count visuals match their correct answers", () => {
    for (const activity of MATH_ACTIVITIES) {
      if (activity.visual.type === "count") {
        assert.equal(activity.visual.count, Number(activity.correctAnswer), activity.id);
      }
    }
  });

  it("sequence visuals hide exactly the correct answer", () => {
    for (const activity of MATH_ACTIVITIES) {
      if (activity.visual.type === "sequence") {
        const hiddenAt = activity.visual.sequence.indexOf(null);
        assert.notEqual(hiddenAt, -1, activity.id);
        const previous = activity.visual.sequence[hiddenAt - 1];
        assert.equal(previous !== undefined && previous !== null ? previous + 1 : null,
          Number(activity.correctAnswer), activity.id);
      }
    }
  });

  it("groups visuals multiply to their correct answers", () => {
    for (const activity of MATH_ACTIVITIES) {
      if (activity.visual.type === "groups") {
        assert.equal(
          activity.visual.groups * activity.visual.perGroup,
          Number(activity.correctAnswer),
          activity.id,
        );
      }
    }
  });

  it("comparisonUnit covers more, fewer, same and answers match the logic", () => {
    const compareActivities = MATH_ACTIVITIES.filter(
      (activity) => activity.visual.type === "compare",
    );
    assert.deepEqual(
      compareActivities.map(
        (activity) => (activity.visual.type === "compare" ? activity.visual.mode : null),
      ),
      ["more", "fewer", "same"],
    );
    for (const activity of compareActivities) {
      if (activity.visual.type !== "compare") continue;
      assert.equal(
        answerForCompareVisual(activity.visual),
        Number(activity.correctAnswer),
        activity.id,
      );
      assert.ok(activity.visual.leftCount >= 0 && activity.visual.rightCount >= 0);
    }
  });
});
