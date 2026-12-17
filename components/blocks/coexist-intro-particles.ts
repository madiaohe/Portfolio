import {
  COEXIST_MARK_GEOMETRY,
  COEXIST_MARK_PATHS,
} from '@/components/ui/coexist-mark';

/** Wide separated 3-droplet offset (SVG viewBox units) as particles converge. */
export const DROPLET_SPREAD_VB = 22;
/** Starting counter-clockwise offset (deg) for the live orbiting 3 droplets. */
export const DROPLET_START_ROT_DEG = -32;

const TWO_PI = Math.PI * 2;
const PETAL_KEYS = ['left', 'top', 'bottom'] as const;
const PETAL_COS = [
  Math.cos(COEXIST_MARK_GEOMETRY.petalAngles[0]),
  Math.cos(COEXIST_MARK_GEOMETRY.petalAngles[1]),
  Math.cos(COEXIST_MARK_GEOMETRY.petalAngles[2]),
] as const;
const PETAL_SIN = [
  Math.sin(COEXIST_MARK_GEOMETRY.petalAngles[0]),
  Math.sin(COEXIST_MARK_GEOMETRY.petalAngles[1]),
  Math.sin(COEXIST_MARK_GEOMETRY.petalAngles[2]),
] as const;

const PETAL_SAMPLE_SIZE = 192;
const ALPHA_BUCKETS = 12;
const PRNG_SEED = 0x51a9c0e3;

const TEXT_FADE_OUT_START_MS = 860;
const TEXT_FADE_OUT_END_MS = 1090;
const WAKE_BASE_MS = 830;
const LAND_MIN_MS = 1920;
const LAND_MAX_MS = 2240;
const PARTICLE_FADE_START_MS = 2180;
const PARTICLE_FADE_END_MS = 2360;

export const CONSTELLATION_ROT_START_MS = 1680;
export const CONSTELLATION_ROT_END_MS = 2820;
export const CONSTELLATION_SPREAD_START_MS = 1800;
export const CONSTELLATION_SPREAD_END_MS = 2780;

export type ConstellationPose = {
  spreadVb: number;
  rotDeg: number;
};

type Canvas2DWithLetterSpacing = CanvasRenderingContext2D & {
  letterSpacing?: string;
};

type SourcePoint = {
  x: number;
  y: number;
  nx: number;
  ny: number;
};

type LocalTargetPoint = {
  /** Unspread, unrotated offset from mark center in stage CSS px. */
  baseLx: number;
  baseLy: number;
  edgeRatio: number;
};

type Particle = {
  petal: 0 | 1 | 2;
  sx: number;
  sy: number;
  bloomX: number;
  bloomY: number;
  baseLx: number;
  baseLy: number;
  localSwirl: number;
  flowAmp: number;
  flowPhaseA: number;
  flowPhaseB: number;
  wakeMs: number;
  invFlightMs: number;
  radius: number;
  flightAlpha: number;
};

export type IntroParticleField = {
  key: string;
  stageWidth: number;
  stageHeight: number;
  anchorX: number;
  anchorY: number;
  startDiameter: number;
  dpr: number;
  patchLeft: number;
  patchTop: number;
  patchWidth: number;
  patchHeight: number;
  boxLeft: number;
  boxTop: number;
  boxWidth: number;
  boxHeight: number;
  textCanvas: HTMLCanvasElement;
  particles: Particle[];
  buckets: Particle[][];
  positionedCanvas: HTMLCanvasElement | null;
  lastActive: boolean;
};

type TextLine = {
  text: string;
  relY: number;
};

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function remap(value: number, inMin: number, inMax: number): number {
  return clamp01((value - inMin) / (inMax - inMin));
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/** C2-continuous smootherstep: zero 1st & 2nd derivatives at both endpoints. */
function smootherstep(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function makeCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleX = (t: number) =>
    ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
  const sampleY = (t: number) =>
    ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 14; i += 1) {
      const mid = (lo + hi) * 0.5;
      if (sampleX(mid) < x) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return sampleY((lo + hi) * 0.5);
  };
}

// Gentle continuous clockwise orbit that coasts smoothly to 0 deg.
const easeOrbitSettle = makeCubicBezier(0.26, 0.08, 0.2, 1);
// Keeps the 3 droplets wide & gently breathing inward (non-zero slope) while
// forming, then sweeps smoothly inward to interlock with zero freeze.
const easeSpreadClose = makeCubicBezier(0.64, 0.06, 0.18, 1);

/**
 * Shared live pose of the 3 orbiting droplets so particles land onto moving
 * targets and cross-fade into the real SVG petals with 0px drift and no stall.
 */
export function getConstellationPose(ms: number): ConstellationPose {
  const rotU = remap(ms, CONSTELLATION_ROT_START_MS, CONSTELLATION_ROT_END_MS);
  const spreadU = remap(
    ms,
    CONSTELLATION_SPREAD_START_MS,
    CONSTELLATION_SPREAD_END_MS,
  );
  return {
    spreadVb: lerp(DROPLET_SPREAD_VB, 0, easeSpreadClose(spreadU)),
    rotDeg: lerp(DROPLET_START_ROT_DEG, 0, easeOrbitSettle(rotU)),
  };
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace<T>(items: T[], rng: () => number): void {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
}

function extractTextLines(
  element: HTMLElement,
  fallbackText: string,
): TextLine[] {
  const textNode = Array.from(element.childNodes).find(
    (node): node is Text => node.nodeType === Node.TEXT_NODE,
  );
  const raw = textNode?.data ?? fallbackText;
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (!textNode || typeof document === 'undefined') {
    return [{ text: trimmed, relY: 0 }];
  }

  const fontSize = parseFloat(window.getComputedStyle(element).fontSize) || 24;
  const lineBreakThreshold = fontSize * 0.45;
  const range = document.createRange();
  const rawLines: Array<{ text: string; centerY: number }> = [];

  let currentText = '';
  let currentTop: number | null = null;
  let currentCenterY = 0;
  let offset = 0;

  for (const ch of raw) {
    const nextOffset = offset + ch.length;
    range.setStart(textNode, offset);
    range.setEnd(textNode, nextOffset);
    const rect = range.getBoundingClientRect();
    offset = nextOffset;

    if (rect.width > 0 || rect.height > 0) {
      if (
        currentTop !== null &&
        Math.abs(rect.top - currentTop) > lineBreakThreshold &&
        currentText.trim().length > 0
      ) {
        rawLines.push({ text: currentText.trim(), centerY: currentCenterY });
        currentText = ch;
        currentTop = rect.top;
        currentCenterY = rect.top + rect.height * 0.5;
        continue;
      }
      if (currentTop === null) {
        currentTop = rect.top;
        currentCenterY = rect.top + rect.height * 0.5;
      }
    }
    currentText += ch;
  }

  if (currentText.trim().length > 0) {
    rawLines.push({ text: currentText.trim(), centerY: currentCenterY });
  }

  if (rawLines.length <= 1) {
    return [{ text: rawLines[0]?.text ?? trimmed, relY: 0 }];
  }

  const midY =
    (rawLines[0].centerY + rawLines[rawLines.length - 1].centerY) * 0.5;
  return rawLines.map((line) => ({
    text: line.text,
    relY: line.centerY - midY,
  }));
}

function samplePetalTargets(
  startDiameter: number,
  perPetalTarget: number,
  rng: () => number,
): LocalTargetPoint[][] | null {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = PETAL_SAMPLE_SIZE;
  canvas.height = PETAL_SAMPLE_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const { size, center } = COEXIST_MARK_GEOMETRY;
  const rasterScale = PETAL_SAMPLE_SIZE / size;
  const markScale = startDiameter / size;
  const pools: LocalTargetPoint[][] = [];

  for (let k = 0; k < PETAL_KEYS.length; k += 1) {
    const key = PETAL_KEYS[k];
    const path = new Path2D(COEXIST_MARK_PATHS[key]);
    ctx.clearRect(0, 0, PETAL_SAMPLE_SIZE, PETAL_SAMPLE_SIZE);
    ctx.save();
    ctx.scale(rasterScale, rasterScale);
    ctx.fillStyle = '#000000';
    ctx.fill(path);
    ctx.restore();

    const { data } = ctx.getImageData(
      0,
      0,
      PETAL_SAMPLE_SIZE,
      PETAL_SAMPLE_SIZE,
    );
    let solidCount = 0;
    let minX = PETAL_SAMPLE_SIZE;
    let maxX = -1;
    let minY = PETAL_SAMPLE_SIZE;
    let maxY = -1;
    let sumX = 0;
    let sumY = 0;

    for (let y = 0; y < PETAL_SAMPLE_SIZE; y += 1) {
      const row = y * PETAL_SAMPLE_SIZE;
      for (let x = 0; x < PETAL_SAMPLE_SIZE; x += 1) {
        if (data[(row + x) * 4 + 3] >= 175) {
          solidCount += 1;
          sumX += x;
          sumY += y;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (solidCount < 40) return null;

    const meanX = sumX / solidCount;
    const meanY = sumY / solidCount;
    const maxDist = Math.max(
      1,
      Math.hypot(
        Math.max(meanX - minX, maxX - meanX),
        Math.max(meanY - minY, maxY - meanY),
      ),
    );
    const stride = Math.max(1, Math.sqrt(solidCount / (perPetalTarget * 1.18)));
    const points: LocalTargetPoint[] = [];

    for (let fy = minY; fy <= maxY; fy += stride) {
      for (let fx = minX; fx <= maxX; fx += stride) {
        const ix = Math.min(PETAL_SAMPLE_SIZE - 1, Math.round(fx));
        const iy = Math.min(PETAL_SAMPLE_SIZE - 1, Math.round(fy));
        const alpha = data[(iy * PETAL_SAMPLE_SIZE + ix) * 4 + 3];
        if (alpha < 175) continue;

        const jitter = alpha >= 230 ? 0.34 * stride : 0.12 * stride;
        const jx = fx + 0.5 + (rng() - 0.5) * jitter;
        const jy = fy + 0.5 + (rng() - 0.5) * jitter;
        const vx = jx / rasterScale;
        const vy = jy / rasterScale;

        points.push({
          baseLx: (vx - center) * markScale,
          baseLy: (vy - center) * markScale,
          edgeRatio: clamp01(Math.hypot(jx - meanX, jy - meanY) / maxDist),
        });
      }
    }

    shuffleInPlace(points, rng);
    pools.push(points);
  }

  return pools;
}

export type BuildParticleFieldOptions = {
  key: string;
  statement: string;
  statementNode: HTMLElement;
  stageWidth: number;
  stageHeight: number;
  anchorX: number;
  anchorY: number;
  startDiameter: number;
  dpr: number;
};

export function buildIntroParticleField({
  key,
  statement,
  statementNode,
  stageWidth,
  stageHeight,
  anchorX,
  anchorY,
  startDiameter,
  dpr,
}: BuildParticleFieldOptions): IntroParticleField | null {
  if (typeof document === 'undefined' || stageWidth < 40 || stageHeight < 40) {
    return null;
  }

  const lines = extractTextLines(statementNode, statement);
  if (lines.length === 0) return null;

  const computed = window.getComputedStyle(statementNode);
  const fontSize = parseFloat(computed.fontSize) || 24;
  const fontWeight = computed.fontWeight || '500';
  const fontStyle = computed.fontStyle || 'normal';
  const fontFamily = computed.fontFamily || 'sans-serif';
  const letterSpacing = computed.letterSpacing;
  const fontSpec = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

  const sampleScale = Math.min(Math.max(dpr || 1, 2), 2.5);
  const textCanvas = document.createElement('canvas');
  const ctx = textCanvas.getContext('2d', {
    willReadFrequently: true,
  }) as Canvas2DWithLetterSpacing | null;
  if (!ctx) return null;

  ctx.font = fontSpec;
  const applyLetterSpacing = (target: Canvas2DWithLetterSpacing) => {
    if (
      letterSpacing &&
      letterSpacing !== 'normal' &&
      'letterSpacing' in target
    ) {
      target.letterSpacing = letterSpacing;
    }
  };
  applyLetterSpacing(ctx);

  let maxLineWidth = 0;
  for (const line of lines) {
    const measured = ctx.measureText(line.text).width;
    if (measured > maxLineWidth) maxLineWidth = measured;
  }
  const minRelY = Math.min(...lines.map((line) => line.relY));
  const maxRelY = Math.max(...lines.map((line) => line.relY));
  const padX = Math.max(24, Math.ceil(fontSize * 0.9));
  const padY = Math.max(22, Math.ceil(fontSize * 0.95));
  const boxWidth = Math.ceil(maxLineWidth + padX * 2);
  const boxHeight = Math.ceil(maxRelY - minRelY + fontSize * 1.4 + padY * 2);

  textCanvas.width = Math.ceil(boxWidth * sampleScale);
  textCanvas.height = Math.ceil(boxHeight * sampleScale);

  ctx.save();
  ctx.scale(sampleScale, sampleScale);
  ctx.font = fontSpec;
  applyLetterSpacing(ctx);
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of lines) {
    ctx.fillText(line.text, boxWidth * 0.5, boxHeight * 0.5 + line.relY);
  }
  ctx.restore();

  const pxW = textCanvas.width;
  const pxH = textCanvas.height;
  const { data } = ctx.getImageData(0, 0, pxW, pxH);

  let inkMinX = pxW;
  let inkMaxX = -1;
  let inkMinY = pxH;
  let inkMaxY = -1;
  let solidCount = 0;

  for (let y = 0; y < pxH; y += 1) {
    const row = y * pxW;
    for (let x = 0; x < pxW; x += 1) {
      const a = data[(row + x) * 4 + 3];
      if (a >= 48) {
        if (x < inkMinX) inkMinX = x;
        if (x > inkMaxX) inkMaxX = x;
        if (y < inkMinY) inkMinY = y;
        if (y > inkMaxY) inkMaxY = y;
      }
      if (a >= 125) {
        solidCount += 1;
      }
    }
  }

  if (inkMaxX <= inkMinX || inkMaxY <= inkMinY || solidCount < 120) {
    return null;
  }

  const inkCenterXCss = ((inkMinX + inkMaxX + 1) * 0.5) / sampleScale;
  const inkCenterYCss = ((inkMinY + inkMaxY + 1) * 0.5) / sampleScale;
  const boxLeft = anchorX - inkCenterXCss;
  const boxTop = anchorY - inkCenterYCss;
  const inkLeft = boxLeft + inkMinX / sampleScale;
  const inkWidth = Math.max(1, (inkMaxX - inkMinX + 1) / sampleScale);
  const inkTop = boxTop + inkMinY / sampleScale;
  const inkHeight = Math.max(1, (inkMaxY - inkMinY + 1) / sampleScale);

  const rng = createRng(PRNG_SEED);
  const compact = stageWidth < 640 || startDiameter <= 50;
  const desiredCount = compact ? 900 : 1260;
  const stride = Math.max(1, Math.sqrt(solidCount / (desiredCount * 1.18)));
  const sources: SourcePoint[] = [];

  for (let fy = inkMinY; fy <= inkMaxY; fy += stride) {
    for (let fx = inkMinX; fx <= inkMaxX; fx += stride) {
      const ix = Math.min(pxW - 1, Math.round(fx));
      const iy = Math.min(pxH - 1, Math.round(fy));
      const alpha = data[(iy * pxW + ix) * 4 + 3];
      if (alpha < 125) continue;

      const jitter = alpha >= 210 ? 0.3 * stride : 0.1 * stride;
      const sx = boxLeft + (fx + 0.5 + (rng() - 0.5) * jitter) / sampleScale;
      const sy = boxTop + (fy + 0.5 + (rng() - 0.5) * jitter) / sampleScale;
      sources.push({
        x: sx,
        y: sy,
        nx: clamp01((sx - inkLeft) / inkWidth),
        ny: clamp01((sy - inkTop) / inkHeight),
      });
    }
  }

  shuffleInPlace(sources, rng);
  const maxPerPetal = Math.floor(Math.min(sources.length, desiredCount) / 3);
  if (maxPerPetal < 45) return null;

  const targetPools = samplePetalTargets(startDiameter, maxPerPetal, rng);
  if (!targetPools) return null;

  const perPetal = Math.min(
    maxPerPetal,
    targetPools[0].length,
    targetPools[1].length,
    targetPools[2].length,
  );
  if (perPetal < 45) return null;

  const count = perPetal * 3;
  const selectedSources = sources.slice(0, count);

  // Softly split into left / middle / right equal pools matching each particle's
  // nearest droplet (left -> 0, middle -> 1/top, right -> 2/bottom-right) so
  // nothing crosses backward across the screen or twists diagonally.
  const rankedSources = selectedSources
    .map((source) => ({
      source,
      rank: source.nx + (rng() - 0.5) * 0.32,
    }))
    .sort((a, b) => a.rank - b.rank)
    .map((entry) => entry.source);

  const sliceToPetal = [0, 1, 2] as const;
  const arcScale =
    clamp01(Math.min(stageWidth / 560, stageHeight / 340)) * 0.55 + 0.45;
  const halfInkW = Math.max(24, inkWidth * 0.5);

  const particles: Particle[] = [];

  for (let slice = 0; slice < 3; slice += 1) {
    const petal = sliceToPetal[slice];
    const pool = targetPools[petal];
    const sliceOffset = slice * perPetal;

    for (let i = 0; i < perPetal; i += 1) {
      const src = rankedSources[sliceOffset + i];
      const dst = pool[i];

      // Symmetric, weightless ink-in-water diffusion right around the sentence
      // (zero net sideways wind, zero diagonal tilt).
      const dirX = (src.x - anchorX) / halfInkW;
      const dirY = (src.ny - 0.5) * 2;
      const bloomX =
        (dirX * lerp(8, 18, rng()) + (rng() - 0.5) * 20) * arcScale;
      const bloomY =
        (dirY * lerp(14, 28, rng()) + (rng() - 0.5) * 22) * arcScale;

      // Subtle clockwise curl around each particle's own target droplet centroid
      // so the 3 streams draw inward naturally without twisting past each other.
      const localSwirl = lerp(0.26, 0.44, rng());

      // Spatially coherent still-water ripple so neighboring grains drift together.
      const flowPhaseA = src.nx * 4.4 + src.ny * 2.2 + (rng() - 0.5) * 0.85;
      const flowPhaseB = src.nx * 2.8 - src.ny * 3.6 + (rng() - 0.5) * 0.9;
      const flowAmp = lerp(4, 10, rng()) * arcScale;

      // Gentle symmetric center-outward shimmer so the sentence fractures
      // organically in place without a directional wiper edge.
      const distFromCenter = Math.abs(src.nx - 0.5) * 2;
      const wakeMs = Math.max(
        790,
        WAKE_BASE_MS + distFromCenter * 105 + (rng() - 0.5) * 110,
      );

      const landMs = lerp(
        LAND_MIN_MS,
        LAND_MAX_MS,
        clamp01(dst.edgeRatio * 0.42 + rng() * 0.58),
      );
      const invFlightMs = 1 / Math.max(280, landMs - wakeMs);

      const isMist = rng() < 0.16;
      const radiusBase = compact ? 0.62 : 0.66;
      const radiusSpan = compact ? 0.38 : 0.44;
      const radius = isMist
        ? radiusBase * lerp(0.74, 0.9, rng())
        : radiusBase + rng() * radiusSpan;
      const flightAlpha = isMist
        ? lerp(0.42, 0.64, rng())
        : lerp(0.8, 1, rng());

      particles.push({
        petal,
        sx: src.x,
        sy: src.y,
        bloomX,
        bloomY,
        baseLx: dst.baseLx,
        baseLy: dst.baseLy,
        localSwirl,
        flowAmp,
        flowPhaseA,
        flowPhaseB,
        wakeMs,
        invFlightMs,
        radius,
        flightAlpha,
      });
    }
  }

  // Compact centered Retina patch wrapping the statement + diffusion envelope
  // instead of the full viewport for fast 60-120fps compositing.
  const marginX = Math.max(
    inkWidth * 0.72 + 56 * arcScale,
    startDiameter * 3.4,
    180,
  );
  const marginY = Math.max(
    inkHeight * 2.2 + 88 * arcScale,
    startDiameter * 2.8,
    150,
  );
  const patchLeft = Math.max(
    0,
    Math.floor(Math.min(boxLeft, anchorX - marginX)),
  );
  const patchTop = Math.max(
    0,
    Math.floor(Math.min(boxTop - 10, anchorY - marginY)),
  );
  const patchRight = Math.min(
    Math.ceil(stageWidth),
    Math.ceil(Math.max(boxLeft + boxWidth, anchorX + marginX)),
  );
  const patchBottom = Math.min(
    Math.ceil(stageHeight),
    Math.ceil(Math.max(boxTop + boxHeight + 10, anchorY + marginY)),
  );

  const buckets: Particle[][] = Array.from({ length: ALPHA_BUCKETS }, () => []);

  return {
    key,
    stageWidth,
    stageHeight,
    anchorX,
    anchorY,
    startDiameter,
    dpr,
    patchLeft,
    patchTop,
    patchWidth: Math.max(1, patchRight - patchLeft),
    patchHeight: Math.max(1, patchBottom - patchTop),
    boxLeft,
    boxTop,
    boxWidth,
    boxHeight,
    textCanvas,
    particles,
    buckets,
    positionedCanvas: null,
    lastActive: true,
  };
}

export function renderIntroParticles(
  canvas: HTMLCanvasElement,
  field: IntroParticleField,
  ms: number,
  statementInU: number,
  statementOffsetY: number,
  pose: ConstellationPose,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const targetW = Math.max(1, Math.round(field.patchWidth * field.dpr));
  const targetH = Math.max(1, Math.round(field.patchHeight * field.dpr));
  if (field.positionedCanvas !== canvas) {
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    canvas.style.left = `${field.patchLeft}px`;
    canvas.style.top = `${field.patchTop}px`;
    canvas.style.width = `${field.patchWidth}px`;
    canvas.style.height = `${field.patchHeight}px`;
    field.positionedCanvas = canvas;
  }

  const active = ms <= PARTICLE_FADE_END_MS + 16;
  if (!active) {
    if (field.lastActive) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, targetW, targetH);
      field.lastActive = false;
    }
    return;
  }
  field.lastActive = true;

  ctx.setTransform(
    field.dpr,
    0,
    0,
    field.dpr,
    -field.patchLeft * field.dpr,
    -field.patchTop * field.dpr,
  );
  ctx.clearRect(
    field.patchLeft,
    field.patchTop,
    field.patchWidth,
    field.patchHeight,
  );
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Solid ink statement fades out cleanly as particles emerge right on its strokes.
  const textFadeOut =
    1 - easeInOutSine(remap(ms, TEXT_FADE_OUT_START_MS, TEXT_FADE_OUT_END_MS));
  const textAlpha = statementInU * textFadeOut;
  if (textAlpha > 0.002) {
    ctx.globalAlpha = textAlpha;
    ctx.drawImage(
      field.textCanvas,
      field.boxLeft,
      field.boxTop + statementOffsetY,
      field.boxWidth,
      field.boxHeight,
    );
    ctx.globalAlpha = 1;
  }

  if (ms < WAKE_BASE_MS - 100) return;

  // 2. Deterministic pure-black ink particles blooming & curling into the 3 live droplets.
  const fieldFadeOut =
    1 - easeInOutSine(remap(ms, PARTICLE_FADE_START_MS, PARTICLE_FADE_END_MS));
  if (fieldFadeOut <= 0.002) return;

  const markScale = field.startDiameter / COEXIST_MARK_GEOMETRY.size;
  const spreadPx = pose.spreadVb * markScale;
  const centroidDist =
    (COEXIST_MARK_GEOMETRY.lobeOrbit + pose.spreadVb) * markScale;
  const shiftX0 = PETAL_COS[0] * spreadPx;
  const shiftX1 = PETAL_COS[1] * spreadPx;
  const shiftX2 = PETAL_COS[2] * spreadPx;
  const shiftY0 = PETAL_SIN[0] * spreadPx;
  const shiftY1 = PETAL_SIN[1] * spreadPx;
  const shiftY2 = PETAL_SIN[2] * spreadPx;
  const rotRad = (pose.rotDeg * Math.PI) / 180;
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);

  const { particles, buckets, anchorX, anchorY } = field;
  const cx0 =
    anchorX + (PETAL_COS[0] * cosR - PETAL_SIN[0] * sinR) * centroidDist;
  const cy0 =
    anchorY + (PETAL_COS[0] * sinR + PETAL_SIN[0] * cosR) * centroidDist;
  const cx1 =
    anchorX + (PETAL_COS[1] * cosR - PETAL_SIN[1] * sinR) * centroidDist;
  const cy1 =
    anchorY + (PETAL_COS[1] * sinR + PETAL_SIN[1] * cosR) * centroidDist;
  const cx2 =
    anchorX + (PETAL_COS[2] * cosR - PETAL_SIN[2] * sinR) * centroidDist;
  const cy2 =
    anchorY + (PETAL_COS[2] * sinR + PETAL_SIN[2] * cosR) * centroidDist;

  for (let b = 0; b < ALPHA_BUCKETS; b += 1) {
    buckets[b].length = 0;
  }

  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    const emerge = remap(ms, p.wakeMs - 55, p.wakeMs + 95);
    if (emerge <= 0.002) continue;

    const u = clamp01((ms - p.wakeMs) * p.invFlightMs);
    const settleBoost = remap(u, 0.68, 1);
    const alpha = emerge * lerp(p.flightAlpha, 1, settleBoost) * fieldFadeOut;
    if (alpha <= 0.018) continue;

    const bucketIndex = Math.min(
      ALPHA_BUCKETS - 1,
      Math.max(0, Math.round(alpha * (ALPHA_BUCKETS - 1))),
    );
    buckets[bucketIndex].push(p);
  }

  ctx.fillStyle = '#000000';

  for (let b = 0; b < ALPHA_BUCKETS; b += 1) {
    const group = buckets[b];
    if (group.length === 0) continue;

    ctx.globalAlpha = (b + 1) / ALPHA_BUCKETS;
    ctx.beginPath();

    for (let i = 0; i < group.length; i += 1) {
      const p = group[i];
      const u = clamp01((ms - p.wakeMs) * p.invFlightMs);
      let x: number;
      let y: number;
      let radius: number;

      if (u <= 0) {
        x = p.sx;
        y = p.sy;
        radius = p.radius * 0.96;
      } else {
        let sxShift: number;
        let syShift: number;
        let cx: number;
        let cy: number;
        if (p.petal === 0) {
          sxShift = shiftX0;
          syShift = shiftY0;
          cx = cx0;
          cy = cy0;
        } else if (p.petal === 1) {
          sxShift = shiftX1;
          syShift = shiftY1;
          cx = cx1;
          cy = cy1;
        } else {
          sxShift = shiftX2;
          syShift = shiftY2;
          cx = cx2;
          cy = cy2;
        }

        const ux = p.baseLx + sxShift;
        const uy = p.baseLy + syShift;
        const tx = anchorX + ux * cosR - uy * sinR;
        const ty = anchorY + ux * sinR + uy * cosR;

        if (u >= 1) {
          x = tx;
          y = ty;
          radius = p.radius * 1.24;
        } else {
          const m = smootherstep(u);
          const bu = u * 1.5 >= 1 ? 1 : u * 1.5;
          const bv = smootherstep(bu);
          const bx = p.sx + p.bloomX * bv;
          const by = p.sy + p.bloomY * bv;
          const rx = bx + (tx - bx) * m - cx;
          const ry = by + (ty - by) * m - cy;

          // sin^2(pi * u) keeps both value and slope strictly 0 at u = 0 and u = 1,
          // so particles blossom softly from rest and merge seamlessly into each
          // orbiting droplet at its exact velocity.
          const s = Math.sin(u * Math.PI);
          const env = s * s;
          const phi = p.localSwirl * env;
          const cosP = Math.cos(phi);
          const sinP = Math.sin(phi);
          const flowScale = p.flowAmp * env;
          const flowX = Math.cos(p.flowPhaseA + u * 2.8) * flowScale;
          const flowY = Math.sin(p.flowPhaseB + u * 2.5) * flowScale;

          x = cx + rx * cosP - ry * sinP + flowX;
          y = cy + rx * sinP + ry * cosP + flowY;
          radius = p.radius * lerp(1, 1.24, remap(u, 0.68, 1));
        }
      }

      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, TWO_PI);
    }

    ctx.fill();
  }

  ctx.globalAlpha = 1;
}
