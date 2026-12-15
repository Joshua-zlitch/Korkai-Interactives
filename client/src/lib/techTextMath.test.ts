import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSwapSpringOffset,
  findGlyphAtPoint,
  findSwapTargetIndex,
  stepGlyphMotion,
  swapCharsInText,
  swapStyledChars,
  type DraggableGlyphLike,
  type StyledChar,
} from './techTextMath';

function makeGlyph(x1: number, x2: number, offsetX = 0, offsetY = 0): DraggableGlyphLike {
  return {
    box: { x1, y1: 10, x2, y2: 70 },
    offset: { x: offsetX, y: offsetY },
    velocity: { x: 0, y: 0 },
    returning: false,
  };
}

test('findGlyphAtPoint locates displaced glyphs far outside the original word strip', () => {
  const glyphs = [makeGlyph(0, 40), makeGlyph(50, 90, 420, 210)];
  const bounds = { top: 10, bottom: 70 };

  assert.equal(findGlyphAtPoint(glyphs, 490, 250, bounds, true), 1);
  assert.equal(findGlyphAtPoint(glyphs, 490, 250, bounds, false), -1);
});

test('stepGlyphMotion allows unbounded drag with lift/tilt and elastically bounces back with landing pulse on release', () => {
  const glyph = makeGlyph(50, 90, 0, 0);
  const spring = 320;
  const bounce = 0.58;
  const damping = 2 * Math.sqrt(spring) * (1 - bounce * 0.96);

  // Drag far right and down with no distance limit
  for (let i = 0; i < 12; i += 1) {
    stepGlyphMotion(glyph, 0.016, true, 420, 180, spring, damping);
  }
  assert.ok(glyph.offset.x > 380, `expected unbounded dragged x > 380, got ${glyph.offset.x}`);
  assert.ok(glyph.offset.y > 160, `expected unbounded dragged y > 160, got ${glyph.offset.y}`);
  assert.ok((glyph.scale ?? 1) > 1.04, `expected smooth drag lift scale > 1.04, got ${glyph.scale}`);
  assert.ok(Math.abs(glyph.rotation ?? 0) > 0.01, `expected subtle velocity tilt while dragging`);

  // Release: should spring back, trigger landing impact, overshoot past 0, then settle cleanly at rest
  let minX = glyph.offset.x;
  let landedTriggered = false;
  for (let i = 0; i < 180; i += 1) {
    const res = stepGlyphMotion(glyph, 0.016, false, 0, 0, spring, damping);
    if (res.landed) landedTriggered = true;
    if (glyph.offset.x < minX) minX = glyph.offset.x;
  }
  assert.ok(landedTriggered, 'expected snap-back landing pulse trigger when crossing home slot');
  assert.ok(minX < -15, `expected elastic bounce overshoot < -15px, got ${minX}`);
  assert.equal(glyph.offset.x, 0);
  assert.equal(glyph.offset.y, 0);
  assert.equal(glyph.scale, 1);
  assert.equal(glyph.rotation, 0);
});

test('findSwapTargetIndex detects hovered target glyph while excluding dragged glyph', () => {
  const glyphs = [makeGlyph(0, 40), makeGlyph(50, 90), makeGlyph(100, 140)];
  // Hovering directly over glyph 2 while dragging glyph 0
  assert.equal(findSwapTargetIndex(glyphs, 120, 40, 0), 2);
  // Hovering over glyph 0 itself while dragging glyph 0 should NOT self-swap
  assert.equal(findSwapTargetIndex(glyphs, 20, 40, 0), -1);
  // Hovering in empty open space far away returns -1
  assert.equal(findSwapTargetIndex(glyphs, 450, 280, 0), -1);
});

test('swapCharsInText swaps letters within the same line and across two separate lines', () => {
  const sameLine = swapCharsInText('BUILDING WORLDS.', 0, 'BUILDING WORLDS.', 9, true);
  assert.equal(sameLine.swapped, true);
  assert.equal(sameLine.nextTextA, 'WUILDING BORLDS.');
  assert.equal(sameLine.nextTextB, 'WUILDING BORLDS.');

  const crossLine = swapCharsInText('BUILDING WORLDS.', 0, 'BREAKING LIMITS.', 9, false);
  assert.equal(crossLine.swapped, true);
  assert.equal(crossLine.nextTextA, 'LUILDING WORLDS.');
  assert.equal(crossLine.nextTextB, 'BREAKING BIMITS.');
});

test('swapStyledChars preserves each letter original ink color across cross-line and subsequent same-line swaps', () => {
  const line1: StyledChar[] = Array.from('BUILDING WORLDS.').map((char) => ({ char, ink: null }));
  const line2: StyledChar[] = Array.from('BREAKING LIMITS.').map((char) => ({ char, ink: null }));

  // Swap B (#f2efe3) from line 1 with L (#ec7354) from line 2
  const cross = swapStyledChars(line1, 0, '#f2efe3', line2, 9, '#ec7354', false);
  assert.equal(cross.swapped, true);
  assert.equal(cross.nextSlotsA[0].char, 'L');
  assert.equal(cross.nextSlotsA[0].ink, '#ec7354');
  assert.equal(cross.nextSlotsB[9].char, 'B');
  assert.equal(cross.nextSlotsB[9].ink, '#f2efe3');

  // Now swap that coral L at index 0 with bone W at index 9 inside line 1
  const followUp = swapStyledChars(
    cross.nextSlotsA,
    0,
    '#f2efe3',
    cross.nextSlotsA,
    9,
    '#f2efe3',
    true
  );
  assert.equal(followUp.swapped, true);
  assert.equal(followUp.nextSlotsA[9].char, 'L');
  assert.equal(followUp.nextSlotsA[9].ink, '#ec7354');
  assert.equal(followUp.nextSlotsA[0].char, 'W');
  assert.equal(followUp.nextSlotsA[0].ink, '#f2efe3');
});

test('computeSwapSpringOffset preserves screen-space position when letters swap slots', () => {
  const offset = computeSwapSpringOffset(
    { x: 500, y: 240 },
    { x1: 80, y1: 20, x2: 120, y2: 80 },
    { left: 100, top: 200 }
  );
  // Target viewport center is (100 + 100, 200 + 50) = (200, 250)
  // Starting offset = (500 - 200, 240 - 250) = (300, -10)
  assert.equal(offset.x, 300);
  assert.equal(offset.y, -10);
});
