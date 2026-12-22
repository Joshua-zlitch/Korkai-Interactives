export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SobelSamples3x3 {
  tl: number;
  tc: number;
  tr: number;
  ml: number;
  mr: number;
  bl: number;
  bc: number;
  br: number;
}

export interface DynamicLampState {
  /** Corridor-space light position (px, camera at z = perspective) */
  position: Vec3;
  /** Organic flame flicker intensity multiplier (~0.88 - 1.14) */
  flicker: number;
  /** Secondary distant sanctum light position (px) */
  sanctumPosition: Vec3;
}

export function normalizeVec3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len <= 1e-6) return { x: 0, y: 0, z: 1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function dotVec3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

/**
 * Computes a normalized tangent-space normal vector from a 3x3 luminance
 * heightfield neighborhood using the Sobel gradient operator.
 */
export function computeSobelNormalVector(
  samples: SobelSamples3x3,
  strength = 3.0
): Vec3 {
  const dx =
    samples.tr +
    2 * samples.mr +
    samples.br -
    (samples.tl + 2 * samples.ml + samples.bl);
  const dy =
    samples.bl +
    2 * samples.bc +
    samples.br -
    (samples.tl + 2 * samples.tc + samples.tr);

  return normalizeVec3({
    x: -dx * strength,
    y: -dy * strength,
    z: 1,
  });
}

/**
 * Packs a unit tangent-space normal (-1..1) into unsigned 8-bit RGB bytes (0..255).
 */
export function packNormalToByteRgb(n: Vec3): [number, number, number] {
  const unit = normalizeVec3(n);
  return [
    Math.max(0, Math.min(255, Math.round((unit.x * 0.5 + 0.5) * 255))),
    Math.max(0, Math.min(255, Math.round((unit.y * 0.5 + 0.5) * 255))),
    Math.max(0, Math.min(255, Math.round((unit.z * 0.5 + 0.5) * 255))),
  ];
}

/**
 * Computes a warm moving temple-lamp (vilakku) light rig that responds to
 * scroll progress (camZ), cursor look direction (lookX/lookY in 46.5..53.5%),
 * and organic flame motion over time.
 */
export function computeDynamicLampState(
  camZ: number,
  lookXPercent: number,
  lookYPercent: number,
  timeSec: number,
  bayWidth = 1320,
  bayHeight = 740
): DynamicLampState {
  const lookNormX = (lookXPercent - 50) / 3.5; // roughly -1..1
  const lookNormY = (lookYPercent - 50) / 3.5;

  const flicker =
    1 +
    Math.sin(timeSec * 3.1) * 0.055 +
    Math.sin(timeSec * 7.3 + 1.4) * 0.028 +
    Math.cos(timeSec * 1.65) * 0.032;

  const swayX = Math.sin(camZ * 0.0019 + timeSec * 0.65) * (bayWidth * 0.16);
  const swayY = Math.cos(camZ * 0.0024 + timeSec * 0.45) * (bayHeight * 0.1);

  return {
    position: {
      x: lookNormX * (bayWidth * 0.34) + swayX,
      y: lookNormY * (bayHeight * 0.24) + swayY - 36,
      z: -320 + Math.sin(timeSec * 0.42) * 180,
    },
    flicker,
    sanctumPosition: {
      x: Math.sin(timeSec * 0.5) * 80,
      y: -40 + Math.cos(timeSec * 0.38) * 30,
      z: -3800,
    },
  };
}

/**
 * Blinn-Phong specular glint intensity using the half-vector between light
 * and view directions.
 */
export function computeSpecularGlint(
  normal: Vec3,
  lightDir: Vec3,
  viewDir: Vec3,
  shininess = 48
): number {
  const n = normalizeVec3(normal);
  const l = normalizeVec3(lightDir);
  const v = normalizeVec3(viewDir);
  const ndl = dotVec3(n, l);
  if (ndl <= 0) return 0;

  const half = normalizeVec3({
    x: l.x + v.x,
    y: l.y + v.y,
    z: l.z + v.z,
  });
  const ndh = Math.max(0, dotVec3(n, half));
  return Math.pow(ndh, shininess);
}

/**
 * Projects an RGBA image pixel buffer (luminance from red/green/blue) into
 * an RGBA tangent-space normal map buffer where alpha stores the local relief mask.
 */
export function buildNormalMapFromRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  strength = 2.6
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  const lum = new Float32Array(width * height);

  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    lum[i] = (0.299 * src[idx] + 0.587 * src[idx + 1] + 0.114 * src[idx + 2]) / 255;
  }

  for (let y = 0; y < height; y++) {
    const y0 = y > 0 ? y - 1 : 0;
    const y1 = y < height - 1 ? y + 1 : height - 1;
    for (let x = 0; x < width; x++) {
      const x0 = x > 0 ? x - 1 : width - 1; // horizontal wrap matches repeating corridor bays
      const x1 = x < width - 1 ? x + 1 : 0;

      const normal = computeSobelNormalVector(
        {
          tl: lum[y0 * width + x0],
          tc: lum[y0 * width + x],
          tr: lum[y0 * width + x1],
          ml: lum[y * width + x0],
          mr: lum[y * width + x1],
          bl: lum[y1 * width + x0],
          bc: lum[y1 * width + x],
          br: lum[y1 * width + x1],
        },
        strength
      );

      const [r, g, b] = packNormalToByteRgb(normal);
      const h = lum[y * width + x];
      // Boost relief mask around carved white lines & chiseled edges while suppressing flat obsidian
      const edge = Math.hypot(normal.x, normal.y);
      const mask = Math.max(0, Math.min(255, Math.round(Math.min(1, h * 0.92 + edge * 0.65) * 255)));

      const o = (y * width + x) * 4;
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
      out[o + 3] = mask;
    }
  }

  return out;
}
