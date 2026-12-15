export type DeviceTier = "mobile" | "tablet" | "desktop";

export interface DeviceHints {
  viewportWidth: number;
  devicePixelRatio: number;
  hardwareConcurrency?: number;
  prefersReducedMotion?: boolean;
}

export interface AdaptiveRenderProfile {
  tier: DeviceTier;
  dpr: number;
  fallbackShardCap: number;
  webGpuShardCount: number;
  frameIntervalMs: number;
  enableBloomHalos: boolean;
  enableSparkGlints: boolean;
}

/**
 * Computes a balanced rendering budget tailored to the current viewport and device
 * capability so PC displays render at full fidelity while mobile devices stay
 * smooth, cool, and battery-friendly.
 */
export function computeAdaptiveRenderProfile(hints: DeviceHints): AdaptiveRenderProfile {
  const width = Math.max(320, hints.viewportWidth || 1280);
  const rawDpr = Math.max(1, hints.devicePixelRatio || 1);
  const cores = hints.hardwareConcurrency && hints.hardwareConcurrency > 0 ? hints.hardwareConcurrency : 6;
  const reduced = Boolean(hints.prefersReducedMotion);

  if (width < 640) {
    return {
      tier: "mobile",
      dpr: Math.min(rawDpr, 1.5),
      fallbackShardCap: reduced ? 110 : cores <= 4 ? 150 : 210,
      webGpuShardCount: reduced ? 600 : 1200,
      frameIntervalMs: 1000 / 30,
      enableBloomHalos: false,
      enableSparkGlints: !reduced,
    };
  }

  if (width < 1024) {
    return {
      tier: "tablet",
      dpr: Math.min(rawDpr, 1.75),
      fallbackShardCap: reduced ? 160 : cores <= 4 ? 260 : 340,
      webGpuShardCount: reduced ? 900 : 1800,
      frameIntervalMs: 1000 / 36,
      enableBloomHalos: !reduced,
      enableSparkGlints: !reduced,
    };
  }

  return {
    tier: "desktop",
    dpr: Math.min(rawDpr, 2),
    fallbackShardCap: reduced ? 240 : cores <= 4 ? 420 : 560,
    webGpuShardCount: reduced ? 1200 : 2600,
    frameIntervalMs: 1000 / 45,
    enableBloomHalos: !reduced,
    enableSparkGlints: !reduced,
  };
}
