'use client';

import { Globe } from 'lucide-react';
import { Fragment, useCallback, useEffect, useMemo, useRef } from 'react';
import { CoexistMark } from '@/components/ui/coexist-mark';
import { cn } from '@/lib/utils';
import {
  buildIntroScene,
  clamp01,
  easeRingSweep,
  INTRO_RING_RADIUS_RATIO,
  INTRO_T,
  type IntroScene,
  lerp,
  makeCubicBezier,
  remap,
  renderIntroScene,
  smootherstep,
} from './coexist-intro-scene';
import './coexist-intro.css';

export const COEXIST_INTRO_DURATION_MS = INTRO_T.duration;

/** Normalized progress when the aperture starts unveiling the page. */
export const COEXIST_INTRO_REVEAL_PROGRESS =
  INTRO_T.reveal / COEXIST_INTRO_DURATION_MS;

export const COEXIST_INTRO_PHASES = [
  { id: 'statement', start: 0, end: 1000, en: 'Statement', zh: '宣言' },
  { id: 'converge', start: 1000, end: 1300, en: 'Converge', zh: '收敛' },
  { id: 'ring', start: 1300, end: 2080, en: 'Ring', zh: '环绕' },
  { id: 'split', start: 2080, end: 2660, en: 'Split', zh: '分裂' },
  { id: 'aperture', start: 2660, end: 3280, en: 'Aperture', zh: '光圈' },
  { id: 'dock', start: 3280, end: 3760, en: 'Dock', zh: '落位' },
] as const;

const BASE_MARK_PX = 60;
const TARGET_MARK_PX = 20;
/** Petal spread (viewBox units) and spin (deg) of the header micro-assembly. */
const DOCK_SPREAD_VB = 30;
const DOCK_SPIN_DEG = 140;

const PETAL_KEYS = ['left', 'top', 'bottom'] as const;
const PETAL_DIRS = [
  (169.4591 * Math.PI) / 180,
  (-70.5282 * Math.PI) / 180,
  (49.4686 * Math.PI) / 180,
].map((a) => ({ x: Math.cos(a), y: Math.sin(a) }));

type LandingMetrics = {
  stageWidth: number;
  stageHeight: number;
  centerX: number;
  centerY: number;
  markDiameter: number;
  targetX: number;
  targetY: number;
  targetDiameter: number;
  /** RGB channel (255 = white on dark hero overlay, 0 = black on solid header). */
  targetChannel: 0 | 255;
};

const easeChar = makeCubicBezier(0.22, 1, 0.36, 1);
const easeConverge = makeCubicBezier(0.5, 0, 0.2, 1);
const easeNav = makeCubicBezier(0.22, 1, 0.36, 1);

/** Underdamped settle 1 → 0 with a single gentle overshoot, exactly 0 at u = 1. */
function springSettle(u: number): number {
  if (u <= 0) return 1;
  if (u >= 1) return 0;
  const tail = 1 - smootherstep(remap(u, 0.78, 1));
  return Math.exp(-5.4 * u) * Math.cos(Math.PI * 1.9 * u) * tail;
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
  /** Render a self-contained mirror header instead of driving SiteHeader. */
  previewDock?: boolean;
  active?: boolean;
  /** Increment to restart playback from the beginning. */
  replayKey?: number;
  /** Playback speed multiplier (e.g. 0.5 for slow-motion inspection). */
  speed?: number;
  /** When set (0..1), pauses autoplay and renders that exact frame. */
  progress?: number | null;
  /** Resting diameter of the mark in CSS pixels when it locks. */
  markSize?: number;
  language?: 'zh' | 'en';
  statement?: string;
  allowSkip?: boolean;
  skipLabel?: string;
  closeLabel?: string;
  respectReducedMotion?: boolean;
  /** Gate clockwise ring closure on `readyToReveal` so media is ready before unveiling. */
  waitForReady?: boolean;
  /** Whether critical homepage media is loaded & decoded and ready to unveil. */
  readyToReveal?: boolean;
  /** Real asset progress driving the clockwise arc sweep while waiting. */
  loadingStatus?: {
    loaded: number;
    total: number;
  } | null;
  onHoldChange?: (holding: boolean) => void;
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
  waitForReady = false,
  readyToReveal = true,
  loadingStatus = null,
  onHoldChange,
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
  const ringCounterRef = useRef<HTMLSpanElement>(null);
  const ringNumberRef = useRef<HTMLSpanElement>(null);
  const lastPctRef = useRef(-1);
  const previewHeaderNavRef = useRef<HTMLDivElement>(null);
  const previewBrandRef = useRef<SVGSVGElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const metricsRef = useRef<LandingMetrics | null>(null);
  const sceneRef = useRef<IntroScene | null>(null);
  const sceneFailedKeyRef = useRef<string | null>(null);
  const charRelXRef = useRef<number[] | null>(null);
  const lastSizeRef = useRef<{ width: number; height: number } | null>(null);
  const petalRefs = useRef<(SVGPathElement | null)[] | null>(null);
  const progressRef = useRef(0);
  const ringSweepRef = useRef<number | undefined>(undefined);
  const speedRef = useRef(speed);
  const waitForReadyRef = useRef(waitForReady);
  const readyToRevealRef = useRef(readyToReveal);
  const loadingStatusRef = useRef(loadingStatus);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const callbacksRef = useRef({
    onHoldChange,
    onProgress,
    onReveal,
    onComplete,
    onDismiss,
  });

  const usePreviewDock = mode === 'contained' || previewDock;
  const resolvedStatement =
    statement ??
    (language === 'zh' ? '为真实的世界设计' : 'Design for the Real World');
  const words = useMemo(
    () => resolvedStatement.split(/\s+/).filter(Boolean),
    [resolvedStatement],
  );

  useEffect(() => {
    speedRef.current = speed > 0 ? speed : 1;
  }, [speed]);

  useEffect(() => {
    waitForReadyRef.current = waitForReady;
    readyToRevealRef.current = readyToReveal;
    loadingStatusRef.current = loadingStatus;
  }, [waitForReady, readyToReveal, loadingStatus]);

  useEffect(() => {
    callbacksRef.current = {
      onHoldChange,
      onProgress,
      onReveal,
      onComplete,
      onDismiss,
    };
  }, [onHoldChange, onProgress, onReveal, onComplete, onDismiss]);

  const measureMetrics = useCallback((): LandingMetrics => {
    const flightRect = flightRef.current?.getBoundingClientRect();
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
    const markDiameter =
      markSize ?? (mode === 'contained' ? 46 : width < 640 ? 56 : 72);
    const centerX = width * 0.5;
    const centerY = height * (mode === 'contained' ? 0.48 : 0.46);

    let targetEl: Element | null = null;
    let targetChannel: 0 | 255 = 255;
    if (usePreviewDock) {
      targetEl = previewBrandRef.current;
    } else {
      targetEl = document.querySelector('[data-coexist-header-mark="true"]');
      const header = document.querySelector<HTMLElement>('.site-header');
      targetChannel = header?.getAttribute('data-tone') === 'solid' ? 0 : 255;
    }

    const rect = targetEl?.getBoundingClientRect();
    const fallbackInset =
      mode === 'contained'
        ? 20
        : width < 640
          ? 20
          : Math.min(48, Math.max(24, width * 0.04));
    const fallbackHeaderH = mode === 'contained' ? 48 : width < 640 ? 56 : 68;
    const fallbackDiameter = mode === 'contained' ? 16 : TARGET_MARK_PX;
    const hasRect = Boolean(rect && rect.width > 0 && rect.height > 0);
    const targetDiameter = hasRect ? rect!.width : fallbackDiameter;

    const measured: LandingMetrics = {
      stageWidth: width,
      stageHeight: height,
      centerX,
      centerY,
      markDiameter,
      targetX: hasRect
        ? rect!.left - originLeft + rect!.width * 0.5
        : fallbackInset + targetDiameter * 0.5,
      targetY: hasRect
        ? rect!.top - originTop + rect!.height * 0.5
        : fallbackHeaderH * 0.5,
      targetDiameter,
      targetChannel,
    };
    if (flightRect && flightRect.width > 0 && hasRect) {
      metricsRef.current = measured;
    }
    return measured;
  }, [markSize, mode, usePreviewDock]);

  const measureChars = useCallback(() => {
    const node = statementRef.current;
    if (!node) return null;
    const nodes = Array.from(node.querySelectorAll<HTMLElement>('[data-char]'));
    const mid = node.clientWidth * 0.5;
    const relX = nodes.map((charNode) => {
      let left = charNode.offsetLeft;
      let parent = charNode.offsetParent as HTMLElement | null;
      while (parent && parent !== node) {
        left += parent.offsetLeft;
        parent = parent.offsetParent as HTMLElement | null;
      }
      return left + charNode.offsetWidth * 0.5 - mid;
    });
    charRelXRef.current = relX;
    return relX;
  }, []);

  const ensureScene = useCallback(
    (metrics: LandingMetrics, force = false): IntroScene | null => {
      if (typeof window === 'undefined') return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const key = `${Math.round(metrics.stageWidth)}x${Math.round(metrics.stageHeight)}|${metrics.markDiameter}|${dpr.toFixed(2)}`;
      if (!force && sceneRef.current?.key === key) return sceneRef.current;
      if (!force && sceneFailedKeyRef.current === key) return null;
      const built = buildIntroScene({
        key,
        stageWidth: metrics.stageWidth,
        stageHeight: metrics.stageHeight,
        centerX: metrics.centerX,
        centerY: metrics.centerY,
        markDiameter: metrics.markDiameter,
        dpr,
      });
      sceneRef.current = built;
      sceneFailedKeyRef.current = built ? null : key;
      return built;
    },
    [],
  );

  const applyFrame = useCallback(
    (normalized: number) => {
      const p = clamp01(normalized);
      const ms = p * COEXIST_INTRO_DURATION_MS;
      progressRef.current = p;
      const landed = p >= 0.999;

      const metrics = metricsRef.current ?? measureMetrics();
      const canvasNode = canvasRef.current;
      const scene = canvasNode ? ensureScene(metrics) : null;

      // 1. Canvas scene: top dot, clockwise progress arc, solid fill, channel split, aperture.
      if (canvasNode && scene) {
        renderIntroScene(canvasNode, scene, ms, ringSweepRef.current);
      }
      const veilNode = veilRef.current;
      if (veilNode) {
        const veil = scene
          ? 0
          : 1 -
            smootherstep(remap(ms, INTRO_T.zoomStart, INTRO_T.zoomEnd - 300));
        veilNode.style.opacity = veil.toFixed(4);
      }

      // 2. DOM statement: crisp ink bloom in, then wings-inward optical
      //    convergence into the 12 o'clock top dot overlapping the arc launch.
      const statementNode = statementRef.current;
      const relX = charRelXRef.current ?? measureChars();
      if (statementNode && relX) {
        const convergeDoneMs =
          INTRO_T.convergeStart +
          INTRO_T.convergeStagger +
          INTRO_T.convergeCharDuration;
        if (ms >= convergeDoneMs) {
          statementNode.style.visibility = 'hidden';
          statementNode.style.opacity = '0';
        } else {
          const ringRadius =
            scene?.ringRadius ??
            metrics.markDiameter * 0.5 * INTRO_RING_RADIUS_RATIO;
          const nodes =
            statementNode.querySelectorAll<HTMLElement>('[data-char]');
          const n = Math.min(nodes.length, relX.length);
          const stagger = n > 1 ? Math.min(52, INTRO_T.charSpan / (n - 1)) : 0;

          let maxAbsRelX = 1;
          for (let i = 0; i < n; i += 1) {
            const a = Math.abs(relX[i]);
            if (a > maxAbsRelX) maxAbsRelX = a;
          }

          statementNode.style.visibility = 'visible';
          statementNode.style.opacity = '1';

          for (let i = 0; i < n; i += 1) {
            const node = nodes[i];
            if (ms < INTRO_T.convergeStart) {
              const start = INTRO_T.textInStart + i * stagger;
              const e = easeChar(
                remap(ms, start, start + INTRO_T.charDuration),
              );
              const inv = 1 - e;
              node.style.opacity = smootherstep(e * 1.35).toFixed(4);
              node.style.filter =
                inv > 0.002 ? `blur(${(inv * 8.5).toFixed(2)}px)` : 'none';
              node.style.transform =
                inv > 0.0005
                  ? `translate3d(${(relX[i] * 0.16 * inv).toFixed(2)}px, ${(inv * 8.5).toFixed(2)}px, 0)`
                  : 'none';
            } else {
              // Outer characters fold inward first ("wings-inward") with a
              // whisper of clockwise tangent lean toward the 12 o'clock launch.
              const edgeFactor = Math.abs(relX[i]) / maxAbsRelX;
              const charStart =
                INTRO_T.convergeStart +
                (1 - edgeFactor) * INTRO_T.convergeStagger;
              const cu = remap(
                ms,
                charStart,
                charStart + INTRO_T.convergeCharDuration,
              );
              const ce = easeConverge(cu);
              const alpha = 1 - smootherstep(remap(cu, 0.28, 0.85));
              const tx = -relX[i] * 0.92 * ce + 5.5 * ce * ce;
              const ty = -ringRadius * 0.96 * ce;
              const scale = lerp(1, 0.34, ce);

              node.style.opacity = alpha.toFixed(4);
              node.style.filter =
                ce > 0.004 ? `blur(${(ce * 5.2).toFixed(2)}px)` : 'none';
              node.style.transform =
                ce > 0.0005
                  ? `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
                  : 'none';
            }
          }
        }
      }

      // 2b. Ring-centered live percentage readout (`0%` → `100%`, PingFang / --font-sans),
      //     strictly locked 1:1 to the clockwise arc sweep and fading inward before
      //     the contracting black disc meets the center.
      const ringCounterNode = ringCounterRef.current;
      const ringNumberNode = ringNumberRef.current;
      if (ringCounterNode && ringNumberNode) {
        const inU = smootherstep(
          remap(ms, INTRO_T.ringStart - 20, INTRO_T.ringStart + 160),
        );
        const outU = smootherstep(
          remap(ms, INTRO_T.fillStart, INTRO_T.fillStart + 130),
        );
        const alpha = inU * (1 - outU);
        const visible = alpha > 0.002 && ms < INTRO_T.fillStart + 140;
        ringCounterNode.style.visibility = visible ? 'visible' : 'hidden';
        if (visible) {
          const arcProgress =
            ms < INTRO_T.ringStart
              ? 0
              : ms >= INTRO_T.ringEnd
                ? 1
                : ringSweepRef.current !== undefined
                  ? clamp01(ringSweepRef.current)
                  : easeRingSweep(
                      remap(ms, INTRO_T.ringStart, INTRO_T.ringEnd),
                    );
          const pct = Math.round(arcProgress * 100);
          if (lastPctRef.current !== pct) {
            lastPctRef.current = pct;
            ringNumberNode.textContent = String(pct);
          }
          const scale = lerp(0.92, 1, inU) * lerp(1, 0.84, outU);
          ringCounterNode.style.opacity = alpha.toFixed(4);
          ringCounterNode.style.transform = `translate3d(${metrics.centerX.toFixed(2)}px, ${metrics.centerY.toFixed(2)}px, 0) translate3d(-50%, -50%, 0) scale(${scale.toFixed(4)})`;
        }
      }

      // 3. Header navigation fades in as the mark assembles in its slot.
      const navOpacity = easeNav(remap(ms, INTRO_T.navStart, INTRO_T.navEnd));
      if (usePreviewDock) {
        if (previewHeaderNavRef.current) {
          previewHeaderNavRef.current.style.opacity = navOpacity.toFixed(4);
        }
        if (previewBrandRef.current) {
          previewBrandRef.current.style.visibility = landed
            ? 'visible'
            : 'hidden';
        }
      } else {
        document.documentElement.style.setProperty(
          '--coexist-nav-opacity',
          navOpacity.toFixed(4),
        );
      }

      // 4. Header micro-assembly: three petals arrive and lock in the slot,
      //    then hand off atomically to the real SiteHeader mark.
      const markWrap = markWrapRef.current;
      if (markWrap) {
        const dockU = remap(ms, INTRO_T.dockStart, COEXIST_INTRO_DURATION_MS);
        const visible = dockU > 0 && !(usePreviewDock && landed);
        markWrap.style.visibility = visible ? 'visible' : 'hidden';
        if (visible) {
          const settle = springSettle(dockU);
          const appear = smootherstep(remap(dockU, 0, 0.32));
          const scale = metrics.targetDiameter / BASE_MARK_PX;
          const half = BASE_MARK_PX * 0.5;
          const channel = metrics.targetChannel;
          markWrap.style.opacity = appear.toFixed(4);
          markWrap.style.color = `rgb(${channel} ${channel} ${channel})`;
          markWrap.style.transform = `translate3d(${(metrics.targetX - half).toFixed(2)}px, ${(metrics.targetY - half).toFixed(2)}px, 0) rotate(${(DOCK_SPIN_DEG * settle).toFixed(2)}deg) scale(${scale.toFixed(4)})`;

          petalRefs.current ??= PETAL_KEYS.map((key) =>
            markWrap.querySelector<SVGPathElement>(`[data-petal='${key}']`),
          );
          const spread = DOCK_SPREAD_VB * Math.max(0, settle);
          petalRefs.current.forEach((petal, k) => {
            if (!petal) return;
            petal.setAttribute(
              'transform',
              `translate(${(PETAL_DIRS[k].x * spread).toFixed(3)} ${(PETAL_DIRS[k].y * spread).toFixed(3)})`,
            );
          });
        }
      }

      const dismissNode = dismissRef.current;
      if (dismissNode) {
        const u = easeNav(remap(ms, INTRO_T.navEnd - 400, INTRO_T.duration));
        dismissNode.style.opacity = u.toFixed(4);
        dismissNode.style.pointerEvents = u > 0.2 ? 'auto' : 'none';
      }
    },
    [ensureScene, measureChars, measureMetrics, usePreviewDock],
  );

  // Rebuild metrics when the stage resizes or webfonts settle.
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
      sceneRef.current = null;
      sceneFailedKeyRef.current = null;
      charRelXRef.current = null;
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

    if (document.fonts?.ready && document.fonts.status !== 'loaded') {
      void document.fonts.ready.then(() => {
        if (!cancelled) rebuild();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [active, applyFrame]);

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
    ringSweepRef.current = undefined;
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
    ringSweepRef.current = undefined;
    const clamped = clamp01(progress);
    revealedRef.current = clamped >= COEXIST_INTRO_REVEAL_PROGRESS;
    completedRef.current = clamped >= 1;
    applyFrame(clamped);
  }, [active, progress, applyFrame]);

  // Autonomous playback loop with clockwise progress-ring media gating.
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
    ringSweepRef.current = undefined;
    lastPctRef.current = -1;

    let elapsedMs = 0;
    let ringClockMs = 0;
    let ringDisplay = 0;
    let ringWaitEngaged = false;
    let ringClosed = false;
    let isHolding = false;
    let lastTs: number | null = null;
    let rafId = 0;

    const ringSpanMs = INTRO_T.ringEnd - INTRO_T.ringStart;

    const setHoldingState = (nextHolding: boolean) => {
      if (isHolding === nextHolding) return;
      isHolding = nextHolding;
      callbacksRef.current.onHoldChange?.(nextHolding);
    };

    applyFrame(0);
    callbacksRef.current.onProgress?.(0);

    const tick = (ts: number) => {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(ts - lastTs, 50) * speedRef.current;
      const dtSec = dt / 1000;
      lastTs = ts;

      if (!waitForReadyRef.current || ringClosed) {
        setHoldingState(false);
        ringSweepRef.current = undefined;
        elapsedMs += dt;
      } else if (elapsedMs + dt < INTRO_T.ringStart) {
        ringSweepRef.current = undefined;
        elapsedMs += dt;
      } else {
        // Inside the clockwise progress-ring stage (`ringStart` → `ringEnd`).
        const stepInRing =
          elapsedMs < INTRO_T.ringStart
            ? elapsedMs + dt - INTRO_T.ringStart
            : dt;
        ringClockMs += stepInRing;
        const natural = easeRingSweep(clamp01(ringClockMs / ringSpanMs));

        if (readyToRevealRef.current && !ringWaitEngaged) {
          // Fast network / cached media: sweep 0° → 360° seamlessly on schedule.
          setHoldingState(false);
          ringDisplay = natural;
          if (ringClockMs >= ringSpanMs) {
            ringClosed = true;
            ringSweepRef.current = undefined;
            elapsedMs = INTRO_T.ringEnd + (ringClockMs - ringSpanMs);
          } else {
            ringSweepRef.current = ringDisplay;
            elapsedMs = INTRO_T.ringStart + ringClockMs;
          }
        } else if (!readyToRevealRef.current) {
          // Slow network: bind clockwise arc progress to real decoded asset count.
          ringWaitEngaged = true;
          setHoldingState(true);

          const status = loadingStatusRef.current;
          const total = status?.total ?? 0;
          const loaded = Math.min(status?.loaded ?? 0, total);
          const rawRatio = total > 0 ? loaded / total : 0;
          const sliceFloor = Math.max(0.08, rawRatio);
          const sliceCap =
            total > 0 ? Math.min(0.92, (loaded + 0.68) / total) : 0.85;

          const desiredFloor = Math.min(natural, sliceFloor);
          const desiredCap = Math.min(natural, sliceCap);

          if (ringDisplay < desiredFloor) {
            ringDisplay +=
              (desiredFloor - ringDisplay) * (1 - Math.exp(-6.8 * dtSec));
          } else if (ringDisplay < desiredCap) {
            ringDisplay +=
              (desiredCap - ringDisplay) * (1 - Math.exp(-0.55 * dtSec));
          }
          ringDisplay = Math.min(ringDisplay, 0.94);
          ringSweepRef.current = ringDisplay;
          elapsedMs =
            INTRO_T.ringStart +
            Math.min(ringSpanMs - 1, ringDisplay * ringSpanMs);
        } else {
          // Media finished loading after a hold: close the remaining arc with live momentum.
          setHoldingState(false);
          const remaining = 1 - ringDisplay;
          const advance = Math.max(
            remaining * (1 - Math.exp(-10.5 * dtSec)),
            1.05 * dtSec,
          );
          ringDisplay = Math.min(1, ringDisplay + advance);

          if (ringDisplay >= 0.998) {
            ringClosed = true;
            ringSweepRef.current = undefined;
            elapsedMs = INTRO_T.ringEnd;
          } else {
            ringSweepRef.current = ringDisplay;
            elapsedMs =
              INTRO_T.ringStart +
              Math.min(ringSpanMs - 1, ringDisplay * ringSpanMs);
          }
        }
      }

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
        setHoldingState(false);
        ringSweepRef.current = undefined;
        callbacksRef.current.onComplete?.();
        if (!usePreviewDock && markWrapRef.current) {
          markWrapRef.current.style.visibility = 'hidden';
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      setHoldingState(false);
      ringSweepRef.current = undefined;
    };
  }, [
    active,
    replayKey,
    progress,
    respectReducedMotion,
    applyFrame,
    finishImmediately,
    usePreviewDock,
  ]);

  // Escape / wheel / touch handling in fullscreen mode:
  // when allowSkip is false (live boot), absorb scroll/touch inertia without
  // interrupting playback so the intro always completes before entering Home.
  useEffect(() => {
    if (
      !active ||
      mode !== 'fullscreen' ||
      (progress !== null && progress !== undefined)
    ) {
      return;
    }

    if (!allowSkip && !onDismiss) {
      if (usePreviewDock) return;
      const absorbScroll = (event: WheelEvent | TouchEvent) => {
        if (!completedRef.current && event.cancelable) {
          event.preventDefault();
        }
      };
      window.addEventListener('wheel', absorbScroll, { passive: false });
      window.addEventListener('touchmove', absorbScroll, { passive: false });
      return () => {
        window.removeEventListener('wheel', absorbScroll);
        window.removeEventListener('touchmove', absorbScroll);
      };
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
      if (allowSkip && !completedRef.current) finishImmediately();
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
        aria-label={resolvedStatement}
      >
        <span className="coexist-intro__statement-line" aria-hidden="true">
          {words.map((word, wi) => (
            <Fragment key={`${word}-${wi}`}>
              {wi > 0 ? ' ' : null}
              <span className="coexist-intro__word">
                {Array.from(word).map((ch, ci) => (
                  <span
                    key={`${ch}-${ci}`}
                    className="coexist-intro__char"
                    data-char=""
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      </p>
      <span
        ref={ringCounterRef}
        className="coexist-intro__ring-counter"
        aria-hidden="true"
      >
        <span ref={ringNumberRef} className="coexist-intro__ring-num">
          0
        </span>
        <span className="coexist-intro__ring-pct">%</span>
      </span>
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
      <div className="coexist-intro__preview-header" aria-hidden="true">
        <CoexistMark
          ref={previewBrandRef}
          size={mode === 'contained' ? 16 : TARGET_MARK_PX}
          className="coexist-intro__preview-brand"
        />
        <div ref={previewHeaderNavRef} className="coexist-intro__preview-nav">
          <span>{language === 'zh' ? '文章' : 'Writing'}</span>
          <span>{language === 'zh' ? '实验' : 'Lab'}</span>
          <span>{language === 'zh' ? '关于' : 'About'}</span>
          <Globe
            className="coexist-intro__preview-lang"
            size={mode === 'contained' ? 12 : 15}
            strokeWidth={1.35}
            nonScalingStroke
            aria-hidden="true"
          />
        </div>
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
