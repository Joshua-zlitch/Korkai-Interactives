export type AeroPlacement = 'full' | 'left' | 'right' | 'center';

export type RgbColor = [number, number, number];

export interface FallbackShard {
  level: number;
  phase: number;
  lane: number;
  layer: number;
  size: number;
  outline: Array<[number, number]>;
  yaw: number;
  bank: number;
  tint: number;
  flutterPhase: number;
  flutterSpeed: number;
  sign: number;
  slotAngle: number;
  slotRadius: number;
  slotDir: number;
  offsetX: number;
  offsetY: number;
  velX: number;
  velY: number;
  flash: number;
  gather: number;
  joined: boolean;
}

export interface PulseRing {
  x: number;
  y: number;
  age: number;
}

export const AERO_DEPTHS = [2.15, 3.35, 5.1, 7.6, 11.4] as const;
export const AERO_SHARE = [0.22, 0.24, 0.22, 0.18, 0.14] as const;
export const AERO_FADE = [1, 0.88, 0.72, 0.52, 0.34] as const;
export const AERO_GROWTH = [1.38, 1.18, 1.1, 1.12, 1.2] as const;
export const AERO_CAMERA = 4;
export const AERO_RING_SECONDS = 2.4;

const FULL_SLOPES: ReadonlyArray<[number, number]> = [
  [0.34, -0.78],
  [-0.72, 0.24],
  [0.64, -0.18],
  [-0.28, 0.66],
  [0.78, 0.32],
];

const SIDE_OFFSETS = [0.84, 0.62, 0.44, 0.28, 0.14] as const;
const RING_SIZES: ReadonlyArray<[number, number]> = [
  [0.98, 0.78],
  [0.9, 0.7],
  [0.84, 0.64],
  [0.8, 0.6],
  [0.76, 0.56],
];

const TAU = Math.PI * 2;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function smootherstep(x: number): number {
  const t = clamp(x, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function createPrng(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseHexColor(hex: string, fallback: RgbColor): RgbColor {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const num = parseInt(cleaned, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return [r, g, b];
  }
  return fallback;
}

export function mixRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  const k = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

export function computeRibbonPoint(
  placement: AeroPlacement,
  level: number,
  s: number,
  aspect: number
): [number, number, number] {
  const idx = clamp(Math.floor(level), 0, AERO_DEPTHS.length - 1);
  let u: number;
  let v: number;
  let d: number;

  if (placement === 'full') {
    u = -1.24 + 2.48 * s;
    const slope = FULL_SLOPES[idx];
    v =
      slope[0] +
      (slope[1] - slope[0]) * s +
      0.11 * Math.sin(s * TAU * 0.7 + idx * 2.3) +
      0.045 * Math.sin(s * TAU * 1.9 + idx);
    d = AERO_DEPTHS[idx] + 0.35 * Math.sin(s * Math.PI * 1.4 + idx * 1.9);
  } else if (placement === 'center') {
    const angle = s * TAU + idx * 0.9 + Math.PI * 0.5;
    const size = RING_SIZES[idx];
    u = Math.cos(angle) * size[0];
    v = Math.sin(angle) * size[1] - 0.02;
    d = AERO_DEPTHS[idx] * 1.1 - Math.sin(angle) * (0.5 + idx * 0.25);
  } else {
    const mirror = placement === 'left' ? -1 : 1;
    v = 1.24 - 2.48 * s;
    u =
      mirror *
      (SIDE_OFFSETS[idx] +
        0.1 * Math.sin(s * TAU * 0.6 + idx * 1.3) +
        0.03 * Math.sin(s * TAU * 2.1 + idx) -
        0.08 * (1 - s));
    d = AERO_DEPTHS[idx] + 0.3 * Math.sin(s * Math.PI * 1.2 + idx);
  }

  return [(u * aspect * d) / AERO_CAMERA, (v * d) / AERO_CAMERA, AERO_CAMERA - d];
}

export function generateFallbackShards(count: number, seed = 1337): FallbackShard[] {
  const total = Math.max(10, Math.round(count));
  const next = createPrng(seed);
  const shards: FallbackShard[] = [];
  let made = 0;

  for (let level = 0; level < AERO_DEPTHS.length; level += 1) {
    const amount =
      level === AERO_DEPTHS.length - 1 ? total - made : Math.round(total * AERO_SHARE[level]);
    made += amount;

    for (let i = 0; i < amount; i += 1) {
      const flat = next() * 2 - 1;
      const family = next();
      const outline: Array<[number, number]> = [];

      if (family < 0.46) {
        const spread = 0.28 + next() * 0.2;
        outline.push([1.05, (next() - 0.5) * 0.08]);
        outline.push([-0.55 - next() * 0.25, spread * (0.85 + next() * 0.42)]);
        outline.push([-0.55 - next() * 0.25, -spread * (0.85 + next() * 0.42)]);
      } else if (family < 0.82) {
        const spread = 0.3 + next() * 0.2;
        outline.push([1.08, 0]);
        outline.push([(next() - 0.25) * 0.45, spread]);
        outline.push([-0.68 - next() * 0.22, (next() - 0.5) * 0.1]);
        outline.push([(next() - 0.25) * 0.45, -spread * (0.85 + next() * 0.42)]);
      } else {
        const sides = 5;
        const stretch = 0.52 + next() * 0.3;
        const turn = next() * TAU;
        for (let corner = 0; corner < sides; corner += 1) {
          const angle = turn + ((corner + (next() - 0.5) * 0.46) * TAU) / sides;
          outline.push([Math.cos(angle), Math.sin(angle) * stretch]);
        }
      }

      let mx = 0;
      let my = 0;
      for (const [px, py] of outline) {
        mx += px / outline.length;
        my += py / outline.length;
      }
      const centered = outline.map<[number, number]>(([px, py]) => [px - mx, py - my]);
      const isHeroCrystal = level <= 1 && next() < 0.14;
      const baseSize = 0.65 + Math.pow(next(), 1.55) * 1.35;

      shards.push({
        level,
        phase: (i + next()) / Math.max(amount, 1),
        lane: Math.sign(flat) * Math.pow(Math.abs(flat), 0.8),
        layer: (next() - 0.5) * 2.4,
        size: isHeroCrystal ? baseSize * 1.26 : baseSize,
        outline: centered,
        yaw: (next() - 0.5) * 0.48,
        bank: (next() - 0.5) * 0.75,
        tint: next(),
        flutterPhase: next() * TAU,
        flutterSpeed: 0.6 + next() * 0.65,
        sign: next() < 0.5 ? -1 : 1,
        slotAngle: next() * TAU,
        slotRadius: 0.08 + 0.26 * Math.sqrt(next()),
        slotDir: next() < 0.82 ? 1 : -1,
        offsetX: 0,
        offsetY: 0,
        velX: 0,
        velY: 0,
        flash: 0,
        gather: 0,
        joined: false,
      });
    }
  }

  return shards;
}

export function computeShardPixelSize(
  focal: number,
  viewZ: number,
  shardSize: number,
  level: number,
  taper: number,
  core: number,
  sizeScale = 1
): number {
  const idx = clamp(Math.floor(level), 0, AERO_GROWTH.length - 1);
  return (focal / Math.max(viewZ, 0.5)) * 0.092 * sizeScale * shardSize * AERO_GROWTH[idx] * Math.sqrt(Math.max(0, taper)) * core;
}

export function computeRingBand(
  normX: number,
  normY: number,
  level: number,
  rings: ReadonlyArray<PulseRing>
): number {
  let total = 0;
  for (const ring of rings) {
    const life = clamp(ring.age / AERO_RING_SECONDS, 0, 1);
    const strength = (1 - Math.exp(-ring.age / 0.06)) * (1 - life) * (1 - life);
    const radius = Math.max(0, ring.age - level * 0.07) * 1.35;
    const distance = Math.hypot(normX - ring.x, normY - ring.y);
    total += Math.exp(-((distance - radius) * (distance - radius)) / 0.014) * strength;
  }
  return total;
}

export function isWebGpuSupported(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator && Boolean(navigator.gpu);
}
