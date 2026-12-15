import type { AtlasOrbStateId } from "./atlasSchema";

export type CrystalBallMotion = "rise" | "fall" | "drift" | "orbit";
export type CrystalBallParticleShape = "square" | "round";
export type CrystalBallPreset =
  | "plasma"
  | "aurora"
  | "nebula"
  | "ember"
  | "frost"
  | "solar"
  | "eclipse"
  | "abyss";

export interface AtlasCrystalVisualSpec {
  stateId: AtlasOrbStateId;
  preset: CrystalBallPreset;
  color: string;
  size: number;
  strands: number;
  crackle: number;
  flares: number;
  glow: number;
  sparks: number;
  particleCount: number;
  fill: number;
  motion: CrystalBallMotion;
  particleShape: CrystalBallParticleShape;
  depth: number;
  sway: number;
  twinkle: number;
  haze: number;
  speed: number;
  dustSpeed: number;
  hoverStrength: number;
}

/**
 * ATLAS OKLCH-tuned CrystalizedBall configurations across all 5 runtime Orb states.
 * Anchored in Electric Cobalt (#4F8BFF), Acoustic Cyan (#56CCF2), Neural Violet (#A77BFF),
 * Resonant Cobalt (#3B82F6), and Execution Amber (#F59E0B) on Indigo Obsidian (#0E111A).
 */
export const ATLAS_CRYSTAL_STATE_SPECS: Record<AtlasOrbStateId, AtlasCrystalVisualSpec> = {
  idle: {
    stateId: "idle",
    preset: "abyss",
    color: "#4F8BFF",
    size: 0.74,
    strands: 5,
    crackle: 0.48,
    flares: 0.56,
    glow: 0.92,
    sparks: 0.36,
    particleCount: 15000,
    fill: 0.72,
    motion: "orbit",
    particleShape: "round",
    depth: 0.82,
    sway: 0.75,
    twinkle: 0.52,
    haze: 0.68,
    speed: 0.78,
    dustSpeed: 0.82,
    hoverStrength: 0.76,
  },
  listening: {
    stateId: "listening",
    preset: "aurora",
    color: "#56CCF2",
    size: 0.76,
    strands: 6,
    crackle: 0.64,
    flares: 0.68,
    glow: 1.0,
    sparks: 0.52,
    particleCount: 16000,
    fill: 0.64,
    motion: "rise",
    particleShape: "round",
    depth: 0.75,
    sway: 0.65,
    twinkle: 0.64,
    haze: 0.74,
    speed: 1.05,
    dustSpeed: 1.08,
    hoverStrength: 0.84,
  },
  thinking: {
    stateId: "thinking",
    preset: "nebula",
    color: "#A77BFF",
    size: 0.75,
    strands: 6,
    crackle: 0.8,
    flares: 0.64,
    glow: 0.98,
    sparks: 0.58,
    particleCount: 17000,
    fill: 0.68,
    motion: "orbit",
    particleShape: "square",
    depth: 0.7,
    sway: 0.78,
    twinkle: 0.66,
    haze: 0.82,
    speed: 0.95,
    dustSpeed: 1.18,
    hoverStrength: 0.82,
  },
  speaking: {
    stateId: "speaking",
    preset: "abyss",
    color: "#3B82F6",
    size: 0.77,
    strands: 6,
    crackle: 0.7,
    flares: 0.78,
    glow: 1.06,
    sparks: 0.62,
    particleCount: 16000,
    fill: 0.74,
    motion: "drift",
    particleShape: "round",
    depth: 0.8,
    sway: 0.85,
    twinkle: 0.58,
    haze: 0.76,
    speed: 1.24,
    dustSpeed: 1.22,
    hoverStrength: 0.85,
  },
  processing: {
    stateId: "processing",
    preset: "ember",
    color: "#F59E0B",
    size: 0.76,
    strands: 7,
    crackle: 0.92,
    flares: 0.88,
    glow: 1.12,
    sparks: 0.78,
    particleCount: 16000,
    fill: 0.58,
    motion: "rise",
    particleShape: "square",
    depth: 0.76,
    sway: 0.6,
    twinkle: 0.74,
    haze: 0.86,
    speed: 1.42,
    dustSpeed: 1.44,
    hoverStrength: 0.88,
  },
};

export function getAtlasCrystalSpec(stateId: AtlasOrbStateId): AtlasCrystalVisualSpec {
  return ATLAS_CRYSTAL_STATE_SPECS[stateId] ?? ATLAS_CRYSTAL_STATE_SPECS.idle;
}
