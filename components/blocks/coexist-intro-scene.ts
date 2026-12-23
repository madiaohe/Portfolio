import {
  COEXIST_MARK_GEOMETRY,
  COEXIST_MARK_PATHS,
} from '@/components/ui/coexist-mark';

/**
 * Private deterministic scene engine for `CoexistIntro`.
 *
 * Story (single continuous physical gesture, no dead stops):
 *  1. The statement crumbles grain by grain into three gravity wells.
 *  2. The wells become three ink bodies orbiting counter-clockwise in a
 *     Lagrange equilateral configuration, spiralling inward and spinning up
 *     (angular momentum). Their comet trails are the real tomoe petal tails:
 *     a tomoe is literally the trace of a body that spiralled inward.
 *  3. The trails close into the exact Coexist mark while it is still spinning.
 *  4. The mark becomes a lens aperture: its pupil dilates onto the real
 *     homepage, the mark blooms past the viewport and spins down as it grows,
 *     the three white channels sweeping out like shutter blades.
 *
 * Everything is a pure function of the timeline (ms) so it can be scrubbed.
 */

const {
  size: MARK_VB,
  center: MARK_C,
  lobeRadius: LOBE_R,
  lobeOrbit: LOBE_ORBIT,
  innerRadius: EYE_R,
  petalAngles: PETAL_ANGLES,
} = COEXIST_MARK_GEOMETRY;

const PETAL_KEYS = ['left', 'top', 'bottom'] as const;
const TWO_PI = Math.PI * 2;
const DEG = Math.PI / 180;

export const INTRO_T = {
  duration: 4220,
  textInStart: 80,
  charDuration: 560,
  charSpan: 540,
  crumbleStart: 1250,
  wakeEnd: 1880,
  spinStart: 1250,
  radiusStart: 1500,
  tailStart: 2250,
  lock: 2680,
  eyeEnd: 2960,
  zoomStart: 2690,
  zoomEnd: 3880,
  reveal: 2830,
  dockStart: 3540,
  navStart: 3680,
  navEnd: 4180,
} as const;

/** Angular speed (rad/s) of the bodies at the starting orbit radius. */
const OMEGA_BASE = 58 * DEG;
/** Spin-up exponent as the orbit contracts (1 = loose angular momentum). */
const OMEGA_EXP = 0.92;
/** Friction time constant applied to the rigid mark's spin after lock. */
const SPIN_DECAY_MS = 460;
const PHI_STEP_MS = 2;
/** Time offset used to build motion streaks for in-flight grains. */
const STREAK_MS = 18;
const PRNG_SEED = 0x51a9c0e3;

export function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function remap(value: number, inMin: number, inMax: number): number {
  return clamp01((value - inMin) / (inMax - inMin));
}

/** C2-continuous smootherstep. */
export function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function makeCubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  const sampleX = (t: number) =>
    ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
  const sampleY = (t: number) =>
    ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 18; i += 1) {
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

/** Orbit contraction: patient start, decisive inward sweep, zero-velocity lock. */
const easeRadius = makeCubicBezier(0.46, 0, 0.24, 1);
/** Aperture bloom in log-scale space (zero initial velocity = no jolt at lock). */
const easeZoom = makeCubicBezier(0.62, 0, 0.3, 1);
const easeEye = makeCubicBezier(0.22, 1, 0.36, 1);

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Canvas2D = CanvasRenderingContext2D & {
  createConicGradient?: (
    startAngle: number,
    x: number,
    y: number,
  ) => CanvasGradient;
};

type TextLayer = {
  canvas: HTMLCanvasElement;
  erode: HTMLCanvasElement;
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
};

export type IntroScene = {
  key: string;
  width: number;
  height: number;
  cx: number;
  cy: number;
  dpr: number;
  /** CSS px per mark viewBox unit at the resting mark size. */
  px: number;
  r0: number;
  rf: number;
  sigmaEnd: number;
  phi: Float32Array;
  text: TextLayer;
  count: number;
  sx: Float32Array;
  sy: Float32Array;
  wake: Float32Array;
  arrive: Float32Array;
  invFlight: Float32Array;
  petal: Uint8Array;
  bucket: Uint8Array;
  ox: Float32Array;
  oy: Float32Array;
  curl: Float32Array;
  lx: Float32Array;
  ly: Float32Array;
  grain: number;
  eraseR: number;
  perPetal: Int32Array;
  arrived: Int32Array;
  paths: Path2D[];
  lobeX: Float32Array;
  lobeY: Float32Array;
  veilCleared: boolean;
};

export type BuildIntroSceneOptions = {
  key: string;
  statementNode: HTMLElement;
  stageWidth: number;
  stageHeight: number;
  centerX: number;
  centerY: number;
  markDiameter: number;
  dpr: number;
  compact: boolean;
};

export function sigmaAt(scene: IntroScene, ms: number): number {
  const u = remap(ms, INTRO_T.zoomStart, INTRO_T.zoomEnd);
  return Math.exp(Math.log(scene.sigmaEnd) * easeZoom(u));
}

export function radiusAt(scene: IntroScene, ms: number): number {
  return lerp(
    scene.r0,
    scene.rf,
    easeRadius(remap(ms, INTRO_T.radiusStart, INTRO_T.lock)),
  );
}

function omegaAt(
  r0: number,
  rf: number,
  radius: number,
  sigma: number,
  ms: number,
): number {
  if (ms < INTRO_T.spinStart) return 0;
  if (ms < INTRO_T.lock) {
    const ramp = smootherstep(
      remap(ms, INTRO_T.spinStart, INTRO_T.spinStart + 480),
    );
    return ramp * OMEGA_BASE * Math.pow(r0 / radius, OMEGA_EXP);
  }
  const omegaLock = OMEGA_BASE * Math.pow(r0 / rf, OMEGA_EXP);
  return (
    (omegaLock * Math.exp(-(ms - INTRO_T.lock) / SPIN_DECAY_MS)) /
    (sigma * sigma)
  );
}

export function phiAt(scene: IntroScene, ms: number): number {
  const f = clamp01(ms / INTRO_T.duration) * (scene.phi.length - 1);
  const i = Math.floor(f);
  const j = Math.min(scene.phi.length - 1, i + 1);
  return lerp(scene.phi[i], scene.phi[j], f - i);
}

function buildPhiTable(scene: IntroScene): Float32Array {
  const n = Math.ceil(INTRO_T.duration / PHI_STEP_MS) + 1;
  const table = new Float32Array(n);
  let phi = 0;
  table[0] = 0;
  for (let i = 1; i < n; i += 1) {
    const mid = (i - 0.5) * PHI_STEP_MS;
    const omega = omegaAt(
      scene.r0,
      scene.rf,
      radiusAt(scene, mid),
      sigmaAt(scene, mid),
      mid,
    );
    // Counter-clockwise on screen (SVG y-down) => decreasing angle, so each
    // petal's tail (which sits clockwise of its head) trails behind its body.
    phi -= (omega * PHI_STEP_MS) / 1000;
    table[i] = phi;
  }
  return table;
}

type CharBox = {
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

function measureChars(statementNode: HTMLElement): CharBox[] {
  const chars = statementNode.querySelectorAll<HTMLElement>('[data-char]');
  const originLeft = statementNode.offsetLeft;
  const originTop = statementNode.offsetTop;
  const boxes: CharBox[] = [];
  chars.forEach((node) => {
    const text = node.textContent ?? '';
    if (!text.trim()) return;
    // offsetLeft/Top ignore in-flight CSS transforms on the char spans.
    let left = node.offsetLeft;
    let top = node.offsetTop;
    let parent = node.offsetParent as HTMLElement | null;
    while (parent && parent !== statementNode) {
      left += parent.offsetLeft;
      top += parent.offsetTop;
      parent = parent.offsetParent as HTMLElement | null;
    }
    boxes.push({
      text,
      left: originLeft + left,
      top: originTop + top,
      width: node.offsetWidth,
      height: node.offsetHeight,
    });
  });
  return boxes;
}

export function buildIntroScene({
  key,
  statementNode,
  stageWidth,
  stageHeight,
  centerX,
  centerY,
  markDiameter,
  dpr,
  compact,
}: BuildIntroSceneOptions): IntroScene | null {
  if (
    typeof document === 'undefined' ||
    typeof Path2D === 'undefined' ||
    stageWidth < 40 ||
    stageHeight < 40
  ) {
    return null;
  }

  const chars = measureChars(statementNode);
  if (chars.length === 0) return null;
  const sample = statementNode.querySelector<HTMLElement>('[data-char]');
  if (!sample) return null;

  const computed = window.getComputedStyle(sample);
  const fontSize = parseFloat(computed.fontSize) || 24;
  const fontSpec = `${computed.fontStyle || 'normal'} ${computed.fontWeight || '500'} ${fontSize}px ${computed.fontFamily || 'sans-serif'}`;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of chars) {
    minX = Math.min(minX, c.left);
    minY = Math.min(minY, c.top);
    maxX = Math.max(maxX, c.left + c.width);
    maxY = Math.max(maxY, c.top + c.height);
  }
  const pad = Math.ceil(fontSize * 0.5);
  const boxLeft = Math.floor(minX - pad);
  const boxTop = Math.floor(minY - pad);
  const boxWidth = Math.ceil(maxX - minX + pad * 2);
  const boxHeight = Math.ceil(maxY - minY + pad * 2);

  const scale = Math.max(2, Math.min(dpr, 3));
  const textCanvas = document.createElement('canvas');
  textCanvas.width = Math.ceil(boxWidth * scale);
  textCanvas.height = Math.ceil(boxHeight * scale);
  const tctx = textCanvas.getContext('2d', { willReadFrequently: true });
  if (!tctx) return null;

  tctx.setTransform(scale, 0, 0, scale, -boxLeft * scale, -boxTop * scale);
  tctx.font = fontSpec;
  tctx.fillStyle = '#000000';
  tctx.textAlign = 'left';
  tctx.textBaseline = 'alphabetic';
  const metrics = tctx.measureText('国Hg');
  const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.88;
  const descent = metrics.fontBoundingBoxDescent || fontSize * 0.24;
  for (const c of chars) {
    const baseline = c.top + (c.height - (ascent + descent)) * 0.5 + ascent;
    tctx.fillText(c.text, c.left, baseline);
  }

  const pxW = textCanvas.width;
  const pxH = textCanvas.height;
  const { data } = tctx.getImageData(0, 0, pxW, pxH);
  let solid = 0;
  let inkMinX = pxW;
  let inkMaxX = -1;
  for (let y = 0; y < pxH; y += 1) {
    const row = y * pxW;
    for (let x = 0; x < pxW; x += 1) {
      if (data[(row + x) * 4 + 3] >= 110) {
        solid += 1;
        if (x < inkMinX) inkMinX = x;
        if (x > inkMaxX) inkMaxX = x;
      }
    }
  }
  if (solid < 120 || inkMaxX <= inkMinX) return null;

  const erode = document.createElement('canvas');
  erode.width = pxW;
  erode.height = pxH;

  const px = markDiameter / MARK_VB;
  const inkHalfWidth = (inkMaxX - inkMinX) / scale / 2;
  const rf = LOBE_ORBIT * px;
  // Wells sit inside the sentence so the grains converge (condense) rather
  // than explode outward.
  const r0 = Math.max(
    rf * 2.8,
    Math.min(inkHalfWidth * 0.72, Math.min(stageWidth, stageHeight) * 0.3),
  );
  const halfDiag = Math.hypot(
    Math.max(centerX, stageWidth - centerX),
    Math.max(centerY, stageHeight - centerY),
  );
  const sigmaEnd = (halfDiag + 24) / (EYE_R * px);

  const lobeX = new Float32Array(3);
  const lobeY = new Float32Array(3);
  for (let k = 0; k < 3; k += 1) {
    lobeX[k] = MARK_C + Math.cos(PETAL_ANGLES[k]) * LOBE_ORBIT;
    lobeY[k] = MARK_C + Math.sin(PETAL_ANGLES[k]) * LOBE_ORBIT;
  }

  // --- Sample grains from the rendered statement -----------------------------
  const rng = createRng(PRNG_SEED);
  const desired = compact ? 1050 : 1500;
  const stride = Math.max(1, Math.sqrt(solid / desired));
  const sources: Array<{ x: number; y: number }> = [];
  for (let fy = 0; fy < pxH; fy += stride) {
    for (let fx = 0; fx < pxW; fx += stride) {
      const ix = Math.min(pxW - 1, Math.round(fx));
      const iy = Math.min(pxH - 1, Math.round(fy));
      if (data[(iy * pxW + ix) * 4 + 3] < 110) continue;
      const jitter = 0.3 * stride;
      sources.push({
        x: boxLeft + (fx + 0.5 + (rng() - 0.5) * jitter) / scale,
        y: boxTop + (fy + 0.5 + (rng() - 0.5) * jitter) / scale,
      });
    }
  }
  const count = sources.length - (sources.length % 3);
  if (count < 90) return null;

  const strideCss = stride / scale;
  const grain = Math.max(0.5, strideCss * 0.56);
  const eraseR = strideCss * 0.95;

  // Left / middle / right thirds feed the left / top / bottom-right bodies.
  const ranked = sources
    .slice(0, count)
    .map((s) => ({ s, rank: s.x + (rng() - 0.5) * inkHalfWidth * 0.3 }))
    .sort((a, b) => a.rank - b.rank)
    .map((e) => e.s);

  const sx = new Float32Array(count);
  const sy = new Float32Array(count);
  const wake = new Float32Array(count);
  const arrive = new Float32Array(count);
  const invFlight = new Float32Array(count);
  const petal = new Uint8Array(count);
  const bucket = new Uint8Array(count);
  const ox = new Float32Array(count);
  const oy = new Float32Array(count);
  const curl = new Float32Array(count);
  const lx = new Float32Array(count);
  const ly = new Float32Array(count);
  const perPetal = new Int32Array(3);

  const third = count / 3;
  const wells = [0, 1, 2].map((k) => ({
    x: centerX + Math.cos(PETAL_ANGLES[k]) * r0,
    y: centerY + Math.sin(PETAL_ANGLES[k]) * r0,
  }));
  // Normalize distance per body so all three erosion fronts start together.
  const minDist = [Infinity, Infinity, Infinity];
  const maxDist = [1, 1, 1];
  for (let i = 0; i < count; i += 1) {
    const k = Math.min(2, Math.floor(i / third));
    const d = Math.hypot(ranked[i].x - wells[k].x, ranked[i].y - wells[k].y);
    if (d < minDist[k]) minDist[k] = d;
    if (d > maxDist[k]) maxDist[k] = d;
  }

  const wakeSpan = INTRO_T.wakeEnd - INTRO_T.crumbleStart;
  for (let i = 0; i < count; i += 1) {
    const k = Math.min(2, Math.floor(i / third));
    const src = ranked[i];
    const d = clamp01(
      (Math.hypot(src.x - wells[k].x, src.y - wells[k].y) - minDist[k]) /
        Math.max(1, maxDist[k] - minDist[k]),
    );
    petal[i] = k;
    perPetal[k] += 1;
    sx[i] = src.x;
    sy[i] = src.y;
    // Grains nearest each well loosen first: the sentence erodes from three
    // fronts at once instead of a mechanical wipe.
    const w =
      INTRO_T.crumbleStart +
      clamp01(d * 0.9 + rng() * 0.1) * wakeSpan * 0.94 +
      rng() * 26;
    // Free-fall time grows with sqrt(distance).
    const flight = 280 + 200 * Math.sqrt(d) + rng() * 70;
    wake[i] = w;
    arrive[i] = w + flight;
    invFlight[i] = 1 / flight;
    const r = Math.sqrt(rng()) * 0.62;
    const a = rng() * TWO_PI;
    ox[i] = Math.cos(a) * r;
    oy[i] = Math.sin(a) * r;
    curl[i] = lerp(0.3, 0.55, rng());
    const la = rng() * TWO_PI;
    const lm = lerp(1.2, 4.2, rng());
    lx[i] = Math.cos(la) * lm;
    ly[i] = Math.sin(la) * lm;
    const roll = rng();
    bucket[i] = roll < 0.14 ? 0 : roll < 0.62 ? 1 : 2;
  }

  const paths = PETAL_KEYS.map((key) => new Path2D(COEXIST_MARK_PATHS[key]));

  const scene: IntroScene = {
    key,
    width: stageWidth,
    height: stageHeight,
    cx: centerX,
    cy: centerY,
    dpr,
    px,
    r0,
    rf,
    sigmaEnd,
    phi: new Float32Array(1),
    text: {
      canvas: textCanvas,
      erode,
      left: boxLeft,
      top: boxTop,
      width: boxWidth,
      height: boxHeight,
      scale,
    },
    count,
    sx,
    sy,
    wake,
    arrive,
    invFlight,
    petal,
    bucket,
    ox,
    oy,
    curl,
    lx,
    ly,
    grain,
    eraseR,
    perPetal,
    arrived: new Int32Array(3),
    paths,
    lobeX,
    lobeY,
    veilCleared: false,
  };
  scene.phi = buildPhiTable(scene);
  return scene;
}

// --- Rendering ---------------------------------------------------------------

const BUCKETS = [
  { alpha: 0.46, width: 1.5 },
  { alpha: 0.9, width: 2 },
  { alpha: 1, width: 2.35 },
] as const;

function ensureCanvasSize(canvas: HTMLCanvasElement, scene: IntroScene) {
  const w = Math.max(1, Math.round(scene.width * scene.dpr));
  const h = Math.max(1, Math.round(scene.height * scene.dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    scene.veilCleared = false;
  }
}

export function renderIntroScene(
  canvas: HTMLCanvasElement,
  scene: IntroScene,
  ms: number,
): void {
  const ctx = canvas.getContext('2d') as Canvas2D | null;
  if (!ctx) return;
  ensureCanvasSize(canvas, scene);
  const { dpr, width, height } = scene;

  if (ms >= INTRO_T.zoomEnd) {
    if (!scene.veilCleared) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      scene.veilCleared = true;
    }
    return;
  }
  scene.veilCleared = false;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  if (ms < INTRO_T.crumbleStart) return;
  if (ms < INTRO_T.lock) {
    drawFormation(ctx, scene, ms);
  } else {
    drawAperture(ctx, scene, ms);
  }
}

function drawErodedText(ctx: Canvas2D, scene: IntroScene, ms: number) {
  const textAlpha =
    1 - smootherstep(remap(ms, INTRO_T.wakeEnd - 60, INTRO_T.wakeEnd + 200));
  if (textAlpha <= 0.003) return;
  const { text } = scene;
  const ectx = text.erode.getContext('2d');
  if (!ectx) return;
  ectx.setTransform(1, 0, 0, 1, 0, 0);
  ectx.globalCompositeOperation = 'copy';
  ectx.drawImage(text.canvas, 0, 0);
  ectx.globalCompositeOperation = 'destination-out';
  ectx.setTransform(
    text.scale,
    0,
    0,
    text.scale,
    -text.left * text.scale,
    -text.top * text.scale,
  );
  ectx.beginPath();
  const r = scene.eraseR;
  for (let i = 0; i < scene.count; i += 1) {
    if (ms < scene.wake[i]) continue;
    ectx.moveTo(scene.sx[i] + r, scene.sy[i]);
    ectx.arc(scene.sx[i], scene.sy[i], r, 0, TWO_PI);
  }
  ectx.fill();
  ectx.globalCompositeOperation = 'source-over';

  ctx.globalAlpha = textAlpha;
  ctx.drawImage(text.erode, text.left, text.top, text.width, text.height);
  ctx.globalAlpha = 1;
}

function drawFormation(ctx: Canvas2D, scene: IntroScene, ms: number) {
  drawErodedText(ctx, scene, ms);

  const { count, arrived, perPetal } = scene;
  arrived[0] = 0;
  arrived[1] = 0;
  arrived[2] = 0;
  for (let i = 0; i < count; i += 1) {
    if (ms >= scene.arrive[i]) arrived[scene.petal[i]] += 1;
  }
  const mass = [0, 1, 2].map((k) =>
    perPetal[k] > 0 ? Math.sqrt(arrived[k] / perPetal[k]) : 0,
  );

  const R = radiusAt(scene, ms);
  const phi = phiAt(scene, ms);
  const prevMs = ms - STREAK_MS;
  const Rp = radiusAt(scene, prevMs);
  const phip = phiAt(scene, prevMs);
  const bx = new Float32Array(3);
  const by = new Float32Array(3);
  const bpx = new Float32Array(3);
  const bpy = new Float32Array(3);
  for (let k = 0; k < 3; k += 1) {
    const a = PETAL_ANGLES[k] + phi;
    const ap = PETAL_ANGLES[k] + phip;
    bx[k] = scene.cx + Math.cos(a) * R;
    by[k] = scene.cy + Math.sin(a) * R;
    bpx[k] = scene.cx + Math.cos(ap) * Rp;
    bpy[k] = scene.cy + Math.sin(ap) * Rp;
  }

  // Comet tails: angular extent tracks spin speed, then grows to the full
  // tomoe tail as the orbit locks.
  const omega = Math.abs(omegaAt(scene.r0, scene.rf, R, 1, ms));
  const tailU = smootherstep(remap(ms, INTRO_T.tailStart, INTRO_T.lock));
  const gMotion = Math.min(55, Math.max(12, (omega / DEG) * 0.2)) * DEG;
  const softness = lerp(34, 2, tailU) * DEG;
  const gamma = lerp(gMotion, 72 * DEG + softness, tailU);

  for (let k = 0; k < 3; k += 1) {
    const s = mass[k];
    if (s <= 0.002) continue;
    drawBody(ctx, scene, k, bx[k], by[k], phi, s, gamma, softness);
  }

  // In-flight grains as short round streaks (motion blur), batched by ink.
  ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#000000';
  const headPx = LOBE_R * scene.px;
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);

  for (let b = 0; b < BUCKETS.length; b += 1) {
    ctx.beginPath();
    let any = false;
    for (let i = 0; i < count; i += 1) {
      if (scene.bucket[i] !== b) continue;
      if (ms < scene.wake[i] || ms >= scene.arrive[i]) continue;
      const k = scene.petal[i];
      const u = (ms - scene.wake[i]) * scene.invFlight[i];
      const up = Math.max(0, u - STREAK_MS * scene.invFlight[i]);
      const reach = headPx * mass[k] * 0.8;
      const offX = (scene.ox[i] * cosP - scene.oy[i] * sinP) * reach;
      const offY = (scene.ox[i] * sinP + scene.oy[i] * cosP) * reach;
      const x1 = grainX(scene, i, u, bx[k] + offX, by[k] + offY, true);
      const y1 = grainX(scene, i, u, bx[k] + offX, by[k] + offY, false);
      const x0 = grainX(scene, i, up, bpx[k] + offX, bpy[k] + offY, true);
      const y0 = grainX(scene, i, up, bpx[k] + offX, bpy[k] + offY, false);
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1 + 0.01, y1);
      any = true;
    }
    if (!any) continue;
    ctx.globalAlpha = BUCKETS[b].alpha;
    ctx.lineWidth = scene.grain * BUCKETS[b].width;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Gravitational infall from rest with a counter-clockwise curl. */
function grainX(
  scene: IntroScene,
  i: number,
  u: number,
  tx: number,
  ty: number,
  wantX: boolean,
): number {
  const sx = scene.sx[i];
  const sy = scene.sy[i];
  const dx = tx - sx;
  const dy = ty - sy;
  // Gentle departure from rest, arriving with momentum (no hovering cloud).
  const e = u * u * (2 - u);
  const sinU = Math.sin(Math.PI * u);
  const bend = scene.curl[i] * sinU * (1 - u * 0.35);
  const loosen = sinU * (1 - u) * (1 - u);
  if (wantX) {
    return sx + dx * e + dy * bend + scene.lx[i] * loosen;
  }
  return sy + dy * e - dx * bend + scene.ly[i] * loosen;
}

function drawBody(
  ctx: Canvas2D,
  scene: IntroScene,
  k: number,
  bx: number,
  by: number,
  phi: number,
  s: number,
  gamma: number,
  softness: number,
) {
  const { dpr, px } = scene;
  const lxk = scene.lobeX[k];
  const lyk = scene.lobeY[k];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(bx, by);
  ctx.rotate(phi);
  ctx.scale(px * s, px * s);
  ctx.translate(-lxk, -lyk);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(lxk, lyk, LOBE_R * 0.985, 0, TWO_PI);
  ctx.fill();

  const theta = PETAL_ANGLES[k];
  const start = theta - Math.PI;
  const f2 = Math.min(1, (Math.PI + gamma) / TWO_PI);
  const f1 = Math.max(
    0,
    Math.min(f2 - 0.001, (Math.PI + gamma - softness) / TWO_PI),
  );

  if (typeof ctx.createConicGradient === 'function') {
    const g = ctx.createConicGradient(start, MARK_C, MARK_C);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(f1, 'rgba(0,0,0,1)');
    g.addColorStop(f2, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fill(scene.paths[k]);
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(MARK_C, MARK_C);
    ctx.arc(MARK_C, MARK_C, MARK_VB, start, theta + gamma - softness * 0.5);
    ctx.closePath();
    ctx.clip();
    ctx.fill(scene.paths[k]);
    ctx.restore();
  }
  ctx.fillStyle = '#000000';
}

function drawAperture(ctx: Canvas2D, scene: IntroScene, ms: number) {
  const sigma = sigmaAt(scene, ms);
  const phi = phiAt(scene, ms);
  const eyeU = easeEye(remap(ms, INTRO_T.lock, INTRO_T.eyeEnd));
  const logS = Math.log(sigma);
  const fade = smootherstep(remap(logS, Math.log(1.3), Math.log(5.5)));
  const ink = 1 - fade;
  const { dpr, px } = scene;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(scene.cx, scene.cy);
  ctx.rotate(phi);
  ctx.scale(px * sigma, px * sigma);
  ctx.translate(-MARK_C, -MARK_C);

  // Cut the window (pupil + petals) out of the white veil.
  ctx.globalCompositeOperation = 'destination-out';
  if (eyeU > 0.001) {
    ctx.beginPath();
    ctx.arc(MARK_C, MARK_C, EYE_R * eyeU, 0, TWO_PI);
    ctx.fill();
  }
  if (ink < 1) {
    for (let k = 0; k < 3; k += 1) ctx.fill(scene.paths[k]);
  }
  ctx.globalCompositeOperation = 'source-over';

  if (ink > 0.002) {
    ctx.globalAlpha = ink;
    ctx.fillStyle = '#000000';
    for (let k = 0; k < 3; k += 1) ctx.fill(scene.paths[k]);
    ctx.globalAlpha = 1;
  }
}
