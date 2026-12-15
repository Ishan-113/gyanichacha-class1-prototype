import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HINDI_ACTIVITIES } from "../src/features/hindi/activities.ts";
import { HINDI_SPEECH_LANG, HINDI_TOPICS } from "../src/features/hindi/topics.ts";
import {
  isCorrectLearningAnswer,
  isCorrectTextAnswer,
  normalizeTextAnswer,
} from "../src/lib/game/answerEvaluation.ts";
import { pickPreferredVoice } from "../src/lib/speech/speak.ts";

function graphemesOf(text: string): string[] {
  const segmenter = new Intl.Segmenter("hi", { granularity: "grapheme" });
  return [...segmenter.segment(text)].map((part) => part.segment);
}

describe("Devanagari normalisation", () => {
  it("preserves matras, conjuncts and Devanagari letters", () => {
    assert.equal(normalizeTextAnswer("किताब!"), "किताब");
    assert.equal(normalizeTextAnswer("कि"), "कि");
    assert.equal(normalizeTextAnswer("क्षत्रिय"), "क्षत्रिय");
    assert.equal(normalizeTextAnswer("  यह   एक बिल्ली है। "), "यह एक बिल्ली है");
  });
});

describe("Hindi text and letter evaluation", () => {
  it("judges Hindi words and phrases", () => {
    assert.equal(isCorrectTextAnswer("बिल्ली!", "बिल्ली"), true);
    assert.equal(isCorrectTextAnswer("यह बिल्ली है", "बिल्ली"), true);
    assert.equal(isCorrectTextAnswer("वह एक कुत्ता है", "वह एक कुत्ता है"), true);
    assert.equal(isCorrectTextAnswer("कुत्ता", "बिल्ली"), false);
  });

  it("judges spoken Hindi letter names for Devanagari letters", () => {
    assert.equal(isCorrectTextAnswer("ka", "क"), true);
    assert.equal(isCorrectTextAnswer("kha", "ख"), true);
    assert.equal(isCorrectTextAnswer("क", "क"), true);
    assert.equal(isCorrectTextAnswer("ka", "ख"), false);
  });

  it("does not break numeric or English letter evaluation", () => {
    assert.equal(isCorrectLearningAnswer("four", "4"), true);
    assert.equal(isCorrectLearningAnswer("bee", "b"), true);
    assert.equal(isCorrectLearningAnswer("cat", "cat"), true);
  });
});

describe("Hindi narration configuration", () => {
  it("uses hi-IN for the Hindi subject, isolated from en-IN defaults", () => {
    assert.equal(HINDI_SPEECH_LANG, "hi-IN");
    const voices = [{ lang: "en-US" }, { lang: "hi-IN" }, { lang: "en-IN" }];
    assert.equal(pickPreferredVoice(voices, "hi-IN")?.lang, "hi-IN");
    assert.equal(pickPreferredVoice(voices, "en-IN")?.lang, "en-IN");
    assert.equal(pickPreferredVoice(voices, "hi")?.lang, "hi-IN");
    assert.equal(pickPreferredVoice([{ lang: "en-US" }], "hi-IN"), undefined);
  });
});

describe("Hindi content integrity", () => {
  it("has 29 stops in 10 contiguous topics with valid options", () => {
    assert.equal(HINDI_ACTIVITIES.length, 29);
    const ids = HINDI_ACTIVITIES.map((a) => a.id);
    assert.equal(new Set(ids).size, ids.length);

    const seenInOrder: string[] = [];
    for (const activity of HINDI_ACTIVITIES) {
      assert.equal(activity.subject, "Hindi", activity.id);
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
      HINDI_TOPICS.map((topic) => topic.id),
    );
  });

  it("every topic teaches before it assesses", () => {
    for (const topic of HINDI_TOPICS) {
      const stops = HINDI_ACTIVITIES.filter((a) => a.topicId === topic.id);
      assert.ok(stops.length >= 2, topic.id);
      if (topic.id === "punaravritti") {
        assert.equal(stops[0]?.phase, "revision", topic.id);
      } else {
        assert.equal(stops[0]?.phase, "teach", `${topic.id} starts with teaching`);
      }
      const teachIndex = stops.findIndex((a) => a.phase === "teach");
      const assessIndex = stops.findIndex((a) => a.phase === "assess");
      if (topic.id !== "punaravritti") {
        assert.ok(assessIndex > teachIndex, `${topic.id} assesses after teaching`);
      }
    }
    for (const activity of HINDI_ACTIVITIES) {
      if (activity.phase === "teach" || activity.phase === "explore") {
        assert.ok((activity.teachSteps?.length ?? 0) >= 2, activity.id);
      }
      if (activity.phase === "assess") {
        assert.ok(
          activity.hintLine.startsWith("समय लो"),
          `${activity.id} assess hint must encourage in Hindi`,
        );
      }
    }
  });

  it("teaches the foundation vowels and consonant train", () => {
    const swarTeach = HINDI_ACTIVITIES.find((a) => a.id === "hi-swar-introduce");
    assert.ok(swarTeach?.visual.type === "letter-choice");
    if (swarTeach?.visual.type === "letter-choice") {
      for (const vowel of ["अ", "आ", "इ", "ई", "उ"]) {
        assert.ok(swarTeach.visual.letters.includes(vowel), vowel);
      }
    }
    const train = HINDI_ACTIVITIES.find((a) => a.id === "hi-vyanjan-introduce");
    assert.ok(train?.visual.type === "sentence-build");
    if (train?.visual.type === "sentence-build") {
      assert.deepEqual(train.visual.targetWords, ["क", "ख", "ग", "घ"]);
    }
  });

  it("every Hindi visual agrees with its correct answer", () => {
    for (const activity of HINDI_ACTIVITIES) {
      const visual = activity.visual;
      const correct = activity.correctAnswer;
      switch (visual.type) {
        case "picture-choice":
          assert.equal(
            visual.items.filter((item) => item.label === correct).length,
            1,
            activity.id,
          );
          break;
        case "letter-choice":
          assert.equal(
            visual.letters.filter((letter) => letter === correct).length,
            1,
            activity.id,
          );
          break;
        case "letter-match":
          assert.equal(activity.correctAnswer, "matched", activity.id);
          for (const pair of visual.pairs) {
            assert.equal(graphemesOf(pair.lower)[0], pair.upper, activity.id);
          }
          break;
        case "letter-forms":
          assert.ok(visual.forms.length >= 3, activity.id);
          // The base form itself is always among the choices; assessment
          // sets may include other aksharas as distractors.
          assert.ok(
            visual.forms.some((form) => form.text === visual.base),
            `${activity.id}: forms must include base ${visual.base}`,
          );
          for (const form of visual.forms) {
            assert.ok(form.label.length > 0, activity.id);
          }
          if (activity.phase === "teach") {
            for (const form of visual.forms) {
              assert.ok(
                graphemesOf(form.text).some((g) => g.includes(visual.base)),
                `${activity.id}: teach form ${form.text} must contain base ${visual.base}`,
              );
            }
          }
          break;
        case "word-build":
          assert.equal(activity.correctAnswer, visual.targetWord, activity.id);
          assert.deepEqual(
            [...visual.tiles].sort(),
            graphemesOf(visual.targetWord),
            activity.id,
          );
          break;
        case "sentence-build":
          assert.equal(activity.correctAnswer, visual.targetWords.join(" "), activity.id);
          assert.deepEqual(
            [...visual.words].sort(),
            [...visual.targetWords].sort(),
            activity.id,
          );
          break;
        case "story-scene":
          assert.ok(visual.items.length >= 3, activity.id);
          for (const item of visual.items) {
            assert.ok(item.fact && item.fact.length > 0, `${activity.id}:${item.id}`);
          }
          break;
        case "find-scene":
          assert.equal(activity.correctAnswer, "found", activity.id);
          assert.ok(visual.targetIds.length >= 1, activity.id);
          break;
        default:
          assert.fail(`${activity.id} has unexpected visual ${visual.type}`);
      }
    }
  });
});
