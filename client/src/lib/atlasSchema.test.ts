import test from "node:test";
import assert from "node:assert/strict";
import {
  ATLAS_ORB_ASSET,
  ATLAS_ORB_STATES,
  ATLAS_PIPELINE_STAGES,
  ATLAS_SURFACE_TOKENS,
  ATLAS_TYPOGRAPHY,
  ATLAS_UX_CONTRACTS,
} from "./atlasSchema";

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

test("ATLAS_SURFACE_TOKENS defines core OKLCH and hex design tokens", () => {
  assert.equal(ATLAS_SURFACE_TOKENS.length, 8);
  assert.equal(ATLAS_SURFACE_TOKENS[0].oklch, "oklch(0.18 0.017 265)");
  for (const token of ATLAS_SURFACE_TOKENS) {
    assert.match(token.hex, HEX_RE, `Invalid hex for ${token.name}`);
    assert.ok(token.oklch.startsWith("oklch("));
  }
});

test("ATLAS_ORB_STATES covers all 5 Orb.tsx runtime states with authentic orb.png asset", () => {
  assert.equal(ATLAS_ORB_ASSET, "/assets/atlas/orb.png");
  assert.deepEqual(
    ATLAS_ORB_STATES.map((s) => s.id),
    ["idle", "listening", "thinking", "speaking", "processing"]
  );
  for (const state of ATLAS_ORB_STATES) {
    assert.match(state.hex, HEX_RE);
    assert.match(state.softHex, HEX_RE);
    assert.ok(state.channels.length >= 2);
  }
});

test("ATLAS_TYPOGRAPHY, UX-03 pipeline, and UX-01..04 contracts match Atlas-Remake docs", () => {
  assert.deepEqual(
    ATLAS_TYPOGRAPHY.slice(0, 2).map((t) => t.family),
    ["Sora", "Manrope"]
  );
  assert.equal(ATLAS_PIPELINE_STAGES.length, 7);
  assert.equal(ATLAS_PIPELINE_STAGES[0], "User Input");
  assert.equal(ATLAS_PIPELINE_STAGES[6], "Response");
  assert.deepEqual(
    ATLAS_UX_CONTRACTS.map((c) => c.code),
    ["UX-01", "UX-02", "UX-03", "UX-04"]
  );
});
