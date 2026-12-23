import {
  COEXIST_MARK_GEOMETRY,
  COEXIST_MARK_PATHS,
} from '@/components/ui/coexist-mark';

/**
 * Private deterministic scene engine for `CoexistIntro`.
 *
 * Momentum-coupled pure-white geometric sequence (zero dead stops, zero noisy
 * particles):
 *  1. The opening statement blooms in crisp ink and rests briefly.
 *  2. Wings-inward convergence draws the sentence into a single black dot at
 *     the 12 o'clock top of a spacious invisible circle; before the dot even
 *     stops nucleating, it launches smoothly clockwise.
 *  3. The clockwise black arc directly embodies homepage media load & decode
 *     progress (no gray track), closing onto 12 o'clock with live momentum.
 *  4. That closing momentum carries straight into inward contraction and solid
 *     black disc compression (0.935× anticipation squeeze).
 *  5. Without pausing, the disc rebounds elastically while spinning up, three
 *     120° white spiral channels cleave outward from the center, and the
 *     central pupil overlaps early into the logarithmic lens aperture reveal
 *     before the petals dock into the header.
 */

const {
  size: MARK_VB,
  center: MARK_C,
  innerRadius: EYE_R,
} = COEXIST_MARK_GEOMETRY;

const PETAL_KEYS = ['left', 'top', 'bottom'] as const;
const TWO_PI = Math.PI * 2;
const TOP_ANGLE = -Math.PI * 0.5;
const DEG = Math.PI / 180;

export const INTRO_T = {
  duration: 3760,
  textInStart: 60,
  charDuration: 460,
  charSpan: 420,
  convergeStart: 1000,
  convergeStagger: 65,
  convergeCharDuration: 310,
  dotAppearStart: 1180,
  dotFull: 1360,
  ringStart: 1300,
  ringEnd: 2080,
  fillStart: 2080,
  fillEnd: 2350,
  splitStart: 2350,
  splitEnd: 2660,
  reboundEnd: 2610,
  eyeStart: 2510,
  eyeEnd: 2820,
  zoomStart: 2490,
  zoomEnd: 3620,
  reveal: 2640,
  dockStart: 3280,
  navStart: 3400,
  navEnd: 3740,
} as const;

/** Spacious progress ring radius relative to the final mark radius. */
export const INTRO_RING_RADIUS_RATIO = 1.56;
/** Subtle inward anticipation squeeze at the solid-disc compression apex. */
const COMPRESS_SCALE = 0.935;

/** Angular velocity (rad/s) reached as the three channels finish cleaving. */
const OMEGA_LOCK = 156 * DEG;
/** Friction time constant applied to the rigid mark's spin after splitEnd. */
const SPIN_DECAY_MS = 460;
const PHI_STEP_MS = 2;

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

/**
 * Clockwise sweep with gentle non-zero launch & confident non-zero close
 * momentum (dy/dx ≈ 0.22 at t=0, ≈ 0.45 at t=1) so closing flows straight
 * into inward contraction without stalling.
 */
export const easeRingSweep = makeCubicBezier(0.36, 0.08, 0.78, 0.9);
/** Crisp top-dot nucleation overlapping into the start of the clockwise arc. */
const easeDotAppear = makeCubicBezier(0.2, 1, 0.34, 1);
/** Inward ring contraction with live entry velocity, settling cleanly at compression apex. */
const easeFillOuter = makeCubicBezier(0.22, 0.14, 0.26, 1);
/** Inner void closes slightly ahead so a solid disc forms just before compression apex. */
const easeFillInner = makeCubicBezier(0.18, 0.24, 0.22, 1);
/** Elastic release from 0.935× squeeze back to 1.0× as the channels cleave open. */
const easeRebound = makeCubicBezier(0.16, 1, 0.3, 1);
/** Central pupil & three spiral white channels cleaving smoothly outward. */
const easeSplit = makeCubicBezier(0.26, 0.85, 0.32, 1);
/** Aperture bloom in log-scale space, overlapping the end of elastic rebound. */
const easeZoom = makeCubicBezier(0.54, 0, 0.28, 1);
const easeEye = makeCubicBezier(0.22, 1, 0.36, 1);

export type IntroScene = {
  key: string;
  width: number;
  height: number;
  cx: number;
  cy: number;
  dpr: number;
  /** CSS px per mark viewBox unit at the resting mark size. */
  px: number;
  markRadius: number;
  ringRadius: number;
  strokeWidth: number;
  dotRadius: number;
  sigmaEnd: number;
  phi: Float32Array;
  paths: Path2D[];
  veilCleared: boolean;
};

export type BuildIntroSceneOptions = {
  key: string;
  stageWidth: number;
  stageHeight: number;
  centerX: number;
  centerY: number;
  markDiameter: number;
  dpr: number;
};

export function sigmaAt(scene: IntroScene, ms: number): number {
  const u = remap(ms, INTRO_T.zoomStart, INTRO_T.zoomEnd);
  return Math.exp(Math.log(scene.sigmaEnd) * easeZoom(u));
}

function omegaAt(sigma: number, ms: number): number {
  if (ms <= INTRO_T.splitStart) return 0;
  if (ms < INTRO_T.splitEnd) {
    const ramp = smootherstep(remap(ms, INTRO_T.splitStart, INTRO_T.splitEnd));
    return ramp * OMEGA_LOCK;
  }
  return (
    (OMEGA_LOCK * Math.exp(-(ms - INTRO_T.splitEnd) / SPIN_DECAY_MS)) /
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
    const omega = omegaAt(sigmaAt(scene, mid), mid);
    // Counter-clockwise on screen (SVG y-down) => decreasing angle, matching
    // the trailing geometry of the three Coexist petals during aperture reveal.
    phi -= (omega * PHI_STEP_MS) / 1000;
    table[i] = phi;
  }
  return table;
}

export function buildIntroScene({
  key,
  stageWidth,
  stageHeight,
  centerX,
  centerY,
  markDiameter,
  dpr,
}: BuildIntroSceneOptions): IntroScene | null {
  if (
    typeof document === 'undefined' ||
    typeof Path2D === 'undefined' ||
    stageWidth < 40 ||
    stageHeight < 40
  ) {
    return null;
  }

  const px = markDiameter / MARK_VB;
  const markRadius = markDiameter * 0.5;
  const ringRadius = markRadius * INTRO_RING_RADIUS_RATIO;
  const strokeWidth = Math.max(2.6, Math.min(4.2, markRadius * 0.105));
  const dotRadius = strokeWidth * 0.72;

  const halfDiag = Math.hypot(
    Math.max(centerX, stageWidth - centerX),
    Math.max(centerY, stageHeight - centerY),
  );
  const sigmaEnd = (halfDiag + 24) / (EYE_R * px);
  const paths = PETAL_KEYS.map(
    (petalKey) => new Path2D(COEXIST_MARK_PATHS[petalKey]),
  );

  const scene: IntroScene = {
    key,
    width: stageWidth,
    height: stageHeight,
    cx: centerX,
    cy: centerY,
    dpr,
    px,
    markRadius,
    ringRadius,
    strokeWidth,
    dotRadius,
    sigmaEnd,
    phi: new Float32Array(1),
    paths,
    veilCleared: false,
  };
  scene.phi = buildPhiTable(scene);
  return scene;
}

// --- Rendering ---------------------------------------------------------------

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
  ringProgressOverride?: number,
): void {
  const ctx = canvas.getContext('2d');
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

  if (ms < INTRO_T.dotAppearStart) return;

  if (ms < INTRO_T.ringEnd) {
    const dotAppear = easeDotAppear(
      remap(ms, INTRO_T.dotAppearStart, INTRO_T.dotFull),
    );
    const progress =
      ms < INTRO_T.ringStart
        ? 0
        : ringProgressOverride !== undefined
          ? clamp01(ringProgressOverride)
          : easeRingSweep(remap(ms, INTRO_T.ringStart, INTRO_T.ringEnd));
    drawProgressArc(ctx, scene, progress, dotAppear);
    return;
  }

  if (ms < INTRO_T.fillEnd) {
    drawSolidFill(ctx, scene, ms);
    return;
  }

  drawSplitAndAperture(ctx, scene, ms);
}

function drawProgressArc(
  ctx: CanvasRenderingContext2D,
  scene: IntroScene,
  progress: number,
  dotAppear: number,
) {
  if (dotAppear <= 0.001) return;
  const { cx, cy, ringRadius, strokeWidth, dotRadius } = scene;
  const sweep = clamp01(progress) * TWO_PI;
  const endAngle = TOP_ANGLE + sweep;
  const alpha = smootherstep(clamp01(dotAppear * 1.45));

  ctx.globalAlpha = alpha;

  // Pure white canvas: draw only the advancing clockwise black arc (no gray track).
  if (sweep > 0.001) {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = strokeWidth * lerp(0.72, 1, dotAppear);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius, TOP_ANGLE, endAngle, false);
    ctx.stroke();
  }

  // Leading dot nucleates smoothly and tapers back into strokeWidth/2 before 360° close.
  const closeBlend = smootherstep(remap(progress, 0.86, 1));
  const headR = lerp(dotRadius, strokeWidth * 0.5, closeBlend) * dotAppear;
  const hx = cx + Math.cos(endAngle) * ringRadius;
  const hy = cy + Math.sin(endAngle) * ringRadius;

  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(hx, hy, headR, 0, TWO_PI);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSolidFill(
  ctx: CanvasRenderingContext2D,
  scene: IntroScene,
  ms: number,
) {
  const outerU = easeFillOuter(remap(ms, INTRO_T.fillStart, INTRO_T.fillEnd));
  // Inner void closes slightly ahead (~40ms early) so a solid disc is formed
  // before the subtle 0.935× anticipation compression reaches its apex.
  const innerU = easeFillInner(
    remap(ms, INTRO_T.fillStart, INTRO_T.fillEnd - 40),
  );
  const outerStart = scene.ringRadius + scene.strokeWidth * 0.5;
  const innerStart = Math.max(0, scene.ringRadius - scene.strokeWidth * 0.5);
  const outerR = lerp(outerStart, scene.markRadius * COMPRESS_SCALE, outerU);
  const innerR = lerp(innerStart, 0, innerU);

  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(scene.cx, scene.cy, outerR, 0, TWO_PI);
  if (innerR > 0.25) {
    ctx.moveTo(scene.cx + innerR, scene.cy);
    ctx.arc(scene.cx, scene.cy, innerR, 0, TWO_PI);
    ctx.fill('evenodd');
  } else {
    ctx.fill();
  }
}

/**
 * Unified rebound + channel cleave + lens aperture renderer so elastic
 * release, three white spiral channels, and pupil dilation overlap seamlessly
 * with zero velocity drops.
 */
function drawSplitAndAperture(
  ctx: CanvasRenderingContext2D,
  scene: IntroScene,
  ms: number,
) {
  const reboundU = easeRebound(
    remap(ms, INTRO_T.splitStart, INTRO_T.reboundEnd),
  );
  const reboundScale = lerp(COMPRESS_SCALE, 1, reboundU);
  const sigma = sigmaAt(scene, ms);
  const effectiveScale = reboundScale * sigma;

  const cutU = easeSplit(remap(ms, INTRO_T.splitStart, INTRO_T.splitEnd));
  const cutR = lerp(0, MARK_C * 1.04, cutU);
  const phi = phiAt(scene, ms);
  const eyeU = easeEye(remap(ms, INTRO_T.eyeStart, INTRO_T.eyeEnd));

  const logS = Math.log(Math.max(1, sigma));
  const fade = smootherstep(remap(logS, Math.log(1.3), Math.log(5.5)));
  const ink = 1 - fade;
  const { dpr, px } = scene;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(scene.cx, scene.cy);
  ctx.rotate(phi);
  ctx.scale(px * effectiveScale, px * effectiveScale);
  ctx.translate(-MARK_C, -MARK_C);

  // 1. Cut transparent window (central pupil, then petals as aperture blooms)
  //    directly out of the white veil so real homepage imagery emerges smoothly.
  if (eyeU > 0.001 || ink < 1) {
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
  }

  // 2. Draw solid outer un-cleaved annulus (while splitting) + exact Coexist petals.
  if (ink > 0.002) {
    ctx.globalAlpha = ink;
    ctx.fillStyle = '#000000';

    if (cutR < MARK_C) {
      const innerEdge = Math.max(0, cutR - 0.35);
      ctx.beginPath();
      ctx.arc(MARK_C, MARK_C, MARK_C, 0, TWO_PI);
      if (innerEdge > 0.05) {
        ctx.moveTo(MARK_C + innerEdge, MARK_C);
        ctx.arc(MARK_C, MARK_C, innerEdge, 0, TWO_PI);
        ctx.fill('evenodd');
      } else {
        ctx.fill();
      }
      if (cutR > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(MARK_C, MARK_C, cutR, 0, TWO_PI);
        ctx.clip();
        for (let k = 0; k < 3; k += 1) {
          ctx.fill(scene.paths[k]);
        }
        ctx.restore();
      }
    } else {
      for (let k = 0; k < 3; k += 1) {
        ctx.fill(scene.paths[k]);
      }
    }

    ctx.globalAlpha = 1;
  }
}
