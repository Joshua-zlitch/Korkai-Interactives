import assert from "node:assert/strict";
import test from "node:test";
import {
  MANDAPAM_PREVIEW_STOPS,
  MANDAPAM_SECOND_ARCH_INDEX,
  MANDAPAM_STOPS,
  MANDAPAM_TEXTURES,
  MONUMENT_WASH_GRADIENTS,
  SHOWROOM_PLATES,
  TAMIL_MONUMENTS,
  computeArchPresentation,
  computeMandapamBayZ,
  computePlatePresentation,
  computeShowroomProgress,
  computeWingGateAlpha,
} from "./showroomPlates";

test("SHOWROOM_PLATES defines 12 unique plates mapped to real Tamil monuments and assets", () => {
  assert.equal(SHOWROOM_PLATES.length, 12);
  const ids = SHOWROOM_PLATES.map((plate) => plate.id);
  assert.equal(new Set(ids).size, SHOWROOM_PLATES.length);

  for (const plate of SHOWROOM_PLATES) {
    assert.ok(plate.monumentId in TAMIL_MONUMENTS, `Unknown monument: ${plate.monumentId}`);
    assert.match(plate.image, /^\/assets\/(showcase|webworks)\//);
    assert.ok(plate.ratio > 1 && plate.ratio < 2.4);
    assert.ok(plate.title.trim().length > 0 && plate.tamilTitle.trim().length > 0);
    assert.ok(plate.caption.trim().length > 0 && plate.tamilCaption.trim().length > 0);
    assert.ok(plate.href.startsWith("/") || plate.href.startsWith("https://"));
  }
});

test("TAMIL_MONUMENTS references all 6 generated Ancient Tamil architecture walls", () => {
  const monuments = Object.values(TAMIL_MONUMENTS);
  assert.equal(monuments.length, 6);
  for (const m of monuments) {
    assert.match(m.image, /^\/assets\/showroom\/tamil_.*\.jpg$/);
    assert.ok(m.name.length > 0 && m.tamilName.length > 0);
    assert.ok(m.era.length > 0 && m.location.length > 0);
  }
});

test("computeShowroomProgress clamps cleanly across negative, middle, and past-end offsets", () => {
  assert.deepEqual(computeShowroomProgress(-100, 600, 12), {
    activeIndex: 0,
    segmentProgress: 0,
    normalizedProgress: 0,
  });
  const mid = computeShowroomProgress(600 * 3.4, 600, 12);
  assert.equal(mid.activeIndex, 3);
  assert.ok(mid.segmentProgress > 0.39 && mid.segmentProgress < 0.41);
  assert.ok(mid.normalizedProgress > 0.3 && mid.normalizedProgress < 0.32);

  assert.deepEqual(computeShowroomProgress(99999, 600, 12), {
    activeIndex: 11,
    segmentProgress: 0,
    normalizedProgress: 1,
  });
});

test("MANDAPAM_TEXTURES and MONUMENT_WASH_GRADIENTS cover all architectural surfaces and arches", () => {
  assert.match(MANDAPAM_TEXTURES.entryArch, /entry-arch\.webp$/);
  assert.match(MANDAPAM_TEXTURES.innerArch, /inner-arch\.webp$/);
  for (const url of Object.values(MANDAPAM_TEXTURES)) {
    assert.match(url, /^\/assets\/showroom\/mandapam\/.*\.webp$/);
  }
  for (const id of Object.keys(TAMIL_MONUMENTS)) {
    assert.ok(id in MONUMENT_WASH_GRADIENTS, `Missing wash gradient for ${id}`);
  }
});

test("MANDAPAM_STOPS enforces exact entry arch -> 3 web info/preview -> 2nd arch -> 3 main info/2-preview order", () => {
  assert.equal(MANDAPAM_STOPS.length, 17);
  assert.equal(MANDAPAM_STOPS[0].kind, "arch");
  assert.equal(MANDAPAM_STOPS[0].archRole, "entry");

  const webKinds = MANDAPAM_STOPS.slice(1, 7).map((s) => s.kind);
  assert.deepEqual(webKinds, ["info", "preview", "info", "preview", "info", "preview"]);

  assert.equal(MANDAPAM_SECOND_ARCH_INDEX, 7);
  assert.equal(MANDAPAM_STOPS[7].kind, "arch");
  assert.equal(MANDAPAM_STOPS[7].archRole, "divider");

  const mainKinds = MANDAPAM_STOPS.slice(8).map((s) => s.kind);
  assert.deepEqual(mainKinds, [
    "info",
    "preview",
    "preview",
    "info",
    "preview",
    "preview",
    "info",
    "preview",
    "preview",
  ]);

  assert.equal(MANDAPAM_PREVIEW_STOPS.length, 9);
  const ids = MANDAPAM_STOPS.map((s) => s.id);
  assert.equal(new Set(ids).size, MANDAPAM_STOPS.length);
});

test("computeArchPresentation sweeps through the portal and fades past the camera lens", () => {
  const atEntry = computeArchPresentation(0, 0, 980, -260);
  assert.equal(atEntry.visible, true);
  assert.equal(atEntry.relZ, -260);
  assert.equal(atEntry.opacity, 1);
  assert.equal(atEntry.isActive, true);

  const passingThrough = computeArchPresentation(0, 500, 980, -260);
  assert.equal(passingThrough.relZ, 240);
  assert.ok(passingThrough.opacity < 0.2);

  const farAhead = computeArchPresentation(7, 0, 980, -260);
  assert.equal(farAhead.visible, false);
  assert.equal(farAhead.opacity, 0);
});

test("computeWingGateAlpha keeps Main Projects hidden until crossing the second arch", () => {
  assert.equal(computeWingGateAlpha(3, 0, 980, 7), 1);
  assert.equal(computeWingGateAlpha(8, 0, 980, 7), 0);
  assert.equal(computeWingGateAlpha(8, 980 * 6, 980, 7), 0);
  assert.equal(computeWingGateAlpha(8, 980 * 7, 980, 7), 0);
  const midCross = computeWingGateAlpha(8, 980 * 7.35, 980, 7);
  assert.ok(midCross > 0.4 && midCross < 0.6);
  assert.equal(computeWingGateAlpha(8, 980 * 8, 980, 7), 1);
});

test("computeMandapamBayZ recycles corridor bays seamlessly without gaps", () => {
  const bayLen = 1120;
  const bayCount = 6;
  const atStart = [0, 1, 2, 3, 4, 5].map((b) => computeMandapamBayZ(b, 0, bayLen, bayCount));
  assert.deepEqual(atStart, [0, -1120, -2240, -3360, -4480, -5600]);

  const afterWalk = computeMandapamBayZ(0, 900, bayLen, bayCount);
  assert.equal(afterWalk, 900 - bayLen * bayCount);

  for (let cam = 0; cam <= 12000; cam += 370) {
    const zs = [0, 1, 2, 3, 4, 5].map((b) => computeMandapamBayZ(b, cam, bayLen, bayCount));
    const sorted = [...zs].sort((a, b) => b - a);
    for (let i = 1; i < sorted.length; i++) {
      assert.equal(sorted[i - 1] - sorted[i], bayLen);
    }
  }
});

test("computePlatePresentation opens engraving lines as plates approach anchorZ", () => {
  const far = computePlatePresentation(2, 0, 980, -340);
  assert.equal(far.visible, true);
  assert.equal(far.focus, 0);
  assert.equal(far.burinPx, 0);
  assert.equal(far.isActive, false);

  const active = computePlatePresentation(2, 980 * 2, 980, -340);
  assert.equal(active.visible, true);
  assert.equal(active.focus, 1);
  assert.equal(active.burinPx, 4);
  assert.equal(active.isActive, true);
  assert.equal(active.side, "right");

  const oddSide = computePlatePresentation(3, 980 * 3, 980, -340);
  assert.equal(oddSide.side, "left");
});


