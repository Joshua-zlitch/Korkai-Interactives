import test from "node:test";
import assert from "node:assert/strict";
import {
  buildNormalMapFromRgba,
  computeDynamicLampState,
  computeSobelNormalVector,
  computeSpecularGlint,
  packNormalToByteRgb,
} from "./mandapamShaderMath";

test("computeSobelNormalVector points straight out on flat surface", () => {
  const n = computeSobelNormalVector(
    { tl: 0.5, tc: 0.5, tr: 0.5, ml: 0.5, mr: 0.5, bl: 0.5, bc: 0.5, br: 0.5 },
    3
  );
  assert.ok(Math.abs(n.x) < 1e-6);
  assert.ok(Math.abs(n.y) < 1e-6);
  assert.ok(Math.abs(n.z - 1) < 1e-6);
});

test("computeSobelNormalVector tilts toward negative X when height rises to the right", () => {
  const n = computeSobelNormalVector(
    { tl: 0, tc: 0.5, tr: 1, ml: 0, mr: 1, bl: 0, bc: 0.5, br: 1 },
    2
  );
  assert.ok(n.x < -0.5, `expected n.x < -0.5, got ${n.x}`);
  assert.ok(Math.abs(n.y) < 1e-6);
  assert.ok(n.z > 0);
});

test("packNormalToByteRgb maps flat normal (0,0,1) to (128,128,255)", () => {
  const [r, g, b] = packNormalToByteRgb({ x: 0, y: 0, z: 1 });
  assert.equal(r, 128);
  assert.equal(g, 128);
  assert.equal(b, 255);
});

test("computeDynamicLampState shifts horizontally with cursor look and stays bounded", () => {
  const left = computeDynamicLampState(0, 46.5, 50, 0);
  const right = computeDynamicLampState(0, 53.5, 50, 0);
  assert.ok(left.position.x < right.position.x);
  assert.ok(left.flicker > 0.85 && left.flicker < 1.15);
  assert.ok(left.sanctumPosition.z < -3000);
});

test("computeSpecularGlint peaks along the reflection half-vector and vanishes behind surface", () => {
  const peak = computeSpecularGlint(
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 0, z: 1 },
    48
  );
  const grazing = computeSpecularGlint(
    { x: 0, y: 0, z: 1 },
    { x: 0.9, y: 0, z: 0.1 },
    { x: 0, y: 0, z: 1 },
    48
  );
  const back = computeSpecularGlint(
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 0, z: -1 },
    { x: 0, y: 0, z: 1 },
    48
  );
  assert.ok(Math.abs(peak - 1) < 1e-6);
  assert.ok(grazing < peak * 0.2);
  assert.equal(back, 0);
});

test("buildNormalMapFromRgba encodes tangent normals and relief mask across an edge", () => {
  const width = 4;
  const height = 4;
  const src = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const val = x >= 2 ? 255 : 0;
      const i = (y * width + x) * 4;
      src[i] = val;
      src[i + 1] = val;
      src[i + 2] = val;
      src[i + 3] = 255;
    }
  }
  const out = buildNormalMapFromRgba(src, width, height, 2.5);
  const edgeIdx = (1 * width + 1) * 4; // dark pixel immediately left of bright step
  assert.ok(out[edgeIdx] < 120, `expected tilted R normal < 120, got ${out[edgeIdx]}`);
  assert.ok(out[edgeIdx + 3] > 80, "expected edge alpha relief mask to highlight step");
});
