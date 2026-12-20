import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ENGLISH_ACTIVITIES } from "../src/features/english/activities.ts";
import { EVS_ACTIVITIES } from "../src/features/evs/activities.ts";
import { HINDI_ACTIVITIES } from "../src/features/hindi/activities.ts";
import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";
import { nextPatternShape } from "../src/features/math/operations.ts";
import type { LearningActivity } from "../src/types/game.ts";

const ALL_ACTIVITIES: readonly LearningActivity[] = [
  ...MATH_ACTIVITIES,
  ...ENGLISH_ACTIVITIES,
  ...EVS_ACTIVITIES,
  ...HINDI_ACTIVITIES,
];

describe("interactive upgrade mechanics", () => {
  it("new mechanics are present across subjects", () => {
    const types = ALL_ACTIVITIES.map((a) => a.visual.type);
    const count = (type: string) => types.filter((t) => t === type).length;
    assert.ok(count("memory-match") >= 1);
    assert.ok(count("find-scene") >= 2);
    assert.ok(count("experiment") >= 3);
    assert.ok(count("ten-frame") >= 2);
    assert.ok(count("pattern") >= 1);
  });

  it("memory-match, find-scene, experiment and ten-frame data are consistent", () => {
    for (const activity of ALL_ACTIVITIES) {
      const visual = activity.visual;
      switch (visual.type) {
        case "memory-match": {
          assert.equal(activity.correctAnswer, "matched", activity.id);
          const kinds = visual.items.map((item) => item.kind);
          for (const kind of new Set(kinds)) {
            assert.equal(kinds.filter((k) => k === kind).length, 2, `${activity.id}:${kind}`);
          }
          break;
        }
        case "find-scene": {
          assert.equal(activity.correctAnswer, activity.id === "math-counting-check" ? String(visual.targetIds.length) : "found", activity.id);
          assert.ok(visual.targetIds.length >= 1, activity.id);
          const ids = new Set(visual.items.map((item) => item.id));
          for (const targetId of visual.targetIds) assert.ok(ids.has(targetId), activity.id);
          break;
        }
        case "experiment": {
          const correctItem = visual.items.find((item) => item.id === visual.correctId);
          assert.ok(correctItem, activity.id);
          assert.equal(
            correctItem.label.toLowerCase(),
            activity.correctAnswer.toLowerCase(),
            activity.id,
          );
          for (const item of visual.items) {
            assert.ok(item.result.length > 0, `${activity.id}:${item.id} needs a visible result`);
          }
          break;
        }
        case "ten-frame":
          assert.ok(visual.target >= 1 && visual.target <= 10, activity.id);
          assert.equal(Number(activity.correctAnswer), visual.target, activity.id);
          break;
        case "pattern": {
          const expected = nextPatternShape(visual.sequence);
          assert.ok(expected, `${activity.id}: pattern must repeat`);
          assert.equal(activity.correctAnswer, expected, activity.id);
          assert.equal(new Set(visual.choices).size, visual.choices.length, activity.id);
          assert.ok(visual.choices.includes(expected), activity.id);
          assert.equal(
            activity.options.filter((option) => option === expected).length,
            1,
            activity.id,
          );
          break;
        }
        case "letter-forms":
          assert.ok(
            visual.forms.some((form) => form.text === activity.correctAnswer) ||
              activity.phase === "teach",
            activity.id,
          );
          break;
        default:
          break;
      }
    }
  });

  it("teaching stops use gated interactive visuals (build/match/sequence)", () => {
    const teachTypes = new Set<string>(
      ALL_ACTIVITIES.filter(
        (a) => a.phase === "teach" || a.phase === "explore",
      ).map((a) => a.visual.type),
    );
    for (const type of ["word-build", "sentence-build", "sequence-steps", "letter-match"]) {
      assert.ok(teachTypes.has(type), `teach should demonstrate via ${type}`);
    }
  });

  it("discovery teach stops are completion-gated in the shared shell", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "..");
    const shell = readFileSync(
      join(root, "src/components/game/ChoiceAdventure.tsx"),
      "utf8",
    );
    for (const type of ["story-scene", "picture-choice", "letter-choice"]) {
      assert.match(shell, new RegExp(`"${type}"`), type);
    }
    assert.match(shell, /onComplete=\{isTeachingStop \? handleTeachComplete : undefined\}/);
    // Discovery-based teach stops exist in the gated subjects.
    const discoveryTeach = ALL_ACTIVITIES.filter(
      (a) =>
        (a.phase === "teach" || a.phase === "explore") &&
        ["story-scene", "picture-choice", "letter-choice"].includes(a.visual.type),
    );
    assert.ok(discoveryTeach.length >= 10, `found ${discoveryTeach.length}`);
  });

  it("assessments are varied: picture-choice is no longer the default", () => {
    const assessStops = ALL_ACTIVITIES.filter((a) => a.phase === "assess");
    assert.ok(assessStops.length >= 30);
    const pictureChoice = assessStops.filter(
      (a) => a.visual.type === "picture-choice",
    ).length;
    const share = pictureChoice / assessStops.length;
    assert.ok(
      share <= 0.45,
      `picture-choice should be at most 45% of assessments, got ${(share * 100).toFixed(0)}%`,
    );
    const assessTypes = new Set(assessStops.map((a) => a.visual.type));
    assert.ok(assessTypes.size >= 6, `assessment mechanics: ${[...assessTypes].join(",")}`);
  });
});
