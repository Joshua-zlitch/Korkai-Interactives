import test from "node:test";
import assert from "node:assert/strict";
import {
  SHOWCASE_CHAPTERS,
  findProjectGroupIndexForChapter,
  groupShowcaseChapters,
} from "./projectShowcase";
import { projects } from "./projects";

test("groupShowcaseChapters covers ATLAS, MARUDHAM, and PROJECT TARTARUS in order", () => {
  const groups = groupShowcaseChapters(SHOWCASE_CHAPTERS);
  assert.equal(groups.length, projects.length);
  assert.deepEqual(
    groups.map((g) => g.slug),
    ["atlas", "marudham", "tartarus"]
  );
  assert.deepEqual(
    groups.map((g) => g.slug),
    projects.map((p) => p.slug)
  );
  for (const group of groups) {
    assert.ok(group.chapters.length >= 2, `Expected at least 2 chapters for ${group.slug}`);
  }
});

test("every showcase chapter has unique id, bilingual text, and local showcase asset", () => {
  const ids = new Set<string>();
  for (const ch of SHOWCASE_CHAPTERS) {
    assert.equal(ids.has(ch.id), false, `Duplicate chapter id: ${ch.id}`);
    ids.add(ch.id);
    assert.ok(ch.title.length > 0 && ch.tamilTitle.length > 0);
    assert.ok(ch.description.length > 20 && ch.tamilDescription.length > 20);
    assert.ok(ch.image.startsWith("/assets/showcase/"), `Unexpected image path: ${ch.image}`);
  }
});

test("findProjectGroupIndexForChapter maps each chapter to its parent project group", () => {
  assert.equal(findProjectGroupIndexForChapter("atlas-ai-runtime"), 0);
  assert.equal(findProjectGroupIndexForChapter("atlas-desktop-shell"), 0);
  assert.equal(findProjectGroupIndexForChapter("marudham-oasis"), 1);
  assert.equal(findProjectGroupIndexForChapter("marudham-hydraulics"), 1);
  assert.equal(findProjectGroupIndexForChapter("tartarus-arena"), 2);
  assert.equal(findProjectGroupIndexForChapter("tartarus-runtime"), 2);
  assert.equal(findProjectGroupIndexForChapter("nonexistent"), -1);
});
