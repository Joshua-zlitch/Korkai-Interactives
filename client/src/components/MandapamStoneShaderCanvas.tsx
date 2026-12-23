import { useEffect, useRef, type MutableRefObject } from "react";
import { computeMandapamBayZ } from "@/lib/showroomPlates";
import {
  buildNormalMapFromRgba,
  computeDynamicLampState,
} from "@/lib/mandapamShaderMath";
import { computeAdaptiveRenderProfile } from "@/lib/performanceProfile";

export interface MandapamStoneShaderCanvasProps {
  sectionRef: MutableRefObject<HTMLElement | null>;
  camZRef: MutableRefObject<number>;
  lookRef: MutableRefObject<{ x: number; y: number }>;
  isInViewRef: MutableRefObject<boolean>;
  bayCount: number;
  sculpturesUrl: string;
  scripturesUrl: string;
  yaliUrl: string;
}

const VERT_SRC = `
precision mediump float;

attribute vec3 aPos;
attribute vec2 aUv;
attribute vec3 aNormal;
attribute vec3 aTangent;
attribute vec3 aBitangent;
attribute float aKind;

uniform vec2 uViewport;
uniform float uPerspective;
uniform vec2 uOrigin; // viewport px (ox, oy)
uniform float uBayZ;
uniform float uBobY;
uniform float uNearFade;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vTangent;
varying vec3 vBitangent;
varying float vKind;
varying float vDepth;

void main() {
  vec3 worldPos = vec3(aPos.x, aPos.y + uBobY, aPos.z + uBayZ);
  vWorldPos = worldPos;
  vUv = aUv;
  vNormal = aNormal;
  vTangent = aTangent;
  vBitangent = aBitangent;
  vKind = aKind;
  vDepth = -worldPos.z;

  float clipW = max(12.0, uPerspective - worldPos.z);
  vec2 halfVp = max(uViewport * 0.5, vec2(1.0));
  vec2 relOrigin = uOrigin - halfVp;
  vec2 shifted = worldPos.xy - relOrigin;

  float clipX = (uOrigin.x / halfVp.x - 1.0) * clipW + (shifted.x * uPerspective) / halfVp.x;
  float clipY = -((uOrigin.y / halfVp.y - 1.0) * clipW + (shifted.y * uPerspective) / halfVp.y);
  float clipZ = clamp((-worldPos.z - uNearFade) / 6200.0, -1.0, 1.0) * clipW;

  gl_Position = vec4(clipX, clipY, clipZ, clipW);
}
`;

const FRAG_SRC = `
precision mediump float;

uniform sampler2D uNormalMap;
uniform vec3 uLightPos;
uniform vec3 uSanctumLightPos;
uniform vec3 uViewPos;
uniform float uTime;
uniform float uFlicker;
uniform float uOpacityScale;
uniform float uIsYali;
uniform float uUseAlphaBlend;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vTangent;
varying vec3 vBitangent;
varying float vKind;
varying float vDepth;

// Hashless crisp granite micro-grain sparkle for quartz/mica specular glints
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  if (vDepth < -680.0 || vDepth > 5800.0) discard;

  vec4 nSample = texture2D(uNormalMap, vUv);
  float reliefMask = nSample.a;

  // Suppress flat obsidian recesses so stone carvings stay sculpted and blacks remain deep
  if (reliefMask < 0.045) discard;

  // Unpack tangent-space normal
  vec3 tangentN = nSample.rgb * 2.0 - 1.0;
  float bumpStrength = uIsYali > 0.5 ? 2.15 : 1.75;
  tangentN.xy *= bumpStrength;
  tangentN = normalize(tangentN);

  mat3 tbn = mat3(normalize(vTangent), normalize(vBitangent), normalize(vNormal));
  vec3 N = normalize(tbn * tangentN);
  vec3 V = normalize(uViewPos - vWorldPos);

  // Light 1: Handheld moving temple-lamp (vilakku) tracking visitor & cursor look
  vec3 L1Vec = uLightPos - vWorldPos;
  float d1 = length(L1Vec);
  vec3 L1 = L1Vec / max(d1, 1.0);
  float att1 = 1.0 / (1.0 + d1 * d1 * 0.00000062);

  float ndl1 = max(dot(N, L1), 0.0);
  float wrap1 = max((dot(N, L1) + 0.32) / 1.32, 0.0);

  vec3 H1 = normalize(L1 + V);
  float ndh1 = max(dot(N, H1), 0.0);
  float specBroad = pow(ndh1, uIsYali > 0.5 ? 28.0 : 38.0);
  float specSharp = pow(ndh1, uIsYali > 0.5 ? 92.0 : 124.0);

  // Travelling diagonal glint sheen sweeping smoothly across pillar flutes & Yali ridges
  float sweepCoord = vUv.x * 2.2 - vUv.y * 0.75 + vDepth * 0.00055 - uTime * 0.28;
  float sweepBand = pow(max(0.0, cos(sweepCoord * 3.14159)), 14.0);
  float chiselEdge = clamp(length(tangentN.xy) * 1.15, 0.0, 1.0);

  // Granite micro-crystalline mica glint modulation
  float mica = smoothstep(0.68, 0.99, hash12(floor(vUv * vec2(260.0, 140.0))));
  float microGlint = specSharp * (0.45 + mica * 1.65) + sweepBand * chiselEdge * 0.55;

  // Light 2: Distant sanctum amber rim glow echoing from the garbhagriha doorway
  vec3 L2Vec = uSanctumLightPos - vWorldPos;
  float d2 = length(L2Vec);
  vec3 L2 = L2Vec / max(d2, 1.0);
  float att2 = 1.0 / (1.0 + d2 * d2 * 0.00000018);
  vec3 H2 = normalize(L2 + V);
  float ndl2 = max(dot(N, L2), 0.0);
  float spec2 = pow(max(dot(N, H2), 0.0), 44.0);

  // Chiseled Fresnel rim silhouette catchlight
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2) * chiselEdge;

  vec3 brassColor = vec3(0.95, 0.78, 0.48);
  vec3 emberColor = vec3(0.90, 0.46, 0.27);
  vec3 ivoryGlint = vec3(1.0, 0.95, 0.84);
  vec3 twilightFill = vec3(0.42, 0.31, 0.62);

  // Compose radiance strictly along carved relief normals
  vec3 keyLight =
    brassColor * (wrap1 * 0.16 + ndl1 * 0.26) +
    ivoryGlint * (specBroad * 0.48 + microGlint * 0.72);

  vec3 sanctumLight =
    emberColor * (ndl2 * 0.22) +
    brassColor * (spec2 * 0.44);

  vec3 rimLight = mix(twilightFill, brassColor, clamp(att1 * 1.4, 0.0, 1.0)) * (fresnel * 0.36);

  vec3 radiance = (keyLight * att1 * uFlicker + sanctumLight * att2 + rimLight) * reliefMask;

  // Stronger sculpted metallic glint on the Yali reliefs so they stand out in depth
  if (uIsYali > 0.5) {
    float vignette = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x)
                   * smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
    radiance *= (1.42 * vignette);
  }

  float fog = 1.0 - smoothstep(420.0, 4800.0, vDepth);
  float nearCut = smoothstep(-620.0, -140.0, vDepth);
  float alphaMask = fog * nearCut * uOpacityScale;
  vec3 lit = radiance * alphaMask;
  float alphaOut = uUseAlphaBlend > 0.5
    ? clamp(max(lit.r, max(lit.g, lit.b)) * 1.15, 0.0, 0.85)
    : 1.0;

  gl_FragColor = vec4(lit, alphaOut);
}
`;

function detectSoftwareWebGL(gl: WebGLRenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const info = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
    return /swiftshader|llvmpipe|software|mesa|basic render/i.test(info);
  } catch {
    return false;
  }
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vert: string,
  frag: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vert);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createFlatNormalTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([128, 128, 255, 0])
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function uploadBakedNormalTexture(
  gl: WebGLRenderingContext,
  tex: WebGLTexture,
  img: HTMLImageElement,
  strength: number,
  maxW: number,
  maxH: number
): boolean {
  const w = Math.min(maxW, Math.max(64, img.naturalWidth || maxW));
  const h = Math.min(maxH, Math.max(64, img.naturalHeight || maxH));
  const scratch = document.createElement("canvas");
  scratch.width = w;
  scratch.height = h;
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;
  ctx.drawImage(img, 0, 0, w, h);
  let rgba: Uint8ClampedArray;
  try {
    rgba = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return false;
  }
  const normalBytes = buildNormalMapFromRgba(rgba, w, h, strength);

  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    w,
    h,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    normalBytes
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return true;
}

interface WallQuad {
  verts: Float32Array;
}

const FLOATS_PER_VERT = 15;

function buildQuad(
  p0: [number, number, number], // top-left (u=0, v=0)
  p1: [number, number, number], // top-right (u=1, v=0)
  p2: [number, number, number], // bottom-right (u=1, v=1)
  p3: [number, number, number], // bottom-left (u=0, v=1)
  normal: [number, number, number],
  tangent: [number, number, number],
  bitangent: [number, number, number],
  kind: number
): Float32Array {
  const push = (
    p: [number, number, number],
    u: number,
    v: number
  ): number[] => [
    p[0],
    p[1],
    p[2],
    u,
    v,
    normal[0],
    normal[1],
    normal[2],
    tangent[0],
    tangent[1],
    tangent[2],
    bitangent[0],
    bitangent[1],
    bitangent[2],
    kind,
  ];
  return new Float32Array([
    ...push(p0, 0, 0),
    ...push(p1, 1, 0),
    ...push(p2, 1, 1),
    ...push(p0, 0, 0),
    ...push(p2, 1, 1),
    ...push(p3, 0, 1),
  ]);
}

function readCorridorMetrics(section: HTMLElement | null) {
  if (!section) {
    return { persp: 680, bayW: 1320, bayH: 740, bayLen: 1120 };
  }
  const cs = getComputedStyle(section);
  const parsePx = (v: string, fallback: number) => {
    const n = parseFloat(v);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };
  return {
    persp: parsePx(cs.getPropertyValue("--sg-persp"), 680),
    bayW: parsePx(cs.getPropertyValue("--sg-bay-w"), 1320),
    bayH: parsePx(cs.getPropertyValue("--sg-bay-h"), 740),
    bayLen: parsePx(cs.getPropertyValue("--sg-bay-len"), 1120),
  };
}

export default function MandapamStoneShaderCanvas({
  sectionRef,
  camZRef,
  lookRef,
  isInViewRef,
  bayCount,
  sculpturesUrl,
  scripturesUrl,
  yaliUrl,
}: MandapamStoneShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const isMobileEarly =
      window.innerWidth < 640 || window.matchMedia("(pointer: coarse)").matches;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      powerPreference: isMobileEarly ? "low-power" : "high-performance",
    });
    if (!gl) {
      canvas.setAttribute("data-shader-ready", "fallback");
      return undefined;
    }

    const isSoftwareGl = detectSoftwareWebGL(gl);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const profile = computeAdaptiveRenderProfile({
      viewportWidth: window.innerWidth,
      devicePixelRatio: window.devicePixelRatio || 1,
      hardwareConcurrency: navigator.hardwareConcurrency,
      prefersReducedMotion: reducedMotion,
    });
    const isMobileBudget = profile.tier === "mobile" || coarsePointer;
    const useDemandDriven = isSoftwareGl || reducedMotion || isMobileBudget;
    const program = createProgram(gl, VERT_SRC, FRAG_SRC);
    if (!program) {
      canvas.setAttribute("data-shader-ready", "fallback");
      return undefined;
    }

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    // Use straight premultiplied alpha on mobile so CSS skips mix-blend-mode: screen readback
    if (isMobileBudget) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    } else {
      gl.blendFunc(gl.ONE, gl.ONE);
    }

    const aPos = gl.getAttribLocation(program, "aPos");
    const aUv = gl.getAttribLocation(program, "aUv");
    const aNormal = gl.getAttribLocation(program, "aNormal");
    const aTangent = gl.getAttribLocation(program, "aTangent");
    const aBitangent = gl.getAttribLocation(program, "aBitangent");
    const aKind = gl.getAttribLocation(program, "aKind");

    const uViewport = gl.getUniformLocation(program, "uViewport");
    const uPerspective = gl.getUniformLocation(program, "uPerspective");
    const uOrigin = gl.getUniformLocation(program, "uOrigin");
    const uBayZ = gl.getUniformLocation(program, "uBayZ");
    const uBobY = gl.getUniformLocation(program, "uBobY");
    const uNearFade = gl.getUniformLocation(program, "uNearFade");
    const uNormalMap = gl.getUniformLocation(program, "uNormalMap");
    const uLightPos = gl.getUniformLocation(program, "uLightPos");
    const uSanctumLightPos = gl.getUniformLocation(program, "uSanctumLightPos");
    const uViewPos = gl.getUniformLocation(program, "uViewPos");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uFlicker = gl.getUniformLocation(program, "uFlicker");
    const uOpacityScale = gl.getUniformLocation(program, "uOpacityScale");
    const uIsYali = gl.getUniformLocation(program, "uIsYali");
    const uUseAlphaBlend = gl.getUniformLocation(program, "uUseAlphaBlend");

    const leftWallBuf = gl.createBuffer();
    const rightWallBuf = gl.createBuffer();
    const leftYaliBuf = gl.createBuffer();
    const rightYaliBuf = gl.createBuffer();
    if (!leftWallBuf || !rightWallBuf || !leftYaliBuf || !rightYaliBuf) {
      return undefined;
    }

    const sculpturesTex = createFlatNormalTexture(gl);
    const scripturesTex = createFlatNormalTexture(gl);
    const yaliTex = createFlatNormalTexture(gl);
    if (!sculpturesTex || !scripturesTex || !yaliTex) return undefined;

    let metrics = readCorridorMetrics(sectionRef.current);
    let vpW = 1440;
    let vpH = 900;
    let loadedCount = 0;
    let disposed = false;

    const rebuildGeometry = () => {
      metrics = readCorridorMetrics(sectionRef.current);
      const { bayW, bayH, bayLen } = metrics;
      const hw = bayW * 0.5;
      const hh = bayH * 0.5;
      const hl = bayLen * 0.5;

      // Full left & right stone pillar corridor walls (exact match to .sg-face--left/right)
      const leftWall: WallQuad = {
        verts: buildQuad(
          [-hw, -hh, hl],
          [-hw, -hh, -hl],
          [-hw, hh, -hl],
          [-hw, hh, hl],
          [1, 0, 0],
          [0, 0, -1],
          [0, 1, 0],
          0
        ),
      };
      const rightWall: WallQuad = {
        verts: buildQuad(
          [hw, -hh, -hl],
          [hw, -hh, hl],
          [hw, hh, hl],
          [hw, hh, -hl],
          [-1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
          0
        ),
      };

      // Sculpted Yali stone relief medallions recessed inward slightly off the pilaster walls
      const yaliLen = Math.min(360, bayLen * 0.34);
      const yaliH = yaliLen * 0.5625;
      const yaliX = hw - 8;
      const yaliCenterY = hh * 0.14;
      const leftYali: WallQuad = {
        verts: buildQuad(
          [-yaliX, yaliCenterY - yaliH * 0.5, yaliLen * 0.5],
          [-yaliX, yaliCenterY - yaliH * 0.5, -yaliLen * 0.5],
          [-yaliX, yaliCenterY + yaliH * 0.5, -yaliLen * 0.5],
          [-yaliX, yaliCenterY + yaliH * 0.5, yaliLen * 0.5],
          [1, 0, 0],
          [0, 0, -1],
          [0, 1, 0],
          1
        ),
      };
      const rightYali: WallQuad = {
        verts: buildQuad(
          [yaliX, yaliCenterY - yaliH * 0.5, -yaliLen * 0.5],
          [yaliX, yaliCenterY - yaliH * 0.5, yaliLen * 0.5],
          [yaliX, yaliCenterY + yaliH * 0.5, yaliLen * 0.5],
          [yaliX, yaliCenterY + yaliH * 0.5, -yaliLen * 0.5],
          [-1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
          1
        ),
      };

      gl.bindBuffer(gl.ARRAY_BUFFER, leftWallBuf);
      gl.bufferData(gl.ARRAY_BUFFER, leftWall.verts, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, rightWallBuf);
      gl.bufferData(gl.ARRAY_BUFFER, rightWall.verts, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, leftYaliBuf);
      gl.bufferData(gl.ARRAY_BUFFER, leftYali.verts, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, rightYaliBuf);
      gl.bufferData(gl.ARRAY_BUFFER, rightYali.verts, gl.STATIC_DRAW);
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      if (w <= 0 || h <= 0) return;
      vpW = w;
      vpH = h;
      const dpr = isMobileBudget
        ? 0.6
        : isSoftwareGl
          ? 1
          : Math.min(profile.dpr, 1.5);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      rebuildGeometry();
    };

    const bindVertAttribs = (buf: WebGLBuffer) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const byteStride = FLOATS_PER_VERT * 4;
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, byteStride, 0);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, byteStride, 3 * 4);
      gl.enableVertexAttribArray(aNormal);
      gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, byteStride, 5 * 4);
      gl.enableVertexAttribArray(aTangent);
      gl.vertexAttribPointer(aTangent, 3, gl.FLOAT, false, byteStride, 8 * 4);
      gl.enableVertexAttribArray(aBitangent);
      gl.vertexAttribPointer(aBitangent, 3, gl.FLOAT, false, byteStride, 11 * 4);
      if (aKind >= 0) {
        gl.enableVertexAttribArray(aKind);
        gl.vertexAttribPointer(aKind, 1, gl.FLOAT, false, byteStride, 14 * 4);
      }
    };

    const startTime = performance.now();
    const renderFrame = (now: number) => {
      if (disposed || loadedCount === 0) return;
      const timeSec = reducedMotion ? 0 : (now - startTime) * 0.001;
      const camZ = camZRef.current;
      const look = lookRef.current;
      const bobY = reducedMotion ? 0 : Math.sin(camZ * 0.0085) * 4.5;
      const lamp = computeDynamicLampState(
        camZ,
        look.x,
        look.y,
        timeSec,
        metrics.bayW,
        metrics.bayH
      );

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      gl.uniform2f(uViewport, vpW, vpH);
      gl.uniform1f(uPerspective, metrics.persp);
      gl.uniform2f(uOrigin, (look.x / 100) * vpW, (look.y / 100) * vpH);
      gl.uniform1f(uBobY, bobY);
      gl.uniform1f(uNearFade, 420);
      gl.uniform3f(uLightPos, lamp.position.x, lamp.position.y, lamp.position.z);
      gl.uniform3f(
        uSanctumLightPos,
        lamp.sanctumPosition.x,
        lamp.sanctumPosition.y,
        lamp.sanctumPosition.z
      );
      gl.uniform3f(uViewPos, 0, 0, metrics.persp);
      gl.uniform1f(uTime, timeSec);
      gl.uniform1f(uFlicker, lamp.flicker);
      gl.uniform1i(uNormalMap, 0);
      gl.activeTexture(gl.TEXTURE0);

      gl.uniform1f(uOpacityScale, isSoftwareGl ? 0.9 : 1.0);
      gl.uniform1f(uUseAlphaBlend, isMobileBudget ? 1.0 : 0.0);

      for (let b = 0; b < bayCount; b++) {
        const bayZ = computeMandapamBayZ(b, camZ, metrics.bayLen, bayCount);
        if (isMobileBudget && bayZ < -3200) continue;
        gl.uniform1f(uBayZ, bayZ);

        // Left wall normal-map & specular glint pass
        gl.uniform1f(uIsYali, 0.0);
        gl.bindTexture(gl.TEXTURE_2D, b % 2 === 0 ? sculpturesTex : scripturesTex);
        bindVertAttribs(leftWallBuf);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        // Right wall normal-map & specular glint pass
        gl.bindTexture(gl.TEXTURE_2D, b % 2 === 0 ? scripturesTex : sculpturesTex);
        bindVertAttribs(rightWallBuf);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        // Yali sculpture reliefs receive high-relief tangent normals & intense brass micro-glints
        gl.uniform1f(uIsYali, 1.0);
        gl.bindTexture(gl.TEXTURE_2D, yaliTex);
        if (b % 2 === 0) {
          bindVertAttribs(leftYaliBuf);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        } else {
          bindVertAttribs(rightYaliBuf);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      }

      canvas.setAttribute(
        "data-shader-light",
        `${Math.round(lamp.position.x)},${Math.round(lamp.position.y)}`
      );
    };

    let rafId = 0;
    let lastDrawMs = 0;
    const minDrawGapMs = isMobileBudget ? 42 : 0;
    const loop = (now: number) => {
      rafId = 0;
      if (disposed || document.hidden || !isInViewRef.current) return;
      renderFrame(now);
      lastDrawMs = now;
      if (!useDemandDriven) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const scheduleRender = () => {
      if (disposed || document.hidden || !isInViewRef.current) return;
      if (useDemandDriven) {
        if (rafId === 0) {
          rafId = window.requestAnimationFrame((t) => {
            rafId = 0;
            if (minDrawGapMs > 0 && t - lastDrawMs < minDrawGapMs) return;
            lastDrawMs = t;
            renderFrame(t);
          });
        }
      } else if (rafId === 0) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    let texturesStarted = false;
    const loadTex = (
      url: string,
      tex: WebGLTexture,
      strength: number,
      maxW: number,
      maxH: number
    ) => {
      const img = new Image();
      img.decoding = "async";
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (disposed) return;
        const ok = uploadBakedNormalTexture(gl, tex, img, strength, maxW, maxH);
        if (ok) {
          loadedCount += 1;
          canvas.setAttribute("data-shader-ready", "true");
          canvas.setAttribute("data-shader-textures", String(loadedCount));
          scheduleRender();
        }
      };
      img.src = url;
    };

    const texW = isMobileBudget ? 128 : 512;
    const texH = isMobileBudget ? 72 : 288;
    const startTextureBake = () => {
      if (texturesStarted || disposed) return;
      texturesStarted = true;
      loadTex(sculpturesUrl, sculpturesTex, 2.75, texW, texH);
      loadTex(scripturesUrl, scripturesTex, 2.15, texW, texH);
      loadTex(yaliUrl, yaliTex, 3.6, texW, texH);
    };

    // Defer Sobel baking on mobile until the Mandapam approaches view so hero stays instant
    if (!isMobileBudget) {
      startTextureBake();
    }

    resize();
    const onResize = () => {
      resize();
      scheduleRender();
    };
    const onVisibility = () => {
      if (document.hidden && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden) {
        scheduleRender();
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const onScrollOrMove = () => scheduleRender();
    window.addEventListener("scroll", onScrollOrMove, { passive: true });
    if (!isMobileBudget) {
      window.addEventListener("pointermove", onScrollOrMove, { passive: true });
    } else {
      window.addEventListener("touchmove", onScrollOrMove, { passive: true });
    }

    // Trigger periodic render when real GPU runs, idle cleanly on mobile & software WebGL
    const visObserver =
      typeof IntersectionObserver !== "undefined" && sectionRef.current
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                startTextureBake();
                scheduleRender();
              } else if (rafId !== 0) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: "650px 0px" }
          )
        : null;
    if (visObserver && sectionRef.current) visObserver.observe(sectionRef.current);

    return () => {
      disposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (visObserver) visObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScrollOrMove);
      window.removeEventListener("pointermove", onScrollOrMove);
      window.removeEventListener("touchmove", onScrollOrMove);
      gl.deleteBuffer(leftWallBuf);
      gl.deleteBuffer(rightWallBuf);
      gl.deleteBuffer(leftYaliBuf);
      gl.deleteBuffer(rightYaliBuf);
      gl.deleteTexture(sculpturesTex);
      gl.deleteTexture(scripturesTex);
      gl.deleteTexture(yaliTex);
      gl.deleteProgram(program);
    };
  }, [bayCount, camZRef, isInViewRef, lookRef, scripturesUrl, sculpturesUrl, sectionRef, yaliUrl]);

  return (
    <canvas
      ref={canvasRef}
      className="sg-stone-shader"
      data-testid="mandapam-stone-shader"
      data-shader-ready="loading"
      aria-hidden="true"
    />
  );
}
