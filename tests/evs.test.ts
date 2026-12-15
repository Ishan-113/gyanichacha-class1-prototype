import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EVS_ACTIVITIES } from "../src/features/evs/activities.ts";
import { EVS_TOPICS } from "../src/features/evs/topics.ts";
import { isCorrectLearningAnswer } from "../src/lib/game/answerEvaluation.ts";

describe("EVS answer evaluation", () => {
  it("judges EVS word answers and still handles phrases", () => {
    assert.equal(isCorrectLearningAnswer("doctor", "doctor"), true);
    assert.equal(isCorrectLearningAnswer("It is the ear!", "ear"), true);
    assert.equal(isCorrectLearningAnswer("wash hands", "wash hands"), true);
    assert.equal(isCorrectLearningAnswer("teacher", "doctor"), false);
  });

  it("still judges numeric (Maths) and letter (English) answers", () => {
    assert.equal(isCorrectLearningAnswer("six", "6"), true);
    assert.equal(isCorrectLearningAnswer("bee", "b"), true);
  });
});

describe("EVS content integrity", () => {
  it("has 27 stops in 9 contiguous topics with valid options", () => {
    assert.equal(EVS_ACTIVITIES.length, 27);
    const ids = EVS_ACTIVITIES.map((a) => a.id);
    assert.equal(new Set(ids).size, ids.length);

    const seenInOrder: string[] = [];
    for (const activity of EVS_ACTIVITIES) {
      assert.equal(activity.subject, "EVS", activity.id);
      if (seenInOrder[seenInOrder.length - 1] !== activity.topicId) {
        seenInOrder.push(activity.topicId ?? "");
      }
      assert.equal(new Set(activity.options).size, activity.options.length, activity.id);
      assert.equal(
        activity.options.filter((option) => option === activity.correctAnswer).length,
        1,
        activity.id,
      );
    }
    assert.deepEqual(
      seenInOrder,
      EVS_TOPICS.map((topic) => topic.id),
    );
  });

  it("every topic teaches (interactively) before it assesses", () => {
    for (const topic of EVS_TOPICS) {
      const stops = EVS_ACTIVITIES.filter((a) => a.topicId === topic.id);
      assert.ok(stops.length >= 3, topic.id);
      assert.equal(stops[0]?.phase, "teach", `${topic.id} starts with teaching`);
      const teachIndex = stops.findIndex((a) => a.phase === "teach");
      const assessIndex = stops.findIndex((a) => a.phase === "assess");
      assert.ok(assessIndex > teachIndex, `${topic.id} assesses after teaching`);
    }
    for (const activity of EVS_ACTIVITIES) {
      if (activity.phase === "teach" || activity.phase === "explore") {
        assert.ok((activity.teachSteps?.length ?? 0) >= 2, activity.id);
      }
      if (activity.phase === "assess") {
        assert.ok(
          activity.hintLine.startsWith("Take your time"),
          `${activity.id} assess hint must encourage, not give strategy`,
        );
      }
    }
  });

  it("every EVS visual agrees with its correct answer", () => {
    for (const activity of EVS_ACTIVITIES) {
      const visual = activity.visual;
      const correct = activity.correctAnswer.toLowerCase();
      switch (visual.type) {
        case "story-scene":
          assert.ok(visual.items.length >= 3, activity.id);
          for (const item of visual.items) {
            assert.ok(item.fact && item.fact.length > 0, `${activity.id}:${item.id} needs a discovery fact`);
          }
          break;
        case "picture-choice":
          assert.equal(
            visual.items.filter((item) => item.label.toLowerCase() === correct).length,
            1,
            activity.id,
          );
          break;
        case "picture-match":
          assert.equal(activity.correctAnswer, "matched", activity.id);
          assert.equal(new Set(visual.pairs.map((p) => p.left.id)).size, visual.pairs.length, activity.id);
          assert.equal(new Set(visual.pairs.map((p) => p.right.id)).size, visual.pairs.length, activity.id);
          break;
        case "sorting-bins": {
          assert.equal(activity.correctAnswer, "sorted", activity.id);
          const binIds = new Set(visual.bins.map((bin) => bin.id));
          assert.equal(binIds.size, visual.bins.length, activity.id);
          for (const item of visual.items) assert.ok(binIds.has(item.binId), `${activity.id}:${item.id}`);
          for (const bin of visual.bins) {
            assert.ok(visual.items.some((item) => item.binId === bin.id), `${activity.id}: bin ${bin.id} unused`);
          }
          break;
        }
        case "sequence-steps":
          assert.equal(activity.correctAnswer, "completed", activity.id);
          assert.deepEqual(
            [...visual.tiles.map((tile) => tile.id)].sort(),
            [...visual.steps.map((step) => step.id)].sort(),
            activity.id,
          );
          assert.equal(new Set(visual.steps.map((s) => s.id)).size, visual.steps.length, activity.id);
          break;
        case "collect-set": {
          const requiredLabels = visual.items
            .filter((item) => visual.requiredIds.includes(item.id))
            .map((item) => item.label)
            .sort((a, b) => a.localeCompare(b));
          assert.ok(requiredLabels.length >= 1, activity.id);
          assert.equal(
            activity.correctAnswer,
            requiredLabels.join(","),
            activity.id,
          );
          break;
        }
        case "experiment": {
          const correctItem = visual.items.find((item) => item.id === visual.correctId);
          assert.ok(correctItem, activity.id);
          assert.equal(correctItem.label.toLowerCase(), correct, activity.id);
          break;
        }
        case "find-scene":
          assert.equal(activity.correctAnswer, "found", activity.id);
          assert.ok(visual.targetIds.length >= 1, activity.id);
          break;
        default:
          assert.fail(`${activity.id} has unexpected visual ${visual.type}`);
      }
    }
  });

  it("covers the designed mechanic in every topic", () => {
    const visualTypesByTopic = new Map<string, Set<string>>();
    for (const activity of EVS_ACTIVITIES) {
      const set = visualTypesByTopic.get(activity.topicId ?? "") ?? new Set<string>();
      set.add(activity.visual.type);
      visualTypesByTopic.set(activity.topicId ?? "", set);
    }
    // Senses: match; Home: sorting; Plants: sequence; Animals: match;
    // Weather: sorting; Food: collect; Helpers: story-scene;
    // Neighbourhood: sequence; Environment: sorting.
    assert.ok(visualTypesByTopic.get("body-senses")?.has("picture-match"));
    assert.ok(visualTypesByTopic.get("family-home")?.has("sorting-bins"));
    assert.ok(visualTypesByTopic.get("plants")?.has("sequence-steps"));
    assert.ok(visualTypesByTopic.get("animals")?.has("picture-match"));
    assert.ok(visualTypesByTopic.get("weather")?.has("sorting-bins"));
    assert.ok(visualTypesByTopic.get("food-health")?.has("collect-set"));
    assert.ok(visualTypesByTopic.get("neighbourhood")?.has("sequence-steps"));
    assert.ok(visualTypesByTopic.get("environment")?.has("sorting-bins"));
  });
});
