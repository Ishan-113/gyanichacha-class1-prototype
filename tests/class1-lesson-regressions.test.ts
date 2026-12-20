
import assert from "node:assert/strict";
import { test } from "node:test";
import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";
import { ENGLISH_ACTIVITIES } from "../src/features/english/activities.ts";
import { HINDI_ACTIVITIES } from "../src/features/hindi/activities.ts";
import { EVS_ACTIVITIES } from "../src/features/evs/activities.ts";
import { pickPreferredVoice, speakText } from "../src/lib/speech/speak.ts";

const all = [...MATH_ACTIVITIES, ...ENGLISH_ACTIVITIES, ...HINDI_ACTIVITIES, ...EVS_ACTIVITIES];
test("counting check asks the learner for the number, not an internal completion token", () => {
  const a = MATH_ACTIVITIES.find(a => a.id === "math-counting-check")!;
  assert.equal(a.visual.type, "find-scene");
  if (a.visual.type !== "find-scene") return;
  assert.equal(a.correctAnswer, String(a.visual.targetIds.length));
  assert.ok(a.options.every(option => /^\d+$/.test(option)));
  assert.doesNotMatch(a.introLine + a.questionSpoken + a.hintLine, /\b(six|6)\b/i);
});

test("counting lesson enables touching at the first explicit touch instruction", () => {
  const a = MATH_ACTIVITIES.find(a => a.id === "math-chacha-garden-count")!;
  assert.equal(a.interactionStartsAtStep, 1);
  assert.match(a.teachSteps![1]!, /tap each apple/i);
});

test("teacher narration prefers a natural same-locale voice without switching languages", () => {
  const voices = [{ lang: "en-IN", name: "Basic" }, { lang: "en-IN", name: "Microsoft Neerja Online (Natural)" }, { lang: "hi-IN", name: "Microsoft Swara Online (Natural)" }];
  assert.equal(pickPreferredVoice(voices, "en-IN")?.name, voices[1]!.name);
  assert.equal(pickPreferredVoice(voices, "hi-IN")?.name, voices[2]!.name);
  assert.equal(pickPreferredVoice(voices.slice(0, 2), "hi-IN"), undefined);
});

test("all subject activities have non-empty spoken prompts and unique stable identifiers", () => {
  assert.equal(new Set(all.map(a => a.id)).size, all.length);
  for (const a of all) {
    assert.ok(a.questionSpoken.trim().length > 0, a.id);
    assert.ok(a.questionText.trim().length > 0, a.id);
    if (a.phase === "teach" || a.phase === "explore") assert.ok(a.teachSteps?.every(line => line.trim()), a.id);
    if (a.interactionStartsAtStep !== undefined) {
      assert.ok(a.teachSteps && a.interactionStartsAtStep >= 0 && a.interactionStartsAtStep < a.teachSteps.length, a.id);
    }
  }
});

test("handwashing check does not dictate the sequence before the child tries", () => {
  const a = EVS_ACTIVITIES.find(a => a.id === "evs-food-check")!;
  assert.doesNotMatch(a.questionSpoken, /wet hands, soap/i);
  assert.doesNotMatch(a.hintLine, /then soap, then rub/i);
});

test("every teaching stop explicitly marks when its first activity becomes tappable", () => {
  for (const a of all.filter(x => x.phase === "teach" || x.phase === "explore")) {
    assert.ok(a.interactionStartsAtStep !== undefined, a.id);
  }
});

test("a cancelled utterance cannot finish a newer one", () => {
  const g = globalThis as typeof globalThis & { window: unknown; SpeechSynthesisUtterance: unknown };
  const previousWindow = Object.getOwnPropertyDescriptor(g, "window");
  const previousUtterance = Object.getOwnPropertyDescriptor(g, "SpeechSynthesisUtterance");
  const queued: { onend?: () => void }[] = [];
  class FakeUtterance {}
  Object.defineProperty(g, "window", { configurable: true, value: { SpeechSynthesisUtterance: FakeUtterance, speechSynthesis: { getVoices: () => [], cancel: () => {}, speak: (u: { onend?: () => void }) => queued.push(u) } } });
  Object.defineProperty(g, "SpeechSynthesisUtterance", { configurable: true, value: FakeUtterance });
  try {
    const finishes: string[] = [];
    assert.equal(speakText("Old page", { onEnd: () => finishes.push("old") }), true);
    assert.equal(speakText("Current page", { onEnd: () => finishes.push("new") }), true);
    queued[0]?.onend?.();
    queued[1]?.onend?.();
    assert.deepEqual(finishes, ["new"]);
  } finally {
    if (previousWindow) Object.defineProperty(g, "window", previousWindow); else Reflect.deleteProperty(g, "window");
    if (previousUtterance) Object.defineProperty(g, "SpeechSynthesisUtterance", previousUtterance); else Reflect.deleteProperty(g, "SpeechSynthesisUtterance");
  }
});

test("tapped choices must match the whole answer while speech can include a phrase", async () => {
  const { isCorrectLearningAnswer } = await import("../src/lib/game/answerEvaluation.ts");
  assert.equal(isCorrectLearningAnswer("Banana,Carrot,Water", "Banana,Carrot", "tap"), false);
  assert.equal(isCorrectLearningAnswer("Banana,Carrot", "Banana,Carrot", "tap"), true);
  assert.equal(isCorrectLearningAnswer("I think it is a banana", "Banana", "voice"), true);
  assert.equal(isCorrectLearningAnswer("six", "6", "voice"), true);
});
