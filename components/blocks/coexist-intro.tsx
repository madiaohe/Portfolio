'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  COEXIST_MARK_GEOMETRY,
  CoexistMark,
} from '@/components/ui/coexist-mark';
import { cn } from '@/lib/utils';
import {
  buildIntroParticleField,
  getConstellationPose,
  type IntroParticleField,
  renderIntroParticles,
} from './coexist-intro-particles';
import './coexist-intro.css';

export const COEXIST_INTRO_DURATION_MS = 3900;

/** Normalized progress when the white veil begins fading to unveil the page. */
export const COEXIST_INTRO_REVEAL_PROGRESS = 2960 / COEXIST_INTRO_DURATION_MS;

export const COEXIST_INTRO_PHASES = [
  { id: 'statement', start: 0, end: 860, en: 'Statement', zh: '宣言' },
  { id: 'dissolve', start: 860, end: 1260, en: 'Dissolve', zh: '散开' },
  { id: 'swirl', start: 1260, end: 2240, en: 'Droplets', zh: '凝滴' },
  { id: 'coalesce', start: 2240, end: 2960, en: 'Form', zh: '合形' },
  { id: 'dock', start: 2960, end: 3900, en: 'Dock', zh: '落位' },
] as const;

const BASE_MARK_PX = 60;
const TARGET_MARK_PX = 18;
const DEFAULT_COLLAPSED_W = 54;
const DEFAULT_EXPANDED_W = 115;
const DEFAULT_DOCK_HEIGHT = 54;
const DEFAULT_DOCK_BOTTOM = 24;
/** Two 120-degree symmetry turns so the mark lands identically oriented. */
const DROP_ROTATION_DEG = 240;

const PETAL_OFFSETS = {
  left: {
    x: Math.cos(COEXIST_MARK_GEOMETRY.petalAngles[0]),
    y: Math.sin(COEXIST_MARK_GEOMETRY.petalAngles[0]),
  },
  top: {
    x: Math.cos(COEXIST_MARK_GEOMETRY.petalAngles[1]),
    y: Math.sin(COEXIST_MARK_GEOMETRY.petalAngles[1]),
  },
  bottom: {
    x: Math.cos(COEXIST_MARK_GEOMETRY.petalAngles[2]),
    y: Math.sin(COEXIST_MARK_GEOMETRY.petalAngles[2]),
  },
} as const;

type DockMetrics = {
  stageWidth: number;
  stageHeight: number;
  startX: number;
  startY: number;
  startDiameter: number;
  targetX: number;
  targetY: number;
  targetDiameter: number;
  collapsedW: number;
  expandedW: number;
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

const easeSerene = makeCubicBezier(0.22, 1, 0.36, 1);
const easeDropY = makeCubicBezier(0.36, 0, 0.2, 1);
const easeDropX = makeCubicBezier(0.45, 0, 0.25, 1);
const easeRotate = makeCubicBezier(0.28, 0, 0.22, 1);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export function getCoexistIntroPhase(progress: number) {
  const ms = clamp01(progress) * COEXIST_INTRO_DURATION_MS;
  return (
    COEXIST_INTRO_PHASES.find((phase) => ms <= phase.end) ??
    COEXIST_INTRO_PHASES[COEXIST_INTRO_PHASES.length - 1]
  );
}

function PreviewLanguageIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="coexist-intro__preview-lang"
      aria-hidden="true"
    >
      <path
        d="M6.5 3v1.9M2.75 5h7.5M8.6 5c-.55 2.75-2.2 4.85-5.1 6.35M4.65 7.4c.9 1.5 2.35 2.8 4.1 3.8M11.65 17 14.5 9.35 17.35 17M12.65 14.6h3.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type CoexistIntroProps = {
  /** 'fullscreen' fixes across the viewport; 'contained' fills a positioned parent. */
  mode?: 'fullscreen' | 'contained';
  /** Render a self-contained mirror dock instead of driving SiteQuickActions. */
  previewDock?: boolean;
  active?: boolean;
  /** Increment to restart playback from the beginning. */
  replayKey?: number;
  /** Playback speed multiplier (e.g. 0.5 for slow-motion inspection). */
  speed?: number;
  /** When set (0..1), pauses autoplay and renders that exact frame. */
  progress?: number | null;
  /** Assembled diameter of the mark in CSS pixels before dropping. */
  markSize?: number;
  language?: 'zh' | 'en';
  statement?: string;
  allowSkip?: boolean;
  skipLabel?: string;
  closeLabel?: string;
  respectReducedMotion?: boolean;
  onProgress?: (progress: number) => void;
  onReveal?: () => void;
  onComplete?: () => void;
  onDismiss?: () => void;
  className?: string;
};

export function CoexistIntro({
  mode = 'fullscreen',
  previewDock = false,
  active = true,
  replayKey = 0,
  speed = 1,
  progress = null,
  markSize,
  language = 'zh',
  statement,
  allowSkip = true,
  skipLabel = 'Skip intro animation',
  closeLabel = 'Close preview',
  respectReducedMotion = true,
  onProgress,
  onReveal,
  onComplete,
  onDismiss,
  className,
}: CoexistIntroProps) {
  const flightRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markWrapRef = useRef<HTMLSpanElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const previewDockRef = useRef<HTMLDivElement>(null);
  const previewBrandRef = useRef<SVGSVGElement>(null);
  const previewSepRef = useRef<HTMLSpanElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const metricsRef = useRef<DockMetrics | null>(null);
  const fieldRef = useRef<IntroParticleField | null>(null);
  const lastSizeRef = useRef<{ width: number; height: number } | null>(null);
  const petalRefs = useRef<{
    left: SVGPathElement | null;
    top: SVGPathElement | null;
    bottom: SVGPathElement | null;
  } | null>(null);
  const progressRef = useRef(0);
  const speedRef = useRef(speed);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const callbacksRef = useRef({ onProgress, onReveal, onComplete, onDismiss });

  const usePreviewDock = mode === 'contained' || previewDock;
  const resolvedStatement =
    statement ??
    (language === 'zh' ? '为真实的世界设计' : 'Design for the Real World');

  useEffect(() => {
    speedRef.current = speed > 0 ? speed : 1;
  }, [speed]);

  useEffect(() => {
    callbacksRef.current = { onProgress, onReveal, onComplete, onDismiss };
  }, [onProgress, onReveal, onComplete, onDismiss]);

  const measureMetrics = useCallback((): DockMetrics => {
    const flight = flightRef.current;
    const flightRect = flight?.getBoundingClientRect();
    const width =
      flightRect && flightRect.width > 0
        ? flightRect.width
        : typeof window !== 'undefined'
          ? window.innerWidth
          : 1280;
    const height =
      flightRect && flightRect.height > 0
        ? flightRect.height
        : typeof window !== 'undefined'
          ? window.innerHeight
          : 800;
    const originLeft = flightRect ? flightRect.left : 0;
    const originTop = flightRect ? flightRect.top : 0;

    const startDiameter =
      markSize ?? (mode === 'contained' ? 50 : width < 640 ? 48 : BASE_MARK_PX);

    if (usePreviewDock) {
      const bottomOffset = mode === 'contained' ? 16 : DEFAULT_DOCK_BOTTOM;
      const dockNode = previewDockRef.current;
      const computedBottom = dockNode
        ? parseFloat(window.getComputedStyle(dockNode).bottom) || bottomOffset
        : bottomOffset;
      const centerX = width * 0.5;
      const targetX =
        centerX - (DEFAULT_EXPANDED_W - DEFAULT_COLLAPSED_W) * 0.5;
      const targetY = height - computedBottom - DEFAULT_DOCK_HEIGHT * 0.5;
      const measured: DockMetrics = {
        stageWidth: width,
        stageHeight: height,
        startX: centerX,
        startY: height * (mode === 'contained' ? 0.45 : 0.46),
        startDiameter,
        targetX,
        targetY,
        targetDiameter: TARGET_MARK_PX,
        collapsedW: DEFAULT_COLLAPSED_W,
        expandedW: DEFAULT_EXPANDED_W,
      };
      if (flightRect && flightRect.width > 0) {
        metricsRef.current = measured;
      }
      return measured;
    }

    const layer = document.querySelector<HTMLElement>(
      '.site-quick-actions:not(.site-quick-actions--project)',
    );
    const fan = layer?.querySelector<HTMLElement>('.floating-button__fan');
    if (layer && fan) {
      const layerRect = layer.getBoundingClientRect();
      const homeBtn = fan.querySelector<HTMLElement>('[data-action="left"]');
      const langBtn = fan.querySelector<HTMLElement>(
        '[data-action="top-right"]',
      );
      const sep = fan.querySelector<HTMLElement>('.floating-button__separator');
      const fanStyle = window.getComputedStyle(fan);
      const homeW = homeBtn?.offsetWidth || 44;
      const langW = langBtn?.offsetWidth || 44;
      const sepW = sep?.offsetWidth || 1;
      const gap = parseFloat(fanStyle.columnGap || fanStyle.gap) || 8;
      const padLeft = parseFloat(fanStyle.paddingLeft) || 4;
      const padRight = parseFloat(fanStyle.paddingRight) || 4;
      const borderLeft = parseFloat(fanStyle.borderLeftWidth) || 1;
      const borderRight = parseFloat(fanStyle.borderRightWidth) || 1;
      const fanBottom = parseFloat(fanStyle.bottom) || DEFAULT_DOCK_BOTTOM;
      const fanHeight = fan.offsetHeight || DEFAULT_DOCK_HEIGHT;

      const collapsedW = Math.round(
        langW + padLeft + padRight + borderLeft + borderRight,
      );
      const expandedW = Math.round(
        homeW +
          gap +
          sepW +
          gap +
          langW +
          padLeft +
          padRight +
          borderLeft +
          borderRight,
      );
      const fanCenterX = layerRect.left - originLeft + layerRect.width * 0.5;
      const targetX =
        fanCenterX - expandedW * 0.5 + borderLeft + padLeft + homeW * 0.5;
      const targetY =
        layerRect.top -
        originTop +
        layerRect.height -
        fanBottom -
        fanHeight * 0.5;

      const measured: DockMetrics = {
        stageWidth: width,
        stageHeight: height,
        startX: fanCenterX,
        startY: layerRect.top - originTop + layerRect.height * 0.46,
        startDiameter,
        targetX,
        targetY,
        targetDiameter: TARGET_MARK_PX,
        collapsedW,
        expandedW,
      };
      metricsRef.current = measured;
      return measured;
    }

    const fallbackCenterX = width * 0.5;
    return {
      stageWidth: width,
      stageHeight: height,
      startX: fallbackCenterX,
      startY: height * 0.46,
      startDiameter,
      targetX:
        fallbackCenterX - (DEFAULT_EXPANDED_W - DEFAULT_COLLAPSED_W) * 0.5,
      targetY: height - DEFAULT_DOCK_BOTTOM - DEFAULT_DOCK_HEIGHT * 0.5,
      targetDiameter: TARGET_MARK_PX,
      collapsedW: DEFAULT_COLLAPSED_W,
      expandedW: DEFAULT_EXPANDED_W,
    };
  }, [markSize, mode, usePreviewDock]);

  const ensureParticleField = useCallback(
    (metrics: DockMetrics, force = false): IntroParticleField | null => {
      const statementNode = statementRef.current;
      if (!statementNode || typeof window === 'undefined') return null;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const fieldKey = `${language}|${resolvedStatement}|${Math.round(metrics.stageWidth)}x${Math.round(metrics.stageHeight)}|${Math.round(metrics.startX)}x${Math.round(metrics.startY)}|${metrics.startDiameter}|${dpr.toFixed(2)}`;
      if (!force && fieldRef.current?.key === fieldKey) {
        return fieldRef.current;
      }

      const built = buildIntroParticleField({
        key: fieldKey,
        statement: resolvedStatement,
        statementNode,
        stageWidth: metrics.stageWidth,
        stageHeight: metrics.stageHeight,
        anchorX: metrics.startX,
        anchorY: metrics.startY,
        startDiameter: metrics.startDiameter,
        dpr,
      });
      fieldRef.current = built;
      return built;
    },
    [language, resolvedStatement],
  );

  const applyFrame = useCallback(
    (normalized: number) => {
      const p = clamp01(normalized);
      const ms = p * COEXIST_INTRO_DURATION_MS;
      progressRef.current = p;

      const metrics = metricsRef.current ?? measureMetrics();
      const landed = p >= 0.999;
      const pose = getConstellationPose(ms);

      // 1. White veil fades away while the mark begins descending into the toolbar.
      const veilOpacity = 1 - easeInOutSine(remap(ms, 2960, 3660));
      const veilNode = veilRef.current;
      if (veilNode) {
        veilNode.style.opacity = veilOpacity.toFixed(4);
      }

      // 2. Centered opening statement + deterministic ink diffusion -> 3 live orbiting droplets.
      const statementInU = easeSerene(remap(ms, 60, 460));
      const statementOffsetY = lerp(5, 0, statementInU);
      const canvasNode = canvasRef.current;
      const field =
        canvasNode && ms <= 2400
          ? ensureParticleField(metrics)
          : fieldRef.current;
      const usingCanvas = Boolean(canvasNode && field);

      if (canvasNode && field) {
        renderIntroParticles(
          canvasNode,
          field,
          ms,
          statementInU,
          statementOffsetY,
          pose,
        );
      }

      const statementNode = statementRef.current;
      if (statementNode) {
        if (usingCanvas) {
          statementNode.style.opacity = '0';
          statementNode.style.transform = 'translate3d(0, -50%, 0)';
        } else {
          // Graceful DOM fallback when 2D canvas / Path2D sampling is unavailable.
          const outU = easeInOutSine(remap(ms, 860, 1260));
          const opacity = statementInU * (1 - outU);
          statementNode.style.opacity = opacity.toFixed(4);
          statementNode.style.transform = `translate3d(0, calc(-50% + ${statementOffsetY.toFixed(2)}px), 0)`;
        }
      }

      // 3. Dock appears as a single language circle, then expands left to receive.
      const dockFadeU = easeSerene(remap(ms, 3080, 3400));
      const dockScale = lerp(0.94, 1, dockFadeU);
      const dockOpenU = easeSerene(remap(ms, 3280, 3780));
      const dockWidth = lerp(metrics.collapsedW, metrics.expandedW, dockOpenU);
      const sepOpacity = remap(dockOpenU, 0.45, 0.92);

      if (usePreviewDock) {
        const dockNode = previewDockRef.current;
        if (dockNode) {
          dockNode.style.opacity = dockFadeU.toFixed(4);
          dockNode.style.width = `${dockWidth.toFixed(2)}px`;
          dockNode.style.transform = `translate(-50%, 0) scale(${dockScale.toFixed(4)})`;
        }
        const sepNode = previewSepRef.current;
        if (sepNode) {
          sepNode.style.opacity = sepOpacity.toFixed(4);
        }
        const brandNode = previewBrandRef.current;
        if (brandNode) {
          brandNode.style.opacity = landed ? '1' : '0';
        }
      } else {
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--coexist-dock-opacity', dockFadeU.toFixed(4));
        rootStyle.setProperty('--coexist-dock-scale', dockScale.toFixed(4));
        rootStyle.setProperty(
          '--coexist-dock-width',
          `${dockWidth.toFixed(2)}px`,
        );
        rootStyle.setProperty(
          '--coexist-dock-sep-opacity',
          sepOpacity.toFixed(4),
        );
      }

      // 4. Crisp SVG 3 droplets crystallize directly over the moving particle
      //    droplets (zero dead stop), continuously orbiting & closing into the
      //    complete mark before rotating down to dock.
      const markWrap = markWrapRef.current;
      if (markWrap) {
        const markFadeIn = usingCanvas
          ? easeInOutSine(remap(ms, 2060, 2300))
          : easeInOutSine(remap(ms, 1360, 1840));
        const dropU = remap(ms, 2960, COEXIST_INTRO_DURATION_MS);

        const x = lerp(metrics.startX, metrics.targetX, easeDropX(dropU));
        const y = lerp(metrics.startY, metrics.targetY, easeDropY(dropU));
        const rotation =
          pose.rotDeg + lerp(0, DROP_ROTATION_DEG, easeRotate(dropU));
        const diameter = lerp(
          metrics.startDiameter,
          metrics.targetDiameter,
          easeDropY(dropU),
        );
        const scale = diameter / BASE_MARK_PX;
        const half = BASE_MARK_PX * 0.5;

        const visible = markFadeIn > 0.001 && !(usePreviewDock && landed);
        markWrap.style.visibility = visible ? 'visible' : 'hidden';
        markWrap.style.opacity = markFadeIn.toFixed(4);
        markWrap.style.transform = `translate3d(${(x - half).toFixed(2)}px, ${(y - half).toFixed(2)}px, 0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

        if (visible) {
          petalRefs.current ??= {
            left: markWrap.querySelector<SVGPathElement>("[data-petal='left']"),
            top: markWrap.querySelector<SVGPathElement>("[data-petal='top']"),
            bottom: markWrap.querySelector<SVGPathElement>(
              "[data-petal='bottom']",
            ),
          };
          const petals = petalRefs.current;
          const keys = ['left', 'top', 'bottom'] as const;
          for (const key of keys) {
            const petal = petals[key];
            if (!petal) continue;
            const dx = PETAL_OFFSETS[key].x * pose.spreadVb;
            const dy = PETAL_OFFSETS[key].y * pose.spreadVb;
            petal.setAttribute(
              'transform',
              `translate(${dx.toFixed(3)} ${dy.toFixed(3)})`,
            );
          }
        }
      }

      const dismissNode = dismissRef.current;
      if (dismissNode) {
        const u = easeSerene(remap(ms, 3560, COEXIST_INTRO_DURATION_MS));
        dismissNode.style.opacity = u.toFixed(4);
        dismissNode.style.pointerEvents = u > 0.2 ? 'auto' : 'none';
      }
    },
    [ensureParticleField, measureMetrics, usePreviewDock],
  );

  // Re-sample particles and dock target only when the stage size actually
  // changes or a webfont finishes loading after mount (avoiding duplicate
  // readbacks during the opening frames).
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const flight = flightRef.current;
    if (flight) {
      const initial = flight.getBoundingClientRect();
      lastSizeRef.current = {
        width: Math.round(initial.width),
        height: Math.round(initial.height),
      };
    }

    const rebuild = () => {
      metricsRef.current = null;
      fieldRef.current = null;
      const canvasNode = canvasRef.current;
      if (canvasNode && canvasNode.width > 0 && canvasNode.height > 0) {
        const ctx = canvasNode.getContext('2d');
        ctx?.setTransform(1, 0, 0, 1, 0, 0);
        ctx?.clearRect(0, 0, canvasNode.width, canvasNode.height);
      }
      applyFrame(progressRef.current);
    };

    const handleResize = () => {
      const rect = flightRef.current?.getBoundingClientRect();
      const nextW = rect ? Math.round(rect.width) : window.innerWidth;
      const nextH = rect ? Math.round(rect.height) : window.innerHeight;
      const prev = lastSizeRef.current;
      if (prev && prev.width === nextW && prev.height === nextH) return;
      lastSizeRef.current = { width: nextW, height: nextH };
      rebuild();
    };

    window.addEventListener('resize', handleResize);
    const observer =
      flight && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleResize)
        : null;
    if (observer && flight) observer.observe(flight);

    if (
      typeof document !== 'undefined' &&
      document.fonts?.ready &&
      document.fonts.status !== 'loaded'
    ) {
      void document.fonts.ready.then(() => {
        if (cancelled) return;
        const metrics = metricsRef.current ?? measureMetrics();
        ensureParticleField(metrics, true);
        applyFrame(progressRef.current);
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [active, applyFrame, ensureParticleField, measureMetrics]);

  // Lock page scroll only during the /components fullscreen sandbox preview.
  useEffect(() => {
    if (!active || mode !== 'fullscreen' || !previewDock) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [active, mode, previewDock]);

  const finishImmediately = useCallback(() => {
    if (completedRef.current) {
      if (mode === 'fullscreen' && usePreviewDock) {
        callbacksRef.current.onDismiss?.();
      }
      return;
    }
    if (!revealedRef.current) {
      revealedRef.current = true;
      callbacksRef.current.onReveal?.();
    }
    completedRef.current = true;
    applyFrame(1);
    callbacksRef.current.onProgress?.(1);
    callbacksRef.current.onComplete?.();
    if (!usePreviewDock && markWrapRef.current) {
      markWrapRef.current.style.visibility = 'hidden';
    }
  }, [applyFrame, mode, usePreviewDock]);

  // Controlled frame scrubbing (used in /components#coexist-intro).
  useEffect(() => {
    if (!active || progress === null || progress === undefined) return;
    const clamped = clamp01(progress);
    revealedRef.current = clamped >= COEXIST_INTRO_REVEAL_PROGRESS;
    completedRef.current = clamped >= 1;
    applyFrame(clamped);
  }, [active, progress, applyFrame]);

  // Autonomous playback loop.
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
    metricsRef.current = null;
    petalRefs.current = null;
    let elapsedMs = 0;
    let lastTs: number | null = null;
    let rafId = 0;

    applyFrame(0);
    callbacksRef.current.onProgress?.(0);

    const tick = (ts: number) => {
      if (lastTs === null) {
        lastTs = ts;
      }
      const dt = Math.min(ts - lastTs, 50) * speedRef.current;
      lastTs = ts;
      elapsedMs += dt;

      const p = clamp01(elapsedMs / COEXIST_INTRO_DURATION_MS);
      applyFrame(p);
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
        if (!usePreviewDock && markWrapRef.current) {
          markWrapRef.current.style.visibility = 'hidden';
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    active,
    replayKey,
    progress,
    respectReducedMotion,
    applyFrame,
    finishImmediately,
    usePreviewDock,
  ]);

  // Escape / wheel / touch skip in fullscreen mode.
  useEffect(() => {
    if (
      !active ||
      mode !== 'fullscreen' ||
      (!allowSkip && !onDismiss) ||
      (progress !== null && progress !== undefined)
    ) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (completedRef.current && callbacksRef.current.onDismiss) {
          callbacksRef.current.onDismiss();
        } else if (allowSkip) {
          finishImmediately();
        }
      }
    };
    const onScrollIntent = () => {
      if (allowSkip && !completedRef.current) {
        finishImmediately();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    if (!usePreviewDock) {
      window.addEventListener('wheel', onScrollIntent, {
        once: true,
        passive: true,
      });
      window.addEventListener('touchmove', onScrollIntent, {
        once: true,
        passive: true,
      });
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onScrollIntent);
      window.removeEventListener('touchmove', onScrollIntent);
    };
  }, [
    active,
    mode,
    allowSkip,
    onDismiss,
    progress,
    usePreviewDock,
    finishImmediately,
  ]);

  if (!active) return null;

  const isControlled = progress !== null && progress !== undefined;
  const canInteract = !isControlled && (allowSkip || Boolean(onDismiss));
  const langAttr = language === 'zh' ? 'zh-CN' : 'en';

  const backdropLayer = (
    <div
      className={cn(
        'coexist-intro__backdrop',
        !canInteract && 'coexist-intro__backdrop--passive',
      )}
      onClick={canInteract ? finishImmediately : undefined}
      role="presentation"
    >
      <div ref={veilRef} className="coexist-intro__veil" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="coexist-intro__canvas"
        aria-hidden="true"
      />
      <p
        ref={statementRef}
        className="coexist-intro__statement"
        lang={langAttr}
      >
        {resolvedStatement}
      </p>
      {allowSkip && !isControlled ? (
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

  const flightLayer = (
    <div ref={flightRef} className="coexist-intro__flight" aria-hidden="true">
      <span ref={markWrapRef} className="coexist-intro__mark-wrap">
        <CoexistMark size={BASE_MARK_PX} className="coexist-intro__mark" />
      </span>
    </div>
  );

  if (!usePreviewDock) {
    return (
      <>
        {backdropLayer}
        {flightLayer}
      </>
    );
  }

  return (
    <div
      className={cn(
        'coexist-intro',
        mode === 'contained'
          ? 'coexist-intro--contained'
          : 'coexist-intro--fullscreen-preview',
        className,
      )}
      lang={langAttr}
    >
      {backdropLayer}
      <div
        ref={previewDockRef}
        className="coexist-intro__preview-dock"
        aria-hidden="true"
      >
        <span className="coexist-intro__preview-slot">
          <CoexistMark
            ref={previewBrandRef}
            size={TARGET_MARK_PX}
            className="coexist-intro__preview-brand"
          />
        </span>
        <span ref={previewSepRef} className="coexist-intro__preview-sep" />
        <span className="coexist-intro__preview-slot">
          <PreviewLanguageIcon />
        </span>
      </div>
      {flightLayer}
      {mode === 'fullscreen' && onDismiss && !isControlled ? (
        <button
          ref={dismissRef}
          type="button"
          className="coexist-intro__close"
          onClick={(event) => {
            event.stopPropagation();
            onDismiss();
          }}
        >
          {closeLabel}
        </button>
      ) : null}
    </div>
  );
}
