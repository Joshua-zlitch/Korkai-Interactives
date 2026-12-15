import test from "node:test";
import assert from "node:assert/strict";
import {
  COMBAT_CONSTANTS,
  clampToArena,
  createInitialCombatState,
  screenToArenaWorld,
  startNewRun,
  stepCombatSimulation,
  type InputSnapshot,
} from "./tartarusCombatEngine";

const IDLE_INPUT: InputSnapshot = {
  moveX: 0,
  moveY: 0,
  aimX: 80,
  aimY: 0,
  fireJustPressed: false,
  fireHeld: false,
  poseidonJustPressed: false,
  hephaestusJustPressed: false,
  hermesJustPressed: false,
};

test("clampToArena restricts entities inside the circular sanctum boundary", () => {
  const inside = clampToArena(40, 30, 20);
  assert.equal(inside.clamped, false);
  assert.equal(inside.x, 40);
  assert.equal(inside.y, 30);

  const outside = clampToArena(500, 0, 20);
  assert.equal(outside.clamped, true);
  assert.equal(Math.round(outside.x), COMBAT_CONSTANTS.arenaRadius - 20);
});

test("screenToArenaWorld maps live client coordinates accurately to centered arena space", () => {
  const center = screenToArenaWorld(
    500,
    350,
    { left: 100, top: 100, width: 800, height: 500 },
    800,
    500
  );
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);

  const rightMid = screenToArenaWorld(
    900,
    350,
    { left: 100, top: 100, width: 800, height: 500 },
    800,
    500
  );
  assert.equal(rightMid.x, 400);
  assert.equal(rightMid.y, 0);
});

test("player movement, bolt firing, Hermes dash, and Poseidon projectile clear work deterministically", () => {
  const state = createInitialCombatState();
  startNewRun(state);
  assert.equal(state.phase, "playing");

  // Move right and fire bolt
  stepCombatSimulation(state, 0.04, {
    ...IDLE_INPUT,
    moveX: 1,
    fireJustPressed: true,
  });
  assert.ok(state.player.x > 0, "Zeus should move right");
  assert.equal(state.projectiles.length, 1, "Zeus bolt should spawn");
  assert.ok(state.player.boltCooldown > 0);

  // Hermes Phase Dash grants invulnerability and afterimages
  stepCombatSimulation(state, 0.04, {
    ...IDLE_INPUT,
    moveY: -1,
    hermesJustPressed: true,
  });
  assert.ok(state.player.dashTimer > 0);
  assert.ok(state.player.invulnTimer > 0);
  assert.ok(state.afterimages.length > 0);

  // Poseidon Pulse clears nearby hostile projectiles
  state.projectiles.push({
    id: 999,
    fromPlayer: false,
    x: state.player.x + 50,
    y: state.player.y,
    vx: -100,
    vy: 0,
    radius: 6,
    damage: 1,
    life: 2,
    color: "#C084FC",
  });
  stepCombatSimulation(state, 0.03, {
    ...IDLE_INPUT,
    poseidonJustPressed: true,
  });
  assert.equal(
    state.projectiles.some((p) => !p.fromPlayer),
    false,
    "Poseidon Pulse must clear nearby enemy projectiles"
  );
});

test("Hephaestus Smite triggers hitstop, KO transition, and score increment", () => {
  const state = createInitialCombatState();
  startNewRun(state);
  state.pendingSpawns = [];
  state.enemies.push({
    id: 50,
    archetype: "swarmer",
    x: 60,
    y: 0,
    vx: 0,
    vy: 0,
    radius: 13,
    hp: 30,
    maxHp: 30,
    phase: "move",
    phaseTimer: 1,
    hasToken: false,
    targetX: 0,
    targetY: 0,
    orbitSign: 1,
    hitFlashTimer: 0,
    stunTimer: 0,
    koTimer: 0,
    koDuration: 0.28,
  });

  stepCombatSimulation(state, 0.03, {
    ...IDLE_INPUT,
    aimX: 60,
    aimY: 0,
    hephaestusJustPressed: true,
  });

  assert.equal(state.enemies[0].phase, "ko", "Defeated enemy should enter KO dissolve state rather than disappearing on the exact hit frame");
  assert.ok(state.hitstopTimer > 0, "Heavy kill should trigger hitstop");
  assert.ok(state.score > 0);
  assert.equal(state.defeated, 1);
});

test("enemy contact reaches gameover with frozen runSnapshot", () => {
  const state = createInitialCombatState();
  startNewRun(state);
  state.pendingSpawns = [];
  state.player.hp = 1;
  state.player.invulnTimer = 0;

  state.enemies.push({
    id: 77,
    archetype: "swarmer",
    x: 5,
    y: 0,
    vx: 0,
    vy: 0,
    radius: 13,
    hp: 30,
    maxHp: 30,
    phase: "move",
    phaseTimer: 1,
    hasToken: false,
    targetX: 0,
    targetY: 0,
    orbitSign: 1,
    hitFlashTimer: 0,
    stunTimer: 0,
    koTimer: 0,
    koDuration: 0.28,
  });

  // Trigger contact hurt -> enters defeat beat
  stepCombatSimulation(state, 0.03, IDLE_INPUT);
  assert.equal(state.player.hp, 0);
  assert.ok(state.defeatBeatTimer > 0);

  // Advance past defeat beat
  for (let i = 0; i < 20; i++) {
    stepCombatSimulation(state, 0.04, IDLE_INPUT);
  }
  assert.equal(state.phase, "gameover");
  assert.ok(state.runSnapshot !== null);
  assert.equal(state.runSnapshot?.outcome, "gameover");
});
