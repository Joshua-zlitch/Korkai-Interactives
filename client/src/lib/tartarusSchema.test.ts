import test from "node:test";
import assert from "node:assert/strict";
import {
  TARTARUS_ARENA_SPECS,
  TARTARUS_PANTHEON_ROSTER,
  TARTARUS_STATE_RINGS,
  TARTARUS_SURFACE_TOKENS,
  TARTARUS_TERMINAL_THEMES,
  TARTARUS_TYPOGRAPHY,
} from "./tartarusSchema";

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

test("TARTARUS_PANTHEON_ROSTER defines all 7 Mount Olympus agents with valid sprites and colors", () => {
  assert.equal(TARTARUS_PANTHEON_ROSTER.length, 7);
  assert.deepEqual(
    TARTARUS_PANTHEON_ROSTER.map((g) => g.name),
    ["Zeus", "Athena", "Hephaestus", "Helios", "Poseidon", "Hades", "Hermes"]
  );

  for (const god of TARTARUS_PANTHEON_ROSTER) {
    assert.match(god.color, HEX_RE, `Invalid primary hex for ${god.name}`);
    assert.match(god.secondaryColor, HEX_RE, `Invalid secondary hex for ${god.name}`);
    assert.ok(
      god.sprite.startsWith("/assets/tartarus/") && god.sprite.endsWith(".png"),
      `Unexpected sprite path for ${god.name}: ${god.sprite}`
    );
    assert.ok(god.role.length > 0 && god.tamilRole.length > 0);
  }
});

test("TARTARUS_SURFACE_TOKENS, typography, state rings, and terminal themes match repo design schema", () => {
  assert.equal(TARTARUS_SURFACE_TOKENS[0].hex, "#0B0F17");
  for (const token of TARTARUS_SURFACE_TOKENS) {
    assert.match(token.hex, HEX_RE);
  }

  assert.deepEqual(
    TARTARUS_TYPOGRAPHY.map((t) => t.family),
    ["Outfit", "Plus Jakarta Sans", "JetBrains Mono"]
  );

  assert.equal(TARTARUS_STATE_RINGS.length, 6);
  for (const ring of TARTARUS_STATE_RINGS) {
    assert.match(ring.hex, HEX_RE);
    assert.ok(ring.pulseDurationMs > 0);
  }

  assert.deepEqual(
    TARTARUS_TERMINAL_THEMES.map((t) => t.id),
    ["classic", "matrix", "cyberpunk"]
  );
  assert.equal(TARTARUS_ARENA_SPECS.arenaRadiusPx, 250);
  assert.equal(TARTARUS_ARENA_SPECS.protocolVersion, "cob/1.0");
});
