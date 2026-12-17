'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  COEXIST_MARK_GEOMETRY,
  COEXIST_MARK_PATHS,
} from '@/components/ui/coexist-mark';
import { EASE_IN_OUT, EASE_OUT } from '@/lib/ease';
import { cn } from '@/lib/utils';
import './coexist-intro.css';

export const COEXIST_INTRO_DURATION_MS = 1900;

/** Normalized progress when the aperture window opens enough to reveal the page. */
export const COEXIST_INTRO_REVEAL_PROGRESS = 1560 / COEXIST_INTRO_DURATION_MS;

export const COEXIST_INTRO_PHASES = [
  { id: 'genesis', start: 0, end: 380, en: 'Genesis', zh: '凝结' },
  { id: 'division', start: 380, end: 1040, en: 'Division', zh: '旋切' },
  { id: 'hold', start: 1040, end: 1260, en: 'Hold', zh: '定格' },
  { id: 'aperture', start: 1260, end: 1900, en: 'Aperture', zh: '推镜' },
] as const;

const {
  center: CENTER,
  radius: RADIUS,
  innerRadius: INNER_RADIUS,
} = COEXIST_MARK_GEOMETRY;

const SQRT3 = Math.sqrt(3);
const RAY_ANGLE = -Math.PI / 6;
const SEG_LEN = COEXIST_MARK_GEOMETRY.lobeOrbit / 2;
const MID_X = Math.cos(RAY_ANGLE) * SEG_LEN;
const MID_Y = Math.sin(RAY_ANGLE) * SEG_LEN;
const ARC_CX = (COEXIST_MARK_GEOMETRY.lobeOrbit * SQRT3) / 2;
const ARC_CY = COEXIST_MARK_GEOMETRY.lobeOrbit / 2;
const ARC_R = COEXIST_MARK_GEOMETRY.channelArcRadius;
const ARC_START = (-120 * Math.PI) / 180;
const ARC_END = (42 * Math.PI) / 180;
const ARC_LEN = ARC_R * (ARC_END - ARC_START);
const CHANNEL_LEN = SEG_LEN + ARC_LEN;
const MAX_PETAL_SPREAD = 10;

const DEG = Math.PI / 180;

const PETAL_VECTORS = COEXIST_MARK_GEOMETRY.petalAngles.map((angle) => ({
  x: Math.cos(angle),
  y: Math.sin(angle),
}));

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function remap(value: number, inMin: number, inMax: number): number {
  return clamp01((value - inMin) / (inMax - inMin));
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
    for (let i = 0; i < 16; i += 1) {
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

const easeOutExpo = makeCubicBezier(...EASE_OUT);
const easeInOutExpo = makeCubicBezier(...EASE_IN_OUT);
const easeBlade = makeCubicBezier(0.65, 0, 0.35, 1);
const easeOpen = makeCubicBezier(0.76, 0, 0.24, 1);
const easeRotate = makeCubicBezier(0.22, 1, 0.36, 1);
const easeAntic = makeCubicBezier(0.4, 0, 0.2, 1);
const easeZoom = makeCubicBezier(0.55, 0, 0.78, 0.25);

function traceChannel(ctx: CanvasRenderingContext2D, fraction: number) {
  const length = clamp01(fraction) * CHANNEL_LEN;
  if (length <= 0.001) return;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  if (length <= SEG_LEN) {
    ctx.lineTo(Math.cos(RAY_ANGLE) * length, Math.sin(RAY_ANGLE) * length);
    return;
  }
  ctx.lineTo(MID_X, MID_Y);
  const arcFraction = (length - SEG_LEN) / ARC_LEN;
  ctx.arc(
    ARC_CX,
    ARC_CY,
    ARC_R,
    ARC_START,
    ARC_START + (ARC_END - ARC_START) * arcFraction,
    false,
  );
}

export function getCoexistIntroPhase(progress: number) {
  const ms = clamp01(progress) * COEXIST_INTRO_DURATION_MS;
  return (
    COEXIST_INTRO_PHASES.find((phase) => ms <= phase.end) ??
    COEXIST_INTRO_PHASES[COEXIST_INTRO_PHASES.length - 1]
  );
}

export type CoexistIntroProps = {
  /** 'fullscreen' fixes across the viewport; 'contained' fills a positioned parent. */
  mode?: 'fullscreen' | 'contained';
  active?: boolean;
  /** Increment to restart playback from the beginning. */
  replayKey?: number;
  /** Playback speed multiplier (e.g. 0.5 for slow-motion inspection). */
  speed?: number;
  /** When set (0..1), pauses autoplay and renders that exact frame. */
  progress?: number | null;
  /** Base rendered diameter of the mark in CSS pixels. */
  markSize?: number;
  allowSkip?: boolean;
  skipLabel?: string;
  respectReducedMotion?: boolean;
  onProgress?: (progress: number) => void;
  onReveal?: () => void;
  onComplete?: () => void;
  className?: string;
};

export function CoexistIntro({
  mode = 'fullscreen',
  active = true,
  replayKey = 0,
  speed = 1,
  progress = null,
  markSize,
  allowSkip = true,
  skipLabel = 'Skip intro animation',
  respectReducedMotion = true,
  onProgress,
  onReveal,
  onComplete,
  className,
}: CoexistIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathsRef = useRef<readonly [Path2D, Path2D, Path2D] | null>(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const progressRef = useRef(0);
  const speedRef = useRef(speed);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const callbacksRef = useRef({ onProgress, onReveal, onComplete });

  useEffect(() => {
    speedRef.current = speed > 0 ? speed : 1;
  }, [speed]);

  useEffect(() => {
    callbacksRef.current = { onProgress, onReveal, onComplete };
  }, [onProgress, onReveal, onComplete]);

  const drawFrame = useCallback(
    (normalized: number) => {
      const canvas = canvasRef.current;
      const backdrop = backdropRef.current;
      if (!canvas || !backdrop) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (!pathsRef.current && typeof Path2D !== 'undefined') {
        pathsRef.current = [
          new Path2D(COEXIST_MARK_PATHS.left),
          new Path2D(COEXIST_MARK_PATHS.top),
          new Path2D(COEXIST_MARK_PATHS.bottom),
        ];
      }
      const petals = pathsRef.current;
      if (!petals) return;

      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) return;

      const p = clamp01(normalized);
      const ms = p * COEXIST_INTRO_DURATION_MS;
      progressRef.current = p;

      const minDim = Math.min(width, height);
      const baseDiameter =
        markSize ??
        (mode === 'contained'
          ? Math.max(56, Math.min(92, minDim * 0.26))
          : Math.max(84, Math.min(116, minDim * 0.135)));
      const baseScale = baseDiameter / COEXIST_MARK_GEOMETRY.size;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Default opaque pure-white gallery backdrop
      backdrop.style.background = '#ffffff';
      backdrop.style.opacity = '1';

      const drawPetals = (spread: number) => {
        ctx.fillStyle = '#000000';
        for (let i = 0; i < 3; i += 1) {
          const vec = PETAL_VECTORS[i];
          ctx.save();
          if (spread !== 0) {
            ctx.translate(vec.x * spread, vec.y * spread);
          }
          ctx.translate(-CENTER, -CENTER);
          ctx.fill(petals[i]);
          ctx.restore();
        }
      };

      // Phase 1: Genesis (0 -> 380ms) — solid black circle settles in the void
      if (ms < 380) {
        const u = remap(ms, 0, 300);
        const discScale = easeOutExpo(u);
        if (discScale > 0.001) {
          ctx.save();
          ctx.translate(width * 0.5, height * 0.5);
          ctx.scale(baseScale * discScale, baseScale * discScale);
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(0, 0, RADIUS, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      // Phase 2: Division (380 -> 1040ms) — three native geometric arcs carve the disc
      if (ms < 1040) {
        const divU = remap(ms, 380, 1040);
        const bladeU = remap(ms, 380, 740);
        const openU = remap(ms, 560, 1040);

        const rotation = lerp(-72 * DEG, 0, easeRotate(divU));
        const bladeLen = easeBlade(bladeU);
        const tipAppear = clamp01(remap(ms, 380, 440));
        const bladeWidth = lerp(
          lerp(0, 1.35, easeOutExpo(tipAppear)),
          2.25,
          bladeLen,
        );
        const openEased = easeOpen(openU);
        const cutWidth = lerp(bladeWidth, 9.6, openEased);
        const centerCutR = lerp(bladeWidth * 0.5, 10.2, openEased);

        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.rotate(rotation);
        ctx.scale(baseScale, baseScale);

        const fullyCarved = bladeLen >= 0.999 && cutWidth >= 9.4;
        if (!fullyCarved) {
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(0, 0, RADIUS, 0, Math.PI * 2);
          ctx.fill();

          if (cutWidth > 0.02 && bladeLen > 0.001) {
            ctx.save();
            ctx.globalCompositeOperation = 'destination-out';
            ctx.lineWidth = cutWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#000000';

            for (let k = 0; k < 3; k += 1) {
              ctx.save();
              ctx.rotate((k * 2 * Math.PI) / 3);
              traceChannel(ctx, bladeLen);
              ctx.stroke();
              ctx.restore();
            }

            if (centerCutR > 0.05) {
              ctx.beginPath();
              ctx.arc(0, 0, centerCutR, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        // Lossless original mark always guards the final boundary
        ctx.globalCompositeOperation = 'source-over';
        drawPetals(0);
        ctx.restore();
        return;
      }

      // Phase 3: Hold (1040 -> 1260ms) — crisp silent beat
      if (ms < 1260) {
        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.scale(baseScale, baseScale);
        drawPetals(0);
        ctx.restore();
        return;
      }

      // Phase 4: Aperture Zoom (1260 -> 1900ms) — fly through the central white void
      let zoomScale = 1;
      let rotation = 0;
      let spread = 0;

      if (ms < 1340) {
        // Subtle mechanical shutter anticipation
        const aU = easeAntic(remap(ms, 1260, 1340));
        zoomScale = lerp(1, 0.968, aU);
        rotation = lerp(0, -3.5 * DEG, aU);
      } else {
        const zU = remap(ms, 1340, COEXIST_INTRO_DURATION_MS);
        const halfDiag = Math.hypot(width * 0.5, height * 0.5);
        const clearedInner = INNER_RADIUS + MAX_PETAL_SPREAD;
        const maxScale = Math.max(
          16,
          (halfDiag * 1.15) / (baseScale * clearedInner),
        );

        // Logarithmic scale interpolation gives perceptually smooth camera acceleration
        const zEased = easeZoom(zU);
        zoomScale = 0.968 * Math.pow(maxScale / 0.968, zEased);
        rotation = lerp(-3.5 * DEG, 46 * DEG, easeInOutExpo(zU));
        spread = MAX_PETAL_SPREAD * Math.pow(zU, 2.4);

        const holeR = (INNER_RADIUS + spread) * baseScale * zoomScale;
        if (zU > 0.08) {
          const innerStop = Math.max(0, holeR * 0.62);
          const outerStop = Math.max(innerStop + 1, holeR * 1.18);
          backdrop.style.background = `radial-gradient(circle at center, rgba(255,255,255,0) ${innerStop.toFixed(1)}px, rgba(255,255,255,1) ${outerStop.toFixed(1)}px)`;
        }
        if (zU > 0.62) {
          const fadeU = remap(zU, 0.62, 0.9);
          backdrop.style.opacity = String(1 - fadeU * fadeU);
        }
      }

      if (p < 0.999) {
        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.rotate(rotation);
        ctx.scale(baseScale * zoomScale, baseScale * zoomScale);
        drawPetals(spread);
        ctx.restore();
      }
    },
    [markSize, mode],
  );

  // Sync canvas resolution with host size
  useEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const width = rect.width;
      const height = rect.height;
      sizeRef.current = { width, height, dpr };
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      drawFrame(progressRef.current);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    return () => observer.disconnect();
  }, [active, drawFrame]);

  // Lock page scroll while fullscreen intro is active
  useEffect(() => {
    if (!active || mode !== 'fullscreen') return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [active, mode]);

  const finishImmediately = useCallback(() => {
    if (completedRef.current) return;
    if (!revealedRef.current) {
      revealedRef.current = true;
      callbacksRef.current.onReveal?.();
    }
    completedRef.current = true;
    progressRef.current = 1;
    drawFrame(1);
    callbacksRef.current.onProgress?.(1);
    callbacksRef.current.onComplete?.();
  }, [drawFrame]);

  // Controlled frame scrubbing
  useEffect(() => {
    if (!active || progress === null || progress === undefined) return;
    const clamped = clamp01(progress);
    revealedRef.current = clamped >= COEXIST_INTRO_REVEAL_PROGRESS;
    completedRef.current = clamped >= 1;
    drawFrame(clamped);
  }, [active, progress, drawFrame]);

  // Autonomous playback loop
  useEffect(() => {
    if (!active || (progress !== null && progress !== undefined)) return;

    if (
      respectReducedMotion &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      finishImmediately();
      return;
    }

    revealedRef.current = false;
    completedRef.current = false;
    let elapsedMs = 0;
    let lastTs: number | null = null;
    let rafId = 0;

    drawFrame(0);
    callbacksRef.current.onProgress?.(0);

    const tick = (ts: number) => {
      if (lastTs === null) {
        lastTs = ts;
      }
      const dt = Math.min(ts - lastTs, 50) * speedRef.current;
      lastTs = ts;
      elapsedMs += dt;

      const p = clamp01(elapsedMs / COEXIST_INTRO_DURATION_MS);
      drawFrame(p);
      callbacksRef.current.onProgress?.(p);

      if (!revealedRef.current && p >= COEXIST_INTRO_REVEAL_PROGRESS) {
        revealedRef.current = true;
        callbacksRef.current.onReveal?.();
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!completedRef.current) {
        completedRef.current = true;
        callbacksRef.current.onComplete?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    active,
    replayKey,
    progress,
    respectReducedMotion,
    drawFrame,
    finishImmediately,
  ]);

  // Escape key skip in fullscreen mode
  useEffect(() => {
    if (
      !active ||
      mode !== 'fullscreen' ||
      !allowSkip ||
      (progress !== null && progress !== undefined)
    ) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finishImmediately();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, mode, allowSkip, progress, finishImmediately]);

  if (!active) return null;

  const canSkip = allowSkip && (progress === null || progress === undefined);

  return (
    <div
      ref={rootRef}
      className={cn(
        'coexist-intro',
        mode === 'contained' && 'coexist-intro--contained',
        !canSkip && 'coexist-intro--passive',
        className,
      )}
      onClick={canSkip ? finishImmediately : undefined}
      role="presentation"
    >
      <div
        ref={backdropRef}
        className="coexist-intro__backdrop"
        aria-hidden="true"
      />
      <canvas
        ref={canvasRef}
        className="coexist-intro__canvas"
        aria-hidden="true"
      />
      {canSkip ? (
        <button
          type="button"
          className="coexist-intro__skip"
          onClick={(event) => {
            event.stopPropagation();
            finishImmediately();
          }}
        >
          {skipLabel}
        </button>
      ) : null}
    </div>
  );
}
