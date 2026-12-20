import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { HINDI_ACTIVITIES } from "../src/features/hindi/activities.ts";
import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";

const source = (path: string) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Hindi revision accepts the picture whose Hindi name begins with ब", () => {
  const stop = HINDI_ACTIVITIES.find(({ id }) => id === "hi-punaravritti-mixed")!;
  assert.equal(stop.correctAnswer, "बिल्ली");
  assert.equal(stop.visual.type, "picture-choice");
  if (stop.visual.type === "picture-choice") {
    assert.deepEqual(stop.visual.items.filter(({ label }) => label.startsWith("ब")).map(({ label }) => label), ["बिल्ली"]);
  }
});

test("the matra test uses a fresh example without saying the answer first", () => {
  const stop = HINDI_ACTIVITIES.find(({ id }) => id === "hi-matra-check")!;
  assert.equal(stop.correctAnswer, "दि");
  assert.match(stop.questionText, /दिन/);
  for (const line of [stop.introLine, stop.questionText, stop.questionSpoken, stop.hintLine]) {
    assert.doesNotMatch(line, /[“"']दि[”"']|दि[.…]\s*न|दि से/);
  }
  assert.match(source("src/components/game/ChoiceAdventure.tsx"), /onSpeakForm=\{/);
});

test("the orchard teaches joining, not multiplication", () => {
  const stop = MATH_ACTIVITIES.find(({ id }) => id === "math-little-orchard")!;
  assert.equal(stop.visual.type, "join");
  if (stop.visual.type === "join") {
    assert.equal(stop.visual.firstCount + stop.visual.secondCount, Number(stop.correctAnswer));
  }
  assert.match(source("src/features/math/ActivityVisuals.tsx"), /Put together/);
});

test("arithmetic checks ask for the result and submit the child's count only on Check", () => {
  for (const id of ["math-addition-check", "math-subtraction-check"]) {
    const stop = MATH_ACTIVITIES.find((a) => a.id === id)!;
    for (const line of [stop.introLine, stop.questionText, stop.questionSpoken, stop.hintLine]) {
      assert.doesNotMatch(line, id.includes("addition") ? /\b(six|6)\b/i : /\b(four|4)\b/i);
    }
  }
  const visual = source("src/features/math/ActivityVisuals.tsx").split("function TenFrame(")[1]?.split("function CountRow(")[0] ?? "";
  assert.match(visual, /onClick=\{\(\) => onChoice\?\.\(String\(count\)\)\}/);
  assert.doesNotMatch(visual, /visual\.target/);
  assert.match(source("src/features/math/MathAdventure.tsx"), /activity.visual.type !== "ten-frame"/);
});

test("the child can pick a subject up front and Start lesson goes straight to play", () => {
  const home = source("src/features/home/HomeScreen.tsx");
  assert.match(home, /Pick a subject/);
  assert.doesNotMatch(home, /Let's Learn|Let&apos;s Learn|Stars earned/);
  const shell = source("src/features/subject/SubjectHome.tsx");
  assert.doesNotMatch(shell, /<LessonIntro/);
  assert.match(shell, /window.scrollTo\(0, 0\)/);
});

test("English sound work uses real words, not added vowel sounds", () => {
  const content = source("src/features/english/activities.ts");
  assert.doesNotMatch(content, /\b(buh|kuh)\b/i);
  const check = content.split('id: "en-phonics-check",')[1]?.split("\n  },")[0] ?? "";
  assert.match(check, /starts like soap/i);
  assert.match(check, /type: "picture-choice"/);
});

test("EVS weather invites real observation and checks what the child would do", () => {
  const content = source("src/features/evs/activities.ts");
  const teach = content.split('id: "evs-weather-introduce",')[1]?.split("\n  },")[0] ?? "";
  assert.match(teach, /look out a window/i);
  const check = content.split('id: "evs-weather-check",')[1]?.split("\n  },")[0] ?? "";
  assert.match(check, /What will help you stay dry/);
  assert.match(check, /correctAnswer: "umbrella"/);
});
