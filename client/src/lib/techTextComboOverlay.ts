import { computeAdaptiveRenderProfile } from './performanceProfile';
import {
  computeComboCadence,
  createComboImpactSparks,
  evaluateComboTrajectory,
  pickComboMoveStyle,
  pickNextRandomSweepTarget,
  type ComboMoveStyle,
  type ComboSpark,
  type RandomSweepTarget,
  type ViewportBox,
} from './techTextMath';

const LABEL_FONT = '600 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const EMBER = '#ec7354';
const TEAL = '#6ed1be';
const CREAM = '#f5f2ea';
const AMBER = '#f4b06e';

export interface GlyphViewportInfo extends ViewportBox {
  char: string;
  accent: string;
  width: number;
  height: number;
}

export interface ComboSweepMember {
  id: string;
  wake: () => void;
  isUserInteracting: () => boolean;
  isIntroducing: () => boolean;
  isSweepReady: () => boolean;
  getSpeed: () => number;
  getGlyphCount: () => number;
  getGlyphViewportBox: (glyphIndex: number) => GlyphViewportInfo | null;
  applyComboHitImpulse: (glyphIndex: number, vx: number, vy: number, isFinisher: boolean) => void;
  setIdleOutlineIndex: (glyphIndex: number) => void;
}

interface TrailSample {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  angle: number;
  speedNorm: number;
  stretchX: number;
  stretchY: number;
  age: number;
  maxAge: number;
  color: string;
}

interface ShockwaveRing {
  cx: number;
  cy: number;
  w: number;
  h: number;
  age: number;
  maxAge: number;
  color: string;
  diamond: boolean;
}

interface ComboSweepGroup {
  key: string;
  members: Map<string, ComboSweepMember>;
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
  raf: number;
  lastTime: number;
  pulse: number;
  dpr: number;
  hasInk: boolean;
  groupAlpha: number;
  phase: 'idle' | 'travel' | 'hold';
  phaseTime: number;
  travelDuration: number;
  holdDuration: number;
  comboIndex: number;
  comboLength: number;
  hitNumber: number;
  isFinisher: boolean;
  totalHits: number;
  style: ComboMoveStyle;
  arcSign: number;
  currentTarget: RandomSweepTarget | null;
  fromTarget: RandomSweepTarget | null;
  fromBox: ViewportBox | null;
  liveBox: ViewportBox | null;
  liveAngle: number;
  liveSpeedNorm: number;
  liveStretchX: number;
  liveStretchY: number;
  impactFlash: number;
  trail: TrailSample[];
  sparks: ComboSpark[];
  rings: ShockwaveRing[];
  visibilityHandler: (() => void) | null;
  resizeHandler: (() => void) | null;
  sizeDirty: boolean;
}

const groups = new Map<string, ComboSweepGroup>();

function noise(a: number, b: number, c: number, d = 0): number {
  let h = 2166136261;
  for (const v of [a, b, c, d]) {
    h = Math.imul(h ^ (v | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
}

function approach(current: number, target: number, dt: number, seconds: number): number {
  return current + (target - current) * (1 - Math.exp(-dt / Math.max(0.001, seconds)));
}

function ensureOverlayCanvas(group: ComboSweepGroup): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!group.canvas) {
    const canvas = document.createElement('canvas');
    canvas.className = 'tech-text-combo-overlay-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.testid = 'tech-text-combo-overlay';
    canvas.dataset.sweepGroup = group.key;
    document.body.appendChild(canvas);
    group.canvas = canvas;
    group.ctx = canvas.getContext('2d');
    group.sizeDirty = true;

    group.resizeHandler = () => {
      group.sizeDirty = true;
      wakeComboGroup(group.key);
    };
    group.visibilityHandler = () => {
      if (document.visibilityState === 'visible') {
        group.lastTime = performance.now();
        wakeComboGroup(group.key);
      }
    };
    window.addEventListener('resize', group.resizeHandler, { passive: true });
    document.addEventListener('visibilitychange', group.visibilityHandler);
  }
  return group.ctx;
}

function destroyOverlayCanvas(group: ComboSweepGroup): void {
  if (group.raf) {
    cancelAnimationFrame(group.raf);
    group.raf = 0;
  }
  if (group.resizeHandler) {
    window.removeEventListener('resize', group.resizeHandler);
    group.resizeHandler = null;
  }
  if (group.visibilityHandler) {
    document.removeEventListener('visibilitychange', group.visibilityHandler);
    group.visibilityHandler = null;
  }
  if (group.canvas) {
    group.canvas.remove();
    group.canvas = null;
    group.ctx = null;
  }
}

function syncCanvasSize(group: ComboSweepGroup): void {
  if (!group.canvas || !group.sizeDirty) return;
  group.sizeDirty = false;
  const profile = computeAdaptiveRenderProfile({
    viewportWidth: window.innerWidth,
    devicePixelRatio: window.devicePixelRatio || 1,
    hardwareConcurrency: navigator.hardwareConcurrency,
    prefersReducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false,
  });
  group.dpr = profile.dpr;
  const w = Math.max(1, Math.round(window.innerWidth * group.dpr));
  const h = Math.max(1, Math.round(window.innerHeight * group.dpr));
  if (group.canvas.width !== w) group.canvas.width = w;
  if (group.canvas.height !== h) group.canvas.height = h;
}

function setMemberOutlines(group: ComboSweepGroup, active: RandomSweepTarget | null): void {
  group.members.forEach((member) => {
    const idx = active && active.id === member.id ? active.glyphIndex : -1;
    member.setIdleOutlineIndex(idx);
  });
}

function getTargetInfo(group: ComboSweepGroup, target: RandomSweepTarget | null): GlyphViewportInfo | null {
  if (!target) return null;
  const member = group.members.get(target.id);
  if (!member) return null;
  return member.getGlyphViewportBox(target.glyphIndex);
}

function getGroupSpeed(group: ComboSweepGroup): number {
  let sum = 0;
  let count = 0;
  group.members.forEach((m) => {
    if (m.isSweepReady()) {
      sum += m.getSpeed();
      count += 1;
    }
  });
  return count > 0 ? sum / count : 1;
}

function pickEntries(group: ComboSweepGroup): Array<{ id: string; glyphCount: number }> {
  const entries: Array<{ id: string; glyphCount: number }> = [];
  group.members.forEach((m) => {
    if (!m.isSweepReady()) return;
    const glyphCount = m.getGlyphCount();
    if (glyphCount > 0) entries.push({ id: m.id, glyphCount });
  });
  return entries;
}

function launchNextStrike(group: ComboSweepGroup): boolean {
  const entries = pickEntries(group);
  if (entries.length === 0) return false;

  const next = pickNextRandomSweepTarget(entries, group.currentTarget);
  if (!next) return false;

  const nextInfo = getTargetInfo(group, next);
  if (!nextInfo) return false;

  const currentInfo = group.liveBox || getTargetInfo(group, group.currentTarget);
  const speed = getGroupSpeed(group);

  // First appearance: settle directly on initial random glyph briefly, then launch first combo dash
  if (!currentInfo) {
    const cadence = computeComboCadence(0, 0, speed);
    group.currentTarget = next;
    group.fromTarget = next;
    group.fromBox = { x1: nextInfo.x1, y1: nextInfo.y1, x2: nextInfo.x2, y2: nextInfo.y2 };
    group.liveBox = { ...group.fromBox };
    group.phase = 'hold';
    group.phaseTime = 0;
    group.holdDuration = Math.min(0.45, cadence.holdDuration);
    group.travelDuration = cadence.travelDuration;
    group.comboIndex = cadence.nextComboIndex;
    group.comboLength = cadence.nextComboLength;
    group.hitNumber = 1;
    group.isFinisher = false;
    group.impactFlash = 0.7;
    group.totalHits += 1;
    setMemberOutlines(group, next);
    return true;
  }

  const cadence = computeComboCadence(group.comboIndex, group.comboLength, speed);
  group.fromTarget = group.currentTarget;
  group.fromBox = {
    x1: currentInfo.x1,
    y1: currentInfo.y1,
    x2: currentInfo.x2,
    y2: currentInfo.y2,
  };
  group.currentTarget = next;
  group.style = pickComboMoveStyle();
  group.arcSign = Math.random() < 0.5 ? 1 : -1;
  group.travelDuration = cadence.travelDuration;
  group.holdDuration = cadence.holdDuration;
  group.hitNumber = cadence.hitNumber;
  group.isFinisher = cadence.isFinisher;
  group.comboIndex = cadence.nextComboIndex;
  group.comboLength = cadence.nextComboLength;
  group.phase = 'travel';
  group.phaseTime = 0;

  // Release previous glyph outline cleanly as the box dashes off
  setMemberOutlines(group, null);

  // Launch burst sparks from takeoff point
  const fromCx = (group.fromBox.x1 + group.fromBox.x2) * 0.5;
  const fromCy = (group.fromBox.y1 + group.fromBox.y2) * 0.5;
  const toCx = (nextInfo.x1 + nextInfo.x2) * 0.5;
  const toCy = (nextInfo.y1 + nextInfo.y2) * 0.5;
  const launchAngle = Math.atan2(toCy - fromCy, toCx - fromCx) + Math.PI;
  for (let i = 0; i < 4; i += 1) {
    const a = launchAngle + (Math.random() - 0.5) * 1.1;
    const spd = 85 + Math.random() * 110;
    group.sparks.push({
      x: fromCx,
      y: fromCy,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      life: 0,
      maxLife: 0.16 + Math.random() * 0.1,
      size: 2.2,
      length: 10 + Math.random() * 8,
      color: i % 2 === 0 ? TEAL : EMBER,
      kind: 'spark',
      angle: a,
    });
  }

  return true;
}

function drawPerimeterSpecks(
  ctx: CanvasRenderingContext2D,
  box: ViewportBox,
  alpha: number,
  pulse: number,
  seed: number,
  accent: string,
  secondary: string
): void {
  const w = box.x2 - box.x1;
  const h = box.y2 - box.y1;
  if (w < 4 || h < 4) return;
  const perimeter = 2 * (w + h);
  const grid = 3;

  const pointAt = (dist: number): [number, number, number, number] => {
    let d = ((dist % perimeter) + perimeter) % perimeter;
    if (d < w) return [box.x1 + d, box.y1, 0, -1];
    d -= w;
    if (d < h) return [box.x2, box.y1 + d, 1, 0];
    d -= h;
    if (d < w) return [box.x2 - d, box.y2, 0, 1];
    d -= w;
    return [box.x1, box.y2 - d, -1, 0];
  };

  for (let k = 0; k < 12; k += 1) {
    const period = 0.45 + noise(seed, k, 11) * 1.1;
    const t = pulse / period + noise(seed, k, 17);
    const cycle = Math.floor(t);
    const life = t - cycle;
    if (life > 0.68) continue;
    const [px, py, nx, ny] = pointAt(noise(seed, k, cycle) * perimeter);
    const pick = noise(seed, k, cycle, 2);
    const size = pick < 0.48 ? 2 : pick < 0.78 ? 3 : pick < 0.92 ? 5 : 7;
    const out = (size >= 7 ? 8 : 4) + Math.floor(noise(seed, k, cycle, 1) * 4) * grid;
    const x = box.x1 + Math.round((px + nx * out - box.x1) / grid) * grid;
    const y = box.y1 + Math.round((py + ny * out - box.y1) / grid) * grid;
    const tone = noise(seed, k, cycle, 3);
    const color = tone > 0.64 ? secondary : accent;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha * (0.34 + 0.56 * tone);
    const left = Math.round(x - size * 0.5);
    const top = Math.round(y - size * 0.5);
    if (tone < 0.3) {
      ctx.strokeRect(left + 0.5, top + 0.5, size, size);
    } else {
      ctx.fillRect(left, top, size, size);
    }
  }

  // Two high-energy orbiting perimeter chasers
  for (let j = 0; j < 2; j += 1) {
    const head = (pulse * 0.72 + j * 0.5) * perimeter;
    ctx.fillStyle = j === 0 ? accent : secondary;
    for (let i = 0; i < 4; i += 1) {
      const [x, y] = pointAt(head - i * 6);
      const size = i === 0 ? 3 : 2;
      ctx.globalAlpha = alpha * [0.95, 0.58, 0.32, 0.14][i];
      ctx.fillRect(Math.round(x - size * 0.5), Math.round(y - size * 0.5), size, size);
    }
  }
  ctx.globalAlpha = 1;
}

function drawKineticBox(
  ctx: CanvasRenderingContext2D,
  box: ViewportBox,
  alpha: number,
  primaryColor: string,
  secondaryColor: string,
  isTraveling: boolean,
  angle: number,
  stretchX: number,
  stretchY: number,
  impactFlash: number,
  isFinisher: boolean
): void {
  const cx = (box.x1 + box.x2) * 0.5;
  const cy = (box.y1 + box.y2) * 0.5;
  const baseW = box.x2 - box.x1;
  const baseH = box.y2 - box.y1;
  if (baseW < 2 || baseH < 2 || alpha <= 0.01) return;

  // Impact lock-on snap: briefly expands slightly then snaps tightly onto glyph
  const snapScale = isTraveling ? 1 : 1 + impactFlash * (isFinisher ? 0.16 : 0.1);
  const w = baseW * snapScale;
  const h = baseH * snapScale;

  ctx.save();
  ctx.translate(cx, cy);

  // Apply subtle velocity-aligned kinetic stretch while flying
  if (isTraveling && (Math.abs(stretchX - 1) > 0.01 || Math.abs(stretchY - 1) > 0.01)) {
    const tilt = Math.max(-0.22, Math.min(0.22, Math.sin(angle) * 0.14));
    ctx.rotate(tilt);
    ctx.scale(stretchX, stretchY);
  }

  const hw = w * 0.5;
  const hh = h * 0.5;

  // Luminous hit flash wash on impact or high-velocity charge
  if (impactFlash > 0.02) {
    ctx.fillStyle = isFinisher ? CREAM : primaryColor;
    ctx.globalAlpha = alpha * impactFlash * (isFinisher ? 0.32 : 0.22);
    ctx.fillRect(-hw, -hh, w, h);
  } else if (isTraveling) {
    ctx.fillStyle = primaryColor;
    ctx.globalAlpha = alpha * 0.1;
    ctx.fillRect(-hw, -hh, w, h);
  }

  // Outer chromatic offset echo during travel or hit impact
  const chromaOffset = isTraveling ? 2.4 : impactFlash * 3.2;
  if (chromaOffset > 0.35) {
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = alpha * (isTraveling ? 0.65 : impactFlash * 0.85);
    ctx.strokeRect(-hw - chromaOffset, -hh + chromaOffset * 0.5, w, h);
  }

  // Main technical selection frame
  ctx.strokeStyle = isTraveling || impactFlash > 0.4 ? CREAM : primaryColor;
  ctx.lineWidth = isTraveling ? 1.5 : 1.15;
  ctx.globalAlpha = alpha * (isTraveling ? 0.88 : 0.62 + impactFlash * 0.35);
  ctx.strokeRect(-hw, -hh, w, h);

  // Fighting-combo tactical L-brackets on all 4 corners
  const bracketLen = Math.min(12, Math.max(7, Math.min(w, h) * 0.24));
  const flare = isTraveling ? 2.5 : impactFlash * 4.5;
  ctx.strokeStyle = impactFlash > 0.35 ? CREAM : primaryColor;
  ctx.lineWidth = isTraveling || impactFlash > 0.3 ? 2.1 : 1.7;
  ctx.globalAlpha = alpha * 0.96;
  const corners: Array<[number, number, number, number]> = [
    [-hw - flare, -hh - flare, 1, 1],
    [hw + flare, -hh - flare, -1, 1],
    [hw + flare, hh + flare, -1, -1],
    [-hw - flare, hh + flare, 1, -1],
  ];
  ctx.beginPath();
  for (const [bx, by, sx, sy] of corners) {
    ctx.moveTo(bx, by + sy * bracketLen);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + sx * bracketLen, by);
  }
  ctx.stroke();

  // Signature corner anchor squares
  ctx.fillStyle = isTraveling ? CREAM : primaryColor;
  ctx.globalAlpha = alpha * 0.96;
  for (const [bx, by] of [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ]) {
    ctx.fillRect(Math.round(bx) - 2, Math.round(by) - 2, 5, 5);
  }

  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawComboEffects(group: ComboSweepGroup, ctx: CanvasRenderingContext2D): void {
  const alpha = group.groupAlpha;
  if (alpha <= 0.01) return;

  const dpr = group.dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Clip cleanly below sticky header if page is scrolled slightly so box never paints over navbar
  const header = document.querySelector('.site-header');
  const clipTop = header ? Math.max(0, Math.floor(header.getBoundingClientRect().bottom)) : 0;
  ctx.save();
  if (clipTop > 0) {
    ctx.beginPath();
    ctx.rect(0, clipTop, window.innerWidth, Math.max(0, window.innerHeight - clipTop));
    ctx.clip();
  }

  const primary = group.hitNumber % 2 === 0 ? TEAL : EMBER;
  const secondary = group.hitNumber % 2 === 0 ? EMBER : TEAL;

  // 1. Tapered fighting-combo energy slash ribbon along recent flight trail
  if (group.trail.length >= 2) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < group.trail.length; i += 1) {
      const prev = group.trail[i - 1];
      const curr = group.trail[i];
      const lifeRatio = Math.max(0, 1 - curr.age / curr.maxAge);
      if (lifeRatio <= 0.02) continue;

      const tRatio = i / (group.trail.length - 1);
      const energy = lifeRatio * tRatio;

      // Outer energetic slash aura
      ctx.strokeStyle = curr.color;
      ctx.lineWidth = (group.isFinisher ? 15 : 11) * energy + 1.5;
      ctx.globalAlpha = alpha * 0.24 * energy;
      ctx.beginPath();
      ctx.moveTo(prev.cx, prev.cy);
      ctx.lineTo(curr.cx, curr.cy);
      ctx.stroke();

      // Crisp main combo streak
      ctx.strokeStyle = curr.color;
      ctx.lineWidth = (group.isFinisher ? 5.5 : 4.2) * energy + 0.9;
      ctx.globalAlpha = alpha * 0.72 * energy;
      ctx.beginPath();
      ctx.moveTo(prev.cx, prev.cy);
      ctx.lineTo(curr.cx, curr.cy);
      ctx.stroke();

      // Razor white-cream core
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 1.9 * energy + 0.5;
      ctx.globalAlpha = alpha * 0.92 * energy;
      ctx.beginPath();
      ctx.moveTo(prev.cx, prev.cy);
      ctx.lineTo(curr.cx, curr.cy);
      ctx.stroke();

      // Flanking fighting-game speed lines at peak speed
      if (curr.speedNorm > 0.28 && i % 2 === 0) {
        const nx = -Math.sin(curr.angle);
        const ny = Math.cos(curr.angle);
        const offset = 16 + (1 - energy) * 14;
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 1.1;
        ctx.globalAlpha = alpha * 0.45 * energy;
        ctx.beginPath();
        ctx.moveTo(prev.cx + nx * offset, prev.cy + ny * offset);
        ctx.lineTo(curr.cx + nx * offset, curr.cy + ny * offset);
        ctx.moveTo(prev.cx - nx * offset, prev.cy - ny * offset);
        ctx.lineTo(curr.cx - nx * offset, curr.cy - ny * offset);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // 2. Chromatic EX-dash afterimage ghost boxes trailing behind the traveling reticle
  if (group.trail.length >= 2) {
    const step = Math.max(1, Math.floor(group.trail.length / 5));
    for (let i = 0; i < group.trail.length - 1; i += step) {
      const sample = group.trail[i];
      const lifeRatio = Math.max(0, 1 - sample.age / sample.maxAge);
      if (lifeRatio <= 0.06) continue;
      const ghostColor = i % 2 === 0 ? TEAL : EMBER;
      const gw = sample.x2 - sample.x1;
      const gh = sample.y2 - sample.y1;
      ctx.save();
      ctx.translate(sample.cx, sample.cy);
      const tilt = Math.max(-0.2, Math.min(0.2, Math.sin(sample.angle) * 0.12));
      ctx.rotate(tilt);
      ctx.scale(sample.stretchX, sample.stretchY);
      ctx.strokeStyle = ghostColor;
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = alpha * lifeRatio * 0.42;
      ctx.strokeRect(-gw * 0.5, -gh * 0.5, gw, gh);
      ctx.fillStyle = ghostColor;
      ctx.globalAlpha = alpha * lifeRatio * 0.08;
      ctx.fillRect(-gw * 0.5, -gh * 0.5, gw, gh);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // 3. Expanding impact shockwave rings / diamonds
  for (const ring of group.rings) {
    const u = Math.min(1, ring.age / ring.maxAge);
    const eased = 1 - Math.pow(1 - u, 3);
    const ringAlpha = alpha * (1 - u) * 0.85;
    if (ringAlpha <= 0.01) continue;
    const expand = 1 + eased * (ring.diamond ? 0.95 : 0.72);
    const rw = ring.w * expand;
    const rh = ring.h * expand;

    ctx.save();
    ctx.translate(ring.cx, ring.cy);
    if (ring.diamond) ctx.rotate(Math.PI * 0.25);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = (1 - u) * 2.4 + 0.6;
    ctx.globalAlpha = ringAlpha;
    ctx.strokeRect(-rw * 0.5, -rh * 0.5, rw, rh);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // 4. Active traveling / locked-on selection box
  if (group.liveBox) {
    const isTraveling = group.phase === 'travel';
    drawKineticBox(
      ctx,
      group.liveBox,
      alpha,
      primary,
      secondary,
      isTraveling,
      group.liveAngle,
      group.liveStretchX,
      group.liveStretchY,
      group.impactFlash,
      group.isFinisher
    );

    if (!isTraveling) {
      drawPerimeterSpecks(
        ctx,
        group.liveBox,
        alpha,
        group.pulse,
        (group.currentTarget?.glyphIndex ?? 0) + group.totalHits * 7,
        primary,
        secondary
      );

      // Clean fighting-combo HUD label above the locked-on box
      const info = getTargetInfo(group, group.currentTarget);
      if (info) {
        const hitTag = group.isFinisher
          ? `${info.char}  ${group.hitNumber}× FINISHER`
          : `${info.char}  ${group.hitNumber}× COMBO`;
        ctx.font = LABEL_FONT;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = group.impactFlash > 0.3 ? CREAM : primary;
        ctx.globalAlpha = alpha * (0.78 + group.impactFlash * 0.22);
        ctx.fillText(hitTag, Math.round(group.liveBox.x1), Math.round(group.liveBox.y1) - 8);
        ctx.globalAlpha = 1;
      }
    }
  }

  // 5. Flying sparks, angular shards, and razor diagonal fighting-game hit slashes
  for (const sp of group.sparks) {
    const u = Math.min(1, sp.life / sp.maxLife);
    const fade = 1 - u;
    if (fade <= 0.02) continue;

    ctx.save();
    if (sp.kind === 'slash') {
      // Tapered razor fighting-game slash beam across the struck letter
      const halfLen = sp.length * (0.45 + 0.55 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5));
      const thickness = sp.size * fade;
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = alpha * fade * 0.94;
      ctx.beginPath();
      ctx.moveTo(-halfLen, 0);
      ctx.lineTo(0, -thickness);
      ctx.lineTo(halfLen, 0);
      ctx.lineTo(0, thickness);
      ctx.closePath();
      ctx.fill();
    } else if (sp.kind === 'shard') {
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = alpha * fade * 0.9;
      ctx.beginPath();
      ctx.moveTo(sp.size * 1.6, 0);
      ctx.lineTo(-sp.size, -sp.size * 0.75);
      ctx.lineTo(-sp.size * 0.5, 0);
      ctx.lineTo(-sp.size, sp.size * 0.75);
      ctx.closePath();
      ctx.fill();
    } else {
      const speed = Math.hypot(sp.vx, sp.vy);
      const tailLen = Math.min(sp.length, speed * 0.045 + 4);
      const ang = Math.atan2(sp.vy, sp.vx);
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = sp.size * (0.4 + 0.6 * fade);
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha * fade * 0.92;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x - Math.cos(ang) * tailLen, sp.y - Math.sin(ang) * tailLen);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function updateDebugAttrs(group: ComboSweepGroup): void {
  const canvas = group.canvas;
  if (!canvas) return;
  canvas.dataset.phase = group.groupAlpha < 0.05 ? 'paused' : group.phase;
  canvas.dataset.style = group.style;
  canvas.dataset.comboHit = String(group.hitNumber);
  canvas.dataset.totalHits = String(group.totalHits);
  canvas.dataset.targetRow = group.currentTarget?.id ?? '';
  canvas.dataset.targetGlyph = String(group.currentTarget?.glyphIndex ?? -1);
  canvas.dataset.trailCount = String(group.trail.length);
  canvas.dataset.sparkCount = String(group.sparks.length);
  if (group.liveBox) {
    canvas.dataset.boxX = String(Math.round((group.liveBox.x1 + group.liveBox.x2) * 0.5));
    canvas.dataset.boxY = String(Math.round((group.liveBox.y1 + group.liveBox.y2) * 0.5));
  }
}

function tickComboGroup(group: ComboSweepGroup, now: number): void {
  group.raf = 0;
  if (group.members.size === 0) {
    destroyOverlayCanvas(group);
    return;
  }

  const members = Array.from(group.members.values());
  const anyBusy = members.some((m) => m.isUserInteracting() || m.isIntroducing());
  const anyVisible = members.some((m) => m.isSweepReady());
  const tabVisible = typeof document === 'undefined' || document.visibilityState !== 'hidden';
  const active = !anyBusy && anyVisible && tabVisible;

  const dt = Math.min(0.05, Math.max(0.001, (now - group.lastTime) / 1000));
  group.lastTime = now;
  group.pulse += dt;

  group.groupAlpha = approach(group.groupAlpha, active ? 1 : 0, dt, active ? 0.08 : 0.06);
  if (group.impactFlash > 0) {
    group.impactFlash = Math.max(0, group.impactFlash - dt * 4.4);
  }

  if (anyBusy) {
    setMemberOutlines(group, null);
  }

  // Advance sparks and rings even while fading out
  for (let i = group.sparks.length - 1; i >= 0; i -= 1) {
    const sp = group.sparks[i];
    sp.life += dt;
    if (sp.life >= sp.maxLife) {
      group.sparks.splice(i, 1);
      continue;
    }
    const drag = sp.kind === 'slash' ? 0.94 : Math.exp(-dt * 4.2);
    sp.vx *= drag;
    sp.vy *= drag;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
  }

  for (let i = group.rings.length - 1; i >= 0; i -= 1) {
    const ring = group.rings[i];
    ring.age += dt;
    if (ring.age >= ring.maxAge) {
      group.rings.splice(i, 1);
    }
  }

  for (let i = group.trail.length - 1; i >= 0; i -= 1) {
    const tr = group.trail[i];
    tr.age += dt;
    if (tr.age >= tr.maxAge) {
      group.trail.splice(i, 1);
    }
  }

  if (active) {
    if (group.phase === 'idle' || !group.currentTarget) {
      launchNextStrike(group);
    } else if (group.phase === 'travel') {
      group.phaseTime += dt;
      const toInfo = getTargetInfo(group, group.currentTarget);
      if (!toInfo || !group.fromBox) {
        launchNextStrike(group);
      } else {
        const progress = Math.min(1, group.phaseTime / Math.max(0.08, group.travelDuration));
        const sample = evaluateComboTrajectory(group.fromBox, toInfo, progress, group.style, group.arcSign);
        group.liveBox = { x1: sample.x1, y1: sample.y1, x2: sample.x2, y2: sample.y2 };
        group.liveAngle = sample.angle;
        group.liveSpeedNorm = sample.speedNorm;
        group.liveStretchX = sample.stretchX;
        group.liveStretchY = sample.stretchY;

        const trailColor = group.hitNumber % 2 === 0 ? TEAL : EMBER;
        group.trail.push({
          x1: sample.x1,
          y1: sample.y1,
          x2: sample.x2,
          y2: sample.y2,
          cx: sample.cx,
          cy: sample.cy,
          angle: sample.angle,
          speedNorm: sample.speedNorm,
          stretchX: sample.stretchX,
          stretchY: sample.stretchY,
          age: 0,
          maxAge: group.isFinisher ? 0.3 : 0.23,
          color: trailColor,
        });
        if (group.trail.length > 26) group.trail.shift();

        // Emit subtle kinetic speed sparks off the flying box during peak velocity
        if (sample.speedNorm > 0.3 && Math.random() < 0.72) {
          const backAngle = sample.angle + Math.PI + (Math.random() - 0.5) * 0.9;
          const spd = 70 + Math.random() * 110;
          group.sparks.push({
            x: sample.cx + (Math.random() - 0.5) * (sample.x2 - sample.x1) * 0.65,
            y: sample.cy + (Math.random() - 0.5) * (sample.y2 - sample.y1) * 0.65,
            vx: Math.cos(backAngle) * spd,
            vy: Math.sin(backAngle) * spd,
            life: 0,
            maxLife: 0.16 + Math.random() * 0.1,
            size: 1.8 + Math.random() * 1.4,
            length: 10 + Math.random() * 9,
            color: Math.random() < 0.5 ? AMBER : trailColor,
            kind: 'spark',
            angle: backAngle,
          });
        }

        // Light up target outline just before strike completes for crisp visual impact
        if (progress > 0.88) {
          setMemberOutlines(group, group.currentTarget);
        }

        if (progress >= 1) {
          // STRIKE IMPACT!
          group.phase = 'hold';
          group.phaseTime = 0;
          group.impactFlash = 1;
          group.totalHits += 1;
          group.liveBox = { x1: toInfo.x1, y1: toInfo.y1, x2: toInfo.x2, y2: toInfo.y2 };
          group.liveSpeedNorm = 0;
          group.liveStretchX = 1;
          group.liveStretchY = 1;
          setMemberOutlines(group, group.currentTarget);

          const toCx = (toInfo.x1 + toInfo.x2) * 0.5;
          const toCy = (toInfo.y1 + toInfo.y2) * 0.5;
          const impactColor = group.hitNumber % 2 === 0 ? TEAL : EMBER;
          const secondaryColor = group.hitNumber % 2 === 0 ? EMBER : TEAL;

          // Spawn fighting-game spark burst + diagonal slashes
          const burst = createComboImpactSparks(
            toCx,
            toCy,
            sample.angle,
            group.isFinisher,
            impactColor,
            secondaryColor,
            CREAM
          );
          group.sparks.push(...burst);

          // Spawn kinetic impact shockwave ring(s)
          group.rings.push({
            cx: toCx,
            cy: toCy,
            w: toInfo.x2 - toInfo.x1,
            h: toInfo.y2 - toInfo.y1,
            age: 0,
            maxAge: group.isFinisher ? 0.34 : 0.25,
            color: impactColor,
            diamond: false,
          });
          if (group.isFinisher) {
            group.rings.push({
              cx: toCx,
              cy: toCy,
              w: (toInfo.x2 - toInfo.x1) * 0.85,
              h: (toInfo.y2 - toInfo.y1) * 0.85,
              age: 0,
              maxAge: 0.38,
              color: CREAM,
              diamond: true,
            });
          }

          // Deliver subtle kinetic hit-recoil impulse to the struck letter
          const struckMember = group.members.get(group.currentTarget.id);
          if (struckMember) {
            const impulseMag = group.isFinisher ? 115 : 68;
            const ivx = Math.cos(sample.angle) * impulseMag;
            const ivy = Math.sin(sample.angle) * impulseMag;
            struckMember.applyComboHitImpulse(group.currentTarget.glyphIndex, ivx, ivy, group.isFinisher);
          }
        }
      }
    } else if (group.phase === 'hold') {
      group.phaseTime += dt;
      const toInfo = getTargetInfo(group, group.currentTarget);
      if (toInfo) {
        group.liveBox = { x1: toInfo.x1, y1: toInfo.y1, x2: toInfo.x2, y2: toInfo.y2 };
      } else {
        launchNextStrike(group);
      }
      if (group.phaseTime >= group.holdDuration) {
        launchNextStrike(group);
      }
    }
  }

  const ctx = ensureOverlayCanvas(group);
  if (ctx && group.canvas) {
    syncCanvasSize(group);
    const hasVisuals =
      group.groupAlpha > 0.01 ||
      group.trail.length > 0 ||
      group.sparks.length > 0 ||
      group.rings.length > 0;

    if (group.hasInk || hasVisuals) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, group.canvas.width, group.canvas.height);
      group.hasInk = false;
    }

    if (hasVisuals) {
      drawComboEffects(group, ctx);
      group.hasInk = true;
    }
    updateDebugAttrs(group);
  }

  const keepRunning =
    (active || group.groupAlpha > 0.01 || group.trail.length > 0 || group.sparks.length > 0 || group.rings.length > 0) &&
    tabVisible &&
    group.members.size > 0;

  if (keepRunning) {
    group.raf = requestAnimationFrame((ts) => tickComboGroup(group, ts));
  }
}

export function joinComboSweepGroup(groupKey: string, member: ComboSweepMember): void {
  let group = groups.get(groupKey);
  if (!group) {
    group = {
      key: groupKey,
      members: new Map(),
      canvas: null,
      ctx: null,
      raf: 0,
      lastTime: performance.now(),
      pulse: 0,
      dpr: 1,
      hasInk: false,
      groupAlpha: 0,
      phase: 'idle',
      phaseTime: 0,
      travelDuration: 0.28,
      holdDuration: 0.45,
      comboIndex: 0,
      comboLength: 0,
      hitNumber: 1,
      isFinisher: false,
      totalHits: 0,
      style: 'dash',
      arcSign: 1,
      currentTarget: null,
      fromTarget: null,
      fromBox: null,
      liveBox: null,
      liveAngle: 0,
      liveSpeedNorm: 0,
      liveStretchX: 1,
      liveStretchY: 1,
      impactFlash: 0,
      trail: [],
      sparks: [],
      rings: [],
      visibilityHandler: null,
      resizeHandler: null,
      sizeDirty: true,
    };
    groups.set(groupKey, group);
  }
  group.members.set(member.id, member);
  wakeComboGroup(groupKey);
}

export function leaveComboSweepGroup(groupKey: string, memberId: string): void {
  const group = groups.get(groupKey);
  if (!group) return;
  group.members.delete(memberId);
  if (group.currentTarget?.id === memberId) {
    group.currentTarget = null;
    group.phase = 'idle';
  }
  if (group.members.size === 0) {
    destroyOverlayCanvas(group);
    groups.delete(groupKey);
  }
}

export function wakeComboGroup(groupKey: string): void {
  const group = groups.get(groupKey);
  if (!group || group.raf || group.members.size === 0) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  const anyVisible = Array.from(group.members.values()).some((m) => m.isSweepReady());
  if (!anyVisible && !group.hasInk) return;
  group.lastTime = performance.now();
  group.raf = requestAnimationFrame((ts) => tickComboGroup(group, ts));
}
