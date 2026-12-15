import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ENGLISH_ACTIVITIES } from "../src/features/english/activities.ts";
import { ENGLISH_TOPICS } from "../src/features/english/topics.ts";
import {
  isCorrectLearningAnswer,
  isCorrectTextAnswer,
  normalizeTextAnswer,
} from "../src/lib/game/answerEvaluation.ts";

describe("text answer evaluation", () => {
  it("matches words case- and punctuation-insensitively", () => {
    assert.equal(isCorrectTextAnswer("Cat!", "cat"), true);
    assert.equal(isCorrectTextAnswer("  ball  ", "ball"), true);
    assert.equal(isCorrectTextAnswer("dog", "cat"), false);
  });

  it("finds the answer inside a child's spoken phrase", () => {
    assert.equal(isCorrectTextAnswer("it is a cat", "cat"), true);
    assert.equal(isCorrectTextAnswer("the cat runs", "The cat runs"), true);
    assert.equal(isCorrectTextAnswer("cat runs fast", "The cat runs"), false);
  });

  it("accepts spoken letter names for single letters", () => {
    assert.equal(isCorrectTextAnswer("bee", "b"), true);
    assert.equal(isCorrectTextAnswer("it is g", "g"), true);
    assert.equal(isCorrectTextAnswer("cee", "b"), false);
  });

  it("numeric answers still use number-word judging", () => {
    assert.equal(isCorrectLearningAnswer("four", "4"), true);
    assert.equal(isCorrectLearningAnswer("one two three nine", "9"), true);
    assert.equal(isCorrectLearningAnswer("cat", "cat"), true);
    assert.equal(normalizeTextAnswer("  Hello,   WORLD! "), "hello world");
  });
});

describe("English content integrity", () => {
  it("has 26 stops in 9 contiguous topics, unique ids, valid options", () => {
    assert.equal(ENGLISH_ACTIVITIES.length, 26);
    const ids = ENGLISH_ACTIVITIES.map((a) => a.id);
    assert.equal(new Set(ids).size, ids.length);

    const seenInOrder: string[] = [];
    for (const activity of ENGLISH_ACTIVITIES) {
      assert.equal(activity.subject, "English", activity.id);
      if (seenInOrder[seenInOrder.length - 1] !== activity.topicId) {
        seenInOrder.push(activity.topicId ?? "");
      }
      assert.equal(
        new Set(activity.options).size,
        activity.options.length,
        activity.id,
      );
      assert.equal(
        activity.options.filter((option) => option === activity.correctAnswer).length,
        1,
        activity.id,
      );
    }
    assert.deepEqual(
      seenInOrder,
      ENGLISH_TOPICS.map((topic) => topic.id),
    );
  });

  it("every topic teaches before it assesses, with real teaching steps", () => {
    for (const topic of ENGLISH_TOPICS) {
      const stops = ENGLISH_ACTIVITIES.filter((a) => a.topicId === topic.id);
      assert.ok(stops.length >= 2, topic.id);
      const teachIndex = stops.findIndex((a) => a.phase === "teach");
      const assessIndex = stops.findIndex((a) => a.phase === "assess");
      if (topic.id === "english-revision") {
        assert.equal(stops[0]?.phase, "revision", topic.id);
      } else {
        assert.ok(teachIndex >= 0, `${topic.id} must teach`);
        assert.equal(teachIndex, 0, `${topic.id} starts with teaching`);
        assert.ok(assessIndex > teachIndex, `${topic.id} assesses after teaching`);
      }
    }
    for (const activity of ENGLISH_ACTIVITIES) {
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

  it("every English visual agrees with its correct answer", () => {
    for (const activity of ENGLISH_ACTIVITIES) {
      const visual = activity.visual;
      const correct = activity.correctAnswer.toLowerCase();
      switch (visual.type) {
        case "picture-choice": {
          const matches = visual.items.filter(
            (item) => item.label.toLowerCase() === correct,
          );
          assert.equal(matches.length, 1, activity.id);
          assert.ok(visual.items.length >= 3, activity.id);
          break;
        }
        case "letter-choice":
          assert.equal(
            visual.letters.filter((letter) => letter.toLowerCase() === correct).length,
            1,
            activity.id,
          );
          break;
        case "letter-match":
          for (const pair of visual.pairs) {
            assert.equal(pair.lower, pair.upper.toLowerCase(), activity.id);
          }
          break;
        case "word-build":
          assert.equal(activity.correctAnswer, visual.targetWord, activity.id);
          assert.equal(
            [...visual.tiles].sort().join(""),
            [...visual.targetWord].sort().join(""),
            activity.id,
          );
          break;
        case "sentence-build":
          assert.equal(activity.correctAnswer, visual.targetWords.join(" "), activity.id);
          assert.equal(
            [...visual.words].sort().join(" "),
            [...visual.targetWords].sort().join(" "),
            activity.id,
          );
          break;
        case "story-scene":
          assert.ok(visual.items.length >= 3, activity.id);
          break;
        case "memory-match":
          assert.equal(activity.correctAnswer, "matched", activity.id);
          break;
        case "find-scene":
          assert.equal(activity.correctAnswer, "found", activity.id);
          assert.ok(visual.targetIds.length >= 1, activity.id);
          break;
        case "experiment": {
          const correctItem = visual.items.find((item) => item.id === visual.correctId);
          assert.ok(correctItem, activity.id);
          assert.equal(correctItem.label.toLowerCase(), correct, activity.id);
          break;
        }
        default:
          assert.fail(`${activity.id} has non-English visual ${visual.type}`);
      }
    }
  });
});
