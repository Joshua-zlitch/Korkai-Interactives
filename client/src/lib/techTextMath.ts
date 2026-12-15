export interface GlyphBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DraggableGlyphLike {
  box: GlyphBox;
  offset: { x: number; y: number };
  velocity: { x: number; y: number };
  returning?: boolean;
  scale?: number;
  scaleVelocity?: number;
  rotation?: number;
  settleFlash?: number;
}

export interface WordVerticalBounds {
  top: number;
  bottom: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RectOrigin {
  left: number;
  top: number;
}

export function approachValue(current: number, target: number, dt: number, seconds: number): number {
  return current + (target - current) * (1 - Math.exp(-dt / Math.max(seconds, 0.001)));
}

/**
 * Finds the best matching glyph at container-local coordinates (x, y).
 * When allowUnbounded is true, displaced glyphs anywhere on screen are checked
 * first using full 2D hit-testing without clamping to the original word row.
 */
export function findGlyphAtPoint(
  glyphs: ReadonlyArray<DraggableGlyphLike>,
  x: number,
  y: number,
  wordBounds: WordVerticalBounds | null,
  allowUnbounded: boolean
): number {
  if (!wordBounds || glyphs.length === 0) return -1;

  if (allowUnbounded) {
    const pad = 16;
    for (let i = glyphs.length - 1; i >= 0; i -= 1) {
      const glyph = glyphs[i];
      const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
      if (moved <= 1) continue;
      const x1 = glyph.box.x1 + glyph.offset.x - pad;
      const x2 = glyph.box.x2 + glyph.offset.x + pad;
      const y1 = glyph.box.y1 + glyph.offset.y - pad;
      const y2 = glyph.box.y2 + glyph.offset.y + pad;
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
        return i;
      }
    }
  }

  if (y < wordBounds.top - 24 || y > wordBounds.bottom + 24) return -1;

  let best = -1;
  let bestDistance = Infinity;
  for (let i = 0; i < glyphs.length; i += 1) {
    const glyph = glyphs[i];
    const x1 = glyph.box.x1 + glyph.offset.x;
    const x2 = glyph.box.x2 + glyph.offset.x;
    const y1 = glyph.box.y1 + glyph.offset.y;
    const y2 = glyph.box.y2 + glyph.offset.y;
    const dx = x < x1 ? x1 - x : x > x2 ? x - x2 : 0;
    const dy = allowUnbounded ? (y < y1 ? y1 - y : y > y2 ? y - y2 : 0) : 0;
    const d = Math.hypot(dx, dy);
    if (d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  }
  return bestDistance < 28 ? best : -1;
}

/**
 * Finds the best swap-target glyph at container-local coordinates (x, y),
 * excluding the currently dragged glyph index (when searching the same line).
 */
export function findSwapTargetIndex(
  glyphs: ReadonlyArray<DraggableGlyphLike>,
  localX: number,
  localY: number,
  excludeIndex: number,
  padding = 14
): number {
  let bestIndex = -1;
  let bestCenterDist = Infinity;

  for (let i = 0; i < glyphs.length; i += 1) {
    if (i === excludeIndex) continue;
    const glyph = glyphs[i];
    const x1 = glyph.box.x1 + glyph.offset.x - padding;
    const x2 = glyph.box.x2 + glyph.offset.x + padding;
    const y1 = glyph.box.y1 + glyph.offset.y - padding;
    const y2 = glyph.box.y2 + glyph.offset.y + padding;

    if (localX >= x1 && localX <= x2 && localY >= y1 && localY <= y2) {
      const cx = (glyph.box.x1 + glyph.box.x2) / 2 + glyph.offset.x;
      const cy = (glyph.box.y1 + glyph.box.y2) / 2 + glyph.offset.y;
      const dist = Math.hypot(localX - cx, localY - cy);
      if (dist < bestCenterDist) {
        bestCenterDist = dist;
        bestIndex = i;
      }
    }
  }

  return bestIndex;
}

export interface StyledChar {
  char: string;
  ink: string | null;
}

/**
 * Swaps two styled character slots either within the same line or across two lines,
 * preserving each character's original ink color wherever it lands.
 */
export function swapStyledChars(
  slotsA: ReadonlyArray<StyledChar>,
  charIndexA: number,
  defaultInkA: string,
  slotsB: ReadonlyArray<StyledChar>,
  charIndexB: number,
  defaultInkB: string,
  sameList: boolean
): { nextSlotsA: StyledChar[]; nextSlotsB: StyledChar[]; swapped: boolean } {
  const nextA = slotsA.map((slot) => ({ ...slot }));
  if (sameList) {
    if (
      charIndexA < 0 ||
      charIndexB < 0 ||
      charIndexA >= nextA.length ||
      charIndexB >= nextA.length ||
      charIndexA === charIndexB
    ) {
      return { nextSlotsA: nextA, nextSlotsB: nextA, swapped: false };
    }
    const itemA: StyledChar = {
      char: nextA[charIndexA].char,
      ink: nextA[charIndexA].ink ?? defaultInkA,
    };
    const itemB: StyledChar = {
      char: nextA[charIndexB].char,
      ink: nextA[charIndexB].ink ?? defaultInkA,
    };
    nextA[charIndexA] = itemB;
    nextA[charIndexB] = itemA;
    return { nextSlotsA: nextA, nextSlotsB: nextA, swapped: true };
  }

  const nextB = slotsB.map((slot) => ({ ...slot }));
  if (
    charIndexA < 0 ||
    charIndexB < 0 ||
    charIndexA >= nextA.length ||
    charIndexB >= nextB.length
  ) {
    return { nextSlotsA: nextA, nextSlotsB: nextB, swapped: false };
  }

  const itemA: StyledChar = {
    char: nextA[charIndexA].char,
    ink: nextA[charIndexA].ink ?? defaultInkA,
  };
  const itemB: StyledChar = {
    char: nextB[charIndexB].char,
    ink: nextB[charIndexB].ink ?? defaultInkB,
  };
  nextA[charIndexA] = itemB;
  nextB[charIndexB] = itemA;
  return { nextSlotsA: nextA, nextSlotsB: nextB, swapped: true };
}

/**
 * Swaps two characters either within the same string or across two strings,
 * preserving Unicode grapheme/code-point boundaries.
 */
export function swapCharsInText(
  textA: string,
  charIndexA: number,
  textB: string,
  charIndexB: number,
  sameText: boolean
): { nextTextA: string; nextTextB: string; swapped: boolean } {
  const charsA = Array.from(textA);
  if (sameText) {
    if (
      charIndexA < 0 ||
      charIndexB < 0 ||
      charIndexA >= charsA.length ||
      charIndexB >= charsA.length ||
      charIndexA === charIndexB
    ) {
      return { nextTextA: textA, nextTextB: textA, swapped: false };
    }
    const tmp = charsA[charIndexA];
    charsA[charIndexA] = charsA[charIndexB];
    charsA[charIndexB] = tmp;
    const joined = charsA.join('');
    return { nextTextA: joined, nextTextB: joined, swapped: true };
  }

  const charsB = Array.from(textB);
  if (
    charIndexA < 0 ||
    charIndexB < 0 ||
    charIndexA >= charsA.length ||
    charIndexB >= charsB.length
  ) {
    return { nextTextA: textA, nextTextB: textB, swapped: false };
  }

  const tmp = charsA[charIndexA];
  charsA[charIndexA] = charsB[charIndexB];
  charsB[charIndexB] = tmp;
  return {
    nextTextA: charsA.join(''),
    nextTextB: charsB.join(''),
    swapped: true,
  };
}

/**
 * Computes the starting container-local offset for a glyph whose visual center
 * began at `fromViewportCenter` and whose new resting box is `toBox` inside `toContainerRect`.
 */
export function computeSwapSpringOffset(
  fromViewportCenter: Point2D,
  toBox: GlyphBox,
  toContainerRect: RectOrigin
): Point2D {
  const targetViewportX = toContainerRect.left + (toBox.x1 + toBox.x2) / 2;
  const targetViewportY = toContainerRect.top + (toBox.y1 + toBox.y2) / 2;
  return {
    x: fromViewportCenter.x - targetViewportX,
    y: fromViewportCenter.y - targetViewportY,
  };
}

export interface GlyphMotionResult {
  moving: boolean;
  returningDone: boolean;
  landed: boolean;
}

const MAX_SPRING_SUBSTEP = 1 / 120;
const SCALE_SPRING = 420;
const SCALE_DAMPING = 22;

/**
 * Advances a single glyph's position, velocity, elastic scale lift/rebound,
 * subtle velocity-coupled rotation, and settle flash using sub-stepped spring
 * integration so animations stay silky smooth at any display refresh rate.
 */
export function stepGlyphMotion(
  glyph: DraggableGlyphLike,
  dt: number,
  isDragging: boolean,
  targetX: number,
  targetY: number,
  spring: number,
  damping: number
): GlyphMotionResult {
  const { offset, velocity } = glyph;
  const safeDt = Math.min(0.05, Math.max(0.001, dt));
  let scale = glyph.scale ?? 1;
  let scaleVel = glyph.scaleVelocity ?? 0;
  let rotation = glyph.rotation ?? 0;
  let settleFlash = glyph.settleFlash ?? 0;

  if (settleFlash > 0) {
    settleFlash = Math.max(0, settleFlash - safeDt * 2.6);
  }

  if (isDragging) {
    const prevX = offset.x;
    const prevY = offset.y;
    offset.x = approachValue(offset.x, targetX, safeDt, 0.02);
    offset.y = approachValue(offset.y, targetY, safeDt, 0.02);
    const rawVx = (offset.x - prevX) / Math.max(safeDt, 0.004);
    const rawVy = (offset.y - prevY) / Math.max(safeDt, 0.004);
    velocity.x = Math.max(-520, Math.min(520, rawVx * 0.22));
    velocity.y = Math.max(-520, Math.min(520, rawVy * 0.22));

    // Gentle lift and velocity-coupled tilt while held
    scale = approachValue(scale, 1.075, safeDt, 0.065);
    scaleVel = 0;
    const targetRot = Math.max(-0.12, Math.min(0.12, velocity.x * 0.00024));
    rotation = approachValue(rotation, targetRot, safeDt, 0.07);
    glyph.returning = false;
    glyph.scale = scale;
    glyph.scaleVelocity = scaleVel;
    glyph.rotation = rotation;
    glyph.settleFlash = settleFlash;
    return { moving: true, returningDone: false, landed: false };
  }

  const prevDist = Math.hypot(offset.x, offset.y);
  const steps = Math.max(1, Math.ceil(safeDt / MAX_SPRING_SUBSTEP));
  const subDt = safeDt / steps;
  let landed = false;

  const posSettledInitially =
    Math.abs(offset.x) < 0.05 &&
    Math.abs(offset.y) < 0.05 &&
    Math.hypot(velocity.x, velocity.y) < 0.5;

  if (!posSettledInitially) {
    for (let s = 0; s < steps; s += 1) {
      velocity.x += (-spring * offset.x - damping * velocity.x) * subDt;
      velocity.y += (-spring * offset.y - damping * velocity.y) * subDt;
      offset.x += velocity.x * subDt;
      offset.y += velocity.y * subDt;
    }

    const nextDist = Math.hypot(offset.x, offset.y);
    const nextSpeed = Math.hypot(velocity.x, velocity.y);

    // Detect crisp spring landing impact to trigger a tactile elastic scale pulse + CSS spring ring
    if (prevDist > 12 && nextDist <= 12 && settleFlash < 0.2) {
      settleFlash = 1;
      scaleVel -= Math.min(2.6, nextSpeed * 0.0022);
      landed = true;
    }

    if (Math.abs(offset.x) < 0.06 && Math.abs(offset.y) < 0.06 && nextSpeed < 0.6) {
      offset.x = 0;
      offset.y = 0;
      velocity.x = 0;
      velocity.y = 0;
    }
  } else {
    offset.x = 0;
    offset.y = 0;
    velocity.x = 0;
    velocity.y = 0;
  }

  // Secondary spring for smooth scale rebound + tilt leveling back to rest
  for (let s = 0; s < steps; s += 1) {
    scaleVel += (-SCALE_SPRING * (scale - 1) - SCALE_DAMPING * scaleVel) * subDt;
    scale += scaleVel * subDt;
  }
  scale = Math.max(0.86, Math.min(1.16, scale));
  if (Math.abs(scale - 1) < 0.001 && Math.abs(scaleVel) < 0.01) {
    scale = 1;
    scaleVel = 0;
  }

  const targetRot = Math.max(-0.14, Math.min(0.14, velocity.x * 0.00014));
  rotation = approachValue(rotation, targetRot, safeDt, 0.06);
  if (Math.abs(rotation) < 0.0008 && Math.abs(velocity.x) < 0.6) {
    rotation = 0;
  }

  glyph.scale = scale;
  glyph.scaleVelocity = scaleVel;
  glyph.rotation = rotation;
  glyph.settleFlash = settleFlash;

  const moving =
    offset.x !== 0 ||
    offset.y !== 0 ||
    velocity.x !== 0 ||
    velocity.y !== 0 ||
    scale !== 1 ||
    scaleVel !== 0 ||
    rotation !== 0 ||
    settleFlash > 0.005;

  const wasReturning = Boolean(glyph.returning);
  if (!moving) glyph.returning = false;
  return { moving, returningDone: !moving && wasReturning, landed };
}

export interface SweepGroupEntry {
  id: string;
  glyphCount: number;
}

export interface RandomSweepTarget {
  id: string;
  glyphIndex: number;
}

/**
 * Picks a uniformly random glyph across all participating TechText rows,
 * avoiding repeating the immediately previous (id, glyphIndex) when more than
 * one glyph exists across the group.
 */
export function pickNextRandomSweepTarget(
  entries: ReadonlyArray<SweepGroupEntry>,
  previous: RandomSweepTarget | null,
  rng: () => number = Math.random
): RandomSweepTarget | null {
  const all: RandomSweepTarget[] = [];
  for (const entry of entries) {
    for (let i = 0; i < entry.glyphCount; i += 1) {
      all.push({ id: entry.id, glyphIndex: i });
    }
  }
  if (all.length === 0) return null;
  if (all.length === 1) return all[0];

  const candidates = previous
    ? all.filter((item) => item.id !== previous.id || item.glyphIndex !== previous.glyphIndex)
    : all;
  const pool = candidates.length > 0 ? candidates : all;
  const raw = rng();
  const clamped = Number.isFinite(raw) ? Math.min(0.999999, Math.max(0, raw)) : 0;
  return pool[Math.floor(clamped * pool.length)];
}

export type ComboMoveStyle = 'dash' | 'uppercut' | 'dive' | 'zigzag' | 'whip';

export interface ViewportBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ComboTrajectorySample {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  vx: number;
  vy: number;
  angle: number;
  speedNorm: number;
  stretchX: number;
  stretchY: number;
  progress: number;
}

export interface ComboCadenceStep {
  travelDuration: number;
  holdDuration: number;
  hitNumber: number;
  comboLength: number;
  isFinisher: boolean;
  nextComboIndex: number;
  nextComboLength: number;
}

export interface ComboSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  length: number;
  color: string;
  kind: 'spark' | 'shard' | 'slash';
  angle: number;
}

const COMBO_STYLES: ReadonlyArray<ComboMoveStyle> = ['dash', 'uppercut', 'dive', 'zigzag', 'whip'];

function safeRng(rng: () => number): number {
  const v = rng();
  return Number.isFinite(v) ? Math.min(0.999999, Math.max(0, v)) : 0.5;
}

export function pickComboMoveStyle(rng: () => number = Math.random): ComboMoveStyle {
  return COMBO_STYLES[Math.floor(safeRng(rng) * COMBO_STYLES.length)];
}

/**
 * Generates randomized fighting-game combo pacing: rapid 2-5 hit flurries with
 * brisk dashes and punchy hit-holds, capped by a heavier finisher strike.
 */
export function computeComboCadence(
  comboIndex: number,
  comboLength: number,
  speed = 1,
  rng: () => number = Math.random
): ComboCadenceStep {
  const safeSpeed = Math.max(0.35, Math.min(2.5, speed || 1));
  const activeLength =
    comboIndex <= 0 || comboLength < 2
      ? 2 + Math.floor(safeRng(rng) * 4) // 2..5 hits per random combo chain
      : comboLength;
  const clampedIndex = Math.max(0, Math.min(activeLength - 1, comboIndex));
  const isFinisher = clampedIndex >= activeLength - 1;

  const baseTravel = isFinisher
    ? 0.28 + safeRng(rng) * 0.11
    : 0.20 + safeRng(rng) * 0.11;
  const baseHold = isFinisher
    ? 0.82 + safeRng(rng) * 0.38
    : 0.32 + safeRng(rng) * 0.24;

  const nextComboIndex = isFinisher ? 0 : clampedIndex + 1;
  const nextComboLength = isFinisher ? 2 + Math.floor(safeRng(rng) * 4) : activeLength;

  return {
    travelDuration: baseTravel / safeSpeed,
    holdDuration: baseHold / safeSpeed,
    hitNumber: clampedIndex + 1,
    comboLength: activeLength,
    isFinisher,
    nextComboIndex,
    nextComboLength,
  };
}

function easeComboProgress(t: number, style: ComboMoveStyle): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (style === 'dash' || style === 'whip') {
    // Explosive launch + crisp lock-in snap
    return t < 0.35
      ? 0.5 * Math.pow(t / 0.35, 2.2)
      : 0.5 + 0.5 * (1 - Math.pow(1 - (t - 0.35) / 0.65, 3.1));
  }
  if (style === 'dive') {
    // Brief hang wind-up, then blistering dive strike
    return Math.pow(t, 2.15) * (3 - 2 * Math.pow(t, 1.05));
  }
  // Punchy symmetric S-curve for uppercut / zigzag
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function evalCenterAt(
  fromCx: number,
  fromCy: number,
  toCx: number,
  toCy: number,
  t: number,
  style: ComboMoveStyle,
  arcSign: number
): Point2D {
  const eased = easeComboProgress(t, style);
  const dx = toCx - fromCx;
  const dy = toCy - fromCy;
  const dist = Math.hypot(dx, dy);
  const safeDist = Math.max(dist, 1);
  const nx = (-dy / safeDist) * (arcSign >= 0 ? 1 : -1);
  const ny = (dx / safeDist) * (arcSign >= 0 ? 1 : -1);

  let bow = 0;
  if (t > 0 && t < 1) {
    if (style === 'dash') {
      const amp = Math.min(46, Math.max(14, dist * 0.14));
      bow = Math.sin(Math.PI * eased) * amp;
    } else if (style === 'uppercut') {
      const amp = Math.min(112, Math.max(30, dist * 0.34));
      bow = Math.sin(Math.PI * eased) * amp;
    } else if (style === 'dive') {
      const amp = Math.min(92, Math.max(24, dist * 0.28));
      bow = Math.sin(Math.PI * Math.pow(eased, 0.72)) * amp;
    } else if (style === 'zigzag') {
      const amp = Math.min(78, Math.max(22, dist * 0.24));
      bow = Math.sin(Math.PI * 2 * eased) * Math.sin(Math.PI * eased) * amp;
    } else {
      // whip
      const amp = Math.min(68, Math.max(18, dist * 0.22));
      bow = Math.sin(Math.PI * eased) * amp;
    }
  }

  return {
    x: fromCx + dx * eased + nx * bow,
    y: fromCy + dy * eased + ny * bow,
  };
}

/**
 * Evaluates a continuous fighting-combo trajectory between two viewport glyph boxes.
 * Guarantees exact alignment at t=0 (fromBox) and t=1 (toBox) so the box never teleports.
 */
export function evaluateComboTrajectory(
  fromBox: ViewportBox,
  toBox: ViewportBox,
  rawT: number,
  style: ComboMoveStyle,
  arcSign = 1
): ComboTrajectorySample {
  const t = Math.min(1, Math.max(0, Number.isFinite(rawT) ? rawT : 0));
  const fromCx = (fromBox.x1 + fromBox.x2) * 0.5;
  const fromCy = (fromBox.y1 + fromBox.y2) * 0.5;
  const toCx = (toBox.x1 + toBox.x2) * 0.5;
  const toCy = (toBox.y1 + toBox.y2) * 0.5;
  const fromW = fromBox.x2 - fromBox.x1;
  const fromH = fromBox.y2 - fromBox.y1;
  const toW = toBox.x2 - toBox.x1;
  const toH = toBox.y2 - toBox.y1;

  const pos = evalCenterAt(fromCx, fromCy, toCx, toCy, t, style, arcSign);
  const eps = 0.012;
  const pPrev = evalCenterAt(fromCx, fromCy, toCx, toCy, Math.max(0, t - eps), style, arcSign);
  const pNext = evalCenterAt(fromCx, fromCy, toCx, toCy, Math.min(1, t + eps), style, arcSign);
  const span = Math.max(0.001, Math.min(1, t + eps) - Math.max(0, t - eps));
  const vx = (pNext.x - pPrev.x) / span;
  const vy = (pNext.y - pPrev.y) / span;
  const angle = Math.atan2(vy, vx);

  const dist = Math.max(1, Math.hypot(toCx - fromCx, toCy - fromCy));
  const speedNorm = t <= 0 || t >= 1 ? 0 : Math.min(1, Math.hypot(vx, vy) / (dist * 2.2 + 80));

  const eased = easeComboProgress(t, style);
  const w = fromW + (toW - fromW) * eased;
  const h = fromH + (toH - fromH) * eased;

  const stretchEnv = Math.sin(Math.PI * t) * speedNorm;
  const stretchX = 1 + stretchEnv * 0.26;
  const stretchY = 1 - stretchEnv * 0.14;

  return {
    x1: pos.x - w * 0.5,
    y1: pos.y - h * 0.5,
    x2: pos.x + w * 0.5,
    y2: pos.y + h * 0.5,
    cx: pos.x,
    cy: pos.y,
    vx,
    vy,
    angle,
    speedNorm,
    stretchX,
    stretchY,
    progress: t,
  };
}

/**
 * Generates fighting-combo impact sparks, shards, and diagonal hit-slashes
 * aligned with the strike vector when the traveling box locks onto a target letter.
 */
export function createComboImpactSparks(
  cx: number,
  cy: number,
  impactAngle: number,
  isFinisher: boolean,
  primaryColor: string,
  secondaryColor: string,
  coreColor: string,
  rng: () => number = Math.random
): ComboSpark[] {
  const sparks: ComboSpark[] = [];
  const sparkCount = isFinisher ? 16 : 10;

  for (let i = 0; i < sparkCount; i += 1) {
    // Concentrate half the burst along the impact follow-through cone, half radial
    const radial = i % 2 === 0;
    const spread = radial ? (safeRng(rng) * Math.PI * 2) : impactAngle + (safeRng(rng) - 0.5) * 1.45;
    const speed = (isFinisher ? 190 : 135) + safeRng(rng) * (isFinisher ? 260 : 190);
    const maxLife = (isFinisher ? 0.34 : 0.25) + safeRng(rng) * 0.18;
    const colorPick = safeRng(rng);
    const color = colorPick < 0.45 ? primaryColor : colorPick < 0.8 ? secondaryColor : coreColor;
    const isShard = i % 3 === 0;

    sparks.push({
      x: cx + Math.cos(spread) * (6 + safeRng(rng) * 10),
      y: cy + Math.sin(spread) * (6 + safeRng(rng) * 10),
      vx: Math.cos(spread) * speed,
      vy: Math.sin(spread) * speed,
      life: 0,
      maxLife,
      size: isShard ? 3.5 + safeRng(rng) * 3 : 2 + safeRng(rng) * 2.2,
      length: isShard ? 10 + safeRng(rng) * 12 : 12 + safeRng(rng) * 18,
      color,
      kind: isShard ? 'shard' : 'spark',
      angle: spread,
    });
  }

  // Add 2-3 razor-sharp fighting-game hit-slash lines across the struck glyph
  const slashCount = isFinisher ? 3 : 2;
  for (let s = 0; s < slashCount; s += 1) {
    const slashAngle = impactAngle + (s === 0 ? 0.28 : s === 1 ? -0.42 : 1.05) + (safeRng(rng) - 0.5) * 0.2;
    sparks.push({
      x: cx,
      y: cy,
      vx: Math.cos(slashAngle) * 28,
      vy: Math.sin(slashAngle) * 28,
      life: 0,
      maxLife: isFinisher ? 0.28 : 0.21,
      size: isFinisher ? 2.4 : 1.8,
      length: isFinisher ? 82 + safeRng(rng) * 28 : 56 + safeRng(rng) * 22,
      color: s === 0 ? coreColor : s === 1 ? primaryColor : secondaryColor,
      kind: 'slash',
      angle: slashAngle,
    });
  }

  return sparks;
}

