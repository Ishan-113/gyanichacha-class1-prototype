import assert from "node:assert/strict";
import { test } from "node:test";
import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";
import { ENGLISH_ACTIVITIES } from "../src/features/english/activities.ts";
import { HINDI_ACTIVITIES } from "../src/features/hindi/activities.ts";
import { EVS_ACTIVITIES } from "../src/features/evs/activities.ts";
import { readFileSync } from "node:fs";

test("Maths narration reads a complete sentence and names the answer control", () => {
  assert.match(MATH_ACTIVITIES.find(a => a.id === "math-fewer-stickers")!.questionSpoken, /tap the number/i);
});
test("tile-only English and Hindi activities do not promise voice answers", () => {
  for (const a of [...ENGLISH_ACTIVITIES, ...HINDI_ACTIVITIES]) {
    if (!a.teachSteps && ["word-build", "sentence-build", "letter-choice"].includes(a.visual.type)) {
      assert.doesNotMatch(a.questionSpoken, /or say|या (?:नाम|शब्द|वाक्य) बोलो/, a.id);
    }
  }
});
test("Hindi narration says a matra's name rather than speaking a bare combining sign", () => {
  const a = HINDI_ACTIVITIES.find(a => a.id === "hi-matra-introduce")!;
  assert.match(a.teachSteps![1]!, /छोटी इ की मात्रा/);
  assert.doesNotMatch(a.teachSteps![1]!, /\s[ाि]\s/);
});
test("EVS narration identifies body parts with natural phrasing", () => {
  const a = EVS_ACTIVITIES.find(a => a.id === "evs-senses-introduce")!;
  assert.match(a.teachSteps![1]!, /Our eyes/);
  assert.match(a.teachSteps![1]!, /Our tongue/);
});
test("Hindi retry and listening lines use the subject's language", () => {
  const shell = readFileSync(new URL("../src/features/subject/SubjectHome.tsx", import.meta.url), "utf8");
  assert.match(shell, /retryLine: "[\u0900-\u097F]/);
  assert.match(shell, /listeningLine: "[\u0900-\u097F]/);
});
