import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const file = (path: string) => new URL("../" + path, import.meta.url);

test("the actual guide and subject components both render the new artwork", () => {
  for (const name of ["ChachaMascot", "SubjectMascot"]) {
    const source = readFileSync(file("src/components/character/" + name + ".tsx"), "utf8");
    assert.match(source, /<MascotArtwork[\s>]/, name);
  }
});

test("both shipped mascot sheets are WebP files", () => {
  for (const name of ["guide-pair.webp", "subject-friends.webp"]) {
    const art = readFileSync(file("public/assets/mascots/" + name));
    assert.equal(art.toString("ascii", 0, 4), "RIFF", name);
    assert.equal(art.toString("ascii", 8, 12), "WEBP", name);
    assert.ok(art.length > 5000, name);
  }
});
