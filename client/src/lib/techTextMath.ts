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
