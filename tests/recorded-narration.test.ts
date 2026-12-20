import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { MATH_ACTIVITIES } from "../src/features/math/activities.ts";

test("the Maths teaching line ships with matching local audio and does not leak to another subject", async () => {
  const { findRecordedClip } = await import("../src/lib/speech/recordedLessonSpeech.ts");
  const counting = MATH_ACTIVITIES.find(a => a.id === "math-chacha-garden-count")!;
  const line = counting.teachSteps![1]!;
  const file = findRecordedClip("math", line);
  assert.ok(file?.startsWith("/audio/lessons/math/"));
  assert.equal(findRecordedClip("english", line), undefined);
  assert.equal(findRecordedClip("math", line + " Changed."), undefined);
  const audio = readFileSync(new URL("../public" + file!, import.meta.url));
  assert.ok(audio.length > 10000);
  assert.ok(audio.subarray(0, 3).toString() === "ID3" || audio[0] === 0xff);
});

test("stopping a recorded clip prevents a late error from starting fallback speech", async () => {
  const { playLessonSpeech, stopLessonSpeech } = await import("../src/lib/speech/recordedLessonSpeech.ts");
  const originals = ["window", "Audio", "SpeechSynthesisUtterance"].map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const utterances: string[] = [];
  const audios: FakeAudio[] = [];
  class FakeUtterance { readonly text: string; constructor(text: string) { this.text = text; } }
  class FakeAudio {
    onerror: (() => void) | null = null;
    onended: (() => void) | null = null;
    paused = false;
    readonly url: string;
    constructor(url: string) { this.url = url; audios.push(this); }
    play() { return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const define = (name: string, value: unknown) => Object.defineProperty(globalThis, name, { configurable: true, value });
  define("Audio", FakeAudio);
  define("SpeechSynthesisUtterance", FakeUtterance);
  define("window", { SpeechSynthesisUtterance: FakeUtterance, speechSynthesis: {
    getVoices: () => [], cancel: () => {}, speak: (u: FakeUtterance) => utterances.push(u.text),
  } });
  try {
    const line = MATH_ACTIVITIES[0]!.teachSteps![1]!;
    const done = { lang: "en-IN", onEnd() {}, onError() {} };
    assert.equal(playLessonSpeech("math", line, done), true);
    assert.ok(audios.at(-1)?.url.startsWith("/audio/lessons/math/"));
    assert.deepEqual(utterances, []);
    const lateError = audios.at(-1)?.onerror;
    stopLessonSpeech();
    lateError?.();
    assert.equal(audios.at(-1)?.paused, true);
    assert.deepEqual(utterances, []);
    playLessonSpeech("math", line, done);
    audios.at(-1)?.onerror?.();
    assert.deepEqual(utterances, [line]);
  } finally {
    stopLessonSpeech();
    for (const [name, desc] of originals) {
      if (desc) Object.defineProperty(globalThis, name, desc);
      else Reflect.deleteProperty(globalThis, name);
    }
  }
});

test("the Hindi matra teaching line uses only its own local recording", async () => {
  const { HINDI_ACTIVITIES } = await import("../src/features/hindi/activities.ts");
  const { findRecordedClip } = await import("../src/lib/speech/recordedLessonSpeech.ts");
  const activity = HINDI_ACTIVITIES.find(a => a.id === "hi-matra-introduce")!;
  const line = activity.teachSteps![2]!;
  const file = findRecordedClip("hindi", line);
  assert.ok(file?.startsWith("/audio/lessons/hindi/"));
  assert.equal(findRecordedClip("math", line), undefined);
  assert.ok(findRecordedClip("hindi", activity.teachSteps![1]!));
  const audio = readFileSync(new URL("../public" + file, import.meta.url));
  assert.ok(audio.length > 10000);
  assert.ok(audio.subarray(0, 3).toString() === "ID3" || audio[0] === 0xff);
});


test("Hindi notes never use a non-Hindi browser voice", async () => {
  const { speakText, cancelSpeech } = await import("../src/lib/speech/speak.ts");
  const names = ["window", "SpeechSynthesisUtterance"] as const;
  const descriptors = names.map(name => Object.getOwnPropertyDescriptor(globalThis, name));
  const spoken: FakeUtterance[] = [];
  const english = { lang: "en-IN", name: "English", default: true };
  const hindi = { lang: "hi-IN", name: "Hindi", default: false };
  const voices = [english];
  class FakeUtterance {
    lang = "";
    voice: typeof hindi | undefined;
  }
  Object.defineProperty(globalThis, "SpeechSynthesisUtterance", { configurable: true, value: FakeUtterance });
  Object.defineProperty(globalThis, "window", { configurable: true, value: {
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: { cancel() {}, getVoices: () => voices, speak: (line: FakeUtterance) => spoken.push(line) },
  } });
  try {
    const options = { lang: "hi-IN", requireMatchingVoice: true };
    assert.equal(speakText("matra", options), false);
    assert.equal(spoken.length, 0);
    voices.push(hindi);
    assert.equal(speakText("matra", options), true);
    assert.equal(spoken[0]?.voice, hindi);
    assert.equal(spoken[0]?.lang, "hi-IN");
  } finally {
    cancelSpeech();
    names.forEach((name, i) => {
      const desc = descriptors[i];
      if (desc) Object.defineProperty(globalThis, name, desc);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
});

test("Polly and Tara have local recordings across every lesson and check", async () => {
  const { ENGLISH_ACTIVITIES } = await import("../src/features/english/activities.ts");
  const { EVS_ACTIVITIES } = await import("../src/features/evs/activities.ts");
  const { findRecordedClip } = await import("../src/lib/speech/recordedLessonSpeech.ts");
  for (const [subject, activities] of [["english", ENGLISH_ACTIVITIES], ["evs", EVS_ACTIVITIES]] as const) {
    for (const activity of activities) {
      const teaching = activity.phase === "teach" || activity.phase === "explore";
      const lines = teaching
        ? [...(activity.teachSteps?.length ? activity.teachSteps : [activity.introLine])]
        : [activity.questionSpoken, "Almost there! Let's try together. " + activity.hintLine];
      lines.push(activity.successLine);
      if (teaching && activity.visual.type === "picture-choice") lines.push(...activity.visual.items.map(item => item.label));
      if (teaching && activity.visual.type === "letter-choice") lines.push(...activity.visual.letters);
      if (teaching && activity.visual.type === "story-scene") lines.push(...activity.visual.items.map(item => item.fact ? item.label + ". " + item.fact : item.label));
      for (const line of lines) {
        const file = findRecordedClip(subject, line);
        assert.ok(file?.startsWith("/audio/lessons/" + subject + "/"), activity.id + ": " + line);
        const audio = readFileSync(new URL("../public" + file, import.meta.url));
        assert.ok(audio.length > 1000 && (audio.subarray(0, 3).toString() === "ID3" || audio[0] === 0xff), file);
        assert.equal(findRecordedClip("hindi", line), undefined);
      }
    }
  }
});


test("Gajju and Moru use local recordings for authored scripts, and every Hindi topic note plays locally", async () => {
  const { HINDI_ACTIVITIES } = await import("../src/features/hindi/activities.ts");
  const { HINDI_TOPICS } = await import("../src/features/hindi/topics.ts");
  const { findRecordedClip } = await import("../src/lib/speech/recordedLessonSpeech.ts");
  const rows = [
    ["math", MATH_ACTIVITIES, "Almost there! Let's try together."],
    ["hindi", HINDI_ACTIVITIES, "\u0915\u094b\u0908 \u092c\u093e\u0924 \u0928\u0939\u0940\u0902\u0964 \u091a\u0932\u094b, \u092b\u093f\u0930 \u0938\u0947 \u0915\u094b\u0936\u093f\u0936 \u0915\u0930\u0947\u0902\u0964"],
  ] as const;
  function assertLocal(subject: "math" | "hindi", line: string) {
    const asset = findRecordedClip(subject, line);
    assert.ok(asset, "Missing " + subject + " recording: " + line);
    assert.match(asset, /^\/audio\/lessons\/(math|hindi)\/[a-f\d]{16}\.mp3$/);
    const bytes = readFileSync(new URL("../public" + asset, import.meta.url));
    assert.ok(bytes.length >= 750 && (bytes[0] === 0xff || bytes.subarray(0, 3).toString() === "ID3"), asset);
  }
  for (const [subject, activities, retry] of rows) {
    for (const activity of activities) {
      const teaching = activity.phase === "teach" || activity.phase === "explore";
      for (const line of (teaching
        ? activity.teachSteps?.length ? activity.teachSteps : [activity.introLine]
        : [activity.questionSpoken, retry + " " + activity.hintLine])) assertLocal(subject, line);
      assertLocal(subject, activity.successLine);
      if (!teaching || subject !== "hindi") continue;
      const visual = activity.visual;
      if (visual.type === "letter-choice") visual.letters.forEach(line => assertLocal(subject, line));
      if (visual.type === "letter-forms") visual.forms.forEach(form => assertLocal(subject, form.text));
      if (visual.type === "picture-choice") visual.items.forEach(item => assertLocal(subject, item.label));
      if (visual.type === "story-scene") visual.items.forEach(item => assertLocal(subject, item.fact ? item.label + ". " + item.fact : item.label));
    }
  }
  assertLocal("math", "How many apples did you find? Tap a number.");
  HINDI_TOPICS.forEach(topic => assertLocal("hindi", topic.concept));
});
