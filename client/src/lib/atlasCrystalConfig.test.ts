import test from "node:test";
import assert from "node:assert/strict";
import { ATLAS_ORB_STATES } from "./atlasSchema";
import { ATLAS_CRYSTAL_STATE_SPECS, getAtlasCrystalSpec } from "./atlasCrystalConfig";

test("ATLAS_CRYSTAL_STATE_SPECS provides tuned CrystalizedBall parameters for all 5 ATLAS Orb states", () => {
  for (const orbState of ATLAS_ORB_STATES) {
    const spec = getAtlasCrystalSpec(orbState.id);
    assert.equal(spec.stateId, orbState.id);
    assert.match(spec.color, /^#[0-9A-Fa-f]{6}$/);
    assert.ok(spec.size >= 0.6 && spec.size <= 0.9);
    assert.ok(spec.strands >= 1 && spec.strands <= 8);
    assert.ok(spec.particleCount >= 10000 && spec.particleCount <= 40000);
  }
});

test("idle defaults to ATLAS Electric Cobalt (#4F8BFF) and processing intensifies speed & crackle", () => {
  const idle = ATLAS_CRYSTAL_STATE_SPECS.idle;
  const processing = ATLAS_CRYSTAL_STATE_SPECS.processing;
  assert.equal(idle.color, "#4F8BFF");
  assert.equal(idle.preset, "abyss");
  assert.ok(processing.speed > idle.speed);
  assert.ok(processing.crackle > idle.crackle);
  assert.equal(processing.color, "#F59E0B");
});
