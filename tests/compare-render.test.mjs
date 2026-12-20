import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { after, describe, it } from "node:test";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

// Rendering smoke test without new dependencies: transpile the real
// ActivityVisuals component (and its cn util) with the already-installed
// TypeScript compiler, then server-render each visual kind and assert
// on the resulting markup (groups, labels, tappable object buttons).
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tmpDir = mkdtempSync(join(root, "tests", ".tmp-render-"));

function transpile(relativeSource, extraReplacements = []) {
  const source = readFileSync(join(root, relativeSource), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: relativeSource,
  });
  let code = outputText;
  for (const [from, to] of extraReplacements) code = code.replaceAll(from, to);
  return code;
}

writeFileSync(join(tmpDir, "utils.mjs"), transpile("src/lib/utils.ts"));
writeFileSync(
  join(tmpDir, "operations.mjs"),
  transpile("src/features/math/operations.ts"),
);
writeFileSync(
  join(tmpDir, "visualCompletion.mjs"),
  transpile("src/features/math/visualCompletion.ts"),
);
writeFileSync(
  join(tmpDir, "ActivityVisuals.mjs"),
  transpile("src/features/math/ActivityVisuals.tsx", [
    ['@/lib/utils', "./utils.mjs"],
    ["./visualCompletion", "./visualCompletion.mjs"],
    ["./operations", "./operations.mjs"],
  ]),
);
writeFileSync(join(tmpDir, "MascotArtwork.mjs"), transpile("src/components/character/MascotArtwork.tsx"));
writeFileSync(
  join(tmpDir, "SubjectMascot.mjs"),
  transpile("src/components/character/SubjectMascot.tsx", [["./MascotArtwork", "./MascotArtwork.mjs"]]),
);
mkdirSync(tmpDir, { recursive: true });

const { ActivityVisuals } = await import(
  pathToFileURL(join(tmpDir, "ActivityVisuals.mjs")).href
);
const { SubjectMascot, SUBJECT_MASCOT_META, mascotMoodFromCharacterMood } =
  await import(pathToFileURL(join(tmpDir, "SubjectMascot.mjs")).href);

after(() => {
  rmSync(tmpDir, { recursive: true, force: true });
});

function render(visual) {
  return renderToStaticMarkup(React.createElement(ActivityVisuals, { visual }));
}

describe("compare visual rendering", () => {
  const visual = {
    type: "compare",
    mode: "more",
    objectKind: "apple",
    objectLabel: "apple",
    leftCount: 3,
    rightCount: 6,
    leftLabel: "Basket from Tree One",
    rightLabel: "Basket from Tree Two",
  };

  it("renders two labelled groups with one tappable button per object", () => {
    const html = render(visual);
    assert.match(html, /Two groups to compare/);
    assert.match(html, /Basket from Tree One/);
    assert.match(html, /Basket from Tree Two/);
    // 3 + 6 objects, each initially labelled "Tap to count it".
    assert.equal((html.match(/Tap to count it/g) ?? []).length, 9);
    // Left group renders before the right group.
    assert.ok(html.indexOf("Basket from Tree One") < html.indexOf("Basket from Tree Two"));
    // Group summary is announced accessibly with the true counts.
    assert.match(html, /Basket from Tree One: 3 apples/);
    assert.match(html, /Basket from Tree Two: 6 apples/);
  });

  it("renders equal groups for same lessons", () => {
    const html = render({ ...visual, mode: "same", rightCount: 3 });
    assert.equal((html.match(/Tap to count it/g) ?? []).length, 6);
  });
});

describe("existing visuals still render (regression)", () => {
  it("count visual renders one button per object", () => {
    const html = render({
      type: "count",
      objectKind: "star",
      objectLabel: "star",
      count: 5,
    });
    assert.equal((html.match(/Tap to count it/g) ?? []).length, 5);
  });

  it("sequence visual renders the hidden-number blank", () => {
    const html = render({ type: "sequence", sequence: [6, 7, null, 9] });
    assert.match(html, />\?</);
    assert.match(html, />6</);
    assert.match(html, />9</);
  });

  it("groups visual renders both groups and the product prompt", () => {
    const html = render({
      type: "groups",
      objectKind: "apple",
      objectLabel: "apple",
      groups: 2,
      perGroup: 2,
    });
    assert.match(html, /Group 1/);
    assert.match(html, /Group 2/);
    assert.match(html, /2 × 2 = \?/);
  });
});

describe("completion sprint visuals rendering", () => {
  it("pattern visual renders repeating units, the next blank and distinct choices", () => {
    const html = render({
      type: "pattern",
      sequence: ["circle", "square", "circle", "square"],
      choices: ["circle", "square", "triangle", "rectangle"],
    });
    assert.match(html, /Repeating shape pattern: circle, square, circle, square/);
    assert.equal((html.match(/choose this shape/g) ?? []).length, 4);
    assert.match(html, /Triangle — choose this shape/);
    assert.match(html, /Rectangle — choose this shape/);
    assert.match(html, /Look at the repeating part, then tap the next shape/);
  });

  it("shapes visual renders one labelled tappable button per shape", () => {
    const html = render({
      type: "shapes",
      shapes: ["circle", "square", "triangle", "circle"],
      targets: ["circle", "square"],
    });
    assert.equal((html.match(/Tap to check it/g) ?? []).length, 4);
    assert.match(html, /Tap only the circles and squares/);
    assert.match(html, /circle 1/);
    assert.match(html, /square 2/);
    assert.match(html, /triangle 3/);
  });

  it("join visual waits before revealing the combined group", () => {
    const html = render({
      type: "join",
      objectKind: "apple",
      objectLabel: "apple",
      firstCount: 3,
      secondCount: 2,
      firstLabel: "Apples in my basket",
      secondLabel: "Apples from the tree",
      combinedLabel: "All apples together",
    });
    assert.match(html, /Apples in my basket/);
    assert.match(html, /Apples from the tree/);
    assert.match(html, /Put together/);
    assert.doesNotMatch(html, /All apples together/);
    assert.equal((html.match(/Tap to count it/g) ?? []).length, 5);
  });

describe("English visuals rendering", () => {
  it("picture-choice renders labelled picture buttons", () => {
    const html = render({
      type: "picture-choice",
      items: [
        { id: "cat", label: "Cat", kind: "cat" },
        { id: "bird", label: "Bird", kind: "bird" },
        { id: "ball", label: "Ball", kind: "ball" },
      ],
    });
    assert.match(html, /aria-label="Cat"/);
    assert.match(html, />Bird</);
    assert.match(html, />Ball</);
  });

  it("letter-choice and letter-match render their tiles", () => {
    const letters = render({ type: "letter-choice", letters: ["A", "B", "C"] });
    assert.match(letters, /Letter A/);
    assert.match(letters, />B</);
    const match = render({
      type: "letter-match",
      pairs: [
        { upper: "A", lower: "a" },
        { upper: "B", lower: "b" },
      ],
    });
    assert.match(match, />A</);
    assert.match(match, />b</);
    assert.match(match, /0 of 2 matched/);
  });

  it("word-build and sentence-build render tiles with empty slots", () => {
    const word = render({
      type: "word-build",
      tiles: ["t", "c", "a"],
      targetWord: "cat",
    });
    assert.match(word, /Letter tile c/);
    assert.match(word, /Start again/);
    const sentence = render({
      type: "sentence-build",
      words: ["mango", "like", "I"],
      targetWords: ["I", "like", "mango"],
    });
    assert.match(sentence, /Word card mango/);
    assert.match(sentence, /Your sentence will appear here/);
  });

  it("EVS picture-match, sorting, sequence and collect visuals render", () => {
    const match = render({
      type: "picture-match",
      pairs: [
        { left: { id: "bird", label: "Bird", kind: "bird" }, right: { id: "tree", label: "Tree", kind: "tree" } },
        { left: { id: "fish", label: "Fish", kind: "fish" }, right: { id: "pond", label: "Pond", kind: "drop" } },
      ],
    });
    assert.match(match, /Matching puzzle/);
    assert.match(match, /0 of 2 matched/);

    const sorting = render({
      type: "sorting-bins",
      bins: [
        { id: "wet", label: "Wet bin", kind: "banana" },
        { id: "dry", label: "Dry bin", kind: "book" },
      ],
      items: [
        { id: "banana", label: "Banana peel", kind: "banana", binId: "wet" },
        { id: "book", label: "Old paper", kind: "book", binId: "dry" },
      ],
    });
    assert.match(sorting, /Wet bin basket/);
    assert.match(sorting, /Banana peel/);

    const sequence = render({
      type: "sequence-steps",
      steps: [
        { id: "seed", label: "Seed", kind: "seed" },
        { id: "sprout", label: "Sprout", kind: "sprout" },
      ],
      tiles: [
        { id: "sprout", label: "Sprout", kind: "sprout" },
        { id: "seed", label: "Seed", kind: "seed" },
      ],
    });
    assert.match(sequence, /Step-by-step puzzle/);
    assert.match(sequence, /Start again/);

    const collect = render({
      type: "collect-set",
      items: [
        { id: "banana", label: "Banana", kind: "banana" },
        { id: "carrot", label: "Carrot", kind: "carrot" },
      ],
      requiredIds: ["banana", "carrot"],
    });
    assert.match(collect, /Finished collecting/);
    assert.match(collect, />Carrot</);
  });

  it("Hindi letter-forms and grapheme word-build render correctly", () => {
    const forms = render({
      type: "letter-forms",
      base: "क",
      forms: [
        { text: "क", label: "क — बिना मात्रा" },
        { text: "का", label: "का — आ की मात्रा" },
        { text: "कि", label: "कि — इ की मात्रा" },
      ],
    });
    assert.match(forms, />का</);
    assert.match(forms, /आ की मात्रा/);

    const word = render({
      type: "word-build",
      tiles: ["ब", "कि", "ता"],
      targetWord: "किताब",
    });
    assert.match(word, /Letter tile कि/);
    assert.match(word, /Letter tile ता/);
    // Three grapheme slots (कि, ता, ब), each initially showing the dot placeholder.
    assert.equal((word.match(/·/g) ?? []).length, 3);
  });

  it("upgrade mechanics render their initial interactive states", () => {
    const memory = render({
      type: "memory-match",
      items: [
        { id: "fish-1", label: "Fish", kind: "fish" },
        { id: "cat-1", label: "Cat", kind: "cat" },
        { id: "fish-2", label: "Fish", kind: "fish" },
        { id: "cat-2", label: "Cat", kind: "cat" },
      ],
    });
    assert.match(memory, /Hidden card/);
    assert.match(memory, /0 of 2 pairs found/);

    const find = render({
      type: "find-scene",
      items: [
        { id: "umbrella-1", label: "Umbrella", kind: "umbrella" },
        { id: "ball-1", label: "Ball", kind: "ball" },
      ],
      targetIds: ["umbrella-1"],
    });
    assert.match(find, /0 of 1 found/);

    const experiment = render({
      type: "experiment",
      correctId: "sun",
      items: [
        { id: "sun", label: "Sun", kind: "sun", result: "Sss! Sun begins with sss." },
        { id: "cat", label: "Cat", kind: "cat", result: "Kuh… cat begins with c." },
      ],
    });
    assert.match(experiment, /Tap something to try it!/);

    const tenFrame = render({ type: "ten-frame", target: 6, objectKind: "star" });
    assert.match(tenFrame, /Counters:/);
    assert.match(tenFrame, /Empty space 1/);
  });

  it("story-scene renders discoverable pictures", () => {
    const html = render({
      type: "story-scene",
      items: [
        { id: "cat", label: "Cat", kind: "cat" },
        { id: "bird", label: "Bird", kind: "bird" },
        { id: "tree", label: "Tree", kind: "tree" },
      ],
    });
    assert.match(html, /Story scene/);
    assert.match(html, /Tap a picture in the story scene/);
  });
});

describe("completion sprint visuals rendering (continued)", () => {
  it("takeaway visual shows taken objects faded and remaining tappable", () => {
    const html = render({
      type: "takeaway",
      objectKind: "apple",
      objectLabel: "apple",
      startCount: 6,
      takeCount: 2,
      startLabel: "Apples under the tree",
      takenLabel: "Rolled away",
      remainingLabel: "Apples left",
    });
    assert.match(html, /Rolled away: 2 apples taken away/);
    assert.match(html, /Apples left/);
    // Tappable: 6 starting + 4 remaining. Taken-away objects are not buttons.
    assert.equal((html.match(/Tap to count it/g) ?? []).length, 10);
  });
});
});

describe("subject mascots rendering and mapping", () => {
  it("maps every subject to its named partner", () => {
    assert.equal(SUBJECT_MASCOT_META.math.name, "Ganit Gajju");
    assert.equal(SUBJECT_MASCOT_META.english.name, "Polly");
    assert.equal(SUBJECT_MASCOT_META.evs.name, "Tara");
    assert.equal(SUBJECT_MASCOT_META.hindi.name, "Moru");
    assert.equal(mascotMoodFromCharacterMood("idle"), "curious");
    assert.equal(mascotMoodFromCharacterMood("happy"), "happy");
    assert.equal(mascotMoodFromCharacterMood("thinking"), "thinking");
    assert.equal(mascotMoodFromCharacterMood("encouraging"), "encouraging");
    assert.equal(mascotMoodFromCharacterMood("celebrating"), "celebrating");
  });

  it("renders each subject mascot with an accessible label", () => {
    for (const subject of ["math", "english", "evs", "hindi"]) {
      const html = renderToStaticMarkup(
        React.createElement(SubjectMascot, { subject, mood: "happy" }),
      );
      assert.match(html, /role="img"/, subject);
      assert.match(html, new RegExp(SUBJECT_MASCOT_META[subject].name), subject);
      assert.match(html, /mascot-happy/, subject);
    }
  });

  it("expressions change the rendered face", () => {
    const happy = renderToStaticMarkup(
      React.createElement(SubjectMascot, { subject: "math", mood: "happy" }),
    );
    const surprised = renderToStaticMarkup(
      React.createElement(SubjectMascot, { subject: "math", mood: "surprised" }),
    );
    const celebrating = renderToStaticMarkup(
      React.createElement(SubjectMascot, { subject: "math", mood: "celebrating" }),
    );
    assert.notEqual(happy, surprised);
    assert.match(celebrating, /mascot-celebrating/);
    assert.match(surprised, /surprised/);
  });
});
