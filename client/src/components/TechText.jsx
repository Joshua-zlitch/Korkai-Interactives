'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  computeSwapSpringOffset,
  findGlyphAtPoint,
  findSwapTargetIndex,
  stepGlyphMotion,
  swapStyledChars
} from '@/lib/techTextMath';
import { joinComboSweepGroup, leaveComboSweepGroup, wakeComboGroup } from '@/lib/techTextComboOverlay';
import { computeAdaptiveRenderProfile } from '@/lib/performanceProfile';

import './TechText.css';

const LABEL_FONT = '10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const FALLOFF_STEPS = 8;
const SPRING = 320;
const INHERIT = /^(currentcolor|inherit)$/i;
const INTRO_DELAY = 0.15;
const KICK_DECAY = 0.62;
const swapRegistry = new Set();
let nextTechTextId = 1;

const approach = (current, target, dt, seconds) => current + (target - current) * (1 - Math.exp(-dt / seconds));

const clamp01 = value => Math.min(1, Math.max(0, Number(value) || 0));

const smoothstep = (edge0, edge1, value) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const noise = (...values) => {
  let h = 2166136261;
  for (const value of values) {
    h = Math.imul(h ^ (value | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
};

const signed = value => (value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0');

const TechText = ({
  text = 'React Bits',
  fontFamily = '',
  fontWeight = 600,
  fontSize = 150,
  letterSpacing = -0.05,
  color = 'currentColor',
  accentColor = 'currentColor',
  align = 'center',
  reach = 200,
  softness = 0.7,
  dashLength = 4,
  dashGap = 2,
  strokeWidth = 1.5,
  lineStyle = 'dashed',
  reveal = 'letter',
  specks = 15,
  selection = true,
  labels = true,
  draggable = true,
  freeDrag = false,
  bounce = 0.4,
  sweep = true,
  sweepGroup = '',
  speed = 1,
  clickKick = true,
  intro = 'none',
  introDuration = 2,
  guides = false,
  className = '',
  style
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const snapLayerRef = useRef(null);
  const settingsRef = useRef(null);
  const wakeRef = useRef(() => {});

  useEffect(() => {
    settingsRef.current = {
      text,
      fontFamily,
      fontWeight,
      fontSize,
      letterSpacing,
      color,
      accentColor,
      align,
      reach,
      softness,
      dashLength,
      dashGap,
      strokeWidth,
      lineStyle,
      reveal,
      specks,
      selection,
      labels,
      draggable,
      freeDrag,
      bounce,
      sweep,
      sweepGroup,
      speed,
      clickKick,
      intro,
      introDuration,
      guides
    };
    wakeRef.current();
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const scratch = document.createElement('canvas');
    const scratchCtx = scratch.getContext('2d');
    if (!container || !canvas || !ctx || !scratchCtx) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let visible = false;
    let alive = true;
    let layoutKey = '';
    let sizeDirty = true;
    let requestedFont = '';
    let word = null;
    let glyphs = [];
    let presence = 0;
    let clock = 0;
    let pulse = 0;
    let placed = false;
    let dragging = -1;
    let cursor = '';
    let introClock = 0;
    let introKind = '';
    let introducing = false;
    let fontsReady = !document.fonts;
    let guideAlpha = 0;
    const instanceId = `tech-${nextTechTextId++}`;
    let joinedSweepGroupKey = '';
    let idleOutlineIdx = -1;
    let lastIdleFocusAttr = '';
    let overlayHasInk = false;
    let lastDisplacedAttr = '';
    let lastMaxOffsetAttr = '';
    let lastDraggingAttr = '';
    let lastSnappingAttr = '';
    let bodyCursorOwned = false;
    let baseText = '';
    let displaySlots = [];
    let swapCount = 0;
    let swapHighlightIndex = -1;
    let activeSwapTarget = null;
    const kicks = [];
    const press = { x: 0, y: 0, time: 0, index: -1 };
    const pointer = { x: 0, y: 0, clientX: 0, clientY: 0, inside: false };
    const grab = { x: 0, y: 0 };
    const lens = { x: 0, y: 0 };
    const frame = { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, index: -1 };

    const invalidateLayout = () => {
      layoutKey = '';
      wakeRef.current();
    };

    const fontsLoaded = () => {
      fontsReady = true;
      invalidateLayout();
    };

    const family = s => s.fontFamily || getComputedStyle(container).fontFamily || 'sans-serif';
    const fontFor = (s, size) => `${s.fontWeight} ${size}px ${family(s)}`;

    const palette = s => {
      const current = getComputedStyle(container).color || '#000000';
      const pick = value => (!value || INHERIT.test(String(value).trim()) ? current : value);
      return { ink: pick(s.color), accent: pick(s.accentColor) };
    };

    const setFont = (target, s, size) => {
      target.font = fontFor(s, size);
      if ('letterSpacing' in target) target.letterSpacing = `${s.letterSpacing * size}px`;
      target.textAlign = 'left';
      target.textBaseline = 'alphabetic';
    };

    const sprite = (s, view, glyph, stroke, ink) => {
      const pad = Math.ceil(s.strokeWidth * 2 + 4);
      const left = glyph.box.x1 - pad;
      const top = glyph.box.y1 - pad;
      const w = glyph.box.x2 - glyph.box.x1 + pad * 2;
      const h = glyph.box.y2 - glyph.box.y1 + pad * 2;
      const image = document.createElement('canvas');
      image.addEventListener('contextrestored', invalidateLayout);
      image.width = Math.max(1, Math.ceil(w * dpr));
      image.height = Math.max(1, Math.ceil(h * dpr));
      const c = image.getContext('2d');
      if (!c) return { image, left, top };
      c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
      setFont(c, s, view.size);
      if (stroke) {
        c.lineJoin = 'round';
        c.lineWidth = s.strokeWidth * 2;
        c.lineCap = 'butt';
        c.strokeStyle = ink;
        if (s.lineStyle !== 'solid') c.setLineDash([Math.max(1, s.dashLength), Math.max(1, s.dashGap)]);
        c.strokeText(glyph.char, glyph.x, view.baseline);
        c.setLineDash([]);
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = '#000000';
        c.fillText(glyph.char, glyph.x, view.baseline);
        c.globalCompositeOperation = 'source-over';
      } else {
        c.fillStyle = ink;
        c.fillText(glyph.char, glyph.x, view.baseline);
      }
      return { image, left, top };
    };

    const getSlotsText = slots => slots.map(slot => slot.char).join('');

    const syncDisplayMeta = (slots, defaultInk) => {
      const textValue = getSlotsText(slots);
      container.dataset.currentText = textValue;
      container.dataset.swapCount = String(swapCount);
      container.dataset.glyphColors = slots
        .filter(slot => slot.char.trim())
        .map(slot => slot.ink || defaultInk)
        .join(',');
      container.setAttribute('aria-label', textValue);
      return textValue;
    };

    const syncDisplaySlots = (s, defaultInk) => {
      if (s.text !== baseText) {
        baseText = s.text;
        displaySlots = Array.from(s.text).map(char => ({ char, ink: null }));
        syncDisplayMeta(displaySlots, defaultInk);
      }
      return displaySlots;
    };

    const ensureLayout = (s, ink) => {
      const slots = syncDisplaySlots(s, ink);
      const activeText = getSlotsText(slots);
      const colorSig = slots.map(slot => slot.ink || '').join(',');
      const key = [
        activeText,
        colorSig,
        family(s),
        s.fontWeight,
        s.fontSize,
        s.letterSpacing,
        s.align,
        ink,
        s.dashLength,
        s.dashGap,
        s.strokeWidth,
        s.lineStyle,
        width,
        height,
        dpr
      ].join('|');
      if (key === layoutKey && word) return word;
      layoutKey = key;
      const wanted = fontFor(s, 64);
      if (document.fonts && wanted !== requestedFont) {
        requestedFont = wanted;
        document.fonts.load(wanted, activeText).then(invalidateLayout, invalidateLayout);
      }

      const probe = scratchCtx;
      setFont(probe, s, s.fontSize);
      let m = probe.measureText(activeText);
      const fit = Math.min(
        1,
        (width * 0.9) / Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight, 1),
        (height * 0.66) / Math.max(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, 1)
      );
      const size = s.fontSize * fit;
      setFont(probe, s, size);
      m = probe.measureText(activeText);
      const inkWidth = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const inkHeight = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const margin = width * 0.05;
      const start =
        s.align === 'left' ? margin : s.align === 'right' ? width - margin - inkWidth : (width - inkWidth) / 2;
      const x = start + m.actualBoundingBoxLeft;
      const baseline = (height - inkHeight) / 2 + m.actualBoundingBoxAscent;
      const xHeight = baseline - probe.measureText('x').actualBoundingBoxAscent;
      const capHeight = baseline - probe.measureText('H').actualBoundingBoxAscent;
      const ascender = baseline - probe.measureText('d').actualBoundingBoxAscent;
      const descender = baseline + probe.measureText('p').actualBoundingBoxDescent;
      const top = baseline - m.actualBoundingBoxAscent;
      const bottom = baseline + m.actualBoundingBoxDescent;
      const inkTop = Math.min(top, capHeight) - 2;
      const inkBottom = Math.max(bottom, baseline) + 2;
      const next = {
        size,
        baseline,
        left: x - m.actualBoundingBoxLeft,
        right: x + m.actualBoundingBoxRight,
        top,
        bottom,
        lines: [
          { y: baseline, label: 'baseline' },
          { y: xHeight, label: 'x-height' },
          { y: capHeight, label: 'cap height' },
          ...(capHeight - ascender > Math.max(11, size * 0.06) ? [{ y: ascender, label: 'ascender' }] : []),
          { y: descender, label: 'descender' }
        ],
        bands: [
          { y0: xHeight, y1: baseline, up: true, order: 0 },
          { y0: capHeight, y1: xHeight, up: true, order: 1 },
          { y0: inkTop, y1: capHeight, up: true, order: 2 },
          { y0: baseline, y1: inkBottom, up: false, order: 1 }
        ].filter(band => band.y1 - band.y0 > 0.5)
      };
      word = next;

      const previous = glyphs;
      glyphs = [];
      let prefix = '';
      slots.forEach((slot, i) => {
        const char = slot.char;
        prefix += char;
        const own = probe.measureText(char);
        const gx = x + probe.measureText(prefix).width - own.width;
        if (!char.trim()) return;
        const glyphInk = slot.ink || ink;
        const base = {
          char,
          x: gx,
          box: {
            x1: gx - own.actualBoundingBoxLeft,
            y1: baseline - own.actualBoundingBoxAscent,
            x2: gx + own.actualBoundingBoxRight,
            y2: baseline + own.actualBoundingBoxDescent
          }
        };
        const kept = previous[glyphs.length];
        const sameGlyph = kept?.char === char && kept.index === i && kept.ink === glyphInk;
        glyphs.push({
          ...base,
          ink: glyphInk,
          offset: sameGlyph ? kept.offset : { x: 0, y: 0 },
          velocity: sameGlyph ? kept.velocity : { x: 0, y: 0 },
          returning: sameGlyph ? Boolean(kept.returning) : false,
          outline: sameGlyph ? kept.outline : 0,
          shown: sameGlyph ? kept.shown : 1,
          cells: null,
          assembled: 0,
          index: i,
          fill: sprite(s, next, base, false, glyphInk),
          dashes: sprite(s, next, base, true, glyphInk)
        });
      });
      if (dragging >= 0 && glyphs[dragging]?.index !== previous[dragging]?.index) dragging = -1;
      if (frame.index >= 0 && glyphs[frame.index]?.char !== previous[frame.index]?.char) frame.index = -1;
      return next;
    };

    const glyphAt = (x, y) => {
      const allowUnbounded = Boolean(settingsRef.current?.freeDrag);
      return findGlyphAtPoint(glyphs, x, y, word, allowUnbounded);
    };

    const displacedGlyphAt = (x, y) => {
      if (!word || !settingsRef.current?.freeDrag) return -1;
      const pad = 16;
      for (let i = glyphs.length - 1; i >= 0; i -= 1) {
        const glyph = glyphs[i];
        if (Math.hypot(glyph.offset.x, glyph.offset.y) <= 1) continue;
        const x1 = glyph.box.x1 + glyph.offset.x - pad;
        const x2 = glyph.box.x2 + glyph.offset.x + pad;
        const y1 = glyph.box.y1 + glyph.offset.y - pad;
        const y2 = glyph.box.y2 + glyph.offset.y + pad;
        if (x >= x1 && x <= x2 && y >= y1 && y <= y2) return i;
      }
      return -1;
    };

    const falloff = (target, cx, cy, radius, strength, softness) => {
      const inner = Math.min(1, Math.max(0, 1 - softness));
      const gradient = target.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      if (inner > 0.995) {
        gradient.addColorStop(0.995, `rgba(0, 0, 0, ${strength})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        return gradient;
      }
      for (let i = 0; i <= FALLOFF_STEPS; i++) {
        const t = i / FALLOFF_STEPS;
        const eased = t * t * (3 - 2 * t);
        gradient.addColorStop(inner + (1 - inner) * t, `rgba(0, 0, 0, ${strength * (1 - eased)})`);
      }
      return gradient;
    };

    const blit = (target, art, dx, dy, originX, originY) => {
      target.drawImage(
        art.image,
        Math.round((art.left + dx) * dpr - originX),
        Math.round((art.top + dy) * dpr - originY)
      );
    };

    const blitGlyph = (target, art, glyph, originX, originY, withShadow = false) => {
      const scale = glyph.scale ?? 1;
      const rotation = glyph.rotation ?? 0;
      const needsTransform = Math.abs(scale - 1) > 0.002 || Math.abs(rotation) > 0.001;
      if (!needsTransform && !withShadow) {
        blit(target, art, glyph.offset.x, glyph.offset.y, originX, originY);
        return;
      }
      const cx = ((glyph.box.x1 + glyph.box.x2) * 0.5 + glyph.offset.x) * dpr - originX;
      const cy = ((glyph.box.y1 + glyph.box.y2) * 0.5 + glyph.offset.y) * dpr - originY;
      const drawX = (art.left + glyph.offset.x) * dpr - originX - cx;
      const drawY = (art.top + glyph.offset.y) * dpr - originY - cy;
      target.save();
      target.translate(cx, cy);
      if (Math.abs(rotation) > 0.001) target.rotate(rotation);
      if (Math.abs(scale - 1) > 0.002) target.scale(scale, scale);
      if (withShadow && scale > 1.015) {
        target.shadowColor = 'rgba(0, 0, 0, 0.36)';
        target.shadowBlur = 14 * dpr;
        target.shadowOffsetY = 6 * dpr;
      }
      target.drawImage(art.image, Math.round(drawX), Math.round(drawY));
      target.restore();
    };

    const spawnSnapSpringRing = (glyph, accent) => {
      const layer = snapLayerRef.current;
      if (!layer || reducedMotion) return;
      const ring = document.createElement('span');
      ring.className = 'tech-text-snap-ring';
      const pad = 6;
      ring.style.left = `${Math.round(glyph.box.x1 - pad)}px`;
      ring.style.top = `${Math.round(glyph.box.y1 - pad)}px`;
      ring.style.width = `${Math.round(glyph.box.x2 - glyph.box.x1 + pad * 2)}px`;
      ring.style.height = `${Math.round(glyph.box.y2 - glyph.box.y1 + pad * 2)}px`;
      ring.style.setProperty('--snap-accent', accent);
      layer.appendChild(ring);
      let removed = false;
      const cleanup = () => {
        if (removed) return;
        removed = true;
        ring.remove();
      };
      ring.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 620);
    };

    const drawReveal = s => {
      const radius = s.reach * dpr;
      const cx = lens.x * dpr;
      const cy = lens.y * dpr;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = falloff(ctx, cx, cy, radius, presence, s.softness);
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.globalCompositeOperation = 'source-over';

      const x0 = Math.max(0, Math.floor(cx - radius));
      const y0 = Math.max(0, Math.floor(cy - radius));
      const x1 = Math.min(canvas.width, Math.ceil(cx + radius));
      const y1 = Math.min(canvas.height, Math.ceil(cy + radius));
      if (x1 <= x0 || y1 <= y0) return;
      const w = x1 - x0;
      const h = y1 - y0;
      if (scratch.width < w || scratch.height < h) {
        scratch.width = Math.max(scratch.width, w);
        scratch.height = Math.max(scratch.height, h);
      }
      scratchCtx.setTransform(1, 0, 0, 1, 0, 0);
      scratchCtx.globalCompositeOperation = 'source-over';
      scratchCtx.clearRect(0, 0, w, h);
      for (const glyph of glyphs) blit(scratchCtx, glyph.dashes, glyph.offset.x, glyph.offset.y, x0, y0);
      scratchCtx.globalCompositeOperation = 'destination-in';
      scratchCtx.fillStyle = falloff(scratchCtx, cx - x0, cy - y0, radius, 1, s.softness);
      scratchCtx.fillRect(0, 0, w, h);
      scratchCtx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = presence;
      ctx.drawImage(scratch, 0, 0, w, h, x0, y0, w, h);
      ctx.globalAlpha = 1;
    };

    const crisp = value => (Math.round(value * dpr) + 0.5) / dpr;

    const perimeterPoint = (distance, w, h) => {
      let d = ((distance % (2 * (w + h))) + 2 * (w + h)) % (2 * (w + h));
      if (d < w) return [frame.x1 + d, frame.y1, 0, -1];
      d -= w;
      if (d < h) return [frame.x2, frame.y1 + d, 1, 0];
      d -= h;
      if (d < w) return [frame.x2 - d, frame.y2, 0, 1];
      d -= w;
      return [frame.x1, frame.y2 - d, -1, 0];
    };

    const drawSpecks = (targetCtx, s, a, accent) => {
      const w = frame.x2 - frame.x1;
      const h = frame.y2 - frame.y1;
      if (w < 2 || h < 2) return;
      const perimeter = 2 * (w + h);
      const seed = frame.index + 1;
      const grid = 3;
      targetCtx.fillStyle = accent;
      targetCtx.strokeStyle = accent;

      for (let k = 0; k < s.specks; k++) {
        const period = 0.5 + noise(seed, k, 11) * 1.2;
        const t = pulse / period + noise(seed, k, 17);
        const cycle = Math.floor(t);
        const life = t - cycle;
        if (life > 0.7) continue;
        const [px, py, nx, ny] = perimeterPoint(noise(seed, k, cycle) * perimeter, w, h);
        const pick = noise(seed, k, cycle, 2);
        const size = pick < 0.46 ? 2 : pick < 0.7 ? 3 : pick < 0.84 ? 5 : pick < 0.94 ? 8 : 11;
        const large = size >= 8;
        const out = (large ? 9 : 4) + Math.floor(noise(seed, k, cycle, 1) * 5) * grid;
        const x = frame.x1 + Math.round((px + nx * out - frame.x1) / grid) * grid;
        const y = frame.y1 + Math.round((py + ny * out - frame.y1) / grid) * grid;
        const tone = noise(seed, k, cycle, 3);
        const blink = life < 0.06 || (life > 0.32 && life < 0.36) ? 0.35 : 1;
        const alpha = a * (large ? 0.3 + 0.4 * tone : 0.3 + 0.6 * tone) * blink;
        const left = Math.round(x - size / 2);
        const top = Math.round(y - size / 2);
        targetCtx.globalAlpha = alpha;
        if (tone < 0.26 || (large && tone < 0.78)) {
          targetCtx.strokeRect(left + 0.5, top + 0.5, size, size);
          if (large && tone > 0.5) targetCtx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        } else {
          targetCtx.fillRect(left, top, size, size);
        }
      }

      for (let j = 0; j < 2; j++) {
        const head = (pulse * 0.42 * s.speed + j * 0.5) * perimeter;
        for (let i = 0; i < 4; i++) {
          const [x, y] = perimeterPoint(head - i * 6, w, h);
          const size = i === 0 ? 3 : 2;
          targetCtx.globalAlpha = a * [0.95, 0.55, 0.32, 0.16][i];
          targetCtx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
        }
      }
      targetCtx.globalAlpha = 1;
    };

    const drawFrame = (targetCtx, s, accent, offsetX = 0, offsetY = 0) => {
      const glyph = glyphs[frame.index];
      if (!glyph || frame.alpha < 0.01) return;
      const a = frame.alpha;
      const x1 = crisp(frame.x1);
      const y1 = crisp(frame.y1);
      const x2 = crisp(frame.x2);
      const y2 = crisp(frame.y2);
      targetCtx.setTransform(dpr, 0, 0, dpr, offsetX * dpr, offsetY * dpr);
      targetCtx.fillStyle = accent;
      targetCtx.strokeStyle = accent;
      targetCtx.lineWidth = 1;

      const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
      if (moved > 1) {
        const hx = (glyph.box.x1 + glyph.box.x2) / 2;
        const hy = (glyph.box.y1 + glyph.box.y2) / 2;
        targetCtx.beginPath();
        targetCtx.moveTo(hx, hy);
        targetCtx.lineTo(hx + glyph.offset.x, hy + glyph.offset.y);
        targetCtx.setLineDash([3, 4]);
        targetCtx.globalAlpha = 0.45 * a;
        targetCtx.stroke();
        targetCtx.setLineDash([]);
        targetCtx.beginPath();
        targetCtx.rect(Math.round(hx) - 2, Math.round(hy) - 2, 4, 4);
        targetCtx.globalAlpha = 0.7 * a;
        targetCtx.fill();
      }

      targetCtx.beginPath();
      targetCtx.rect(x1, y1, x2 - x1, y2 - y1);
      targetCtx.globalAlpha = 0.5 * a;
      targetCtx.stroke();

      targetCtx.beginPath();
      for (const [cx, cy] of [
        [x1, y1],
        [x2, y1],
        [x2, y2],
        [x1, y2]
      ]) {
        targetCtx.rect(Math.round(cx) - 2, Math.round(cy) - 2, 5, 5);
      }
      targetCtx.globalAlpha = 0.95 * a;
      targetCtx.fill();
      targetCtx.globalAlpha = 1;

      if (s.specks > 0) drawSpecks(targetCtx, s, a, accent);

      if (!s.labels) return;
      targetCtx.font = LABEL_FONT;
      targetCtx.textAlign = 'left';
      targetCtx.textBaseline = 'bottom';
      targetCtx.fillStyle = accent;
      targetCtx.globalAlpha = 0.72 * a;
      let label =
        moved > 1
          ? `${signed(Math.round(glyph.offset.x))}, ${signed(Math.round(-glyph.offset.y))}`
          : `${glyph.char}  ${Math.round(glyph.box.x2 - glyph.box.x1)} × ${Math.round(glyph.box.y2 - glyph.box.y1)}`;
      if (dragging >= 0 && activeSwapTarget) {
        const targetChar = activeSwapTarget.instance.getGlyphs()[activeSwapTarget.glyphIndex]?.char;
        if (targetChar) {
          label = `SWAP  ${glyph.char} ⇄ ${targetChar}`;
        }
      }
      targetCtx.fillText(label, Math.round(frame.x1), Math.round(frame.y1) - 7);
      targetCtx.globalAlpha = 1;
    };

    const drawSwapTargetCue = (targetCtx, accent) => {
      if (swapHighlightIndex < 0 || swapHighlightIndex >= glyphs.length) return;
      const g = glyphs[swapHighlightIndex];
      const pad = 6;
      const x1 = crisp(g.box.x1 + g.offset.x - pad);
      const y1 = crisp(g.box.y1 + g.offset.y - pad);
      const x2 = crisp(g.box.x2 + g.offset.x + pad);
      const y2 = crisp(g.box.y2 + g.offset.y + pad);
      const pulseAlpha = 0.65 + 0.3 * Math.sin(pulse * 9);
      targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      targetCtx.strokeStyle = accent;
      targetCtx.fillStyle = accent;
      targetCtx.lineWidth = 1.5;
      targetCtx.setLineDash([4, 3]);
      targetCtx.globalAlpha = 0.85 * pulseAlpha;
      targetCtx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      targetCtx.setLineDash([]);
      targetCtx.globalAlpha = 0.14 * pulseAlpha;
      targetCtx.fillRect(x1, y1, x2 - x1, y2 - y1);
      targetCtx.globalAlpha = 0.95;
      for (const [cx, cy] of [
        [x1, y1],
        [x2, y1],
        [x2, y2],
        [x1, y2]
      ]) {
        targetCtx.fillRect(Math.round(cx) - 2.5, Math.round(cy) - 2.5, 5, 5);
      }
      targetCtx.globalAlpha = 1;
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const drawLines = (s, view, accent, alpha, growth) => {
      const pad = Math.max(12, view.size * 0.12);
      const x1 = Math.round(view.left - pad);
      const x2 = Math.round(view.right + pad);
      const room = width - x2 > x1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1;
      ctx.font = LABEL_FONT;
      ctx.textBaseline = 'middle';
      ctx.textAlign = room ? 'left' : 'right';
      view.lines.forEach((line, k) => {
        const grow = growth(k);
        if (grow <= 0.001) return;
        const y = crisp(line.y);
        const end = x1 + (x2 - x1) * grow;
        ctx.globalAlpha = alpha * 0.4;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(end, y);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillRect(x1 - 1, Math.round(line.y) - 1, 3, 3);
        ctx.fillRect(Math.round(end) - 1, Math.round(line.y) - 1, 3, 3);
        if (s.labels) {
          ctx.globalAlpha = alpha * 0.62 * smoothstep(0.7, 1, grow);
          ctx.fillText(line.label, room ? x2 + 8 : x1 - 8, Math.round(line.y));
        }
      });
      ctx.textAlign = 'left';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
    };

    const ensureCells = (glyph, view) => {
      if (glyph.cells) return glyph.cells;
      const art = glyph.fill;
      const size = Math.max(3, Math.round(view.size / 26));
      const w = art.image.width;
      const h = art.image.height;
      const source = art.image.getContext('2d');
      const cells = [];
      glyph.cells = cells;
      glyph.assembled = 0;
      if (!source || w < 2 || h < 2) return cells;
      const data = source.getImageData(0, 0, w, h).data;
      const gx = Math.floor(art.left / size) * size;
      const gy = Math.floor(art.top / size) * size;
      const cols = Math.ceil((art.left + w / dpr - gx) / size) + 1;
      const rows = Math.ceil((art.top + h / dpr - gy) / size) + 1;
      const hit = new Uint8Array(cols * rows);
      for (let py = 0; py < h; py++) {
        for (let px = 0; px < w; px++) {
          if (data[(py * w + px) * 4 + 3] < 24) continue;
          const cx = Math.floor((art.left + px / dpr - gx) / size);
          const cy = Math.floor((art.top + py / dpr - gy) / size);
          hit[cy * cols + cx] = 1;
        }
      }
      const center = (glyph.box.x1 + glyph.box.x2) / 2;
      const along = clamp01((center - view.left) / Math.max(1, view.right - view.left));
      for (let k = 0; k < hit.length; k++) {
        if (!hit[k]) continue;
        const angle = noise(glyph.index, k, 1) * Math.PI * 2;
        const distance = view.size * (0.25 + 0.6 * noise(glyph.index, k, 2));
        const start = 0.03 + 0.36 * along + 0.12 * noise(glyph.index, k, 3);
        const land = start + 0.3 + 0.14 * noise(glyph.index, k, 4);
        cells.push({
          x: gx + (k % cols) * size,
          y: gy + Math.floor(k / cols) * size,
          size,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance * 0.7,
          start,
          land
        });
        glyph.assembled = Math.max(glyph.assembled, land);
      }
      return cells;
    };

    const cellRect = (x, y, size) => {
      const left = Math.round(x * dpr);
      const top = Math.round(y * dpr);
      return [left, top, Math.round((x + size) * dpr) - left, Math.round((y + size) * dpr) - top];
    };

    const drawAssembling = (glyph, progress, accent) => {
      const cells = glyph.cells || [];
      ctx.save();
      ctx.beginPath();
      let landed = 0;
      for (const cell of cells) {
        if (progress < cell.land) continue;
        const [x, y, w, h] = cellRect(cell.x, cell.y, cell.size);
        ctx.rect(x, y, w, h);
        landed++;
      }
      if (landed) {
        ctx.clip();
        blit(ctx, glyph.fill, 0, 0, 0, 0);
      }
      ctx.restore();
      ctx.fillStyle = accent;
      for (const cell of cells) {
        if (progress < cell.start || progress >= cell.land) continue;
        const u = (progress - cell.start) / (cell.land - cell.start);
        const eased = 1 - Math.pow(1 - u, 4);
        const size = cell.size * (0.4 + 0.6 * eased);
        const x = cell.x + (cell.size - size) / 2 + cell.dx * (1 - eased);
        const y = cell.y + (cell.size - size) / 2 + cell.dy * (1 - eased);
        const [left, top, w, h] = cellRect(x, y, size);
        ctx.globalAlpha = Math.min(1, u * 4) * (0.55 + 0.45 * eased);
        ctx.fillRect(left, top, Math.max(1, w), Math.max(1, h));
      }
      ctx.globalAlpha = 1;
    };

    const drawFilling = (glyph, lead, progress, view) => {
      const art = glyph.fill;
      const left = Math.floor(art.left * dpr);
      const top = Math.floor(art.top * dpr);
      const w = art.image.width + 2;
      const h = art.image.height + 2;
      const fill = clamp01((progress - 0.24 - 0.28 * lead) / 0.48);
      const rects = [];
      for (const band of view.bands) {
        const amount = smoothstep(0.3 * band.order, 0.3 * band.order + 0.4, fill);
        if (amount <= 0) continue;
        const span = (band.y1 - band.y0) * amount;
        const y0 = Math.round((band.up ? band.y1 - span : band.y0) * dpr);
        const y1 = Math.round((band.up ? band.y1 : band.y0 + span) * dpr);
        if (y1 > y0) rects.push([y0, y1 - y0]);
      }
      const outline = smoothstep(0.08 + 0.2 * lead, 0.22 + 0.2 * lead, progress);
      if (outline > 0.001) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(left - 2, top - 2, w + 2, h + 2);
        for (const [y, span] of rects) ctx.rect(left - 2, y, w + 2, span);
        ctx.clip('evenodd');
        ctx.globalAlpha = outline;
        blit(ctx, glyph.dashes, 0, 0, 0, 0);
        ctx.restore();
      }
      if (rects.length) {
        ctx.save();
        ctx.beginPath();
        for (const [y, span] of rects) ctx.rect(left - 2, y, w + 2, span);
        ctx.clip();
        blit(ctx, glyph.fill, 0, 0, 0, 0);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const kick = index => {
      const strength = (word ? word.size : 120) * 11;
      kicks.push({ index, at: pulse, velocity: strength });
      for (let d = 1; d < glyphs.length; d++) {
        const velocity = strength * Math.pow(KICK_DECAY, d);
        if (velocity < 30) break;
        for (const j of [index - d, index + d]) {
          if (j >= 0 && j < glyphs.length) kicks.push({ index: j, at: pulse + d * 0.055, velocity });
        }
      }
      wakeRef.current();
    };

    const tick = now => {
      raf = 0;
      const s = settingsRef.current;
      if (!s) return;
      if (sizeDirty) {
        sizeDirty = false;
        width = Math.max(1, container.clientWidth);
        height = Math.max(1, container.clientHeight);
        const profile = computeAdaptiveRenderProfile({
          viewportWidth: window.innerWidth,
          devicePixelRatio: window.devicePixelRatio || 1,
          hardwareConcurrency: navigator.hardwareConcurrency,
          prefersReducedMotion: reducedMotion
        });
        dpr = profile.dpr;
        const pixelWidth = Math.round(width * dpr);
        const pixelHeight = Math.round(height * dpr);
        if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
        if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const { ink, accent } = palette(s);
      const view = ensureLayout(s, ink);
      const damping = 2 * Math.sqrt(SPRING) * (1 - clamp01(s.bounce) * 0.96);

      if (s.intro !== introKind) {
        introKind = s.intro;
        introClock = 0;
      }
      const introOn = introKind !== 'none' && !reducedMotion && glyphs.length > 0;
      if (introOn && fontsReady) introClock += dt;
      const progress = introOn ? clamp01((introClock - INTRO_DELAY) / Math.max(0.3, s.introDuration)) : 1;
      introducing = introOn && progress < 1;

      const desiredSweepKey = s.sweep && !reducedMotion ? s.sweepGroup || instanceId : '';
      if (desiredSweepKey !== joinedSweepGroupKey) {
        if (joinedSweepGroupKey) leaveComboSweepGroup(joinedSweepGroupKey, instanceId);
        joinedSweepGroupKey = desiredSweepKey;
        if (joinedSweepGroupKey) {
          joinComboSweepGroup(joinedSweepGroupKey, instanceApi);
        }
      } else if (joinedSweepGroupKey && visible && glyphs.length > 0 && !introducing) {
        wakeComboGroup(joinedSweepGroupKey);
      }

      const idleTargetIdx =
        !introducing && !reducedMotion && !pointer.inside && dragging < 0 && idleOutlineIdx >= 0 && idleOutlineIdx < glyphs.length
          ? idleOutlineIdx
          : -1;
      const idleFocusAttr = String(idleTargetIdx);
      if (idleFocusAttr !== lastIdleFocusAttr) {
        lastIdleFocusAttr = idleFocusAttr;
        container.dataset.idleFocus = idleFocusAttr;
      }

      const sweeping = idleTargetIdx >= 0;
      if (sweeping) clock += dt * s.speed;
      pulse += dt;
      const targetX = pointer.x;
      const targetY = pointer.y;
      const active = !introducing && (pointer.inside || dragging >= 0);
      if (active && !placed) {
        lens.x = targetX;
        lens.y = targetY;
      }
      if (active) {
        const lag = pointer.inside ? 0.05 : 0.08;
        lens.x = approach(lens.x, targetX, dt, lag);
        lens.y = approach(lens.y, targetY, dt, lag);
      }
      placed = active;
      presence = approach(presence, s.reveal === 'area' && active && dragging < 0 ? 1 : 0, dt, 0.16);

      for (let k = kicks.length - 1; k >= 0; k--) {
        if (kicks[k].at > pulse) continue;
        const glyph = glyphs[kicks[k].index];
        if (glyph) glyph.velocity.y -= kicks[k].velocity;
        kicks.splice(k, 1);
      }

      let moving = false;
      let displacedCount = 0;
      let maxOffset = 0;
      const isFree = Boolean(s.freeDrag);
      glyphs.forEach((glyph, i) => {
        const res = stepGlyphMotion(
          glyph,
          dt,
          i === dragging,
          pointer.x - grab.x,
          pointer.y - grab.y,
          SPRING,
          damping
        );
        if (res.moving) moving = true;
        if (res.landed) spawnSnapSpringRing(glyph, accent);
        const dist = Math.hypot(glyph.offset.x, glyph.offset.y);
        if (dist > 1) {
          displacedCount += 1;
          if (dist > maxOffset) maxOffset = dist;
        }
      });

      const displacedAttr = String(displacedCount);
      if (displacedAttr !== lastDisplacedAttr) {
        lastDisplacedAttr = displacedAttr;
        container.dataset.displacedCount = displacedAttr;
      }
      const maxOffsetAttr = String(Math.round(maxOffset));
      if (maxOffsetAttr !== lastMaxOffsetAttr) {
        lastMaxOffsetAttr = maxOffsetAttr;
        container.dataset.maxOffset = maxOffsetAttr;
      }
      const draggingAttr = dragging >= 0 ? 'true' : 'false';
      if (draggingAttr !== lastDraggingAttr) {
        lastDraggingAttr = draggingAttr;
        container.dataset.dragging = draggingAttr;
      }
      const snappingAttr = dragging < 0 && displacedCount > 0 ? 'true' : 'false';
      if (snappingAttr !== lastSnappingAttr) {
        lastSnappingAttr = snappingAttr;
        container.dataset.snapping = snappingAttr;
      }

      let typing = -1;
      if (introducing && introKind === 'type') {
        const step = 0.86 / glyphs.length;
        const cursorAt = Math.min(glyphs.length - 1, Math.floor(progress / step));
        typing = progress < 0.93 ? cursorAt : -1;
        glyphs.forEach((glyph, i) => {
          glyph.shown = i < cursorAt ? 1 : i === cursorAt ? smoothstep(0, step * 0.3, progress - i * step) : 0;
        });
      } else {
        glyphs.forEach(glyph => {
          glyph.shown = 1;
        });
      }

      // Local frame only draws during user hover/drag/intro; idle combo box is rendered by the shared fighting-combo overlay
      const focus = introducing
        ? typing
        : dragging >= 0
          ? dragging
          : pointer.inside
            ? glyphAt(lens.x, lens.y)
            : -1;
      if (focus >= 0 && s.selection) {
        const glyph = glyphs[focus];
        const bx1 = glyph.box.x1 + glyph.offset.x - 6;
        const by1 = glyph.box.y1 + glyph.offset.y - 6;
        const bx2 = glyph.box.x2 + glyph.offset.x + 6;
        const by2 = glyph.box.y2 + glyph.offset.y + 6;
        if (frame.index < 0 || frame.alpha < 0.02) {
          frame.x1 = bx1;
          frame.y1 = by1;
          frame.x2 = bx2;
          frame.y2 = by2;
        }
        const glide = focus === dragging ? 0.02 : 0.08;
        frame.x1 = approach(frame.x1, bx1, dt, glide);
        frame.y1 = approach(frame.y1, by1, dt, glide);
        frame.x2 = approach(frame.x2, bx2, dt, glide);
        frame.y2 = approach(frame.y2, by2, dt, glide);
        frame.index = focus;
      }
      frame.alpha = approach(frame.alpha, focus >= 0 && s.selection ? 1 : 0, dt, 0.1);

      const outlineFocus = focus >= 0 ? focus : idleTargetIdx;
      glyphs.forEach((glyph, i) => {
        const target = introducing
          ? introKind === 'type' && (i === typing || (typing >= 0 && i > typing))
            ? 1
            : 0
          : i === swapHighlightIndex
            ? 0.72
            : s.reveal === 'letter' && i === outlineFocus && i !== dragging
              ? 1
              : 0;
        if (introducing && glyph.shown === 0) glyph.outline = target;
        glyph.outline = approach(glyph.outline, target, dt, 0.09);
        if (Math.abs(glyph.outline - target) > 0.002) moving = true;
        else glyph.outline = target;
      });

      guideAlpha = approach(guideAlpha, s.guides && !introducing && (focus >= 0 || presence > 0.4) ? 1 : 0, dt, 0.14);

      const hovering = !introducing && focus >= 0 && pointer.inside;
      const nextCursor =
        dragging >= 0 ? 'grabbing' : hovering && s.draggable ? 'grab' : hovering && s.clickKick ? 'pointer' : '';
      if (nextCursor !== cursor) {
        cursor = nextCursor;
        container.style.cursor = nextCursor;
      }

      const overlayCanvas = isFree ? overlayCanvasRef.current : null;
      const overlayCtx = overlayCanvas ? overlayCanvas.getContext('2d') : null;
      const needsOverlay = Boolean(overlayCanvas && overlayCtx && (dragging >= 0 || maxOffset > 14));
      let overlayRect = null;

      if (overlayCanvas && overlayCtx) {
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        const ow = Math.round(vw * dpr);
        const oh = Math.round(vh * dpr);
        if (overlayCanvas.width !== ow) overlayCanvas.width = ow;
        if (overlayCanvas.height !== oh) overlayCanvas.height = oh;
        if (overlayHasInk || needsOverlay) {
          overlayCtx.setTransform(1, 0, 0, 1, 0, 0);
          overlayCtx.globalCompositeOperation = 'source-over';
          overlayCtx.globalAlpha = 1;
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          overlayHasInk = false;
        }
        if (needsOverlay) {
          overlayRect = container.getBoundingClientRect();
        }
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const glyph of glyphs) {
        const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
        if (moved > 1) {
          ctx.globalAlpha = Math.min(1, moved / 24) * 0.55;
          blit(ctx, glyph.dashes, 0, 0, 0, 0);
          ctx.globalAlpha = 1;
        }
      }
      if (introducing && introKind === 'metrics') {
        drawLines(s, view, accent, 1 - smoothstep(0.84, 1, progress), k =>
          smoothstep(0.02 + 0.04 * k, 0.2 + 0.04 * k, progress)
        );
      } else if (guideAlpha > 0.005) {
        drawLines(s, view, accent, guideAlpha * 0.6, () => 1);
      }

      glyphs.forEach((glyph, i) => {
        if (introducing && introKind === 'assemble') {
          ensureCells(glyph, view);
          if (progress < glyph.assembled) {
            drawAssembling(glyph, progress, accent);
            return;
          }
        }
        if (introducing && introKind === 'metrics') {
          const lead = glyphs.length > 1 ? i / (glyphs.length - 1) : 0;
          if (progress < 0.72 + 0.28 * lead) {
            drawFilling(glyph, lead, progress, view);
            return;
          }
        }
        if (glyph.shown < 0.001) return;

        const isDisplaced = Math.hypot(glyph.offset.x, glyph.offset.y) > 0.5 || i === dragging;
        if (needsOverlay && overlayCtx && overlayRect && isDisplaced) {
          overlayHasInk = true;
          const ox = -overlayRect.left * dpr;
          const oy = -overlayRect.top * dpr;
          if (glyph.outline < 0.999) {
            overlayCtx.globalAlpha = (1 - glyph.outline) * glyph.shown;
            blitGlyph(overlayCtx, glyph.fill, glyph, ox, oy, true);
          }
          if (glyph.outline > 0.001) {
            overlayCtx.globalAlpha = glyph.outline * glyph.shown;
            blitGlyph(overlayCtx, glyph.dashes, glyph, ox, oy, false);
          }
          overlayCtx.globalAlpha = 1;
          return;
        }

        if (glyph.outline < 0.999) {
          ctx.globalAlpha = (1 - glyph.outline) * glyph.shown;
          blitGlyph(ctx, glyph.fill, glyph, 0, 0, false);
        }
        if (glyph.outline > 0.001) {
          ctx.globalAlpha = glyph.outline * glyph.shown;
          blitGlyph(ctx, glyph.dashes, glyph, 0, 0, false);
        }
        ctx.globalAlpha = 1;
      });
      if (presence > 0.001) drawReveal(s);
      if (swapHighlightIndex >= 0) drawSwapTargetCue(ctx, accent);

      const frameGlyph = frame.index >= 0 ? glyphs[frame.index] : null;
      const frameOnOverlay = Boolean(
        needsOverlay &&
          overlayCtx &&
          overlayRect &&
          frameGlyph &&
          (Math.hypot(frameGlyph.offset.x, frameGlyph.offset.y) > 0.5 || frame.index === dragging)
      );
      if (frameOnOverlay && overlayCtx && overlayRect) {
        overlayHasInk = true;
        drawFrame(overlayCtx, s, accent, overlayRect.left, overlayRect.top);
      } else {
        drawFrame(ctx, s, accent, 0, 0);
      }

      const settling =
        moving ||
        introducing ||
        swapHighlightIndex >= 0 ||
        kicks.length > 0 ||
        (guideAlpha > 0.005 && guideAlpha < 0.995) ||
        Math.abs(presence - (s.reveal === 'area' && active && dragging < 0 ? 1 : 0)) > 0.002 ||
        (frame.alpha > 0.01 && frame.alpha < 0.99);
      if ((active || settling) && (visible || needsOverlay) && alive) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || (!visible && !overlayHasInk && dragging < 0) || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const resize = () => {
      sizeDirty = true;
      wake();
    };

    const setBodyCursor = value => {
      if (value) {
        document.body.style.cursor = value;
        bodyCursorOwned = true;
      } else if (bodyCursorOwned) {
        document.body.style.cursor = '';
        bodyCursorOwned = false;
      }
    };

    const instanceApi = {
      id: instanceId,
      wake,
      isUserInteracting: () => pointer.inside || dragging >= 0,
      isIntroducing: () => introducing,
      isSweepReady: () => Boolean(visible && !reducedMotion && settingsRef.current?.sweep && glyphs.length > 0),
      getSpeed: () => settingsRef.current?.speed ?? 1,
      getGlyphCount: () => glyphs.length,
      getGlyphViewportBox: glyphIndex => {
        if (glyphIndex < 0 || glyphIndex >= glyphs.length) return null;
        const g = glyphs[glyphIndex];
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        const pad = 6;
        const s = settingsRef.current;
        const accent = s ? palette(s).accent : '#ec7354';
        return {
          x1: rect.left + g.box.x1 + g.offset.x - pad,
          y1: rect.top + g.box.y1 + g.offset.y - pad,
          x2: rect.left + g.box.x2 + g.offset.x + pad,
          y2: rect.top + g.box.y2 + g.offset.y + pad,
          width: Math.round(g.box.x2 - g.box.x1),
          height: Math.round(g.box.y2 - g.box.y1),
          char: g.char,
          accent
        };
      },
      applyComboHitImpulse: (glyphIndex, vx, vy, isFinisher) => {
        if (reducedMotion || dragging >= 0 || glyphIndex < 0 || glyphIndex >= glyphs.length) return;
        const g = glyphs[glyphIndex];
        g.velocity.x = Math.max(-180, Math.min(180, g.velocity.x + vx));
        g.velocity.y = Math.max(-180, Math.min(180, g.velocity.y + vy));
        g.scaleVelocity = (g.scaleVelocity ?? 0) + (isFinisher ? 2.4 : 1.5);
        wake();
      },
      setIdleOutlineIndex: idx => {
        if (idleOutlineIdx !== idx) {
          idleOutlineIdx = idx;
          wake();
        }
      },
      getRect: () => container.getBoundingClientRect(),
      getGlyphs: () => glyphs,
      getDefaultInk: () => {
        const s = settingsRef.current;
        return s ? palette(s).ink : '#000000';
      },
      getDisplaySlots: () => {
        const s = settingsRef.current;
        if (!s) return displaySlots;
        return syncDisplaySlots(s, palette(s).ink);
      },
      isSwapEnabled: () => Boolean(settingsRef.current?.draggable && settingsRef.current?.freeDrag),
      setSwapHighlight: idx => {
        if (swapHighlightIndex !== idx) {
          swapHighlightIndex = idx;
          wake();
        }
      },
      applySwappedSlots: (nextSlots, incomingGlyphs) => {
        const s = settingsRef.current;
        if (!s) return;
        const { ink } = palette(s);
        displaySlots = nextSlots;
        swapCount += 1;
        syncDisplayMeta(displaySlots, ink);
        layoutKey = '';
        ensureLayout(s, ink);
        const rect = container.getBoundingClientRect();
        for (const item of incomingGlyphs) {
          const targetGlyph = glyphs.find(g => g.index === item.charIndex);
          if (!targetGlyph) continue;
          const startOffset = computeSwapSpringOffset(item.fromCenter, targetGlyph.box, rect);
          targetGlyph.offset.x = startOffset.x;
          targetGlyph.offset.y = startOffset.y;
          targetGlyph.velocity.x = item.arcVx || 0;
          targetGlyph.velocity.y = item.arcVy || 0;
          targetGlyph.returning = false;
        }
        wake();
      }
    };

    const clearSwapHighlights = () => {
      if (activeSwapTarget) {
        activeSwapTarget.instance.setSwapHighlight(-1);
        activeSwapTarget = null;
      }
      for (const inst of swapRegistry) {
        inst.setSwapHighlight(-1);
      }
    };

    const findBestSwapTarget = (dragCenterX, dragCenterY, pointerClientX, pointerClientY, draggedIdx) => {
      const probes = [
        [dragCenterX, dragCenterY],
        [pointerClientX, pointerClientY]
      ];
      for (const [vx, vy] of probes) {
        for (const inst of swapRegistry) {
          if (!inst.isSwapEnabled()) continue;
          const r = inst.getRect();
          const lx = vx - r.left;
          const ly = vy - r.top;
          const exclude = inst === instanceApi ? draggedIdx : -1;
          const hitIdx = findSwapTargetIndex(inst.getGlyphs(), lx, ly, exclude, 16);
          if (hitIdx >= 0) {
            return { instance: inst, glyphIndex: hitIdx };
          }
        }
      }
      return null;
    };

    const updateLiveSwapTarget = (clientX, clientY) => {
      if (dragging < 0 || !settingsRef.current?.freeDrag) {
        clearSwapHighlights();
        return;
      }
      const dragged = glyphs[dragging];
      if (!dragged) return;
      const rect = container.getBoundingClientRect();
      const dragCenterX = rect.left + (dragged.box.x1 + dragged.box.x2) / 2 + dragged.offset.x;
      const dragCenterY = rect.top + (dragged.box.y1 + dragged.box.y2) / 2 + dragged.offset.y;
      const nextTarget = findBestSwapTarget(dragCenterX, dragCenterY, clientX, clientY, dragging);

      if (
        activeSwapTarget &&
        (!nextTarget ||
          activeSwapTarget.instance !== nextTarget.instance ||
          activeSwapTarget.glyphIndex !== nextTarget.glyphIndex)
      ) {
        activeSwapTarget.instance.setSwapHighlight(-1);
      }
      activeSwapTarget = nextTarget;
      if (nextTarget) {
        nextTarget.instance.setSwapHighlight(nextTarget.glyphIndex);
      }
    };

    const locate = e => {
      const rect = container.getBoundingClientRect();
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      return rect;
    };
    const notifyGroupWake = () => {
      if (!joinedSweepGroupKey) return;
      wakeComboGroup(joinedSweepGroupKey);
    };

    const onMove = e => {
      locate(e);
      if (!pointer.inside) {
        pointer.inside = true;
        notifyGroupWake();
      }
      if (dragging >= 0) updateLiveSwapTarget(e.clientX, e.clientY);
      wake();
    };
    const onLeave = () => {
      if (dragging >= 0) return;
      pointer.inside = false;
      notifyGroupWake();
      wake();
    };
    const onDown = e => {
      locate(e);
      pointer.inside = true;
      const s = settingsRef.current;
      const primary = e.pointerType !== 'mouse' || e.button === 0;
      const index = introducing || !primary ? -1 : glyphAt(pointer.x, pointer.y);
      press.x = pointer.x;
      press.y = pointer.y;
      press.time = performance.now();
      press.index = index;
      if (s?.draggable && index >= 0) {
        dragging = index;
        glyphs[index].returning = false;
        grab.x = pointer.x - glyphs[index].offset.x;
        grab.y = pointer.y - glyphs[index].offset.y;
        setBodyCursor('grabbing');
        if (!s.freeDrag) container.setPointerCapture?.(e.pointerId);
      }
      wake();
    };
    const onUp = e => {
      if (dragging >= 0) {
        const droppedIndex = dragging;
        const sourceGlyph = glyphs[droppedIndex];
        const rect = container.getBoundingClientRect();
        let swapped = false;

        if (e.type === 'pointerup' && sourceGlyph && settingsRef.current?.freeDrag) {
          const dragCenterX = rect.left + (sourceGlyph.box.x1 + sourceGlyph.box.x2) / 2 + sourceGlyph.offset.x;
          const dragCenterY = rect.top + (sourceGlyph.box.y1 + sourceGlyph.box.y2) / 2 + sourceGlyph.offset.y;
          const dropTarget = findBestSwapTarget(dragCenterX, dragCenterY, e.clientX, e.clientY, droppedIndex);

          if (dropTarget) {
            const targetGlyph = dropTarget.instance.getGlyphs()[dropTarget.glyphIndex];
            if (targetGlyph) {
              const targetRect = dropTarget.instance.getRect();
              const targetCenter = {
                x: targetRect.left + (targetGlyph.box.x1 + targetGlyph.box.x2) / 2 + targetGlyph.offset.x,
                y: targetRect.top + (targetGlyph.box.y1 + targetGlyph.box.y2) / 2 + targetGlyph.offset.y
              };
              const sourceCenter = { x: dragCenterX, y: dragCenterY };
              const sameInstance = dropTarget.instance === instanceApi;
              const swapResult = swapStyledChars(
                instanceApi.getDisplaySlots(),
                sourceGlyph.index,
                instanceApi.getDefaultInk(),
                dropTarget.instance.getDisplaySlots(),
                targetGlyph.index,
                dropTarget.instance.getDefaultInk(),
                sameInstance
              );
              if (swapResult.swapped) {
                swapped = true;
                dragging = -1;
                clearSwapHighlights();
                if (sameInstance) {
                  instanceApi.applySwappedSlots(swapResult.nextSlotsA, [
                    { charIndex: targetGlyph.index, fromCenter: sourceCenter, arcVx: 0, arcVy: 0 },
                    { charIndex: sourceGlyph.index, fromCenter: targetCenter, arcVx: 0, arcVy: -220 }
                  ]);
                } else {
                  dropTarget.instance.applySwappedSlots(swapResult.nextSlotsB, [
                    { charIndex: targetGlyph.index, fromCenter: sourceCenter, arcVx: 0, arcVy: 0 }
                  ]);
                  instanceApi.applySwappedSlots(swapResult.nextSlotsA, [
                    { charIndex: sourceGlyph.index, fromCenter: targetCenter, arcVx: 0, arcVy: -140 }
                  ]);
                }
              }
            }
          }
        }

        if (!swapped) {
          dragging = -1;
          clearSwapHighlights();
        }
        setBodyCursor('');
        if (container.hasPointerCapture?.(e.pointerId)) {
          container.releasePointerCapture?.(e.pointerId);
        }
        pointer.inside =
          (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) ||
          displacedGlyphAt(e.clientX - rect.left, e.clientY - rect.top) >= 0;
      }
      if (
        e.type === 'pointerup' &&
        press.index >= 0 &&
        settingsRef.current?.clickKick &&
        !reducedMotion &&
        performance.now() - press.time < 450
      ) {
        const rect = container.getBoundingClientRect();
        const glyph = glyphs[press.index];
        const moved = glyph ? Math.hypot(glyph.offset.x, glyph.offset.y) : 0;
        if (moved <= 1 && Math.hypot(e.clientX - rect.left - press.x, e.clientY - rect.top - press.y) < 6) {
          kick(press.index);
        }
      }
      press.index = -1;
      wake();
    };

    const onWindowMove = e => {
      const s = settingsRef.current;
      if (!s?.freeDrag) return;
      const rect = locate(e);
      if (dragging >= 0) {
        pointer.inside = true;
        updateLiveSwapTarget(e.clientX, e.clientY);
        wake();
        return;
      }
      const inBox =
        e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (inBox) {
        setBodyCursor('');
        return;
      }
      const hit = displacedGlyphAt(pointer.x, pointer.y);
      if (hit >= 0) {
        pointer.inside = true;
        setBodyCursor('grab');
        wake();
      } else if (bodyCursorOwned) {
        pointer.inside = false;
        setBodyCursor('');
        wake();
      }
    };

    const onWindowDown = e => {
      const s = settingsRef.current;
      if (!s?.freeDrag || !s?.draggable || dragging >= 0 || introducing) return;
      const primary = e.pointerType !== 'mouse' || e.button === 0;
      if (!primary) return;
      locate(e);
      const hit = displacedGlyphAt(pointer.x, pointer.y);
      if (hit < 0) return;
      e.preventDefault();
      e.stopPropagation();
      pointer.inside = true;
      press.x = pointer.x;
      press.y = pointer.y;
      press.time = performance.now();
      press.index = hit;
      dragging = hit;
      glyphs[hit].returning = false;
      grab.x = pointer.x - glyphs[hit].offset.x;
      grab.y = pointer.y - glyphs[hit].offset.y;
      setBodyCursor('grabbing');
      wake();
    };

    const onWindowScroll = () => {
      if (overlayHasInk || dragging >= 0) wake();
    };

    swapRegistry.add(instanceApi);
    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerenter', onMove, { passive: true });
    container.addEventListener('pointerdown', onDown, { passive: true });
    container.addEventListener('pointerup', onUp, { passive: true });
    container.addEventListener('pointercancel', onUp, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('pointerdown', onWindowDown, { capture: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    canvas.addEventListener('contextrestored', invalidateLayout);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    window.addEventListener('resize', resize, { passive: true });
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
      if (joinedSweepGroupKey) wakeComboGroup(joinedSweepGroupKey);
    });
    intersectionObserver.observe(container);
    const themeObserver = new MutationObserver(wake);
    for (const node of [document.documentElement, document.body]) {
      if (node) themeObserver.observe(node, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
    const schemeQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    schemeQuery?.addEventListener?.('change', wake);
    if (document.fonts) document.fonts.ready.then(fontsLoaded, fontsLoaded);

    resize();

    return () => {
      alive = false;
      if (joinedSweepGroupKey) leaveComboSweepGroup(joinedSweepGroupKey, instanceId);
      clearSwapHighlights();
      swapRegistry.delete(instanceApi);
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      schemeQuery?.removeEventListener?.('change', wake);
      container.style.cursor = '';
      setBodyCursor('');
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerenter', onMove);
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointercancel', onUp);
      container.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerdown', onWindowDown, { capture: true });
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', onWindowScroll);
      canvas.removeEventListener('contextrestored', invalidateLayout);
    };
  }, []);

  const overlayPortal =
    freeDrag && typeof document !== 'undefined'
      ? createPortal(
          <canvas ref={overlayCanvasRef} className="tech-text-overlay-canvas" aria-hidden="true" />,
          document.body
        )
      : null;

  return (
    <div ref={containerRef} className={`tech-text ${className}`.trim()} style={style} role="img" aria-label={text}>
      <canvas ref={canvasRef} className="tech-text-canvas" />
      <span ref={snapLayerRef} className="tech-text-snap-layer" aria-hidden="true" />
      {overlayPortal}
    </div>
  );
};

export default TechText;
