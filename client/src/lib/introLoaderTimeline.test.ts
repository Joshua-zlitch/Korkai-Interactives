import test from "node:test";
import assert from "node:assert/strict";
import {
  INTRO_BOOT_LINE,
  computeIntroTimelineFrame,
  evaluateBootEase,
  getIntroDurationMs,
} from "./introLoaderTimeline";

test("evaluateBootEase is bounded 0..1 and monotonic across timeline samples", () => {
  assert.equal(evaluateBootEase(-0.5), 0);
  assert.equal(evaluateBootEase(0), 0);
  assert.equal(evaluateBootEase(1), 1);
  assert.equal(evaluateBootEase(1.4), 1);

  let prev = 0;
  for (let i = 1; i <= 50; i++) {
    const val = evaluateBootEase(i / 50);
    assert.ok(val >= prev - 1e-6, `Expected monotonic progress at step ${i}: ${val} >= ${prev}`);
    assert.ok(val >= 0 && val <= 1);
    prev = val;
  }
});

test("computeIntroTimelineFrame transitions typing, status, and SYSTEM READY cleanly", () => {
  const duration = getIntroDurationMs(false);
  const start = computeIntroTimelineFrame(0, false);
  assert.equal(start.progress, 0);
  assert.equal(start.status, "INITIALIZING");
  assert.equal(start.ready, false);

  const mid = computeIntroTimelineFrame(duration * 0.65, false);
  assert.equal(mid.typedChars, INTRO_BOOT_LINE.length);
  assert.ok(mid.progress > 50 && mid.progress < 100);
  assert.equal(mid.status, "LINKING NODE");

  const done = computeIntroTimelineFrame(duration, false);
  assert.equal(done.progress, 100);
  assert.equal(done.typedChars, INTRO_BOOT_LINE.length);
  assert.equal(done.status, "SYSTEM READY");
  assert.equal(done.ready, true);
});

test("reduced motion shortens intro loader duration", () => {
  assert.ok(getIntroDurationMs(true) < getIntroDurationMs(false));
  const doneReduced = computeIntroTimelineFrame(getIntroDurationMs(true), true);
  assert.equal(doneReduced.progress, 100);
  assert.equal(doneReduced.ready, true);
});
