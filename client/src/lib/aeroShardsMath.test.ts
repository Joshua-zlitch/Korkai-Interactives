import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AERO_DEPTHS,
  computeRibbonPoint,
  computeRingBand,
  computeShardPixelSize,
  generateFallbackShards,
  mixRgb,
  parseHexColor,
  smootherstep,
} from './aeroShardsMath';

test('parseHexColor parses 6-digit, 3-digit, and fallback values', () => {
  assert.deepEqual(parseHexColor('#5FA392', [0, 0, 0]), [95, 163, 146]);
  assert.deepEqual(parseHexColor('#ec7354', [0, 0, 0]), [236, 115, 84]);
  assert.deepEqual(parseHexColor('#0f8', [0, 0, 0]), [0, 255, 136]);
  assert.deepEqual(parseHexColor('invalid', [12, 34, 56]), [12, 34, 56]);
});

test('mixRgb clamps blend factor and interpolates accurately', () => {
  assert.deepEqual(mixRgb([0, 0, 0], [100, 200, 50], 0.5), [50, 100, 25]);
  assert.deepEqual(mixRgb([10, 20, 30], [100, 200, 250], -2), [10, 20, 30]);
  assert.deepEqual(mixRgb([10, 20, 30], [100, 200, 250], 5), [100, 200, 250]);
});

test('smootherstep satisfies boundary and midpoint properties', () => {
  assert.equal(smootherstep(-1), 0);
  assert.equal(smootherstep(0), 0);
  assert.equal(smootherstep(0.5), 0.5);
  assert.equal(smootherstep(1), 1);
  assert.equal(smootherstep(2), 1);
});

test('generateFallbackShards produces exact count distributed across all 5 depth levels', () => {
  const shards = generateFallbackShards(680, 1337);
  assert.equal(shards.length, 680);
  const perLevel = [0, 0, 0, 0, 0];
  for (const shard of shards) {
    assert.ok(shard.level >= 0 && shard.level < AERO_DEPTHS.length);
    assert.ok(shard.outline.length >= 3 && shard.outline.length <= 5);
    perLevel[shard.level] += 1;
  }
  for (const count of perLevel) {
    assert.ok(count > 0);
  }
});

test('computeShardPixelSize preserves dramatic foreground-to-background depth separation', () => {
  const focal = 520;
  const nearSize = computeShardPixelSize(focal, AERO_DEPTHS[0], 1.2, 0, 1, 1, 1.5);
  const midSize = computeShardPixelSize(focal, AERO_DEPTHS[2], 1.2, 2, 1, 1, 1.5);
  const farSize = computeShardPixelSize(focal, AERO_DEPTHS[4], 1.2, 4, 1, 1, 1.5);
  assert.ok(nearSize > midSize * 2.2, `expected near (${nearSize}) > 2.2x mid (${midSize})`);
  assert.ok(midSize > farSize * 1.6, `expected mid (${midSize}) > 1.6x far (${farSize})`);
  assert.ok(nearSize > farSize * 4.5, `expected near (${nearSize}) > 4.5x far (${farSize})`);
});

test('computeRibbonPoint returns finite 3D coordinates for every placement mode', () => {
  const placements = ['full', 'left', 'right', 'center'] as const;
  for (const placement of placements) {
    for (let level = 0; level < AERO_DEPTHS.length; level += 1) {
      const [x, y, z] = computeRibbonPoint(placement, level, 0.5, 1.25);
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z));
    }
  }
});

test('computeRingBand peaks near the expanding wave radius and decays at expiry', () => {
  const atWave = computeRingBand(0.54, 0, 0, [{ x: 0, y: 0, age: 0.4 }]);
  const farAway = computeRingBand(2.5, 0, 0, [{ x: 0, y: 0, age: 0.4 }]);
  const expired = computeRingBand(0.54, 0, 0, [{ x: 0, y: 0, age: 3.0 }]);
  assert.ok(atWave > 0.5);
  assert.ok(farAway < 0.01);
  assert.equal(expired, 0);
});
