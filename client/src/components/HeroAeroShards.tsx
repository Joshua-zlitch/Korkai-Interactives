import { useCallback, useEffect, useRef, useState } from "react";
import AeroShards, { type AeroShardsProps } from "@/components/AeroShards";
import {
  AERO_CAMERA,
  AERO_DEPTHS,
  AERO_FADE,
  AERO_GROWTH,
  AERO_RING_SECONDS,
  type AeroPlacement,
  clamp,
  computeRibbonPoint,
  computeRingBand,
  generateFallbackShards,
  isWebGpuSupported,
  mixRgb,
  parseHexColor,
  type PulseRing,
  smootherstep,
} from "@/lib/aeroShardsMath";

interface FallbackCanvasProps {
  shardColor: string;
  accentColor: string;
  placement: AeroPlacement;
  markers: "plus" | "dots" | "none";
  count: number;
  depthOfField: number;
  vignette: number;
  mouseInteraction: boolean;
  pulseOnClick: boolean;
  holdToGather: boolean;
  onPulseChange?: (count: number) => void;
}

const TAU = Math.PI * 2;
const FALLBACK_SHARD_CAP = 200;
const FRAME_INTERVAL_MS = 1000 / 30;

function AeroShardsCanvasFallback({
  shardColor,
  accentColor,
  placement,
  markers,
  count,
  depthOfField,
  vignette,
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

    const shardRgb = parseHexColor(shardColor, [95, 163, 146]);
    const accentRgb = parseHexColor(accentColor, [236, 115, 84]);
    const shardCount = Math.min(count, FALLBACK_SHARD_CAP);
    const shards = generateFallbackShards(shardCount, 1337);
    const travel = new Float64Array(AERO_DEPTHS.length);
    const rings: PulseRing[] = [];

    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    });
    io.observe(container);

    const pointer = { x: 0.5, y: 0.5, inside: false, presence: 0 };
    const camera = { yaw: 0, pitch: 0 };
    let pressAt = -1;
    let pressPoint: [number, number] | null = null;
    let holding = false;
    let hold = 0;
    let gatherX = 0;
    let gatherY = 0;
    let clock = 0;
    let last = 0;
    let pulseCounter = 0;
    let raf = 0;

    const reducedMotion = () =>
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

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
            shard.velX += (Math.random() - 0.5) * 2.2;
            shard.velY += (Math.random() - 0.5) * 2.2;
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
      ctx.strokeStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${clamp(alpha, 0, 0.95)})`;
      ctx.lineWidth = Math.max(1, 1.15);

      if (markers === "plus") {
        ctx.beginPath();
        ctx.moveTo(sx - size, sy);
        ctx.lineTo(sx + size, sy);
        ctx.moveTo(sx, sy - size);
        ctx.lineTo(sx, sy + size);
        ctx.stroke();
      } else if (markers === "dots") {
        ctx.fillStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${clamp(alpha, 0, 0.95)})`;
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
        // Top-left
        ctx.moveTo(sx - edge, sy - edge + corner);
        ctx.lineTo(sx - edge, sy - edge);
        ctx.lineTo(sx - edge + corner, sy - edge);
        // Top-right
        ctx.moveTo(sx + edge - corner, sy - edge);
        ctx.lineTo(sx + edge, sy - edge);
        ctx.lineTo(sx + edge, sy - edge + corner);
        // Bottom-right
        ctx.moveTo(sx + edge, sy + edge - corner);
        ctx.lineTo(sx + edge, sy + edge);
        ctx.lineTo(sx + edge - corner, sy + edge);
        // Bottom-left
        ctx.moveTo(sx - edge + corner, sy + edge);
        ctx.lineTo(sx - edge, sy + edge);
        ctx.lineTo(sx - edge, sy + edge - corner);
        ctx.stroke();
      }
    };

    const renderFrame = (now: number) => {
      raf = requestAnimationFrame(renderFrame);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      if (last && now - last < FRAME_INTERVAL_MS) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      const reduced = reducedMotion();
      clock += dt;

      if (!reduced) {
        for (let level = 0; level < AERO_DEPTHS.length; level += 1) {
          const pace = 0.022 / (1 + level * 0.22);
          travel[level] = (travel[level] + dt * pace) % 1;
        }
      }

      const engaged = mouseInteraction && pointer.inside && !reduced;
      pointer.presence += ((engaged ? 1 : 0) - pointer.presence) * (1 - Math.exp(-dt / 0.22));
      const targetYaw = engaged ? (pointer.x - 0.5) * 0.14 : 0;
      const targetPitch = engaged ? (pointer.y - 0.5) * 0.08 : 0;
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

      // Subtle atmospheric depth glow behind the ribbons
      const bgGlow = ctx.createRadialGradient(
        width * (0.56 + camera.yaw * 0.4),
        height * (0.44 - camera.pitch * 0.4),
        12,
        width * 0.54,
        height * 0.48,
        Math.max(width, height) * 0.68
      );
      bgGlow.addColorStop(0, `rgba(${shardRgb[0]}, ${shardRgb[1]}, ${shardRgb[2]}, 0.24)`);
      bgGlow.addColorStop(0.42, `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.11)`);
      bgGlow.addColorStop(1, "rgba(7, 22, 21, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const pointerNormX = (pointer.x * 2 - 1) * aspect;
      const pointerNormY = 1 - pointer.y * 2;
      const focal = halfH * 1.15;

      // Render back-to-front by depth level
      for (let level = AERO_DEPTHS.length - 1; level >= 0; level -= 1) {
        const depth = AERO_DEPTHS[level];
        const depthFade = AERO_FADE[level];
        const dofSoft = depthOfField * clamp((depth - 2.7) / 9, 0, 1);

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
              if (hash > 0.52) continue;
              const u = ((i + 0.5 + (level % 2) * 0.35 - driftX) / cols) * 2 - 1;
              const v = ((j + 0.5 + (level % 3) * 0.14) / rows) * 2 - 1;
              const parallaxShiftX = camera.yaw * (AERO_CAMERA / depth) * 0.85;
              const parallaxShiftY = camera.pitch * (AERO_CAMERA / depth) * 0.85;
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
            const alpha = depthFade * (0.28 + blink * 0.42 + isTarget * 0.55 + ringBoost * 0.7);
            drawMarker(mp.sx, mp.sy, markerSize, alpha, bracket, ringBoost + isTarget);
          }
        }

        // Draw shards for this depth level
        for (let i = 0; i < shards.length; i += 1) {
          const shard = shards[i];
          if (shard.level !== level) continue;

          const s0 = (shard.phase + travel[level]) % 1;
          const [rx, ry, rz] = computeRibbonPoint(placement, level, s0, aspect);
          const nextPt = computeRibbonPoint(placement, level, Math.min(1, s0 + 0.01), aspect);
          const tanAngle = Math.atan2(-(nextPt[1] - ry), nextPt[0] - rx);

          const twistAngle = s0 * TAU * 0.75 + clock * 0.18 + level * 1.6;
          const depthScale = depth / AERO_CAMERA;
          const ribbonWidth = (0.18 + 0.032 * depth) * (0.85 + 0.25 * Math.sin(s0 * TAU * 1.3 + level));
          const billow =
            0.14 * depthScale * Math.sin(s0 * TAU * 1.3 - clock * 0.55 + level * 1.1) *
            smootherstep(s0 / 0.12) *
            smootherstep((1 - s0) / 0.12);

          const wx = rx + Math.cos(twistAngle) * shard.lane * ribbonWidth * 0.55;
          const wy = ry + Math.sin(twistAngle) * shard.lane * ribbonWidth * 0.42 + billow;
          const wz = rz + shard.layer * 0.08;

          const viewZ = Math.max(AERO_CAMERA - wz, 0.5);
          let nx = ((wx + camera.yaw * 1.6) * (AERO_CAMERA / viewZ));
          let ny = ((wy - camera.pitch * 1.1) * (AERO_CAMERA / viewZ));

          // Mouse parting force + hold-to-gather + pulse rings
          let fx = 0;
          let fy = 0;
          if (pointer.presence > 0.01) {
            const dx = nx + shard.offsetX - pointerNormX;
            const dy = ny + shard.offsetY - pointerNormY;
            const dist = Math.hypot(dx, dy);
            const reach = 0.36;
            const falloff = Math.exp(-(dist * dist) / (reach * reach));
            if (falloff > 0.01 && dist > 1e-4) {
              const force = pointer.presence * falloff * 3.8;
              fx += (dx / dist) * force;
              fy += (dy / dist) * force;
            }
          }

          if (hold > 0.01 && shard.joined) {
            const orbit = shard.slotAngle + clock * 1.9 * shard.slotDir;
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
              shard.flash = Math.max(shard.flash, band * 0.9);
              for (const ring of rings) {
                const dx = nx - ring.x;
                const dy = ny - ring.y;
                const d = Math.max(Math.hypot(dx, dy), 0.06);
                fx += (dx / d) * band * 2.1;
                fy += (dy / d) * band * 2.1;
              }
            }
          }

          const stiffness = 18 * (1 - shard.gather * 0.85);
          shard.velX += (fx - stiffness * shard.offsetX - 6.8 * shard.velX) * dt;
          shard.velY += (fy - stiffness * shard.offsetY - 6.8 * shard.velY) * dt;
          shard.offsetX += shard.velX * dt;
          shard.offsetY += shard.velY * dt;
          shard.flash *= Math.exp(-dt / 0.42);

          nx += shard.offsetX;
          ny += shard.offsetY;

          const sx = halfW + (nx / aspect) * halfW;
          const sy = halfH - ny * halfH;
          if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

          const taper = smootherstep(s0 / 0.1) * smootherstep((1 - s0) / 0.1);
          const core = 1 - 0.32 * shard.lane * shard.lane;
          const pixelSize =
            (focal / viewZ) * 0.088 * shard.size * AERO_GROWTH[level] * Math.sqrt(taper) * core;
          if (pixelSize < 1.8) continue;

          const bankWave =
            Math.sin(twistAngle + shard.bank) +
            0.25 * Math.sin(clock * shard.flutterSpeed + shard.flutterPhase);
          const tiltScaleY = clamp(0.34 + Math.abs(Math.cos(bankWave)) * 0.66, 0.28, 1);
          const rotation =
            tanAngle +
            shard.yaw +
            0.12 * Math.sin(clock * shard.flutterSpeed * 0.7 + shard.flutterPhase) +
            shard.flash * 0.55 * shard.sign;

          const heightMix = clamp(0.5 + ny * 0.45, 0, 1);
          const baseCol = mixRgb(accentRgb, shardRgb, clamp(heightMix * 0.74 + shard.tint * 0.26, 0, 1));
          const highlight = clamp(
            Math.pow(Math.max(0, Math.sin(bankWave + 0.65)), 2.6) * 0.92 + shard.flash * 0.95,
            0,
            1
          );
          const rimCol = mixRgb(baseCol, accentRgb, 0.45);
          const glintCol = mixRgb(rimCol, [255, 248, 236], highlight * 0.78);

          const bodyAlpha = depthFade * (0.34 + (1 - dofSoft) * 0.34 + shard.flash * 0.32);
          const edgeAlpha = depthFade * (0.68 + highlight * 0.32) * (1 - dofSoft * 0.35);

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

          // Luminous translucent glass body
          ctx.fillStyle = `rgba(${baseCol[0]}, ${baseCol[1]}, ${baseCol[2]}, ${clamp(bodyAlpha * 0.78, 0, 0.92)})`;
          ctx.fill();

          // Internal light-catching specular facet ridge
          if (highlight > 0.28 && pixelSize > 5) {
            ctx.beginPath();
            ctx.moveTo(pts[0][0] * pixelSize, pts[0][1] * pixelSize);
            ctx.lineTo(pts[1][0] * pixelSize * 0.75, pts[1][1] * pixelSize * 0.75);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fillStyle = `rgba(${glintCol[0]}, ${glintCol[1]}, ${glintCol[2]}, ${clamp(
              highlight * depthFade * 0.55,
              0,
              0.78
            )})`;
            ctx.fill();
          }

          // Specular glass edge bevel
          ctx.strokeStyle = `rgba(${glintCol[0]}, ${glintCol[1]}, ${glintCol[2]}, ${clamp(edgeAlpha, 0, 0.96)})`;
          ctx.lineWidth = Math.max(0.85, 1.35 - level * 0.16);
          ctx.stroke();

          ctx.restore();
        }
      }

      // Draw expanding light rings on click
      for (const ring of rings) {
        const life = clamp(ring.age / AERO_RING_SECONDS, 0, 1);
        const radiusPx = ring.age * Math.min(width, height) * 0.65;
        const rx = halfW + (ring.x / aspect) * halfW;
        const ry = halfH - ring.y * halfH;
        const alpha = (1 - life) * (1 - life) * 0.55;
        ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rx, ry, radiusPx, 0, TAU);
        ctx.stroke();
      }

      // Soft edge vignette matching AeroShards finish pass
      if (vignette > 0) {
        const vGrad = ctx.createRadialGradient(
          halfW,
          halfH,
          Math.min(width, height) * (0.42 - vignette * 0.16),
          halfW,
          halfH,
          Math.max(width, height) * 0.72
        );
        vGrad.addColorStop(0, "rgba(7, 22, 21, 0)");
        vGrad.addColorStop(1, `rgba(7, 22, 21, ${clamp(vignette * 1.4, 0, 0.75)})`);
        ctx.fillStyle = vGrad;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.restore();
    };

    raf = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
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
    depthOfField,
    vignette,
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
  const [useFallback, setUseFallback] = useState<boolean>(() => !isWebGpuSupported());
  const [pulseCount, setPulseCount] = useState(0);

  const handleWebGpuError = useCallback(() => {
    setUseFallback(true);
  }, []);

  const shardColor = props.shardColor ?? "#5FA392";
  const accentColor = props.accentColor ?? "#EC7354";
  const placement = props.placement ?? "full";
  const material = props.material ?? "glass";
  const markers = props.markers ?? "plus";
  const count = props.count ?? 1300;
  const depthOfField = props.depthOfField ?? 0.75;
  const vignette = props.vignette ?? 0.28;
  const mouseInteraction = props.mouseInteraction ?? true;
  const pulseOnClick = props.pulseOnClick ?? true;
  const holdToGather = props.holdToGather ?? true;

  return (
    <div
      className="hero-aero-shards"
      data-testid="hero-aero-shards"
      data-aero-mode={useFallback ? "fallback" : "webgpu"}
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
          depthOfField={depthOfField}
          vignette={vignette}
          mouseInteraction={mouseInteraction}
          pulseOnClick={pulseOnClick}
          holdToGather={holdToGather}
          onPulseChange={setPulseCount}
        />
      ) : (
        <AeroShards
          shardColor={shardColor}
          accentColor={accentColor}
          backgroundColor="transparent"
          placement={placement}
          material={material}
          markers={markers}
          count={count}
          depthOfField={depthOfField}
          glow={props.glow ?? 0.42}
          grain={props.grain ?? 0.05}
          vignette={vignette}
          mouseInteraction={mouseInteraction}
          pulseOnClick={pulseOnClick}
          holdToGather={holdToGather}
          onError={handleWebGpuError}
        />
      )}
    </div>
  );
}
