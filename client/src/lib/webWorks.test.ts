import test from "node:test";
import assert from "node:assert/strict";
import { webWorks } from "./webWorks";

test("webWorks lists ShaderMedic, CookeByte, and Creamy Scroll Story with valid live URLs", () => {
  assert.equal(webWorks.length, 3);
  assert.deepEqual(
    webWorks.map((w) => w.slug),
    ["shader-medic", "cookebyte", "creamy-scroll-story"]
  );
  assert.deepEqual(
    webWorks.map((w) => w.url),
    [
      "https://shadermedic.vercel.app/",
      "https://cooke-byte-portfolio.vercel.app/",
      "https://creamy-scroll-story.vercel.app/",
    ]
  );
  assert.equal(webWorks[0].repositoryUrl, "https://github.com/Joshua-zlitch/Shader_Medic");
});

test("every webWork has bilingual copy, tags, highlight, and local preview screenshot", () => {
  for (const work of webWorks) {
    assert.ok(work.name.length > 0 && work.tamilName.length > 0);
    assert.ok(work.description.length > 20 && work.tamilDescription.length > 20);
    assert.ok(work.tags.length >= 3);
    assert.ok(work.previewImage.startsWith("/assets/webworks/"));
  }
});
