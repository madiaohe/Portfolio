'use client';

import { Globe } from 'lucide-react';
import { Fragment, useCallback, useEffect, useMemo, useRef } from 'react';
import { CoexistMark } from '@/components/ui/coexist-mark';
import { cn } from '@/lib/utils';
import {
  buildIntroScene,
  clamp01,
  INTRO_T,
  type IntroScene,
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
  { id: 'statement', start: 0, end: 1250, en: 'Statement', zh: '宣言' },
  { id: 'condense', start: 1250, end: 2250, en: 'Condense', zh: '凝聚' },
  { id: 'orbit', start: 2250, end: 2680, en: 'Orbit', zh: '环绕' },
  { id: 'aperture', start: 2680, end: 3720, en: 'Aperture', zh: '光圈' },
  { id: 'dock', start: 3720, end: 4220, en: 'Dock', zh: '落位' },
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
  const speedRef = useRef(speed);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const callbacksRef = useRef({ onProgress, onReveal, onComplete, onDismiss });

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
    callbacksRef.current = { onProgress, onReveal, onComplete, onDismiss };
  }, [onProgress, onReveal, onComplete, onDismiss]);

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
      const statementNode = statementRef.current;
      if (!statementNode || typeof window === 'undefined') return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const key = `${resolvedStatement}|${Math.round(metrics.stageWidth)}x${Math.round(metrics.stageHeight)}|${metrics.markDiameter}|${dpr.toFixed(2)}`;
      if (!force && sceneRef.current?.key === key) return sceneRef.current;
      if (!force && sceneFailedKeyRef.current === key) return null;
      const built = buildIntroScene({
        key,
        statementNode,
        stageWidth: metrics.stageWidth,
        stageHeight: metrics.stageHeight,
        centerX: metrics.centerX,
        centerY: metrics.centerY,
        markDiameter: metrics.markDiameter,
        dpr,
        compact: metrics.stageWidth < 640 || mode === 'contained',
      });
      sceneRef.current = built;
      sceneFailedKeyRef.current = built ? null : key;
      return built;
    },
    [mode, resolvedStatement],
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

      // 1. Canvas scene: veil, crumbling statement, orbiting bodies, aperture.
      if (canvasNode && scene) {
        renderIntroScene(canvasNode, scene, ms);
      }
      const veilNode = veilRef.current;
      if (veilNode) {
        const veil = scene
          ? 0
          : 1 -
            smootherstep(remap(ms, INTRO_T.zoomStart, INTRO_T.zoomEnd - 300));
        veilNode.style.opacity = veil.toFixed(4);
      }

      // 2. DOM statement: per-character ink bloom (blur → crisp, tracking in).
      const statementNode = statementRef.current;
      const relX = charRelXRef.current ?? measureChars();
      if (statementNode && relX) {
        const crumbled = ms >= INTRO_T.crumbleStart;
        const fallbackOut = scene
          ? crumbled
            ? 0
            : 1
          : 1 -
            smootherstep(
              remap(ms, INTRO_T.crumbleStart, INTRO_T.crumbleStart + 420),
            );
        statementNode.style.visibility =
          fallbackOut <= 0.001 ? 'hidden' : 'visible';
        statementNode.style.opacity = fallbackOut.toFixed(4);
        if (fallbackOut > 0.001) {
          const nodes =
            statementNode.querySelectorAll<HTMLElement>('[data-char]');
          const n = Math.min(nodes.length, relX.length);
          const stagger = n > 1 ? Math.min(60, INTRO_T.charSpan / (n - 1)) : 0;
          for (let i = 0; i < n; i += 1) {
            const start = INTRO_T.textInStart + i * stagger;
            const e = easeChar(remap(ms, start, start + INTRO_T.charDuration));
            const node = nodes[i];
            const inv = 1 - e;
            node.style.opacity = smootherstep(e * 1.35).toFixed(4);
            node.style.filter =
              inv > 0.002 ? `blur(${(inv * 9).toFixed(2)}px)` : 'none';
            node.style.transform =
              inv > 0.0005
                ? `translate3d(${(relX[i] * 0.16 * inv).toFixed(2)}px, ${(inv * 9).toFixed(2)}px, 0)`
                : 'none';
          }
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
      //    a tiny echo of the opening orbit, then hand off to the real header.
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

  // Rebuild the scene when the stage resizes or webfonts finish loading.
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
      if (lastTs === null) lastTs = ts;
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
