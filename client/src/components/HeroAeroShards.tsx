import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import type { AeroShardsProps } from "@/components/AeroShards";
import {
  AERO_CAMERA,
  AERO_DEPTHS,
  AERO_FADE,
  AERO_RING_SECONDS,
  type AeroPlacement,
  clamp,
  computeRibbonPoint,
  computeRingBand,
  computeShardPixelSize,
  generateFallbackShards,
  isWebGpuSupported,
  mixRgb,
  parseHexColor,
  type PulseRing,
  type RgbColor,
  smootherstep,
} from "@/lib/aeroShardsMath";
import { computeAdaptiveRenderProfile } from "@/lib/performanceProfile";

const LazyAeroShards = lazy(() => import("@/components/AeroShards"));

interface FallbackCanvasProps {
  shardColor: string;
  accentColor: string;
  placement: AeroPlacement;
  markers: "plus" | "dots" | "none";
  count: number;
  shardSize: number;
  spread: number;
  billow: number;
  glow: number;
  depthOfField: number;
  vignette: number;
  parallax: number;
  mouseInteraction: boolean;
  pulseOnClick: boolean;
  holdToGather: boolean;
  onPulseChange?: (count: number) => void;
}

const TAU = Math.PI * 2;
const FALLBACK_SHARD_CAP = 560;
const FRAME_INTERVAL_MS = 1000 / 30;
const GOLD_RGB: RgbColor = [226, 186, 128];
const DEEP_SHADOW_RGB: RgbColor = [6, 5, 6];

function createGlowSprite(rgb: RgbColor): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const size = 64;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext("2d");
  if (!sctx) return null;
  const half = size * 0.5;
  const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(255, 250, 238, 0.72)`);
  grad.addColorStop(0.22, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.42)`);
  grad.addColorStop(0.55, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.1)`);
  grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, size, size);
  return sprite;
}

function AeroShardsCanvasFallback({
  shardColor,
  accentColor,
  placement,
  markers,
  count,
  shardSize,
  spread,
  billow,
  glow,
  depthOfField,
  vignette,
  parallax,
  mouseInteraction,
  pulseOnClick,
  holdToGather,
  onPulseChange,
}: FallbackCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onPulseChangeRef = useRef(onPulseChange);
  onPulseChangeRef.current = onPulseChange;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const shardRgb = parseHexColor(shardColor, [226, 186, 128]);
    const accentRgb = parseHexColor(accentColor, [224, 109, 68]);
    const tealGlowSprite = createGlowSprite(shardRgb);
    const coralGlowSprite = createGlowSprite(accentRgb);
    const goldGlowSprite = createGlowSprite(GOLD_RGB);

    const reducedMotion = () =>
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

    const getProfile = () =>
      computeAdaptiveRenderProfile({
        viewportWidth: typeof window !== "undefined" ? window.innerWidth : 1280,
        devicePixelRatio: typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
        hardwareConcurrency: typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined,
        prefersReducedMotion: reducedMotion(),
      });

    let profile = getProfile();
    const shardCount = Math.min(count, profile.fallbackShardCap, FALLBACK_SHARD_CAP);
    const shards = generateFallbackShards(shardCount, 1337);
    const travel = new Float64Array(AERO_DEPTHS.length);
    const rings: PulseRing[] = [];

    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);
    let dpr = profile.dpr;

    const resize = () => {
      profile = getProfile();
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      dpr = profile.dpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let visible = true;
    let raf = 0;
    let last = 0;
    let startLoop = () => {};
    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      last = 0;
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !document.hidden) {
        startLoop();
      } else {
        stopLoop();
      }
    });
    io.observe(container);

    const onVisibilityChange = () => {
      if (visible && !document.hidden) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const pointer = { x: 0.5, y: 0.5, inside: false, presence: 0 };
    const camera = { yaw: 0, pitch: 0 };
    let pressAt = -1;
    let pressPoint: [number, number] | null = null;
    let holding = false;
    let hold = 0;
    let gatherX = 0;
    let gatherY = 0;
    let clock = 0;
    let pulseCounter = 0;

    const localCoords = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) / Math.max(rect.width, 1),
        y: (event.clientY - rect.top) / Math.max(rect.height, 1),
        inside:
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom,
      };
    };

    const onMove = (event: PointerEvent) => {
      const hit = localCoords(event);
      pointer.inside = hit.inside;
      if (hit.inside) {
        pointer.x = hit.x;
        pointer.y = hit.y;
      }
    };

    const onLeave = () => {
      pointer.inside = false;
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || !mouseInteraction || reducedMotion()) return;
      if (
        event.target instanceof Element &&
        event.target.closest('a, button, input, textarea, select, label, [role="button"], .tech-text, .staggered-menu-wrapper')
      ) {
        return;
      }
      const hit = localCoords(event);
      if (!hit.inside) return;
      pointer.x = hit.x;
      pointer.y = hit.y;
      pressAt = clock;
      pressPoint = [hit.x, hit.y];
    };

    const onUp = () => {
      if (pressAt < 0) return;
      if (!holding && pulseOnClick && pressPoint) {
        const aspect = width / Math.max(height, 1);
        rings.push({
          x: (pressPoint[0] * 2 - 1) * aspect,
          y: 1 - pressPoint[1] * 2,
          age: 0,
        });
        if (rings.length > 4) rings.shift();
        pulseCounter += 1;
        onPulseChangeRef.current?.(pulseCounter);
      }
      if (holding) {
        for (const shard of shards) {
          if (shard.joined) {
            shard.velX += (Math.random() - 0.5) * 2.4;
            shard.velY += (Math.random() - 0.5) * 2.4;
          }
        }
      }
      pressAt = -1;
      holding = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    const drawMarker = (
      sx: number,
      sy: number,
      size: number,
      alpha: number,
      bracket: number,
      flash: number
    ) => {
      const col = mixRgb(shardRgb, accentRgb, clamp(0.45 + flash * 0.55, 0, 1));
      ctx.strokeStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${clamp(alpha, 0, 0.92)})`;
      ctx.lineWidth = Math.max(1, 1.15);

      if (markers === "plus") {
        ctx.beginPath();
        ctx.moveTo(sx - size, sy);
        ctx.lineTo(sx + size, sy);
        ctx.moveTo(sx, sy - size);
        ctx.lineTo(sx, sy + size);
        ctx.stroke();
      } else if (markers === "dots") {
        ctx.fillStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${clamp(alpha, 0, 0.92)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.2, size * 0.42), 0, TAU);
        ctx.fill();
      }

      if (bracket > 0.04) {
        const edge = size * 2.4;
        const corner = edge * 0.52;
        ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${clamp(
          bracket * alpha * 1.15,
          0,
          0.95
        )})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - edge, sy - edge + corner);
        ctx.lineTo(sx - edge, sy - edge);
        ctx.lineTo(sx - edge + corner, sy - edge);
        ctx.moveTo(sx + edge - corner, sy - edge);
        ctx.lineTo(sx + edge, sy - edge);
        ctx.lineTo(sx + edge, sy - edge + corner);
        ctx.moveTo(sx + edge, sy + edge - corner);
        ctx.lineTo(sx + edge, sy + edge);
        ctx.lineTo(sx + edge - corner, sy + edge);
        ctx.moveTo(sx - edge + corner, sy + edge);
        ctx.lineTo(sx - edge, sy + edge);
        ctx.lineTo(sx - edge, sy + edge - corner);
        ctx.stroke();
      }
    };

    const renderFrame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) {
        last = 0;
        return;
      }
      raf = requestAnimationFrame(renderFrame);
      const frameBudget = profile.frameIntervalMs || FRAME_INTERVAL_MS;
      if (last && now - last < frameBudget) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      const reduced = reducedMotion();
      clock += dt;

      if (!reduced) {
        for (let level = 0; level < AERO_DEPTHS.length; level += 1) {
          const pace = 0.028 / (1 + level * 0.28);
          travel[level] = (travel[level] + dt * pace) % 1;
        }
      }

      const engaged = mouseInteraction && pointer.inside && !reduced;
      pointer.presence += ((engaged ? 1 : 0) - pointer.presence) * (1 - Math.exp(-dt / 0.22));
      const parallaxBoost = 0.8 + parallax * 0.7;
      const targetYaw = engaged ? (pointer.x - 0.5) * 0.17 * parallaxBoost : 0;
      const targetPitch = engaged ? (pointer.y - 0.5) * 0.1 * parallaxBoost : 0;
      camera.yaw += (targetYaw - camera.yaw) * (1 - Math.exp(-dt / 0.18));
      camera.pitch += (targetPitch - camera.pitch) * (1 - Math.exp(-dt / 0.18));

      const aspect = width / Math.max(height, 1);

      if (pressAt >= 0 && pressPoint && holdToGather && !reduced && clock - pressAt > 0.18) {
        if (!holding) {
          holding = true;
          gatherX = (pressPoint[0] * 2 - 1) * aspect;
          gatherY = 1 - pressPoint[1] * 2;
        }
        hold = Math.min(1, hold + dt / 0.45);
        for (const shard of shards) {
          if (shard.level <= 2) shard.joined = true;
        }
      } else if (hold > 0) {
        hold = Math.max(0, hold - dt / 0.28);
        if (hold === 0) {
          for (const shard of shards) shard.joined = false;
        }
      }

      for (let i = rings.length - 1; i >= 0; i -= 1) {
        rings[i].age += dt;
        if (rings[i].age >= AERO_RING_SECONDS) rings.splice(i, 1);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Rich layered coastal depth lighting behind the sweeping shard currents
      const bgGlowPrimary = ctx.createRadialGradient(
        width * (0.62 + camera.yaw * 0.45),
        height * (0.42 - camera.pitch * 0.45),
        16,
        width * 0.58,
        height * 0.46,
        Math.max(width, height) * 0.72
      );
      bgGlowPrimary.addColorStop(0, `rgba(${shardRgb[0]}, ${shardRgb[1]}, ${shardRgb[2]}, 0.22)`);
      bgGlowPrimary.addColorStop(0.38, `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.12)`);
      bgGlowPrimary.addColorStop(0.72, `rgba(125, 86, 184, 0.09)`);
      bgGlowPrimary.addColorStop(1, "rgba(2, 3, 3, 0)");
      ctx.fillStyle = bgGlowPrimary;
      ctx.fillRect(0, 0, width, height);

      const bgGlowSecondary = ctx.createRadialGradient(
        width * (0.82 - camera.yaw * 0.3),
        height * (0.76 + camera.pitch * 0.3),
        10,
        width * 0.78,
        height * 0.72,
        Math.max(width, height) * 0.46
      );
      bgGlowSecondary.addColorStop(0, `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.14)`);
      bgGlowSecondary.addColorStop(0.5, `rgba(${GOLD_RGB[0]}, ${GOLD_RGB[1]}, ${GOLD_RGB[2]}, 0.06)`);
      bgGlowSecondary.addColorStop(1, "rgba(2, 3, 3, 0)");
      ctx.fillStyle = bgGlowSecondary;
      ctx.fillRect(0, 0, width, height);

      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const pointerNormX = (pointer.x * 2 - 1) * aspect;
      const pointerNormY = 1 - pointer.y * 2;
      const focal = halfH * 1.18;
      const glowFactor = clamp(glow, 0, 2);

      // Render back-to-front by depth level for genuine layered depth occlusion
      for (let level = AERO_DEPTHS.length - 1; level >= 0; level -= 1) {
        const depth = AERO_DEPTHS[level];
        const depthFade = AERO_FADE[level];
        const dofSoft = depthOfField * clamp((depth - 2.3) / 9.2, 0, 1);

        // Survey markers on this depth plane
        if (markers !== "none") {
          const cols = 7;
          const rows = 5;
          const driftX = (clock * 0.025) % 1;
          let nearestIdx = -1;
          let nearestDist = 96;
          const markerPts: Array<{ sx: number; sy: number; nx: number; ny: number; seed: number }> = [];

          for (let i = 0; i < cols; i += 1) {
            for (let j = 0; j < rows; j += 1) {
              const hash = Math.abs(Math.sin((i + 1) * 12.9898 + (j + 1) * 78.233 + level * 37.719) * 43758.5453) % 1;
              if (hash > 0.46) continue;
              const u = ((i + 0.5 + (level % 2) * 0.35 - driftX) / cols) * 2 - 1;
              const v = ((j + 0.5 + (level % 3) * 0.14) / rows) * 2 - 1;
              const parallaxShiftX = camera.yaw * (AERO_CAMERA / depth) * 0.9;
              const parallaxShiftY = camera.pitch * (AERO_CAMERA / depth) * 0.9;
              const nx = (u + parallaxShiftX) * aspect;
              const ny = v - parallaxShiftY;
              const sx = halfW + (nx / aspect) * halfW;
              const sy = halfH - ny * halfH;
              const idx = markerPts.length;
              markerPts.push({ sx, sy, nx, ny, seed: hash });

              if (level <= 2 && pointer.presence > 0.02) {
                const dPx = Math.hypot(sx - pointer.x * width, sy - pointer.y * height);
                if (dPx < nearestDist) {
                  nearestDist = dPx;
                  nearestIdx = idx;
                }
              }
            }
          }

          for (let m = 0; m < markerPts.length; m += 1) {
            const mp = markerPts[m];
            const blink = mp.seed < 0.14 ? 0.5 + 0.5 * Math.sin(clock * (1.8 + mp.seed * 6) + mp.seed * 30) : 0;
            const ringBoost = rings.length ? computeRingBand(mp.nx, mp.ny, level, rings) : 0;
            const isTarget = m === nearestIdx ? pointer.presence * clamp(1 - nearestDist / 96, 0, 1) : 0;
            const bracket = Math.max(smootherstep((blink - 0.55) / 0.4), isTarget);
            const markerSize = (3.4 + (2 - Math.min(level, 2)) * 0.7) * (1 + isTarget * 0.25);
            const alpha = depthFade * (0.24 + blink * 0.38 + isTarget * 0.52 + ringBoost * 0.65);
            drawMarker(mp.sx, mp.sy, markerSize, alpha, bracket, ringBoost + isTarget);
          }
        }

        // Draw dense 3D crystal shards for this depth plane
        for (let i = 0; i < shards.length; i += 1) {
          const shard = shards[i];
          if (shard.level !== level) continue;

          const s0 = (shard.phase + travel[level]) % 1;
          const [rx, ry, rz] = computeRibbonPoint(placement, level, s0, aspect);
          const nextPt = computeRibbonPoint(placement, level, Math.min(1, s0 + 0.01), aspect);
          const tanAngle = Math.atan2(-(nextPt[1] - ry), nextPt[0] - rx);

          const twistAngle = s0 * TAU * 0.8 + clock * 0.22 + level * 1.65;
          const depthScale = depth / AERO_CAMERA;
          const ribbonWidth =
            (0.28 + 0.052 * depth) *
            spread *
            (0.84 + 0.28 * Math.sin(s0 * TAU * 1.3 + level));
          const billowOffset =
            0.18 *
            billow *
            depthScale *
            Math.sin(s0 * TAU * 1.3 - clock * 0.6 + level * 1.15) *
            smootherstep(s0 / 0.1) *
            smootherstep((1 - s0) / 0.1);

          const wx = rx + Math.cos(twistAngle) * shard.lane * ribbonWidth * 0.62;
          const wy = ry + Math.sin(twistAngle) * shard.lane * ribbonWidth * 0.5 + billowOffset;
          const wz = rz + shard.layer * 0.22;

          const viewZ = Math.max(AERO_CAMERA - wz, 0.65);
          let nx = (wx + camera.yaw * 1.9) * (AERO_CAMERA / viewZ);
          let ny = (wy - camera.pitch * 1.3) * (AERO_CAMERA / viewZ);

          // Mouse parting force + hold-to-gather + pulse rings
          let fx = 0;
          let fy = 0;
          if (pointer.presence > 0.01) {
            const dx = nx + shard.offsetX - pointerNormX;
            const dy = ny + shard.offsetY - pointerNormY;
            const dist = Math.hypot(dx, dy);
            const reach = 0.4;
            const falloff = Math.exp(-(dist * dist) / (reach * reach));
            if (falloff > 0.01 && dist > 1e-4) {
              const force = pointer.presence * falloff * 4.2;
              fx += (dx / dist) * force;
              fy += (dy / dist) * force;
            }
          }

          if (hold > 0.01 && shard.joined) {
            const orbit = shard.slotAngle + clock * 2.1 * shard.slotDir;
            const gx = gatherX + Math.cos(orbit) * shard.slotRadius;
            const gy = gatherY + Math.sin(orbit) * shard.slotRadius * 0.78;
            shard.gather += (hold - shard.gather) * (1 - Math.exp(-dt / 0.25));
            const pull = shard.gather * 18;
            fx += (gx - (nx + shard.offsetX)) * pull;
            fy += (gy - (ny + shard.offsetY)) * pull;
          } else {
            shard.gather += (0 - shard.gather) * (1 - Math.exp(-dt / 0.2));
          }

          if (rings.length) {
            const band = computeRingBand(nx + shard.offsetX, ny + shard.offsetY, level, rings);
            if (band > 0.02) {
              shard.flash = Math.max(shard.flash, band * 1.05);
              for (const ring of rings) {
                const dx = nx - ring.x;
                const dy = ny - ring.y;
                const d = Math.max(Math.hypot(dx, dy), 0.06);
                fx += (dx / d) * band * 2.4;
                fy += (dy / d) * band * 2.4;
              }
            }
          }

          const stiffness = 18 * (1 - shard.gather * 0.85);
          shard.velX += (fx - stiffness * shard.offsetX - 6.6 * shard.velX) * dt;
          shard.velY += (fy - stiffness * shard.offsetY - 6.6 * shard.velY) * dt;
          shard.offsetX += shard.velX * dt;
          shard.offsetY += shard.velY * dt;
          shard.flash *= Math.exp(-dt / 0.45);

          nx += shard.offsetX;
          ny += shard.offsetY;

          const sx = halfW + (nx / aspect) * halfW;
          const sy = halfH - ny * halfH;
          if (sx < -100 || sx > width + 100 || sy < -100 || sy > height + 100) continue;

          const taper = smootherstep(s0 / 0.08) * smootherstep((1 - s0) / 0.08);
          const core = 1 - 0.26 * shard.lane * shard.lane;
          const pixelSize = computeShardPixelSize(focal, viewZ, shard.size, level, taper, core, shardSize);
          if (pixelSize < 2.1) continue;

          const bankWave =
            Math.sin(twistAngle + shard.bank) +
            0.28 * Math.sin(clock * shard.flutterSpeed + shard.flutterPhase);
          const tiltScaleY = clamp(0.42 + Math.abs(Math.cos(bankWave)) * 0.58, 0.36, 1);
          const rotation =
            tanAngle +
            shard.yaw +
            0.14 * Math.sin(clock * shard.flutterSpeed * 0.72 + shard.flutterPhase) +
            shard.flash * 0.6 * shard.sign;

          // Mandapam stone-and-brass palette: antique brass, terracotta vermilion, twilight amethyst glint
          const heightMix = clamp(0.5 + ny * 0.45, 0, 1);
          const colorBias = clamp(heightMix * 0.54 + shard.tint * 0.46, 0, 1);
          const tealCoral =
            colorBias > 0.56
              ? mixRgb(shardRgb, [236, 230, 218], (colorBias - 0.56) * 0.7)
              : colorBias < 0.36
                ? mixRgb(accentRgb, [125, 86, 184], (0.36 - colorBias) * 0.65)
                : mixRgb(accentRgb, shardRgb, (colorBias - 0.36) / 0.2);
          const goldFactor = shard.tint > 0.9 ? (shard.tint - 0.9) * 5.2 : 0;
          const baseCol = goldFactor > 0 ? mixRgb(tealCoral, GOLD_RGB, clamp(goldFactor, 0, 0.58)) : tealCoral;

          const highlight = clamp(
            Math.pow(Math.max(0, Math.sin(bankWave + 0.72)), 2.5) * 0.96 + shard.flash * 1.0,
            0,
            1
          );
          const shadowCol = mixRgb(baseCol, DEEP_SHADOW_RGB, 0.66 + dofSoft * 0.16);
          const rimCol = mixRgb(baseCol, shard.tint < 0.38 ? accentRgb : shardRgb, 0.35);
          const glintCol = mixRgb(rimCol, [255, 250, 238], clamp(0.28 + highlight * 0.72, 0, 1));

          // Keep shards glassy & translucent so dense currents layer without opaque mud
          const textZoneAttenuation = sx < width * 0.46 ? 0.78 : 1;
          const bodyAlpha = clamp(
            depthFade * (0.32 + (1 - dofSoft) * 0.32 + highlight * 0.14 + shard.flash * 0.26) * textZoneAttenuation,
            0.12,
            0.76
          );
          const edgeAlpha = clamp(
            depthFade * (0.68 + highlight * 0.3) * (1 - dofSoft * 0.28) * (sx < width * 0.46 ? 0.85 : 1),
            0.2,
            0.94
          );

          // Selective crisp additive bloom halo only on peak-glint crystals (disabled on mobile for battery/FPS)
          if (profile.enableBloomHalos && glowFactor > 0.15 && level <= 2 && (highlight > 0.66 || shard.flash > 0.22) && pixelSize > 10) {
            const haloSprite =
              goldFactor > 0.25 ? goldGlowSprite : shard.tint < 0.42 ? coralGlowSprite : tealGlowSprite;
            if (haloSprite) {
              const leftDamp = sx < width * 0.5 ? 0.35 : 1;
              const haloRadius = pixelSize * (1.15 + highlight * 0.65) * (0.65 + glowFactor * 0.25);
              ctx.save();
              ctx.globalCompositeOperation = "lighter";
              ctx.globalAlpha = clamp(
                ((highlight - 0.55) * 0.55 + shard.flash * 0.35) * depthFade * leftDamp * (0.55 + glowFactor * 0.25),
                0,
                0.34
              );
              ctx.drawImage(haloSprite, sx - haloRadius, sy - haloRadius, haloRadius * 2, haloRadius * 2);
              ctx.restore();
            }
          }

          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(rotation);
          ctx.scale(1, tiltScaleY);

          ctx.beginPath();
          const pts = shard.outline;
          ctx.moveTo(pts[0][0] * pixelSize, pts[0][1] * pixelSize);
          for (let p = 1; p < pts.length; p += 1) {
            ctx.lineTo(pts[p][0] * pixelSize, pts[p][1] * pixelSize);
          }
          ctx.closePath();

          // Luminous translucent glass base body
          ctx.fillStyle = `rgba(${baseCol[0]}, ${baseCol[1]}, ${baseCol[2]}, ${bodyAlpha})`;
          ctx.fill();

          // 3D faceted shaded lower plane for crisp prismatic depth
          if (pixelSize > 6.5 && pts.length >= 3) {
            const lastIdx = pts.length - 1;
            ctx.beginPath();
            ctx.moveTo(pts[0][0] * pixelSize, pts[0][1] * pixelSize);
            ctx.lineTo(pts[lastIdx][0] * pixelSize, pts[lastIdx][1] * pixelSize);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fillStyle = `rgba(${shadowCol[0]}, ${shadowCol[1]}, ${shadowCol[2]}, ${clamp(
              bodyAlpha * 0.72,
              0,
              0.74
            )})`;
            ctx.fill();
          }

          // Bright upper crystal specular ridge catching light
          if (pixelSize > 5.5 && highlight > 0.22) {
            ctx.beginPath();
            ctx.moveTo(pts[0][0] * pixelSize, pts[0][1] * pixelSize);
            ctx.lineTo(pts[1][0] * pixelSize * 0.85, pts[1][1] * pixelSize * 0.85);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fillStyle = `rgba(${glintCol[0]}, ${glintCol[1]}, ${glintCol[2]}, ${clamp(
              (0.18 + highlight * 0.62) * depthFade * textZoneAttenuation,
              0,
              0.84
            )})`;
            ctx.fill();
          }

          // Secondary crystal sheen line on foreground hero prisms
          if (level <= 1 && pixelSize > 15) {
            ctx.beginPath();
            ctx.moveTo(pts[0][0] * pixelSize * 0.92, pts[0][1] * pixelSize * 0.92);
            ctx.lineTo(0, 0);
            ctx.strokeStyle = `rgba(255, 250, 238, ${clamp((0.2 + highlight * 0.5) * textZoneAttenuation, 0, 0.76)})`;
            ctx.lineWidth = Math.max(0.85, 1.25 - level * 0.25);
            ctx.stroke();
          }

          // Crisp specular glass edge bevel
          ctx.strokeStyle = `rgba(${glintCol[0]}, ${glintCol[1]}, ${glintCol[2]}, ${edgeAlpha})`;
          ctx.lineWidth = Math.max(0.8, 1.55 - level * 0.2);
          ctx.stroke();

          ctx.restore();

          // Sharp 4-point diamond glint flash on peak foreground/mid specular hits
          if (profile.enableSparkGlints && level <= 1 && highlight > 0.8 && pixelSize > 13 && glowFactor > 0.2) {
            const sparkSize = Math.min(18, pixelSize * (0.34 + highlight * 0.2));
            const sparkAlpha = clamp((highlight - 0.76) * 2.4 * depthFade * textZoneAttenuation, 0, 0.85);
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.translate(sx, sy);
            ctx.strokeStyle = `rgba(255, 250, 236, ${sparkAlpha})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-sparkSize, 0);
            ctx.lineTo(sparkSize, 0);
            ctx.moveTo(0, -sparkSize * 0.7);
            ctx.lineTo(0, sparkSize * 0.7);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Draw expanding light rings on click
      for (const ring of rings) {
        const life = clamp(ring.age / AERO_RING_SECONDS, 0, 1);
        const radiusPx = ring.age * Math.min(width, height) * 0.65;
        const rx = halfW + (ring.x / aspect) * halfW;
        const ry = halfH - ring.y * halfH;
        const alpha = (1 - life) * (1 - life) * 0.68;
        ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${alpha})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(rx, ry, radiusPx, 0, TAU);
        ctx.stroke();
      }

      // Subtle edge vignette matching AeroShards finish pass
      if (vignette > 0) {
        const vGrad = ctx.createRadialGradient(
          halfW,
          halfH,
          Math.min(width, height) * (0.46 - vignette * 0.16),
          halfW,
          halfH,
          Math.max(width, height) * 0.76
        );
        vGrad.addColorStop(0, "rgba(2, 3, 3, 0)");
        vGrad.addColorStop(1, `rgba(2, 3, 3, ${clamp(vignette * 1.25, 0, 0.66)})`);
        ctx.fillStyle = vGrad;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.restore();
    };

    startLoop = () => {
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(renderFrame);
      }
    };
    startLoop();

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [
    shardColor,
    accentColor,
    placement,
    markers,
    count,
    shardSize,
    spread,
    billow,
    glow,
    depthOfField,
    vignette,
    parallax,
    mouseInteraction,
    pulseOnClick,
    holdToGather,
  ]);

  return (
    <div ref={containerRef} className="aero-shards">
      <canvas ref={canvasRef} className="aero-shards-canvas" aria-hidden="true" />
    </div>
  );
}

export default function HeroAeroShards(props: Partial<AeroShardsProps>) {
  const initialProfile = computeAdaptiveRenderProfile({
    viewportWidth: typeof window !== "undefined" ? window.innerWidth : 1280,
    devicePixelRatio: typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
    hardwareConcurrency: typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined,
    prefersReducedMotion:
      typeof window !== "undefined" && (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false),
  });
  const isCoarseMobile =
    initialProfile.tier === "mobile" ||
    (typeof window !== "undefined" &&
      (window.matchMedia?.("(pointer: coarse)").matches ?? false));
  const [useFallback, setUseFallback] = useState<boolean>(
    () => isCoarseMobile || !isWebGpuSupported()
  );
  const [pulseCount, setPulseCount] = useState(0);

  const handleWebGpuError = useCallback(() => {
    setUseFallback(true);
  }, []);

  const shardColor = props.shardColor ?? "#E2BA80";
  const accentColor = props.accentColor ?? "#E06D44";
  const placement = props.placement ?? "full";
  const material = props.material ?? "glass";
  const markers = props.markers ?? "plus";
  const count = props.count ?? initialProfile.webGpuShardCount;
  const shardSize = props.shardSize ?? 1.48;
  const spread = props.spread ?? 1.4;
  const twist = props.twist ?? 1.15;
  const billow = props.billow ?? 1.3;
  const speed = props.speed ?? 1.05;
  const scale = props.scale ?? 1.12;
  const depthOfField = props.depthOfField ?? 0.86;
  const glow = props.glow ?? 0.92;
  const grain = props.grain ?? 0.04;
  const vignette = props.vignette ?? 0.2;
  const parallax = props.parallax ?? 0.85;
  const mouseInteraction = props.mouseInteraction ?? true;
  const pulseOnClick = props.pulseOnClick ?? true;
  const holdToGather = props.holdToGather ?? true;

  return (
    <div
      className="hero-aero-shards"
      data-testid="hero-aero-shards"
      data-aero-mode={useFallback ? "fallback" : "webgpu"}
      data-device-tier={initialProfile.tier}
      data-pulse-count={pulseCount}
      aria-hidden="true"
    >
      {useFallback ? (
        <AeroShardsCanvasFallback
          shardColor={shardColor}
          accentColor={accentColor}
          placement={placement}
          markers={markers}
          count={count}
          shardSize={shardSize}
          spread={spread}
          billow={billow}
          glow={glow}
          depthOfField={depthOfField}
          vignette={vignette}
          parallax={parallax}
          mouseInteraction={mouseInteraction}
          pulseOnClick={pulseOnClick}
          holdToGather={holdToGather}
          onPulseChange={setPulseCount}
        />
      ) : (
        <Suspense fallback={null}>
          <LazyAeroShards
            shardColor={shardColor}
            accentColor={accentColor}
            backgroundColor="transparent"
            placement={placement}
            material={material}
            markers={markers}
            count={count}
            shardSize={shardSize}
            spread={spread}
            twist={twist}
            billow={billow}
            speed={speed}
            scale={scale}
            depthOfField={depthOfField}
            glow={glow}
            grain={grain}
            vignette={vignette}
            parallax={parallax}
            mouseInteraction={mouseInteraction}
            pulseOnClick={pulseOnClick}
            holdToGather={holdToGather}
            onError={handleWebGpuError}
          />
        </Suspense>
      )}
    </div>
  );
}
