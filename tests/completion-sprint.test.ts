import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";
import { answerForCompareVisual } from "../src/features/math/comparison.ts";
import {
  answerForJoinVisual,
  answerForShapesVisual,
  answerForTakeAwayVisual,
  countTargetShapes,
  joinTotal,
  remainingAfterTakeaway,
} from "../src/features/math/operations.ts";
import { isCorrectNumberAnswer } from "../src/lib/speech/normalizeAnswer.ts";
import { MATH_TOPICS } from "../src/features/math/topics.ts";
import type { ShapeKind } from "../src/types/game.ts";

const SHAPE_KINDS: readonly ShapeKind[] = ["circle", "square", "triangle", "rectangle"];

describe("shapes logic", () => {
  it("counts only target shapes, by looking at the arrangement", () => {
    const shapes: ShapeKind[] = ["circle", "square", "triangle", "circle"];
    assert.equal(countTargetShapes(shapes, ["circle"]), 2);
    assert.equal(countTargetShapes(shapes, ["circle", "square"]), 3);
    assert.equal(countTargetShapes(shapes, ["rectangle"]), 0);
    assert.equal(countTargetShapes([], ["circle"]), 0);
  });
});

describe("addition and subtraction logic", () => {
  it("joinTotal adds both groups and rejects invalid counts", () => {
    assert.equal(joinTotal(3, 2), 5);
    assert.equal(joinTotal(4, 5), 9);
    assert.equal(joinTotal(0, 0), 0);
    assert.equal(joinTotal(-1, 2), null);
    assert.equal(joinTotal(1.5, 2), null);
  });

  it("remainingAfterTakeaway subtracts and rejects taking too many", () => {
    assert.equal(remainingAfterTakeaway(6, 2), 4);
    assert.equal(remainingAfterTakeaway(9, 4), 5);
    assert.equal(remainingAfterTakeaway(5, 5), 0);
    assert.equal(remainingAfterTakeaway(3, 4), null);
    assert.equal(remainingAfterTakeaway(3, -1), null);
  });
});

describe("voice answers for sprint lessons", () => {
  it("accepts the new spoken answers", () => {
    assert.equal(isCorrectNumberAnswer("nine", 9), true);
    assert.equal(isCorrectNumberAnswer("ten", 10), true);
    assert.equal(isCorrectNumberAnswer("five", 5), true);
    assert.equal(isCorrectNumberAnswer("eight", 5), false);
  });
});

describe("all-stops data integrity", () => {
  it("journey has 22 stops, unique ids, original 16 ids preserved", () => {
    assert.equal(MATH_ACTIVITIES.length, 22);
    const ids = MATH_ACTIVITIES.map((activity) => activity.id);
    assert.equal(new Set(ids).size, ids.length);
    const original16 = [
      "math-chacha-garden-count",
      "math-counting-garden",
      "math-number-bridge",
      "math-more-apples",
      "math-fewer-stickers",
      "math-same-apples",
      "math-little-orchard",
      "math-shapes-circles-squares",
      "math-shapes-triangles-rectangles",
      "math-join-apples",
      "math-join-stickers",
      "math-takeaway-apples",
      "math-takeaway-stickers",
      "math-revision-count10",
      "math-check-takeaway",
      "math-check-shapes",
    ];
    for (const id of original16) assert.ok(ids.includes(id), id);
    // Numbered stops run Stop 1..Stop 20 in journey order; checks last.
    MATH_ACTIVITIES.slice(0, 20).forEach((activity, index) => {
      assert.equal(activity.stopLabel, `Stop ${index + 1}`, activity.id);
    });
    assert.equal(MATH_ACTIVITIES[20]?.stopLabel, "Check 1");
    assert.equal(MATH_ACTIVITIES[21]?.stopLabel, "Check 2");
  });

  it("every topic teaches before it assesses, with teach steps", () => {
    const topicIds = MATH_TOPICS.map((topic) => topic.id);
    // Topics appear contiguously, in roadmap order.
    const seenInOrder: string[] = [];
    for (const activity of MATH_ACTIVITIES) {
      assert.ok(activity.topicId && topicIds.includes(activity.topicId), activity.id);
      assert.ok(activity.phase, activity.id);
      if (seenInOrder[seenInOrder.length - 1] !== activity.topicId) {
        seenInOrder.push(activity.topicId);
      }
    }
    assert.deepEqual(seenInOrder, topicIds);

    for (const topicId of topicIds) {
      const stops = MATH_ACTIVITIES.filter((a) => a.topicId === topicId);
      const teachIndex = stops.findIndex((a) => a.phase === "teach");
      const assessIndex = stops.findIndex((a) => a.phase === "assess");
      if (topicId === "revision") continue;
      assert.ok(teachIndex >= 0, `${topicId} must teach first`);
      assert.equal(teachIndex, 0, `${topicId} starts with teaching`);
      assert.ok(assessIndex > teachIndex, `${topicId} assesses only after teaching`);
    }

    for (const activity of MATH_ACTIVITIES) {
      if (activity.phase === "teach" || activity.phase === "explore") {
        assert.ok((activity.teachSteps?.length ?? 0) >= 2, activity.id);
      }
      if (activity.phase === "assess") {
        assert.ok(
          activity.hintLine.startsWith("Take your time"),
          `${activity.id} assess hint should encourage, not give strategy`,
        );
      }
    }
  });

  it("every option set is unique with exactly one correct answer", () => {
    for (const activity of MATH_ACTIVITIES) {
      assert.equal(new Set(activity.options).size, activity.options.length, activity.id);
      assert.equal(
        activity.options.filter((option) => option === activity.correctAnswer).length,
        1,
        activity.id,
      );
    }
  });

  it("every visual kind agrees with its correct answer", () => {
    for (const activity of MATH_ACTIVITIES) {
      const visual = activity.visual;
      switch (visual.type) {
        case "count":
          assert.equal(visual.count, Number(activity.correctAnswer), activity.id);
          break;
        case "sequence": {
          const hiddenAt = visual.sequence.indexOf(null);
          const previous = visual.sequence[hiddenAt - 1];
          assert.equal(
            previous !== undefined && previous !== null ? previous + 1 : null,
            Number(activity.correctAnswer),
            activity.id,
          );
          break;
        }
        case "groups":
          assert.equal(visual.groups * visual.perGroup, Number(activity.correctAnswer), activity.id);
          break;
        case "compare":
          assert.equal(answerForCompareVisual(visual), Number(activity.correctAnswer), activity.id);
          break;
        case "shapes":
          assert.ok(visual.shapes.length > 0, activity.id);
          assert.ok(visual.targets.length > 0, activity.id);
          assert.equal(answerForShapesVisual(visual), Number(activity.correctAnswer), activity.id);
          break;
        case "join":
          assert.equal(answerForJoinVisual(visual), Number(activity.correctAnswer), activity.id);
          assert.ok(visual.firstCount >= 1 && visual.secondCount >= 1, activity.id);
          assert.ok(Number(activity.correctAnswer) <= 10, activity.id);
          break;
        case "takeaway":
          assert.equal(answerForTakeAwayVisual(visual), Number(activity.correctAnswer), activity.id);
          assert.ok(visual.takeCount >= 1, activity.id);
          assert.ok(visual.startCount <= 10, activity.id);
          break;
        case "ten-frame":
          assert.equal(visual.target, Number(activity.correctAnswer), activity.id);
          break;
        case "find-scene":
          assert.equal(activity.correctAnswer, activity.id === "math-counting-check" ? String(visual.targetIds.length) : "found", activity.id);
          assert.ok(visual.targetIds.length >= 1, activity.id);
          break;
      }
    }
  });

  it("sprint coverage: all shapes targeted, sums/differences within 10, checks last", () => {
    const targetedShapes = new Set<ShapeKind>();
    for (const activity of MATH_ACTIVITIES) {
      if (activity.visual.type === "shapes") {
        for (const target of activity.visual.targets) targetedShapes.add(target);
      }
    }
    assert.deepEqual([...targetedShapes].sort(), [...SHAPE_KINDS].sort());

    const joinActivities = MATH_ACTIVITIES.filter((a) => a.visual.type === "join");
    assert.ok(joinActivities.length >= 2);
    assert.ok(joinActivities.some((a) => Number(a.correctAnswer) > 5));

    const takeActivities = MATH_ACTIVITIES.filter((a) => a.visual.type === "takeaway");
    assert.ok(takeActivities.length >= 2);

    const ids = MATH_ACTIVITIES.map((a) => a.id);
    assert.ok(ids.indexOf("math-revision-count10") > ids.indexOf("math-little-orchard"));
    assert.equal(ids[ids.length - 2], "math-check-takeaway");
    assert.equal(ids[ids.length - 1], "math-check-shapes");
  });
});
