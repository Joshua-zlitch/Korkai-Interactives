import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import {
  COMBAT_CONSTANTS,
  createInitialCombatState,
  screenToArenaWorld,
  startNewRun,
  stepCombatSimulation,
  type CombatPhase,
  type CombatSimState,
  type RunSnapshot,
  type SoundEventKind,
} from "@/lib/tartarusCombatEngine";
import type { ShowcaseLanguage } from "@/lib/projectShowcase";

const WORLD_WIDTH = 860;
const WORLD_HEIGHT = 540;
const BEST_SCORE_KEY = "korkai_tartarus_best_v1";

interface HudSnapshot {
  phase: CombatPhase;
  hp: number;
  maxHp: number;
  wave: number;
  totalWaves: number;
  score: number;
  bestScore: number;
  combo: number;
  defeated: number;
  waveBanner: string | null;
  runSnapshot: RunSnapshot | null;
}

function playSynthSound(ctx: AudioContext | null, kind: SoundEventKind): void {
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const jitter = 0.92 + Math.random() * 0.16;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === "bolt") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(680 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(240 * jitter, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.start(now);
    osc.stop(now + 0.09);
  } else if (kind === "hit") {
    osc.type = "square";
    osc.frequency.setValueAtTime(320 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.start(now);
    osc.stop(now + 0.07);
  } else if (kind === "heavyHit" || kind === "hephaestus") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (kind === "kill") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(780 * jitter, now + 0.12);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (kind === "poseidon") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.3);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.start(now);
    osc.stop(now + 0.33);
  } else if (kind === "hermes") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(1180 * jitter, now + 0.11);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.start(now);
    osc.stop(now + 0.13);
  } else if (kind === "telegraph") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(920, now + 0.11);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.start(now);
    osc.stop(now + 0.13);
  } else if (kind === "hurt") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.2);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.23);
  } else if (kind === "waveClear" || kind === "victory") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(554, now + 0.08);
    osc.frequency.setValueAtTime(659, now + 0.16);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.start(now);
    osc.stop(now + 0.38);
  } else if (kind === "gameover") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.36);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.start(now);
    osc.stop(now + 0.4);
  }
}

function drawCyberOlympusArena(
  ctx: CanvasRenderingContext2D,
  state: CombatSimState,
  timeSec: number,
  zeusSprite: HTMLImageElement | null
): void {
  const w = WORLD_WIDTH;
  const h = WORLD_HEIGHT;
  const cx = w * 0.5;
  const cy = h * 0.52;
  const r = COMBAT_CONSTANTS.arenaRadius;

  // Decaying trauma^2 camera shake
  const shakeMag = state.trauma * state.trauma * 10;
  const shakeX = shakeMag > 0.1 ? Math.sin(timeSec * 53) * shakeMag : 0;
  const shakeY = shakeMag > 0.1 ? Math.cos(timeSec * 61) * shakeMag : 0;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // 1. Stepped 16-bit stratosphere skybox (#050811 -> #0B0F17)
  const bands = ["#050811", "#070B18", "#0A1123", "#0E172E", "#0B1120", "#070B16"];
  const bandH = Math.ceil(h / bands.length);
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, i * bandH, w, bandH + 1);
  }

  // Twinkling constellations & golden astrolabe arc behind arena
  ctx.strokeStyle = "rgba(245, 158, 11, 0.22)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(cx, cy - 16, r + 62, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  ctx.strokeStyle = "rgba(34, 211, 238, 0.2)";
  ctx.beginPath();
  ctx.arc(cx, cy - 16, r + 46, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // Distant Mount Olympus Parthenon silhouette
  ctx.fillStyle = "#0F1B33";
  ctx.fillRect(cx - 56, cy - r - 38, 112, 26);
  ctx.beginPath();
  ctx.moveTo(cx - 64, cy - r - 38);
  ctx.lineTo(cx, cy - r - 58);
  ctx.lineTo(cx + 64, cy - r - 38);
  ctx.closePath();
  ctx.fill();

  for (let s = 0; s < 26; s++) {
    const sx = ((s * 97) % (w - 40)) + 20;
    const sy = ((s * 53) % (h - 40)) + 20;
    const twinkle = 0.25 + 0.55 * Math.abs(Math.sin(timeSec * 1.4 + s));
    ctx.fillStyle = s % 3 === 0 ? `rgba(254, 240, 138, ${twinkle})` : `rgba(56, 189, 248, ${twinkle})`;
    ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.translate(cx + shakeX, cy + shakeY);

  // 2. Circular 2.5D basalt-marble sanctum under-structure
  ctx.fillStyle = "rgba(3, 5, 11, 0.92)";
  ctx.beginPath();
  ctx.arc(0, 18, r + 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0D1528";
  ctx.beginPath();
  ctx.arc(0, 10, r + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1F3054";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Main paved obsidian-marble floor
  ctx.fillStyle = "#111B30";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Concentric chiseled stone courses
  const courses = [
    { rad: r * 0.84, fill: "#0E172A", stroke: "#1C2B4D" },
    { rad: r * 0.62, fill: "#121D35", stroke: "#1F3054" },
    { rad: r * 0.36, fill: "#0D1528", stroke: "#1C2B4D" },
    { rad: r * 0.17, fill: "#14203A", stroke: "#283C68" },
  ];
  for (const c of courses) {
    ctx.fillStyle = c.fill;
    ctx.beginPath();
    ctx.arc(0, 0, c.rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.stroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Radial stone slab joints
  ctx.strokeStyle = "rgba(31, 48, 84, 0.55)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI * 2) / 12;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * (r * 0.17), Math.sin(ang) * (r * 0.17));
    ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    ctx.stroke();
  }

  // Split amber-gold & cyan Greek meander outer ring
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "rgba(245, 158, 11, 0.78)";
  ctx.beginPath();
  ctx.arc(0, 0, r + 2, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();

  ctx.strokeStyle = "rgba(34, 211, 238, 0.78)";
  ctx.beginPath();
  ctx.arc(0, 0, r + 2, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // 3. Shockwaves, Hephaestus smite rings & Chain Lightning arcs
  for (const fx of state.effects) {
    const alpha = Math.max(0, fx.life / fx.maxLife);
    if (fx.kind === "poseidon") {
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.92})`;
      ctx.lineWidth = 5 * alpha + 1.5;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(34, 211, 238, ${alpha * 0.14})`;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "hephaestus") {
      ctx.fillStyle = `rgba(245, 158, 11, ${alpha * 0.28})`;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(254, 240, 138, ${alpha})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === "boltArc" && fx.x2 !== undefined && fx.y2 !== undefined) {
      const mx = (fx.x + fx.x2) * 0.5 + Math.sin(timeSec * 80) * 10;
      const my = (fx.y + fx.y2) * 0.5 + Math.cos(timeSec * 70) * 10;
      ctx.strokeStyle = `rgba(254, 240, 138, ${alpha})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(mx, my);
      ctx.lineTo(fx.x2, fx.y2);
      ctx.stroke();
    }
  }

  // 4. Enemy telegraphs (drawn on stone floor beneath actors)
  for (const enemy of state.enemies) {
    if (enemy.phase !== "telegraph") continue;
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * 28);
    if (enemy.archetype === "charger") {
      ctx.save();
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.55 + pulse * 0.4})`;
      ctx.lineWidth = 14;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + enemy.targetX * 220, enemy.y + enemy.targetY * 220);
      ctx.stroke();
      ctx.restore();
    } else if (enemy.archetype === "orbiter") {
      ctx.save();
      ctx.strokeStyle = `rgba(192, 132, 252, ${0.45 + pulse * 0.45})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.targetX, enemy.targetY);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = `rgba(244, 63, 94, ${0.5 + pulse * 0.45})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 5. Hermes Phase Dash afterimages
  for (const ghost of state.afterimages) {
    const alpha = (ghost.life / ghost.maxLife) * 0.45;
    ctx.fillStyle = `rgba(16, 185, 129, ${alpha})`;
    ctx.beginPath();
    ctx.arc(ghost.x, ghost.y, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Enemies (3 distinct silhouettes + KO dissolve + hit flash)
  for (const enemy of state.enemies) {
    ctx.save();
    const isKo = enemy.phase === "ko";
    const koAlpha = isKo ? Math.max(0, enemy.koTimer / enemy.koDuration) : 1;
    const koScale = isKo ? 1 + (1 - koAlpha) * 0.45 : 1;
    ctx.globalAlpha = koAlpha;
    ctx.translate(enemy.x, enemy.y);
    ctx.scale(koScale, koScale);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, enemy.radius * 0.72, enemy.radius * 0.9, enemy.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    const flash = enemy.hitFlashTimer > 0;
    if (enemy.archetype === "swarmer") {
      // Crimson diamond drone
      ctx.fillStyle = flash ? "#FFFFFF" : "#F43F5E";
      ctx.strokeStyle = "#FFE4E6";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -enemy.radius);
      ctx.lineTo(enemy.radius, 0);
      ctx.lineTo(0, enemy.radius);
      ctx.lineTo(-enemy.radius, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (enemy.archetype === "orbiter") {
      // Violet ocular construct
      ctx.fillStyle = flash ? "#FFFFFF" : "#7E22CE";
      ctx.strokeStyle = "#D8B4FE";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = enemy.phase === "telegraph" ? "#FEF08A" : "#C084FC";
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Molten orange armored Titan Charger hexagon
      ctx.fillStyle = flash ? "#FFFFFF" : enemy.stunTimer > 0 ? "#64748B" : "#EA580C";
      ctx.strokeStyle = "#FED7AA";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let side = 0; side < 6; side++) {
        const ang = (side * Math.PI) / 3 - Math.PI / 6;
        const px = Math.cos(ang) * enemy.radius;
        const py = Math.sin(ang) * enemy.radius;
        if (side === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Mini HP bar when damaged
    if (!isKo && enemy.hp < enemy.maxHp) {
      const bw = enemy.radius * 2;
      ctx.fillStyle = "#0B0F17";
      ctx.fillRect(-bw * 0.5, -enemy.radius - 10, bw, 4);
      ctx.fillStyle = enemy.archetype === "charger" ? "#FB923C" : enemy.archetype === "orbiter" ? "#C084FC" : "#F43F5E";
      ctx.fillRect(-bw * 0.5, -enemy.radius - 10, bw * (enemy.hp / enemy.maxHp), 4);
    }

    ctx.restore();
  }

  // 7. Zeus Player Sprite + Telemetry Ring + Aim Indicator
  const p = state.player;
  ctx.save();
  ctx.translate(p.x, p.y);

  // Pulse telemetry ring (matches Project Tartarus STATE_VISUAL_CONFIG)
  const ringPulse = 1 + 0.1 * Math.sin(timeSec * 8);
  ctx.strokeStyle = p.dashTimer > 0 ? "#10B981" : p.hitFlashTimer > 0 ? "#F43F5E" : "#FEF08A";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 12, 20 * ringPulse, 10 * ringPulse, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle aim pointer chevron
  const aimDist = 30;
  ctx.fillStyle = "#FEF08A";
  ctx.beginPath();
  ctx.arc(Math.cos(p.aimAngle) * aimDist, Math.sin(p.aimAngle) * aimDist, 3.2, 0, Math.PI * 2);
  ctx.fill();

  const gaitBob = state.phase === "playing" ? Math.sin(p.gaitDist * 0.14) * 2.4 : Math.sin(timeSec * 2.2) * 2;
  ctx.translate(0, gaitBob);
  ctx.scale(p.squashX, p.squashY);

  if (p.invulnTimer > 0 && Math.floor(timeSec * 20) % 2 === 0 && p.dashTimer <= 0) {
    ctx.globalAlpha = 0.55;
  }

  if (zeusSprite && zeusSprite.complete && zeusSprite.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(zeusSprite, -24, -26, 48, 48);
  } else {
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 8. Projectiles
  for (const proj of state.projectiles) {
    ctx.fillStyle = proj.color;
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
    ctx.fill();
    if (proj.fromPlayer) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  // 9. Pooled Particles
  for (const pt of state.particles) {
    if (!pt.active) continue;
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Critical low HP peripheral vignette
  if (state.phase === "playing" && state.player.hp <= 1) {
    const vig = ctx.createRadialGradient(cx, cy, r * 0.65, cx, cy, w * 0.58);
    vig.addColorStop(0, "rgba(244, 63, 94, 0)");
    vig.addColorStop(1, `rgba(244, 63, 94, ${0.22 + 0.08 * Math.sin(timeSec * 8)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

function VitalitySocket({ state }: { state: "full" | "empty" }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <polygon
        points="12,2 21,9 17,21 7,21 3,9"
        fill={state === "full" ? "#F59E0B" : "#0B0F17"}
        stroke={state === "full" ? "#FEF08A" : "#334155"}
        strokeWidth="2"
      />
      {state === "full" && <polygon points="12,5 16,10 12,17 8,10" fill="#FEF08A" />}
    </svg>
  );
}

export interface TartarusCombatWidgetProps {
  language: ShowcaseLanguage;
  variant?: "embedded" | "modal";
  onClose?: () => void;
}

export default function TartarusCombatWidget({
  language,
  variant = "embedded",
  onClose,
}: TartarusCombatWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const zeusSpriteRef = useRef<HTMLImageElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef<boolean>(false);

  const poseidonFillRef = useRef<HTMLSpanElement | null>(null);
  const hephaestusFillRef = useRef<HTMLSpanElement | null>(null);
  const hermesFillRef = useRef<HTMLSpanElement | null>(null);

  const initialBest =
    typeof window !== "undefined" ? Number(window.localStorage.getItem(BEST_SCORE_KEY) || "0") || 0 : 0;

  const simRef = useRef<CombatSimState>(createInitialCombatState(initialBest));
  const keysRef = useRef<Set<string>>(new Set());
  const pointerWorldRef = useRef<{ x: number; y: number }>({ x: 90, y: 0 });
  const mouseDownRef = useRef<boolean>(false);
  const edgeQueueRef = useRef({
    fire: false,
    poseidon: false,
    hephaestus: false,
    hermes: false,
  });

  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>({
    phase: "title",
    hp: COMBAT_CONSTANTS.maxHp,
    maxHp: COMBAT_CONSTANTS.maxHp,
    wave: 1,
    totalWaves: COMBAT_CONSTANTS.totalWaves,
    score: 0,
    bestScore: initialBest,
    combo: 0,
    defeated: 0,
    waveBanner: null,
    runSnapshot: null,
  });

  const ensureAudio = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!audioCtxRef.current) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  const syncHudFromSim = useCallback((s: CombatSimState) => {
    setHud({
      phase: s.phase,
      hp: s.player.hp,
      maxHp: s.player.maxHp,
      wave: s.wave,
      totalWaves: s.totalWaves,
      score: Math.round(s.score),
      bestScore: Math.round(s.bestScore),
      combo: s.combo,
      defeated: s.defeated,
      waveBanner: s.waveBannerTimer > 0 ? `WAVE ${s.wave} / ${s.totalWaves}` : null,
      runSnapshot: s.runSnapshot,
    });
  }, []);

  const handleStart = useCallback(() => {
    ensureAudio();
    keysRef.current.clear();
    mouseDownRef.current = false;
    edgeQueueRef.current = { fire: false, poseidon: false, hephaestus: false, hermes: false };
    startNewRun(simRef.current);
    syncHudFromSim(simRef.current);
    containerRef.current?.focus({ preventScroll: true });
  }, [ensureAudio, syncHudFromSim]);

  const handleTogglePause = useCallback(() => {
    const s = simRef.current;
    if (s.phase === "playing") {
      s.phase = "paused";
      keysRef.current.clear();
      mouseDownRef.current = false;
      syncHudFromSim(s);
    } else if (s.phase === "paused") {
      s.phase = "playing";
      syncHudFromSim(s);
      containerRef.current?.focus({ preventScroll: true });
    }
  }, [syncHudFromSim]);

  const handleReturnToTitle = useCallback(() => {
    const keepBest = simRef.current.bestScore;
    Object.assign(simRef.current, createInitialCombatState(keepBest));
    keysRef.current.clear();
    mouseDownRef.current = false;
    syncHudFromSim(simRef.current);
  }, [syncHudFromSim]);

  const handleToggleMute = useCallback(() => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
  }, []);

  // Preload genuine Zeus pixel sprite
  useEffect(() => {
    const img = new Image();
    img.src = "/assets/tartarus/zeus.png";
    zeusSpriteRef.current = img;
  }, []);

  // Global keyboard & focus-loss hygiene
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = simRef.current;
      const code = e.code;

      if (s.phase === "title" && containerRef.current?.contains(document.activeElement)) {
        if (code === "Enter" || code === "Space") {
          e.preventDefault();
          handleStart();
          return;
        }
      }

      if (variant === "modal" && code === "Escape" && (s.phase === "title" || s.phase === "gameover" || s.phase === "victory")) {
        e.preventDefault();
        onClose?.();
        return;
      }

      if (s.phase !== "playing" && s.phase !== "paused") return;

      if (code === "KeyP" || code === "Escape") {
        e.preventDefault();
        handleTogglePause();
        return;
      }
      if (code === "KeyM") {
        handleToggleMute();
        return;
      }
      if (code === "KeyR") {
        e.preventDefault();
        handleStart();
        return;
      }

      if (s.phase !== "playing") return;

      if (
        code === "Space" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        e.preventDefault();
      }

      const wasHeld = keysRef.current.has(code);
      keysRef.current.add(code);
      if (!wasHeld) {
        if (code === "Space") edgeQueueRef.current.fire = true;
        if (code === "Digit1") edgeQueueRef.current.poseidon = true;
        if (code === "Digit2") edgeQueueRef.current.hephaestus = true;
        if (code === "Digit3" || code === "ShiftLeft" || code === "ShiftRight") {
          edgeQueueRef.current.hermes = true;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const clearHeldInputs = () => {
      keysRef.current.clear();
      mouseDownRef.current = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearHeldInputs);
    document.addEventListener("visibilitychange", clearHeldInputs);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearHeldInputs);
      document.removeEventListener("visibilitychange", clearHeldInputs);
    };
  }, [handleStart, handleToggleMute, handleTogglePause, onClose, variant]);

  // Lock background page scroll while modal arena is open
  useEffect(() => {
    if (variant !== "modal") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    containerRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [variant]);

  // Main 60Hz decoupled simulation & canvas render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let prevPhase: CombatPhase = simRef.current.phase;
    let prevHp = simRef.current.player.hp;
    let prevWave = simRef.current.wave;
    let prevScore = simRef.current.score;
    let prevCombo = simRef.current.combo;
    let prevBannerActive = false;

    const frame = (now: number) => {
      const rawDt = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;

      const s = simRef.current;
      const keys = keysRef.current;
      const moveX =
        (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
        (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
      const moveY =
        (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) -
        (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0);

      stepCombatSimulation(s, rawDt, {
        moveX,
        moveY,
        aimX: pointerWorldRef.current.x,
        aimY: pointerWorldRef.current.y,
        fireJustPressed: edgeQueueRef.current.fire,
        fireHeld: mouseDownRef.current || keys.has("Space"),
        poseidonJustPressed: edgeQueueRef.current.poseidon,
        hephaestusJustPressed: edgeQueueRef.current.hephaestus,
        hermesJustPressed: edgeQueueRef.current.hermes,
      });

      edgeQueueRef.current.fire = false;
      edgeQueueRef.current.poseidon = false;
      edgeQueueRef.current.hephaestus = false;
      edgeQueueRef.current.hermes = false;

      if (!mutedRef.current && s.soundQueue.length > 0) {
        for (const snd of s.soundQueue) {
          playSynthSound(audioCtxRef.current, snd);
        }
      }

      // Direct DOM mutations for high-frequency cooldown bars (zero React re-renders)
      if (poseidonFillRef.current) {
        const pct = Math.max(0, Math.min(1, s.player.poseidonCooldown / COMBAT_CONSTANTS.poseidonCooldown));
        poseidonFillRef.current.style.transform = `scaleX(${pct.toFixed(3)})`;
      }
      if (hephaestusFillRef.current) {
        const pct = Math.max(0, Math.min(1, s.player.hephaestusCooldown / COMBAT_CONSTANTS.hephaestusCooldown));
        hephaestusFillRef.current.style.transform = `scaleX(${pct.toFixed(3)})`;
      }
      if (hermesFillRef.current) {
        const pct = Math.max(0, Math.min(1, s.player.hermesCooldown / COMBAT_CONSTANTS.hermesCooldown));
        hermesFillRef.current.style.transform = `scaleX(${pct.toFixed(3)})`;
      }

      // Discrete React HUD sync only when visible integer state changes
      const bannerActive = s.waveBannerTimer > 0;
      if (
        s.phase !== prevPhase ||
        s.player.hp !== prevHp ||
        s.wave !== prevWave ||
        Math.round(s.score) !== prevScore ||
        s.combo !== prevCombo ||
        bannerActive !== prevBannerActive
      ) {
        prevPhase = s.phase;
        prevHp = s.player.hp;
        prevWave = s.wave;
        prevScore = Math.round(s.score);
        prevCombo = s.combo;
        prevBannerActive = bannerActive;
        if (s.bestScore > 0 && typeof window !== "undefined") {
          window.localStorage.setItem(BEST_SCORE_KEY, String(Math.round(s.bestScore)));
        }
        syncHudFromSim(s);
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx) {
        drawCyberOlympusArena(ctx, s, now / 1000, zeusSpriteRef.current);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [syncHudFromSim]);

  const updatePointerFromClient = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerWorldRef.current = screenToArenaWorld(clientX, clientY, rect, WORLD_WIDTH, WORLD_HEIGHT);
  };

  const triggerAbilityClick = (ability: "poseidon" | "hephaestus" | "hermes", btn: HTMLButtonElement) => {
    btn.blur();
    ensureAudio();
    if (simRef.current.phase !== "playing") return;
    edgeQueueRef.current[ability] = true;
    containerRef.current?.focus({ preventScroll: true });
  };

  const arenaShell = (
      <div
        ref={containerRef}
        tabIndex={0}
        className={`tartarus-arena-shell${variant === "modal" ? " tartarus-arena-shell--modal" : ""}`}
        data-testid="tartarus-combat-widget"
        data-game-state={hud.phase}
        aria-label="Project Tartarus interactive combat arena"
      >
        {/* Isolated Canvas Layer */}
        <div className="tartarus-arena-canvas-wrap">
          <canvas
            ref={canvasRef}
            width={WORLD_WIDTH}
            height={WORLD_HEIGHT}
            data-testid="tartarus-combat-canvas"
            className="tartarus-arena-canvas"
            onPointerMove={(e) => updatePointerFromClient(e.clientX, e.clientY)}
            onPointerDown={(e) => {
              ensureAudio();
              updatePointerFromClient(e.clientX, e.clientY);
              if (simRef.current.phase === "playing") {
                mouseDownRef.current = true;
                edgeQueueRef.current.fire = true;
                containerRef.current?.focus({ preventScroll: true });
              }
            }}
            onPointerUp={() => {
              mouseDownRef.current = false;
            }}
            onPointerLeave={() => {
              mouseDownRef.current = false;
            }}
          />
        </div>

        {/* Title Stage Overlay (Negative-space framing, inline SVG crest, zero backdrop-filter) */}
        {hud.phase === "title" && (
          <div className="tartarus-overlay tartarus-overlay--title">
            <div className="tartarus-title-lockup">
              <svg
                viewBox="0 0 64 64"
                width="48"
                height="48"
                fill="none"
                aria-hidden="true"
                className="tartarus-title-crest"
              >
                <path d="M32 4L54 14V36L32 60L10 36V14L32 4Z" fill="#0B0F17" stroke="#22D3EE" strokeWidth="2.4" />
                <path d="M19 23L27 13L32 10L38 14L45 23H19Z" fill="#16223D" stroke="#38BDF8" strokeWidth="1.6" />
                <path d="M37 15L23 35H32L26 51L42 30H33L37 15Z" fill="#FACC15" stroke="#0B0F17" strokeWidth="1.4" />
              </svg>
              <h3>PROJECT TARTARUS</h3>
              <span className="tartarus-title-sub">SANCTUM DEFENSE · 3 WAVES</span>
              <button
                type="button"
                data-start="true"
                className="tartarus-start-btn"
                onClick={handleStart}
              >
                ENTER ARENA
              </button>
            </div>
            <div className="tartarus-control-hint">
              WASD Move · Click / Space Chain Bolt · [1] Poseidon Pulse · [2] Hephaestus Smite · [3] Hermes Dash · [P] Pause
            </div>
          </div>
        )}

        {/* Active Playing HUD (Compact perimeter corners keeping >= 85% center unobstructed) */}
        {hud.phase !== "title" && (
          <div className="tartarus-hud-layer" aria-live="polite">
            <div className="tartarus-hud-top">
              <div className="tartarus-hud-cluster">
                <div className="tartarus-hud-hp" aria-label={`Vitality ${hud.hp} of ${hud.maxHp}`}>
                  <span className="tartarus-hud-kicker">ZEUS HP</span>
                  <div className="tartarus-hud-sockets">
                    {Array.from({ length: hud.maxHp }).map((_, idx) => (
                      <VitalitySocket key={idx} state={idx < hud.hp ? "full" : "empty"} />
                    ))}
                  </div>
                </div>
                <div className="tartarus-hud-stat">
                  <span className="tartarus-hud-kicker">WAVE</span>
                  <strong className="tartarus-hud-num">
                    {hud.wave}/{hud.totalWaves}
                  </strong>
                </div>
              </div>

              {hud.waveBanner && hud.phase === "playing" && (
                <div className="tartarus-wave-banner">{hud.waveBanner}</div>
              )}

              <div className="tartarus-hud-cluster tartarus-hud-cluster--right">
                <div className="tartarus-hud-stat">
                  <span className="tartarus-hud-kicker">
                    {hud.combo > 1 ? `COMBO ×${hud.combo}` : "SCORE"}
                  </span>
                  <strong className="tartarus-hud-num">{hud.score}</strong>
                </div>

                <div className="tartarus-hud-utils">
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                    title="Mute [M]"
                    className="tartarus-util-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleToggleMute();
                    }}
                  >
                    {muted ? (
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 5L6 9H2v6h4l5 4V5z" />
                        <line x1="23" y1="9" x2="17" y2="15" />
                        <line x1="17" y1="9" x2="23" y2="15" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 5L6 9H2v6h4l5 4V5z" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={hud.phase === "paused" ? "Resume game" : "Pause game"}
                    title="Pause [P]"
                    className="tartarus-util-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleTogglePause();
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Restart combat run"
                    title="Restart [R]"
                    className="tartarus-util-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleStart();
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="tartarus-hud-abilities" role="group" aria-label="Pantheon combat abilities">
              <button
                type="button"
                tabIndex={-1}
                className="tartarus-ability-slot"
                onClick={(e) => triggerAbilityClick("poseidon", e.currentTarget)}
              >
                <span ref={poseidonFillRef} className="tartarus-ability-cd" style={{ transform: "scaleX(0)" }} />
                <span className="tartarus-ability-key">[1]</span>
                <span className="tartarus-ability-meta">
                  <strong style={{ color: "#38BDF8" }}>Poseidon Pulse</strong>
                  <span>Knockback &amp; Clear</span>
                </span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                className="tartarus-ability-slot"
                onClick={(e) => triggerAbilityClick("hephaestus", e.currentTarget)}
              >
                <span ref={hephaestusFillRef} className="tartarus-ability-cd" style={{ transform: "scaleX(0)" }} />
                <span className="tartarus-ability-key">[2]</span>
                <span className="tartarus-ability-meta">
                  <strong style={{ color: "#F59E0B" }}>Hephaestus Smite</strong>
                  <span>Cursor AOE Stun</span>
                </span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                className="tartarus-ability-slot"
                onClick={(e) => triggerAbilityClick("hermes", e.currentTarget)}
              >
                <span ref={hermesFillRef} className="tartarus-ability-cd" style={{ transform: "scaleX(0)" }} />
                <span className="tartarus-ability-key">[3]</span>
                <span className="tartarus-ability-meta">
                  <strong style={{ color: "#10B981" }}>Hermes Dash</strong>
                  <span>Invulnerable Blink</span>
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Pause / Victory / Game Over Modal Card */}
        {(hud.phase === "paused" || hud.phase === "victory" || hud.phase === "gameover") && (
          <div className="tartarus-overlay tartarus-overlay--modal" role="dialog" aria-modal="true">
            <div className="tartarus-modal-card">
              <span className="tartarus-modal-kicker">
                {hud.phase === "paused"
                  ? "SANCTUM PAUSED"
                  : hud.phase === "victory"
                    ? "SANCTUM SECURED"
                    : "SANCTUM BREACHED"}
              </span>
              <h3>
                {hud.phase === "paused"
                  ? "Combat Suspended"
                  : hud.phase === "victory"
                    ? "Pantheon Victory"
                    : "Defeated"}
              </h3>

              <div className="tartarus-modal-stats">
                <div>
                  <span>SCORE</span>
                  <strong>{hud.runSnapshot?.score ?? hud.score}</strong>
                </div>
                <div>
                  <span>BEST</span>
                  <strong>{hud.runSnapshot?.bestScore ?? hud.bestScore}</strong>
                </div>
                <div>
                  <span>WAVE</span>
                  <strong>
                    {hud.runSnapshot?.wave ?? hud.wave}/{hud.totalWaves}
                  </strong>
                </div>
                <div>
                  <span>DEFEATED</span>
                  <strong>{hud.runSnapshot?.defeated ?? hud.defeated}</strong>
                </div>
              </div>

              <div className="tartarus-modal-actions">
                {hud.phase === "paused" ? (
                  <button type="button" className="tartarus-start-btn" onClick={handleTogglePause}>
                    RESUME
                  </button>
                ) : (
                  <button type="button" data-start="true" className="tartarus-start-btn" onClick={handleStart}>
                    PLAY AGAIN
                  </button>
                )}
                <button type="button" className="tartarus-secondary-btn" onClick={handleStart}>
                  RESTART
                </button>
                <button type="button" className="tartarus-secondary-btn" onClick={handleReturnToTitle}>
                  TITLE
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  );

  if (variant === "modal") {
    const modalContent = (
      <div
        className="tartarus-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tartarus-modal-title"
        data-testid="tartarus-combat-modal"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
      >
        <div className="tartarus-modal-dialog">
          <div className="tartarus-modal-bar">
            <div className="tartarus-modal-bar__left">
              <span className="tartarus-modal-bar__kicker">
                {language === "en" ? "PLAYABLE COMBAT DEMO" : "நேரடி விளையாட்டு அரங்கம்"}
              </span>
              <h2 id="tartarus-modal-title">
                {language === "en" ? "PANTHEON ARENA · PROJECT TARTARUS" : "பாந்தியன் அரங்கம் · ப்ராஜெக்ட் டார்டரஸ்"}
              </h2>
            </div>
            <button
              type="button"
              className="tartarus-modal-close"
              onClick={onClose}
              aria-label="Close Pantheon Arena"
            >
              <span>CLOSE</span>
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          {arenaShell}
        </div>
      </div>
    );

    if (typeof document !== "undefined") {
      return createPortal(modalContent, document.body);
    }
    return modalContent;
  }

  return (
    <section
      id="tartarus-combat-arena"
      className="tartarus-arcade-section tartarus-arcade-section--embedded"
      aria-labelledby="tartarus-arcade-heading"
    >
      <div className="project-detail__section-head tartarus-arcade-head--embedded">
        <span className="project-detail__eyebrow">
          {language === "en"
            ? "PLAYABLE COMBAT LOOP / CYBER-OLYMPUS SANCTUM"
            : "நேரடி விளையாட்டு அரங்கம் / சைபர்-ஒலிம்பஸ்"}
        </span>
        <h2 id="tartarus-arcade-heading" lang={language}>
          {language === "en" ? "TEST THE PANTHEON ARENA" : "பாந்தியன் அரங்கை விளையாடிப் பாருங்கள்"}
        </h2>
        <p className="tartarus-arcade-intro" lang={language}>
          {language === "en"
            ? "Step onto the circular obsidian sanctum as Zeus. Dodge telegraphed Void Orbiters and Titan Chargers, cast Chain Lightning, and invoke Poseidon, Hephaestus, and Hermes across 3 waves."
            : "Zeus ஆக வட்டக் கல் அரங்கில் இறங்கி, Poseidon, Hephaestus மற்றும் Hermes திறன்களைப் பயன்படுத்தி 3 அலைகளை வெல்லுங்கள்."}
        </p>
      </div>
      {arenaShell}
    </section>
  );
}
