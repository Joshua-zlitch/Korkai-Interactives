import { useEffect, useRef } from "react";
import { computeAdaptiveRenderProfile } from "@/lib/performanceProfile";

interface EngineRoomAtmosphereProps {
  accentColor: string;
}

interface DriftShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  depth: number;
  hueSlot: 0 | 1 | 2;
  sides: number;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return { r: 226, g: 186, b: 128 };
  return {
    r: parseInt(clean.slice(0, 2), 16) || 226,
    g: parseInt(clean.slice(2, 4), 16) || 186,
    b: parseInt(clean.slice(4, 6), 16) || 128,
  };
}

function lerpColor(a: RGB, b: RGB, t: number): RGB {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

function createShards(count: number, seedBase = 17): DriftShard[] {
  let seed = seedBase >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const out: DriftShard[] = [];
  for (let i = 0; i < count; i += 1) {
    const depth = 0.25 + rand() * 0.75;
    out.push({
      x: rand(),
      y: rand(),
      vx: (0.008 + rand() * 0.018) * depth * (rand() < 0.2 ? -1 : 1),
      vy: (-0.004 + rand() * 0.008) * depth,
      size: 6 + Math.pow(depth, 1.8) * 26,
      rot: rand() * Math.PI * 2,
      vRot: (rand() - 0.5) * 0.45,
      depth,
      hueSlot: i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2,
      sides: rand() < 0.65 ? 3 : 4,
    });
  }
  return out;
}

export default function EngineRoomAtmosphere({ accentColor }: EngineRoomAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetColorRef = useRef<RGB>(hexToRgb(accentColor));

  useEffect(() => {
    targetColorRef.current = hexToRgb(accentColor);
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return undefined;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const profile = computeAdaptiveRenderProfile({
      viewportWidth: window.innerWidth,
      devicePixelRatio: window.devicePixelRatio || 1,
      hardwareConcurrency: navigator.hardwareConcurrency,
      prefersReducedMotion: prefersReduced,
    });

    const coarsePointer =
      window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    const isMobileBudget = profile.tier === "mobile" || coarsePointer;
    const shardCount = prefersReduced ? 16 : isMobileBudget ? 12 : 68;
    const frameIntervalMs = isMobileBudget ? 55 : 0;
    const shards = createShards(shardCount, 202603);
    const tealRgb: RGB = { r: 226, g: 186, b: 128 };
    const emberRgb: RGB = { r: 224, g: 109, b: 68 };
    let currentAccent: RGB = { ...targetColorRef.current };

    let width = 1;
    let height = 1;
    let dpr = isMobileBudget ? 1 : profile.dpr;
    let raf = 0;
    let visible = false;
    let alive = true;
    let lastTime = performance.now();
    let pointerX = 0.5;
    let pointerY = 0.5;
    let smoothPx = 0.5;
    let smoothPy = 0.5;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(profile.dpr, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawStaticFrame = (dt: number) => {
      currentAccent = lerpColor(currentAccent, targetColorRef.current, Math.min(1, dt * 4.5));
      smoothPx += (pointerX - smoothPx) * Math.min(1, dt * 3.2);
      smoothPy += (pointerY - smoothPy) * Math.min(1, dt * 3.2);

      const ar = Math.round(currentAccent.r);
      const ag = Math.round(currentAccent.g);
      const ab = Math.round(currentAccent.b);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural carving grid fading softly toward edges
      const gridStep = profile.tier === "mobile" ? 56 : 72;
      ctx.strokeStyle = "rgba(226, 186, 128, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = ((smoothPx - 0.5) * -14) % gridStep; x < width; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = ((smoothPy - 0.5) * -10) % gridStep; y < height; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Dynamic radial glow pools reacting to active skill mineral pigment
      const gx1 = width * (0.28 + (smoothPx - 0.5) * 0.08);
      const gy1 = height * (0.52 + (smoothPy - 0.5) * 0.08);
      const g1 = ctx.createRadialGradient(gx1, gy1, 0, gx1, gy1, Math.max(width * 0.42, 320));
      g1.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.18)`);
      g1.addColorStop(0.45, `rgba(${ar}, ${ag}, ${ab}, 0.05)`);
      g1.addColorStop(1, "rgba(2, 3, 3, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const gx2 = width * 0.82;
      const gy2 = height * 0.28;
      const g2 = ctx.createRadialGradient(gx2, gy2, 0, gx2, gy2, Math.max(width * 0.36, 280));
      g2.addColorStop(0, `rgba(125, 86, 184, 0.11)`);
      g2.addColorStop(0.55, `rgba(226, 186, 128, 0.04)`);
      g2.addColorStop(1, "rgba(2, 3, 3, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Sweeping orbital arc hairlines echoing the hero & KORKAI vessel
      ctx.save();
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.11)`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i += 1) {
        const radius = Math.min(width, height) * (0.48 + i * 0.18);
        ctx.beginPath();
        ctx.ellipse(
          width * 0.24 + (smoothPx - 0.5) * -18 * (i + 1) * 0.4,
          height * 0.56 + (smoothPy - 0.5) * -12 * (i + 1) * 0.4,
          radius * 1.15,
          radius * 0.52,
          -0.28 + i * 0.07,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.restore();

      // Drifting faceted coastal shards (matching the hero's signature crystal motif)
      for (const s of shards) {
        if (!prefersReduced) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.rot += s.vRot * dt;
          if (s.x > 1.08) s.x = -0.08;
          if (s.x < -0.08) s.x = 1.08;
          if (s.y > 1.08) s.y = -0.08;
          if (s.y < -0.08) s.y = 1.08;
        }

        const px = s.x * width + (smoothPx - 0.5) * s.depth * -28;
        const py = s.y * height + (smoothPy - 0.5) * s.depth * -18;
        const c = s.hueSlot === 0 ? currentAccent : s.hueSlot === 1 ? tealRgb : emberRgb;
        const alpha = 0.06 + s.depth * 0.2;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.rot);
        ctx.beginPath();
        for (let k = 0; k < s.sides; k += 1) {
          const ang = (Math.PI * 2 * k) / s.sides;
          const r = k % 2 === 0 ? s.size : s.size * 0.52;
          const vx = Math.cos(ang) * r;
          const vy = Math.sin(ang) * r * 0.62;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${alpha})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${Math.min(255, Math.round(c.r + 45))}, ${Math.min(
          255,
          Math.round(c.g + 45)
        )}, ${Math.min(255, Math.round(c.b + 45))}, ${alpha * 1.15})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !visible) return;
      const elapsed = now - lastTime;
      if (frameIntervalMs > 0 && elapsed < frameIntervalMs) {
        if (!prefersReduced) raf = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.06, Math.max(0.001, elapsed / 1000));
      lastTime = now;
      drawStaticFrame(dt);
      if (!prefersReduced) {
        raf = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (raf || !visible || !alive) return;
      lastTime = performance.now();
      if (prefersReduced) {
        drawStaticFrame(0.016);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      pointerY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startLoop();
        else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.04 }
    );

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (visible && prefersReduced) drawStaticFrame(0.016);
    });

    resize();
    observer.observe(host);
    resizeObserver.observe(host);
    if (!isMobileBudget) {
      host.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      if (!isMobileBudget) {
        host.removeEventListener("pointermove", onPointerMove);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="engine-room__atmosphere" aria-hidden="true" />;
}
