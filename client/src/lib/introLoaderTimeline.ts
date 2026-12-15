export const INTRO_BOOT_LINE = "BOOTING KORKAI_ENV...";

export type IntroBootStatus = "INITIALIZING" | "LINKING NODE" | "SYSTEM READY";

export interface IntroTimelineFrame {
  progress: number;
  typedChars: number;
  status: IntroBootStatus;
  ready: boolean;
}

/**
 * Smooth non-linear boot progression curve (0 -> 1) with natural
 * maritime telemetry micro-cadence and guaranteed monotonic finish at 1.
 */
export function evaluateBootEase(normalizedTime: number): number {
  const t = Math.min(1, Math.max(0, normalizedTime));
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  // Smooth cubic-quintic blend with gentle mid-load telemetry cadence
  const base = 1 - Math.pow(1 - t, 2.35);
  const cadence = -0.028 * Math.sin(t * Math.PI * 3) * (1 - t);
  return Math.min(1, Math.max(0, base + cadence));
}

export function getIntroDurationMs(reducedMotion: boolean): number {
  return reducedMotion ? 850 : 2750;
}

export function computeIntroTimelineFrame(
  elapsedMs: number,
  reducedMotion: boolean
): IntroTimelineFrame {
  const duration = getIntroDurationMs(reducedMotion);
  const t = Math.min(1, Math.max(0, elapsedMs / duration));
  const eased = reducedMotion ? t : evaluateBootEase(t);
  const progress = t >= 1 ? 100 : Math.min(99, Math.round(eased * 100));

  // Complete typing by ~58% of the boot duration so the full prompt reads cleanly
  const typeProgress = Math.min(1, t / 0.56);
  const typedChars =
    t >= 0.56
      ? INTRO_BOOT_LINE.length
      : Math.min(INTRO_BOOT_LINE.length, Math.floor(typeProgress * INTRO_BOOT_LINE.length));

  const status: IntroBootStatus =
    progress >= 100 ? "SYSTEM READY" : progress >= 52 ? "LINKING NODE" : "INITIALIZING";

  return {
    progress,
    typedChars,
    status,
    ready: progress >= 100,
  };
}
