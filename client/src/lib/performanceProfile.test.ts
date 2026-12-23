import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAdaptiveRenderProfile } from './performanceProfile';

test('computeAdaptiveRenderProfile caps DPR and shard density on mobile viewports', () => {
  const mobile = computeAdaptiveRenderProfile({
    viewportWidth: 390,
    devicePixelRatio: 3,
    hardwareConcurrency: 4,
    prefersReducedMotion: false,
  });

  assert.equal(mobile.tier, 'mobile');
  assert.equal(mobile.dpr, 1);
  assert.equal(mobile.fallbackShardCap, 64);
  assert.equal(mobile.enableBloomHalos, false);
  assert.equal(mobile.enableSparkGlints, false);
  assert.ok(mobile.frameIntervalMs >= 45);
});

test('computeAdaptiveRenderProfile preserves full fidelity on high-spec desktop PCs', () => {
  const desktop = computeAdaptiveRenderProfile({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    hardwareConcurrency: 8,
    prefersReducedMotion: false,
  });

  assert.equal(desktop.tier, 'desktop');
  assert.equal(desktop.dpr, 2);
  assert.equal(desktop.fallbackShardCap, 560);
  assert.equal(desktop.webGpuShardCount, 2600);
  assert.equal(desktop.enableBloomHalos, true);
  assert.equal(desktop.enableSparkGlints, true);
});

test('computeAdaptiveRenderProfile lowers particle budget for reduced-motion preference', () => {
  const reduced = computeAdaptiveRenderProfile({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    hardwareConcurrency: 8,
    prefersReducedMotion: true,
  });

  assert.equal(reduced.enableBloomHalos, false);
  assert.equal(reduced.enableSparkGlints, false);
  assert.ok(reduced.fallbackShardCap < 300);
});
