export type CombatPhase = "title" | "playing" | "paused" | "victory" | "gameover";

export type EnemyArchetype = "swarmer" | "orbiter" | "charger";

export type EnemyBehaviorPhase = "move" | "telegraph" | "attack" | "recover" | "ko";

export type SoundEventKind =
  | "bolt"
  | "hit"
  | "heavyHit"
  | "kill"
  | "poseidon"
  | "hephaestus"
  | "hermes"
  | "telegraph"
  | "hurt"
  | "waveClear"
  | "victory"
  | "gameover";

export interface InputSnapshot {
  moveX: number;
  moveY: number;
  aimX: number;
  aimY: number;
  fireJustPressed: boolean;
  fireHeld: boolean;
  poseidonJustPressed: boolean;
  hephaestusJustPressed: boolean;
  hermesJustPressed: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  aimAngle: number;
  hp: number;
  maxHp: number;
  invulnTimer: number;
  hitFlashTimer: number;
  dashTimer: number;
  dashDirX: number;
  dashDirY: number;
  gaitDist: number;
  squashX: number;
  squashY: number;
  boltCooldown: number;
  poseidonCooldown: number;
  hephaestusCooldown: number;
  hermesCooldown: number;
  bufferedBolt: number;
  bufferedDash: number;
}

export interface EnemyEntity {
  id: number;
  archetype: EnemyArchetype;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  phase: EnemyBehaviorPhase;
  phaseTimer: number;
  hasToken: boolean;
  targetX: number;
  targetY: number;
  orbitSign: number;
  hitFlashTimer: number;
  stunTimer: number;
  koTimer: number;
  koDuration: number;
}

export interface ProjectileEntity {
  id: number;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  color: string;
}

export interface ShockwaveEffect {
  kind: "poseidon" | "hephaestus" | "boltArc";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface AfterimageGhost {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface RunSnapshot {
  score: number;
  bestScore: number;
  wave: number;
  totalWaves: number;
  defeated: number;
  damageTaken: number;
  elapsedSeconds: number;
  outcome: "victory" | "gameover";
}

export interface CombatSimState {
  phase: CombatPhase;
  wave: number;
  totalWaves: number;
  score: number;
  bestScore: number;
  combo: number;
  comboTimer: number;
  defeated: number;
  damageTaken: number;
  elapsedSeconds: number;
  waveBannerTimer: number;
  waveClearDelay: number;
  pendingSpawns: EnemyArchetype[];
  spawnTimer: number;
  hitstopTimer: number;
  trauma: number;
  defeatBeatTimer: number;
  nextEntityId: number;
  particleCursor: number;
  player: PlayerState;
  enemies: EnemyEntity[];
  projectiles: ProjectileEntity[];
  effects: ShockwaveEffect[];
  afterimages: AfterimageGhost[];
  particles: PooledParticle[];
  soundQueue: SoundEventKind[];
  runSnapshot: RunSnapshot | null;
}

export const COMBAT_CONSTANTS = {
  arenaRadius: 232,
  playerRadius: 18,
  maxHp: 5,
  totalWaves: 3,
  particlePoolSize: 180,
  maxAttackTokens: 3,
  boltCooldown: 0.24,
  poseidonCooldown: 4.0,
  hephaestusCooldown: 5.5,
  hermesCooldown: 2.4,
  poseidonMaxRadius: 168,
  hephaestusRadius: 84,
} as const;

const WAVE_SPAWN_LISTS: EnemyArchetype[][] = [
  ["swarmer", "swarmer", "swarmer", "orbiter", "swarmer", "orbiter"],
  ["swarmer", "orbiter", "charger", "swarmer", "orbiter", "swarmer", "charger", "orbiter"],
  ["charger", "swarmer", "orbiter", "charger", "swarmer", "orbiter", "charger", "swarmer", "orbiter", "charger"],
];

export function clampToArena(x: number, y: number, margin = 20): { x: number; y: number; clamped: boolean } {
  const maxR = Math.max(10, COMBAT_CONSTANTS.arenaRadius - margin);
  const distSq = x * x + y * y;
  if (distSq <= maxR * maxR) {
    return { x, y, clamped: false };
  }
  const dist = Math.sqrt(distSq) || 1;
  return {
    x: (x / dist) * maxR,
    y: (y / dist) * maxR,
    clamped: true,
  };
}

export function screenToArenaWorld(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  worldWidth: number,
  worldHeight: number
): { x: number; y: number } {
  const safeW = Math.max(1, rect.width);
  const safeH = Math.max(1, rect.height);
  const normX = (clientX - rect.left) / safeW;
  const normY = (clientY - rect.top) / safeH;
  return {
    x: normX * worldWidth - worldWidth * 0.5,
    y: normY * worldHeight - worldHeight * 0.5,
  };
}

function createParticlePool(): PooledParticle[] {
  const pool: PooledParticle[] = new Array(COMBAT_CONSTANTS.particlePoolSize);
  for (let i = 0; i < COMBAT_CONSTANTS.particlePoolSize; i++) {
    pool[i] = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 0.4,
      color: "#FEF08A",
    };
  }
  return pool;
}

export function spawnParticles(
  state: CombatSimState,
  x: number,
  y: number,
  count: number,
  color: string,
  speedMin: number,
  speedMax: number,
  size = 3.5,
  life = 0.42
): void {
  const pool = state.particles;
  const len = pool.length;
  for (let i = 0; i < count; i++) {
    const p = pool[state.particleCursor % len];
    state.particleCursor = (state.particleCursor + 1) % len;
    const angle = (Math.PI * 2 * i) / Math.max(1, count) + ((state.particleCursor * 0.618) % 1) * 0.85;
    const speed = speedMin + ((i * 37 + state.particleCursor * 17) % 100) / 100 * (speedMax - speedMin);
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed;
    p.size = size;
    p.life = life;
    p.maxLife = life;
    p.color = color;
  }
}

export function createInitialCombatState(bestScore = 0): CombatSimState {
  return {
    phase: "title",
    wave: 1,
    totalWaves: COMBAT_CONSTANTS.totalWaves,
    score: 0,
    bestScore,
    combo: 0,
    comboTimer: 0,
    defeated: 0,
    damageTaken: 0,
    elapsedSeconds: 0,
    waveBannerTimer: 0,
    waveClearDelay: 0,
    pendingSpawns: [],
    spawnTimer: 0,
    hitstopTimer: 0,
    trauma: 0,
    defeatBeatTimer: 0,
    nextEntityId: 1,
    particleCursor: 0,
    player: {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      aimAngle: -Math.PI * 0.5,
      hp: COMBAT_CONSTANTS.maxHp,
      maxHp: COMBAT_CONSTANTS.maxHp,
      invulnTimer: 0,
      hitFlashTimer: 0,
      dashTimer: 0,
      dashDirX: 0,
      dashDirY: -1,
      gaitDist: 0,
      squashX: 1,
      squashY: 1,
      boltCooldown: 0,
      poseidonCooldown: 0,
      hephaestusCooldown: 0,
      hermesCooldown: 0,
      bufferedBolt: 0,
      bufferedDash: 0,
    },
    enemies: [],
    projectiles: [],
    effects: [],
    afterimages: [],
    particles: createParticlePool(),
    soundQueue: [],
    runSnapshot: null,
  };
}

export function startNewRun(state: CombatSimState): void {
  const keepBest = state.bestScore;
  const fresh = createInitialCombatState(keepBest);
  Object.assign(state, fresh);
  state.phase = "playing";
  state.wave = 1;
  state.pendingSpawns = [...WAVE_SPAWN_LISTS[0]];
  state.spawnTimer = 0.45;
  state.waveBannerTimer = 1.6;
}

function countActiveAttackTokens(enemies: EnemyEntity[]): number {
  let count = 0;
  for (const e of enemies) {
    if (e.hasToken && e.phase !== "ko") count++;
  }
  return count;
}

function createEnemy(state: CombatSimState, archetype: EnemyArchetype): EnemyEntity {
  const id = state.nextEntityId++;
  const angle = ((id * 2.39996) % (Math.PI * 2));
  const spawnR = COMBAT_CONSTANTS.arenaRadius - 28;
  const x = Math.cos(angle) * spawnR;
  const y = Math.sin(angle) * spawnR;
  const waveScale = 1 + (state.wave - 1) * 0.16;

  if (archetype === "orbiter") {
    return {
      id,
      archetype,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 15,
      hp: Math.round(42 * waveScale),
      maxHp: Math.round(42 * waveScale),
      phase: "move",
      phaseTimer: 1.25,
      hasToken: false,
      targetX: 0,
      targetY: 0,
      orbitSign: id % 2 === 0 ? 1 : -1,
      hitFlashTimer: 0,
      stunTimer: 0,
      koTimer: 0,
      koDuration: 0.32,
    };
  }

  if (archetype === "charger") {
    return {
      id,
      archetype,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 19,
      hp: Math.round(74 * waveScale),
      maxHp: Math.round(74 * waveScale),
      phase: "move",
      phaseTimer: 1.35,
      hasToken: false,
      targetX: 0,
      targetY: 0,
      orbitSign: 1,
      hitFlashTimer: 0,
      stunTimer: 0,
      koTimer: 0,
      koDuration: 0.38,
    };
  }

  return {
    id,
    archetype: "swarmer",
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 13,
    hp: Math.round(30 * waveScale),
    maxHp: Math.round(30 * waveScale),
    phase: "move",
    phaseTimer: 0.9,
    hasToken: false,
    targetX: 0,
    targetY: 0,
    orbitSign: id % 2 === 0 ? 1 : -1,
    hitFlashTimer: 0,
    stunTimer: 0,
    koTimer: 0,
    koDuration: 0.28,
  };
}

function damageEnemy(
  state: CombatSimState,
  enemy: EnemyEntity,
  amount: number,
  knockX: number,
  knockY: number,
  heavy = false
): void {
  if (enemy.phase === "ko") return;
  enemy.hp -= amount;
  enemy.hitFlashTimer = heavy ? 0.08 : 0.055;
  enemy.vx += knockX;
  enemy.vy += knockY;

  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.phase = "ko";
    enemy.hasToken = false;
    enemy.koTimer = enemy.koDuration;
    state.defeated += 1;
    state.combo += 1;
    state.comboTimer = 3.2;
    const basePts = enemy.archetype === "charger" ? 180 : enemy.archetype === "orbiter" ? 130 : 90;
    state.score += basePts + Math.min(state.combo, 10) * 15;
    if (state.score > state.bestScore) state.bestScore = state.score;
    state.hitstopTimer = Math.max(state.hitstopTimer, heavy ? 0.055 : 0.032);
    state.trauma = Math.min(1, state.trauma + (heavy ? 0.36 : 0.2));
    const burstColor =
      enemy.archetype === "charger" ? "#FB923C" : enemy.archetype === "orbiter" ? "#C084FC" : "#F43F5E";
    spawnParticles(state, enemy.x, enemy.y, heavy ? 20 : 14, burstColor, 55, 195, 4, 0.45);
    state.soundQueue.push("kill");
  } else {
    if (heavy) {
      state.hitstopTimer = Math.max(state.hitstopTimer, 0.04);
      state.trauma = Math.min(1, state.trauma + 0.22);
      state.soundQueue.push("heavyHit");
    } else {
      state.soundQueue.push("hit");
    }
    spawnParticles(state, enemy.x, enemy.y, heavy ? 10 : 5, "#FEF08A", 40, 120, 3, 0.28);
  }
}

function hurtPlayer(state: CombatSimState, knockX: number, knockY: number): void {
  const p = state.player;
  if (p.invulnTimer > 0 || p.dashTimer > 0 || state.defeatBeatTimer > 0) return;

  p.hp = Math.max(0, p.hp - 1);
  state.damageTaken += 1;
  state.combo = 0;
  state.comboTimer = 0;
  p.invulnTimer = 0.9;
  p.hitFlashTimer = 0.14;
  p.vx += knockX;
  p.vy += knockY;
  p.squashX = 1.24;
  p.squashY = 0.78;
  state.hitstopTimer = Math.max(state.hitstopTimer, 0.06);
  state.trauma = Math.min(1, state.trauma + 0.58);
  spawnParticles(state, p.x, p.y, 18, "#F43F5E", 65, 190, 4, 0.48);
  state.soundQueue.push("hurt");

  if (p.hp <= 0) {
    state.defeatBeatTimer = 0.52;
  }
}

function fireZeusBolt(state: CombatSimState): void {
  const p = state.player;
  const speed = 480;
  const dx = Math.cos(p.aimAngle);
  const dy = Math.sin(p.aimAngle);

  state.projectiles.push({
    id: state.nextEntityId++,
    fromPlayer: true,
    x: p.x + dx * 18,
    y: p.y + dy * 18,
    vx: dx * speed,
    vy: dy * speed,
    radius: 7,
    damage: 20,
    life: 0.95,
    color: "#FEF08A",
  });

  p.boltCooldown = COMBAT_CONSTANTS.boltCooldown;
  p.squashX = 0.88;
  p.squashY = 1.14;
  spawnParticles(state, p.x + dx * 16, p.y + dy * 16, 4, "#FEF08A", 40, 110, 2.5, 0.2);
  state.soundQueue.push("bolt");
}

function triggerPoseidonPulse(state: CombatSimState): void {
  const p = state.player;
  p.poseidonCooldown = COMBAT_CONSTANTS.poseidonCooldown;
  p.squashX = 1.22;
  p.squashY = 0.82;
  state.trauma = Math.min(1, state.trauma + 0.28);

  state.effects.push({
    kind: "poseidon",
    x: p.x,
    y: p.y,
    radius: 18,
    maxRadius: COMBAT_CONSTANTS.poseidonMaxRadius,
    life: 0.42,
    maxLife: 0.42,
    color: "#38BDF8",
  });

  // Clear hostile projectiles within pulse radius
  state.projectiles = state.projectiles.filter((proj) => {
    if (proj.fromPlayer) return true;
    const dist = Math.hypot(proj.x - p.x, proj.y - p.y);
    if (dist <= COMBAT_CONSTANTS.poseidonMaxRadius) {
      spawnParticles(state, proj.x, proj.y, 4, "#38BDF8", 35, 95, 2.5, 0.25);
      return false;
    }
    return true;
  });

  // Knock back & damage nearby enemies
  for (const enemy of state.enemies) {
    if (enemy.phase === "ko") continue;
    const dx = enemy.x - p.x;
    const dy = enemy.y - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist <= COMBAT_CONSTANTS.poseidonMaxRadius) {
      const push = 310;
      enemy.stunTimer = Math.max(enemy.stunTimer, 0.45);
      if (enemy.phase === "telegraph") {
        enemy.phase = "move";
        enemy.hasToken = false;
        enemy.phaseTimer = 0.7;
      }
      damageEnemy(state, enemy, 22, (dx / dist) * push, (dy / dist) * push, false);
    }
  }

  spawnParticles(state, p.x, p.y, 18, "#38BDF8", 90, 220, 3.5, 0.45);
  state.soundQueue.push("poseidon");
}

function triggerHephaestusSmite(state: CombatSimState, aimX: number, aimY: number): void {
  const p = state.player;
  p.hephaestusCooldown = COMBAT_CONSTANTS.hephaestusCooldown;
  const clampedTarget = clampToArena(aimX, aimY, 26);

  state.effects.push({
    kind: "hephaestus",
    x: clampedTarget.x,
    y: clampedTarget.y,
    radius: 12,
    maxRadius: COMBAT_CONSTANTS.hephaestusRadius,
    life: 0.48,
    maxLife: 0.48,
    color: "#F59E0B",
  });

  let struckAny = false;
  for (const enemy of state.enemies) {
    if (enemy.phase === "ko") continue;
    const dx = enemy.x - clampedTarget.x;
    const dy = enemy.y - clampedTarget.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist <= COMBAT_CONSTANTS.hephaestusRadius + enemy.radius) {
      struckAny = true;
      enemy.stunTimer = Math.max(enemy.stunTimer, 0.9);
      damageEnemy(state, enemy, 46, (dx / dist) * 210, (dy / dist) * 210, true);
    }
  }

  if (struckAny) {
    state.hitstopTimer = Math.max(state.hitstopTimer, 0.055);
  }
  state.trauma = Math.min(1, state.trauma + 0.42);
  spawnParticles(state, clampedTarget.x, clampedTarget.y, 24, "#F59E0B", 70, 230, 4.5, 0.52);
  state.soundQueue.push("hephaestus");
}

function triggerHermesDash(state: CombatSimState, moveX: number, moveY: number): void {
  const p = state.player;
  let dirX = moveX;
  let dirY = moveY;
  const len = Math.hypot(dirX, dirY);
  if (len > 0.05) {
    dirX /= len;
    dirY /= len;
  } else {
    dirX = Math.cos(p.aimAngle);
    dirY = Math.sin(p.aimAngle);
  }
  p.dashDirX = dirX;
  p.dashDirY = dirY;
  p.dashTimer = 0.19;
  p.invulnTimer = Math.max(p.invulnTimer, 0.24);
  p.hermesCooldown = COMBAT_CONSTANTS.hermesCooldown;
  p.squashX = 1.28;
  p.squashY = 0.74;
  spawnParticles(state, p.x, p.y, 12, "#10B981", 60, 170, 3, 0.34);
  state.soundQueue.push("hermes");
}

export function stepCombatSimulation(
  state: CombatSimState,
  rawDt: number,
  input: InputSnapshot
): void {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  state.soundQueue.length = 0;

  // Real-dt visual decay (trauma, hit flashes, banners, particles)
  state.trauma = Math.max(0, state.trauma - dt * 1.9);
  if (state.waveBannerTimer > 0) state.waveBannerTimer = Math.max(0, state.waveBannerTimer - dt);

  for (const p of state.particles) {
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.pow(0.08, dt);
    p.vy *= Math.pow(0.08, dt);
  }

  for (let i = state.effects.length - 1; i >= 0; i--) {
    const fx = state.effects[i];
    fx.life -= dt;
    if (fx.life <= 0) {
      state.effects.splice(i, 1);
      continue;
    }
    const progress = 1 - fx.life / fx.maxLife;
    fx.radius = fx.maxRadius * (0.15 + 0.85 * Math.sqrt(progress));
  }

  for (let i = state.afterimages.length - 1; i >= 0; i--) {
    state.afterimages[i].life -= dt;
    if (state.afterimages[i].life <= 0) {
      state.afterimages.splice(i, 1);
    }
  }

  if (state.phase !== "playing") {
    return;
  }

  // Hit flash decays in real dt so impact frames stay snappy
  const player = state.player;
  if (player.hitFlashTimer > 0) player.hitFlashTimer = Math.max(0, player.hitFlashTimer - dt);
  for (const enemy of state.enemies) {
    if (enemy.hitFlashTimer > 0) enemy.hitFlashTimer = Math.max(0, enemy.hitFlashTimer - dt);
  }

  // Final beat before Game Over modal
  if (state.defeatBeatTimer > 0) {
    state.defeatBeatTimer -= dt;
    if (state.defeatBeatTimer <= 0) {
      state.phase = "gameover";
      state.runSnapshot = {
        score: state.score,
        bestScore: state.bestScore,
        wave: state.wave,
        totalWaves: state.totalWaves,
        defeated: state.defeated,
        damageTaken: state.damageTaken,
        elapsedSeconds: Math.round(state.elapsedSeconds),
        outcome: "gameover",
      };
      state.soundQueue.push("gameover");
    }
    return;
  }

  // Sim-level hitstop pause
  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  const simDt = dt;
  state.elapsedSeconds += simDt;

  if (state.comboTimer > 0) {
    state.comboTimer -= simDt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  // Cooldowns & input buffers
  player.invulnTimer = Math.max(0, player.invulnTimer - simDt);
  player.boltCooldown = Math.max(0, player.boltCooldown - simDt);
  player.poseidonCooldown = Math.max(0, player.poseidonCooldown - simDt);
  player.hephaestusCooldown = Math.max(0, player.hephaestusCooldown - simDt);
  player.hermesCooldown = Math.max(0, player.hermesCooldown - simDt);
  player.bufferedBolt = Math.max(0, player.bufferedBolt - simDt);
  player.bufferedDash = Math.max(0, player.bufferedDash - simDt);

  if (input.fireJustPressed) player.bufferedBolt = 0.12;
  if (input.hermesJustPressed) player.bufferedDash = 0.12;

  // Aim toward cursor in arena space
  const aimDx = input.aimX - player.x;
  const aimDy = input.aimY - player.y;
  if (aimDx * aimDx + aimDy * aimDy > 4) {
    player.aimAngle = Math.atan2(aimDy, aimDx);
  }

  // Recover squash & stretch smoothly
  const squashRecover = Math.min(1, simDt * 14);
  player.squashX += (1 - player.squashX) * squashRecover;
  player.squashY += (1 - player.squashY) * squashRecover;

  // Trigger abilities
  if ((player.bufferedDash > 0) && player.hermesCooldown <= 0 && player.dashTimer <= 0) {
    player.bufferedDash = 0;
    triggerHermesDash(state, input.moveX, input.moveY);
  }
  if (input.poseidonJustPressed && player.poseidonCooldown <= 0) {
    triggerPoseidonPulse(state);
  }
  if (input.hephaestusJustPressed && player.hephaestusCooldown <= 0) {
    triggerHephaestusSmite(state, input.aimX, input.aimY);
  }
  if ((player.bufferedBolt > 0 || input.fireHeld) && player.boltCooldown <= 0) {
    player.bufferedBolt = 0;
    fireZeusBolt(state);
  }

  // Player locomotion
  const prevX = player.x;
  const prevY = player.y;
  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - simDt);
    player.vx = player.dashDirX * 560;
    player.vy = player.dashDirY * 560;
    state.afterimages.push({ x: player.x, y: player.y, life: 0.18, maxLife: 0.18 });
  } else {
    let mx = input.moveX;
    let my = input.moveY;
    const mLen = Math.hypot(mx, my);
    if (mLen > 1) {
      mx /= mLen;
      my /= mLen;
    }
    const maxSpeed = 205;
    const accel = 1550;
    player.vx += mx * accel * simDt;
    player.vy += my * accel * simDt;
    const damping = Math.pow(0.0012, simDt);
    player.vx *= damping;
    player.vy *= damping;
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > maxSpeed) {
      player.vx = (player.vx / speed) * maxSpeed;
      player.vy = (player.vy / speed) * maxSpeed;
    }
  }

  const nextPos = clampToArena(
    player.x + player.vx * simDt,
    player.y + player.vy * simDt,
    COMBAT_CONSTANTS.playerRadius + 8
  );
  player.x = nextPos.x;
  player.y = nextPos.y;
  player.gaitDist += Math.hypot(player.x - prevX, player.y - prevY);

  // Wave spawning
  if (state.pendingSpawns.length > 0) {
    state.spawnTimer -= simDt;
    const maxConcurrent = 3 + state.wave * 2;
    const aliveCount = state.enemies.filter((e) => e.phase !== "ko").length;
    if (state.spawnTimer <= 0 && aliveCount < maxConcurrent) {
      const nextArchetype = state.pendingSpawns.shift()!;
      const spawned = createEnemy(state, nextArchetype);
      state.enemies.push(spawned);
      spawnParticles(state, spawned.x, spawned.y, 10, "#22D3EE", 40, 120, 3, 0.35);
      state.spawnTimer = Math.max(0.65, 1.45 - state.wave * 0.22);
    }
  }

  // Update enemies with 3 distinct behavior policies + attack token pool
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const enemy = state.enemies[i];

    if (enemy.phase === "ko") {
      enemy.koTimer -= simDt;
      enemy.x += enemy.vx * simDt;
      enemy.y += enemy.vy * simDt;
      enemy.vx *= Math.pow(0.04, simDt);
      enemy.vy *= Math.pow(0.04, simDt);
      if (enemy.koTimer <= 0) {
        state.enemies.splice(i, 1);
      }
      continue;
    }

    if (enemy.stunTimer > 0) {
      enemy.stunTimer = Math.max(0, enemy.stunTimer - simDt);
      enemy.vx *= Math.pow(0.03, simDt);
      enemy.vy *= Math.pow(0.03, simDt);
      const clamped = clampToArena(enemy.x + enemy.vx * simDt, enemy.y + enemy.vy * simDt, enemy.radius + 6);
      enemy.x = clamped.x;
      enemy.y = clamped.y;
      continue;
    }

    const toPlayerX = player.x - enemy.x;
    const toPlayerY = player.y - enemy.y;
    const dist = Math.hypot(toPlayerX, toPlayerY) || 1;
    const dirX = toPlayerX / dist;
    const dirY = toPlayerY / dist;
    const waveSpeedBoost = 1 + (state.wave - 1) * 0.1;

    if (enemy.archetype === "swarmer") {
      // Policy 1: Flanking weave chaser with brief lunge telegraph
      if (enemy.phase === "move") {
        const perpX = -dirY * enemy.orbitSign;
        const perpY = dirX * enemy.orbitSign;
        const weave = Math.sin(state.elapsedSeconds * 4.5 + enemy.id) * 0.55;
        const targetVx = (dirX + perpX * weave) * 108 * waveSpeedBoost;
        const targetVy = (dirY + perpY * weave) * 108 * waveSpeedBoost;
        enemy.vx += (targetVx - enemy.vx) * Math.min(1, simDt * 6);
        enemy.vy += (targetVy - enemy.vy) * Math.min(1, simDt * 6);
        enemy.phaseTimer -= simDt;
        if (
          dist < 82 &&
          enemy.phaseTimer <= 0 &&
          countActiveAttackTokens(state.enemies) < COMBAT_CONSTANTS.maxAttackTokens
        ) {
          enemy.phase = "telegraph";
          enemy.hasToken = true;
          enemy.phaseTimer = 0.34;
          enemy.targetX = dirX;
          enemy.targetY = dirY;
          state.soundQueue.push("telegraph");
        }
      } else if (enemy.phase === "telegraph") {
        enemy.vx *= Math.pow(0.01, simDt);
        enemy.vy *= Math.pow(0.01, simDt);
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          enemy.phase = "attack";
          enemy.phaseTimer = 0.24;
          enemy.vx = enemy.targetX * 265 * waveSpeedBoost;
          enemy.vy = enemy.targetY * 265 * waveSpeedBoost;
        }
      } else if (enemy.phase === "attack") {
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          enemy.phase = "recover";
          enemy.hasToken = false;
          enemy.phaseTimer = 0.45;
        }
      } else {
        enemy.vx *= Math.pow(0.04, simDt);
        enemy.vy *= Math.pow(0.04, simDt);
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          enemy.phase = "move";
          enemy.phaseTimer = 0.9;
        }
      }
    } else if (enemy.archetype === "orbiter") {
      // Policy 2: Ranged kiter maintaining 150-190px standoff + sightline telegraph
      if (enemy.phase === "move") {
        const desiredDist = 165;
        const radialPush = dist < desiredDist - 22 ? -0.9 : dist > desiredDist + 24 ? 0.85 : 0;
        const strafeX = -dirY * enemy.orbitSign;
        const strafeY = dirX * enemy.orbitSign;
        const moveVx = (dirX * radialPush + strafeX * 0.85) * 92 * waveSpeedBoost;
        const moveVy = (dirY * radialPush + strafeY * 0.85) * 92 * waveSpeedBoost;
        enemy.vx += (moveVx - enemy.vx) * Math.min(1, simDt * 5);
        enemy.vy += (moveVy - enemy.vy) * Math.min(1, simDt * 5);
        enemy.phaseTimer -= simDt;
        if (
          enemy.phaseTimer <= 0 &&
          countActiveAttackTokens(state.enemies) < COMBAT_CONSTANTS.maxAttackTokens
        ) {
          enemy.phase = "telegraph";
          enemy.hasToken = true;
          enemy.phaseTimer = 0.55;
          enemy.targetX = player.x;
          enemy.targetY = player.y;
          state.soundQueue.push("telegraph");
        }
      } else if (enemy.phase === "telegraph") {
        enemy.vx *= Math.pow(0.01, simDt);
        enemy.vy *= Math.pow(0.01, simDt);
        enemy.targetX = player.x;
        enemy.targetY = player.y;
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          const shotDx = enemy.targetX - enemy.x;
          const shotDy = enemy.targetY - enemy.y;
          const shotDist = Math.hypot(shotDx, shotDy) || 1;
          const shotSpeed = 235 * waveSpeedBoost;
          state.projectiles.push({
            id: state.nextEntityId++,
            fromPlayer: false,
            x: enemy.x + (shotDx / shotDist) * 16,
            y: enemy.y + (shotDy / shotDist) * 16,
            vx: (shotDx / shotDist) * shotSpeed,
            vy: (shotDy / shotDist) * shotSpeed,
            radius: 6,
            damage: 1,
            life: 2.2,
            color: "#C084FC",
          });
          enemy.phase = "recover";
          enemy.hasToken = false;
          enemy.phaseTimer = 0.75;
        }
      } else {
        enemy.vx *= Math.pow(0.05, simDt);
        enemy.vy *= Math.pow(0.05, simDt);
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          enemy.phase = "move";
          enemy.phaseTimer = 1.45;
        }
      }
    } else {
      // Policy 3: Line-of-Sight Charger with luminous lane telegraph & wall stun
      if (enemy.phase === "move") {
        const approachVx = dirX * 70 * waveSpeedBoost;
        const approachVy = dirY * 70 * waveSpeedBoost;
        enemy.vx += (approachVx - enemy.vx) * Math.min(1, simDt * 4.5);
        enemy.vy += (approachVy - enemy.vy) * Math.min(1, simDt * 4.5);
        enemy.phaseTimer -= simDt;
        if (
          enemy.phaseTimer <= 0 &&
          dist < 245 &&
          countActiveAttackTokens(state.enemies) < COMBAT_CONSTANTS.maxAttackTokens
        ) {
          enemy.phase = "telegraph";
          enemy.hasToken = true;
          enemy.phaseTimer = 0.65;
          enemy.targetX = dirX;
          enemy.targetY = dirY;
          state.soundQueue.push("telegraph");
        }
      } else if (enemy.phase === "telegraph") {
        enemy.vx *= Math.pow(0.005, simDt);
        enemy.vy *= Math.pow(0.005, simDt);
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          enemy.phase = "attack";
          enemy.phaseTimer = 0.62;
          enemy.vx = enemy.targetX * 355 * waveSpeedBoost;
          enemy.vy = enemy.targetY * 355 * waveSpeedBoost;
        }
      } else if (enemy.phase === "attack") {
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          enemy.phase = "recover";
          enemy.hasToken = false;
          enemy.phaseTimer = 0.75;
        }
      } else {
        enemy.vx *= Math.pow(0.03, simDt);
        enemy.vy *= Math.pow(0.03, simDt);
        enemy.phaseTimer -= simDt;
        if (enemy.phaseTimer <= 0) {
          enemy.phase = "move";
          enemy.phaseTimer = 1.3;
        }
      }
    }

    const nextEnemyPos = clampToArena(
      enemy.x + enemy.vx * simDt,
      enemy.y + enemy.vy * simDt,
      enemy.radius + 6
    );
    enemy.x = nextEnemyPos.x;
    enemy.y = nextEnemyPos.y;

    // Charger slams meander rim -> self-stuns briefly
    if (enemy.archetype === "charger" && enemy.phase === "attack" && nextEnemyPos.clamped) {
      enemy.phase = "recover";
      enemy.hasToken = false;
      enemy.stunTimer = 0.75;
      state.trauma = Math.min(1, state.trauma + 0.16);
      spawnParticles(state, enemy.x, enemy.y, 10, "#FB923C", 50, 140, 3.5, 0.35);
    }

    // Contact collision with Zeus
    const contactDist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    if (contactDist < COMBAT_CONSTANTS.playerRadius + enemy.radius - 3) {
      const pushX = ((player.x - enemy.x) / (contactDist || 1)) * 220;
      const pushY = ((player.y - enemy.y) / (contactDist || 1)) * 220;
      hurtPlayer(state, pushX, pushY);
    }
  }

  // Update projectiles & collisions
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i];
    proj.life -= simDt;
    proj.x += proj.vx * simDt;
    proj.y += proj.vy * simDt;

    if (proj.life <= 0 || Math.hypot(proj.x, proj.y) > COMBAT_CONSTANTS.arenaRadius + 16) {
      state.projectiles.splice(i, 1);
      continue;
    }

    if (proj.fromPlayer) {
      let hitTarget: EnemyEntity | null = null;
      for (const enemy of state.enemies) {
        if (enemy.phase === "ko") continue;
        if (Math.hypot(proj.x - enemy.x, proj.y - enemy.y) <= proj.radius + enemy.radius) {
          hitTarget = enemy;
          break;
        }
      }
      if (hitTarget) {
        const pLen = Math.hypot(proj.vx, proj.vy) || 1;
        damageEnemy(
          state,
          hitTarget,
          proj.damage,
          (proj.vx / pLen) * 115,
          (proj.vy / pLen) * 115,
          false
        );

        // Chain Lightning arc to 1 nearby secondary enemy
        let chainCandidate: EnemyEntity | null = null;
        let closestDist = 115;
        for (const other of state.enemies) {
          if (other.id === hitTarget.id || other.phase === "ko") continue;
          const d = Math.hypot(other.x - hitTarget.x, other.y - hitTarget.y);
          if (d < closestDist) {
            closestDist = d;
            chainCandidate = other;
          }
        }
        if (chainCandidate) {
          state.effects.push({
            kind: "boltArc",
            x: hitTarget.x,
            y: hitTarget.y,
            x2: chainCandidate.x,
            y2: chainCandidate.y,
            radius: 0,
            maxRadius: 0,
            life: 0.16,
            maxLife: 0.16,
            color: "#FEF08A",
          });
          damageEnemy(state, chainCandidate, Math.round(proj.damage * 0.6), 0, 0, false);
        }

        state.projectiles.splice(i, 1);
      }
    } else {
      if (Math.hypot(proj.x - player.x, proj.y - player.y) <= proj.radius + COMBAT_CONSTANTS.playerRadius - 2) {
        const pLen = Math.hypot(proj.vx, proj.vy) || 1;
        hurtPlayer(state, (proj.vx / pLen) * 180, (proj.vy / pLen) * 180);
        state.projectiles.splice(i, 1);
      }
    }
  }

  // Wave completion check
  const aliveRemaining = state.enemies.some((e) => e.phase !== "ko");
  if (state.pendingSpawns.length === 0 && !aliveRemaining && state.enemies.length === 0) {
    if (state.wave >= state.totalWaves) {
      state.phase = "victory";
      state.score += state.player.hp * 150;
      if (state.score > state.bestScore) state.bestScore = state.score;
      state.runSnapshot = {
        score: state.score,
        bestScore: state.bestScore,
        wave: state.wave,
        totalWaves: state.totalWaves,
        defeated: state.defeated,
        damageTaken: state.damageTaken,
        elapsedSeconds: Math.round(state.elapsedSeconds),
        outcome: "victory",
      };
      state.soundQueue.push("victory");
    } else if (state.waveClearDelay <= 0) {
      state.waveClearDelay = 1.1;
      state.soundQueue.push("waveClear");
      spawnParticles(state, player.x, player.y, 18, "#22D3EE", 60, 175, 3.5, 0.55);
    } else {
      state.waveClearDelay -= simDt;
      if (state.waveClearDelay <= 0) {
        state.wave += 1;
        state.pendingSpawns = [...WAVE_SPAWN_LISTS[state.wave - 1]];
        state.spawnTimer = 0.55;
        state.waveBannerTimer = 1.6;
        // Restore 1 HP pip between waves if damaged
        if (state.player.hp < state.player.maxHp) {
          state.player.hp += 1;
        }
      }
    }
  }
}
