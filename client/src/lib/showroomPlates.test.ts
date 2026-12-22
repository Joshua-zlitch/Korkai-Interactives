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
  computeHeroGopuramStage,
  computeMandapamBayZ,
  computeMandapamStandProgress,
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

test("MANDAPAM_STOPS enforces exact 3 web info/preview -> 2nd gopuram -> 3 main info/2-preview order", () => {
  assert.equal(MANDAPAM_STOPS.length, 16);

  const webKinds = MANDAPAM_STOPS.slice(0, 6).map((s) => s.kind);
  assert.deepEqual(webKinds, ["info", "preview", "info", "preview", "info", "preview"]);

  assert.equal(MANDAPAM_SECOND_ARCH_INDEX, 6);
  assert.equal(MANDAPAM_STOPS[6].kind, "arch");
  assert.equal(MANDAPAM_STOPS[6].archRole, "divider");

  const mainKinds = MANDAPAM_STOPS.slice(7).map((s) => s.kind);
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

test("computeArchPresentation seals backdrop behind inner gopuram and zooms around doorway", () => {
  const atDivider = computeArchPresentation(6, 6 * 980, 980, -260);
  assert.equal(atDivider.visible, true);
  assert.equal(atDivider.relZ, -260);
  assert.equal(atDivider.opacity, 1);
  assert.equal(atDivider.backdropOpacity, 1);
  assert.equal(atDivider.gateScale, 1);
  assert.equal(atDivider.isActive, true);

  const passingThrough = computeArchPresentation(6, 6 * 980 + 480, 980, -260);
  assert.ok(passingThrough.gateScale > 4);
  assert.ok(passingThrough.doorVeilOpacity < 0.25);

  const farAhead = computeArchPresentation(6, 0, 980, -260);
  assert.equal(farAhead.visible, false);
  assert.equal(farAhead.opacity, 0);
});

test("computeHeroGopuramStage enforces hero -> rise -> coscroll -> enter doorway beats", () => {
  const idle = computeHeroGopuramStage(0);
  assert.equal(idle.phase, "hero");
  assert.equal(idle.heroOffsetVh, 0);
  assert.equal(idle.heroOpacity, 1);
  assert.ok(idle.gopuramTopVh >= 100);
  assert.equal(idle.voidBackdropOpacity, 0);

  const rising = computeHeroGopuramStage(0.32);
  assert.equal(rising.phase, "rise");
  assert.equal(rising.heroOffsetVh, 0);
  assert.equal(rising.heroOpacity, 1);
  assert.ok(rising.gopuramTopVh < 12);
  assert.ok(rising.plaqueOpacity > 0.5);

  const coscrollEarly = computeHeroGopuramStage(0.45);
  assert.equal(coscrollEarly.phase, "coscroll");
  assert.ok(coscrollEarly.heroOffsetVh < -40);
  assert.ok(coscrollEarly.gopuramTopVh < -10);
  assert.ok(coscrollEarly.voidBackdropOpacity > 0.6);

  const coscrollLate = computeHeroGopuramStage(0.56);
  assert.equal(coscrollLate.phase, "coscroll");
  assert.equal(coscrollLate.heroOpacity, 0);
  assert.equal(coscrollLate.voidBackdropOpacity, 1);
  assert.ok(coscrollLate.doorVeilOpacity < 0.25);

  const entering = computeHeroGopuramStage(0.84);
  assert.equal(entering.phase, "enter");
  assert.ok(entering.gopuramScale > 6);
  assert.equal(entering.doorVeilOpacity, 0);

  const done = computeHeroGopuramStage(1);
  assert.equal(done.phase, "done");
  assert.equal(done.portalOpacity, 0);
});

test("computeWingGateAlpha keeps Main Projects hidden until crossing the second gopuram", () => {
  assert.equal(computeWingGateAlpha(2, 0, 980, 6), 1);
  assert.equal(computeWingGateAlpha(7, 0, 980, 6), 0);
  assert.equal(computeWingGateAlpha(7, 980 * 5, 980, 6), 0);
  assert.equal(computeWingGateAlpha(7, 980 * 6, 980, 6), 0);
  const midCross = computeWingGateAlpha(7, 980 * 6.41, 980, 6);
  assert.ok(midCross > 0.4 && midCross < 0.6);
  assert.equal(computeWingGateAlpha(7, 980 * 7, 980, 6), 1);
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

test("computePlatePresentation opens engraving lines and yields laterally on approach instead of passing through", () => {
  const far = computePlatePresentation(2, 0, 980, -340);
  assert.equal(far.visible, true);
  assert.equal(far.focus, 0);
  assert.equal(far.burinPx, 0);
  assert.equal(far.isActive, false);
  assert.equal(far.collisionT, 0);
  assert.equal(far.dodgeX, 0);

  const active = computePlatePresentation(2, 980 * 2, 980, -340);
  assert.equal(active.visible, true);
  assert.equal(active.focus, 1);
  assert.equal(active.burinPx, 4);
  assert.equal(active.isActive, true);
  assert.equal(active.side, "right");
  assert.equal(active.collisionT, 0);
  assert.equal(active.dodgeX, 0);

  const oddSide = computePlatePresentation(3, 980 * 3, 980, -340);
  assert.equal(oddSide.side, "left");
  assert.equal(oddSide.dodgeX, 0);

  // Approaching near panel 2 (+260px forward past anchorZ): dodges right & swings clear out of aisle
  const dodgeRight = computePlatePresentation(2, 980 * 2 + 260, 980, -340, 1);
  assert.ok(dodgeRight.collisionT > 0.7);
  assert.ok(dodgeRight.dodgeX > 650);
  assert.ok(dodgeRight.dodgeYawDeg < -12);
  assert.equal(dodgeRight.isActive, false);

  // Approaching near panel 3 with left dodge direction: dodges left clear out of aisle
  const dodgeLeft = computePlatePresentation(3, 980 * 3 + 340, 980, -340, -1);
  assert.equal(dodgeLeft.collisionT, 1);
  assert.equal(dodgeLeft.dodgeX, -940);
  assert.equal(dodgeLeft.dodgeYawDeg, 24);
});

test("computeMandapamStandProgress models 10-unit spans and locks user in front within 0.1 unit of previous or front panel", () => {
  const totalStops = 16; // 15 segments -> 10 units per segment

  // Within 0.1 unit of previous panel (stop 0, u = 0.08) -> stand dead on stop 0
  const nearPrev = computeMandapamStandProgress(0.008 / 15, totalStops, 10, 0.1);
  assert.equal(nearPrev.prevIndex, 0);
  assert.ok(nearPrev.distFromPrevUnits <= 0.1);
  assert.equal(nearPrev.standingAt, "previous");
  assert.equal(nearPrev.effectiveStopFloat, 0);
  assert.equal(nearPrev.effectiveNormalizedProgress, 0);

  // Boundary exact 0.1 unit from previous panel (stop 2, u = 0.1) -> still stand squarely in front of stop 2
  const exactPrevEdge = computeMandapamStandProgress(2.01 / 15, totalStops, 10, 0.1);
  assert.equal(exactPrevEdge.prevIndex, 2);
  assert.equal(exactPrevEdge.standingAt, "previous");
  assert.equal(exactPrevEdge.effectiveStopFloat, 2);

  // Mid-corridor at 5.0 units -> halfway between stop 2 and stop 3
  const midCorridor = computeMandapamStandProgress(2.5 / 15, totalStops, 10, 0.1);
  assert.equal(midCorridor.standingAt, "between");
  assert.equal(midCorridor.distFromPrevUnits, 5);
  assert.equal(midCorridor.distToFrontUnits, 5);
  assert.equal(midCorridor.effectiveStopFloat, 2.5);

  // Within 0.1 unit of front panel (u = 9.94, 0.06 <= 0.1 from stop 3) -> stand dead on front stop 3
  const nearFront = computeMandapamStandProgress(2.994 / 15, totalStops, 10, 0.1);
  assert.equal(nearFront.nextIndex, 3);
  assert.ok(nearFront.distToFrontUnits <= 0.1);
  assert.equal(nearFront.standingAt, "front");
  assert.equal(nearFront.effectiveStopFloat, 3);
  assert.ok(Math.abs(nearFront.effectiveNormalizedProgress - 3 / 15) < 1e-5);

  // Exact boundary 0.1 unit from front panel (u = 9.9) -> stand dead on front stop 3
  const exactFrontEdge = computeMandapamStandProgress(2.99 / 15, totalStops, 10, 0.1);
  assert.equal(exactFrontEdge.standingAt, "front");
  assert.equal(exactFrontEdge.effectiveStopFloat, 3);
});


