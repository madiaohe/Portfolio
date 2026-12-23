'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  publishedWritingArticles,
  type PublishedWritingArticle,
} from '@/lib/writing';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { playDialTick, unlockDialAudio } from '@/lib/dial-sound';
import './writing-tuner.css';

const TICKS_PER_SLOT = 10; // 10 fine subdivisions per primary station (matches Home & About)
const SOUND_STEPS_PER_SLOT = 3; // 2 light ticks + 1 station lock per article interval
const HALF_TICK_SPAN = 90; // 181 crisp 1px vector ticks spanning ultra-wide screens cleanly
const TOTAL_TICKS = HALF_TICK_SPAN * 2 + 1;
const SPRING_LAMBDA = 5.2;
const DRAG_LAMBDA = 14;
const WAVE_ATTACK_LAMBDA = 16;
const WAVE_RELEASE_LAMBDA = 3.2;

function renderBalancedColonTitle(title: string) {
  const match = title.match(/^(.+?[：:])\s*(.+)$/);
  if (!match) return title;
  return (
    <>
      {match[1]}
      <br />
      {match[2]}
    </>
  );
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixTunerColor(t: number): string {
  if (t <= 0.002) return '#171717';
  if (t >= 0.998) return 'var(--wt-accent, #ff670d)';
  const r = Math.round(lerp(23, 255, t));
  const g = Math.round(lerp(23, 103, t));
  const b = Math.round(lerp(23, 13, t));
  return `rgb(${r} ${g} ${b})`;
}

function syncSpringArray(arr: number[], length: number) {
  while (arr.length < length) arr.push(0);
  if (arr.length > length) arr.length = length;
}

function computeScaleGeometry(width: number, height: number, intro: number) {
  const compact = width < 640;
  const baseSlotPitch = compact ? 74 : 108;
  const introExpand = compact ? 0.42 : 0.58;
  const slotPitch = baseSlotPitch * (1 + introExpand * intro);
  const tickPitch = slotPitch / TICKS_PER_SLOT;
  const viewportH = window.innerHeight || height;
  const clampedH = Math.min(height, viewportH);
  const axisY = compact
    ? Math.max(220, Math.min(340, clampedH * 0.44))
    : Math.max(280, Math.min(410, clampedH * 0.45));

  return {
    compact,
    cx: width / 2,
    axisY,
    slotPitch,
    tickPitch,
  };
}

function scheduleTunerSpring(params: {
  rafRef: React.RefObject<number | null>;
  lastTimeRef: React.RefObject<number>;
  introRef: React.RefObject<number>;
  posRef: React.RefObject<number>;
  targetPosRef: React.RefObject<number>;
  waveEnergyRef: React.RefObject<number>;
  activeIndexRef: React.RefObject<number>;
  hoveredIndexRef: React.RefObject<number | null>;
  hoverProgressRef: React.RefObject<number[]>;
  activeProgressRef: React.RefObject<number[]>;
  articleCountRef: React.RefObject<number>;
  draggingRef: React.RefObject<boolean>;
  dragMovedRef: React.RefObject<boolean>;
  paintFrame: () => void;
}) {
  const {
    rafRef,
    lastTimeRef,
    introRef,
    posRef,
    targetPosRef,
    waveEnergyRef,
    activeIndexRef,
    hoveredIndexRef,
    hoverProgressRef,
    activeProgressRef,
    articleCountRef,
    draggingRef,
    dragMovedRef,
    paintFrame,
  } = params;

  const step = (now: number) => {
    const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
    lastTimeRef.current = now;

    const prevPos = posRef.current;
    const introDiff = -introRef.current;
    const posDiff = targetPosRef.current - posRef.current;
    const lambdaIntro = 5.4;
    const lambdaPos = draggingRef.current ? DRAG_LAMBDA : SPRING_LAMBDA;
    const hoverAlpha = 1 - Math.exp(-11.5 * dt);
    const activeAlpha = 1 - Math.exp(-10.5 * dt);

    introRef.current += introDiff * (1 - Math.exp(-lambdaIntro * dt));
    posRef.current += posDiff * (1 - Math.exp(-lambdaPos * dt));

    const speed = dt > 0.0001 ? Math.abs(posRef.current - prevPos) / dt : 0;
    const activeDrag = draggingRef.current && dragMovedRef.current;
    const waveDrive =
      introRef.current < 0.05
        ? Math.min(1, Math.max(speed / 0.72, activeDrag ? 0.72 : 0))
        : 0;
    const envLambda =
      waveDrive > waveEnergyRef.current
        ? WAVE_ATTACK_LAMBDA
        : WAVE_RELEASE_LAMBDA;
    waveEnergyRef.current +=
      (waveDrive - waveEnergyRef.current) * (1 - Math.exp(-envLambda * dt));
    if (waveDrive === 0 && waveEnergyRef.current < 0.002) {
      waveEnergyRef.current = 0;
    }

    const count = articleCountRef.current;
    const hoverArr = hoverProgressRef.current;
    const activeArr = activeProgressRef.current;
    syncSpringArray(hoverArr, count);
    syncSpringArray(activeArr, count);

    let springsSettled = true;
    for (let i = 0; i < count; i += 1) {
      const targetH = hoveredIndexRef.current === i ? 1 : 0;
      const targetA = activeIndexRef.current === i ? 1 : 0;
      const diffH = targetH - hoverArr[i];
      const diffA = targetA - activeArr[i];
      hoverArr[i] += diffH * hoverAlpha;
      activeArr[i] += diffA * activeAlpha;
      if (Math.abs(diffH) >= 0.0015 || Math.abs(diffA) >= 0.0015) {
        springsSettled = false;
      }
    }

    paintFrame();

    if (
      !draggingRef.current &&
      springsSettled &&
      waveEnergyRef.current < 0.002 &&
      Math.abs(introRef.current) < 0.001 &&
      Math.abs(posDiff) < 0.001
    ) {
      introRef.current = 0;
      posRef.current = targetPosRef.current;
      waveEnergyRef.current = 0;
      for (let i = 0; i < count; i += 1) {
        hoverArr[i] = hoveredIndexRef.current === i ? 1 : 0;
        activeArr[i] = activeIndexRef.current === i ? 1 : 0;
      }
      paintFrame();
      rafRef.current = null;
      return;
    }

    rafRef.current = window.requestAnimationFrame(step);
  };

  rafRef.current = window.requestAnimationFrame(step);
}

export function WritingTuner({
  articles = publishedWritingArticles,
}: {
  articles?: readonly PublishedWritingArticle[];
}) {
  const router = useRouter();
  const { language } = useSiteLanguage();
  const zh = language === 'zh';

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [cardTopPx, setCardTopPx] = useState(404);

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tickRefs = useRef<(SVGLineElement | null)[]>([]);
  const centerSweepRef = useRef<SVGLineElement>(null);
  const centerIndexRef = useRef<SVGLineElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelContentRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Continuous spring state driven via rAF without per-frame React re-renders.
  const introRef = useRef(1);
  const posRef = useRef(0); // continuous slot index currently beneath center needle
  const targetPosRef = useRef(0);
  const waveEnergyRef = useRef(0);
  const lastSoundTickRef = useRef(0);
  const activeIndexRef = useRef(0);
  const hoveredIndexRef = useRef<number | null>(null);
  const hoverProgressRef = useRef<number[]>(articles.map(() => 0));
  const activeProgressRef = useRef<number[]>(
    articles.map((_, idx) => (idx === 0 ? 1 : 0)),
  );
  const articleCountRef = useRef(articles.length);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const wheelLockRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const stageSizeRef = useRef({ width: 1200, height: 820 });

  useEffect(() => {
    articleCountRef.current = articles.length;
    syncSpringArray(hoverProgressRef.current, articles.length);
    syncSpringArray(activeProgressRef.current, articles.length);
  }, [articles.length]);

  useEffect(() => {
    document.title = `${zh ? '文章' : 'Writing'} — Xu Xianyu`;
  }, [zh]);

  const paintFrame = useCallback(() => {
    const { width, height } = stageSizeRef.current;
    if (width <= 0 || height <= 0) return;

    const intro = introRef.current;
    const pos = posRef.current;

    // Restrained Braun tuner detent click (2 light ticks + 1 station lock per interval).
    const currentSoundTick = Math.round(pos * SOUND_STEPS_PER_SLOT);
    if (currentSoundTick !== lastSoundTickRef.current) {
      lastSoundTickRef.current = currentSoundTick;
      if (intro < 0.05) {
        const isStation =
          ((currentSoundTick % SOUND_STEPS_PER_SLOT) + SOUND_STEPS_PER_SLOT) %
            SOUND_STEPS_PER_SLOT ===
          0;
        playDialTick(isStation ? 'major' : 'minor');
      }
    }
    const hoverArr = hoverProgressRef.current;
    const activeArr = activeProgressRef.current;
    const introTickAlpha =
      intro <= 0.002 ? 1 : Math.max(0, Math.min(1, 1 - Math.pow(intro, 2.4)));
    const introLabelAlpha =
      intro <= 0.002 ? 1 : Math.max(0, Math.min(1, (0.88 - intro) / 0.56));
    const introIndexAlpha =
      intro <= 0.002 ? 1 : Math.max(0, Math.min(1, (0.72 - intro) / 0.5));

    const { compact, cx, axisY, slotPitch, tickPitch } = computeScaleGeometry(
      width,
      height,
      intro,
    );

    const svgEl = svgRef.current;
    if (svgEl) {
      svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
    }

    const maxHalfSpan = compact ? width * 0.48 : Math.min(width * 0.45, 580);
    const fadeStart = maxHalfSpan * 0.74;
    const fadeEnd = maxHalfSpan;

    const minorDown = 12;
    const emptyDown = 13;
    const majorDown = 14;
    const emptyUp = 10;
    const majorUpBase = 22;
    const majorUpActive = 36;
    const hoverUpBoost = 7;

    const waveEnergy = waveEnergyRef.current;
    const waveSigma = tickPitch * 3.4;
    const twoWaveSigmaSq = 2 * waveSigma * waveSigma;
    const waveCutoff = waveSigma * 4;

    for (let i = 0; i < TOTAL_TICKS; i += 1) {
      const line = tickRefs.current[i];
      if (!line) continue;

      const tickIndex = i - HALF_TICK_SPAN;
      const dx = (tickIndex - pos * TICKS_PER_SLOT) * tickPitch;
      const absDx = Math.abs(dx);

      if (absDx >= fadeEnd) {
        line.setAttribute('stroke-opacity', '0');
        continue;
      }

      const edgeFade =
        absDx <= fadeStart
          ? 1
          : Math.max(0, 1 - (absDx - fadeStart) / (fadeEnd - fadeStart));

      const isSlotTick = tickIndex % TICKS_PER_SLOT === 0;
      const slotIdx = tickIndex / TICKS_PER_SLOT;
      const isMajor = isSlotTick && slotIdx >= 0 && slotIdx < articles.length;
      const isEmptySlot = isSlotTick && !isMajor;

      const hoverT = isMajor ? (hoverArr[slotIdx] ?? 0) : 0;
      const activeT = isMajor ? (activeArr[slotIdx] ?? 0) : 0;
      const accentT = isMajor ? Math.min(1, Math.max(activeT, hoverT)) : 0;

      const waveG =
        waveEnergy > 0.002 && absDx < waveCutoff
          ? Math.exp(-(dx * dx) / twoWaveSigmaSq) * waveEnergy
          : 0;

      const baseOpacity = isMajor
        ? lerp(0.85, 1, accentT)
        : isEmptySlot
          ? Math.min(0.88, 0.42 + 0.42 * waveG)
          : Math.min(0.84, 0.17 + 0.56 * waveG);
      const opacity = baseOpacity * edgeFade * introTickAlpha;

      if (opacity <= 0.004) {
        line.setAttribute('stroke-opacity', '0');
        continue;
      }

      const downLen = isMajor
        ? lerp(majorDown, 16, activeT)
        : isEmptySlot
          ? emptyDown + 3.5 * waveG
          : minorDown + 4.5 * waveG;
      const upLen = isMajor
        ? lerp(majorUpBase, majorUpActive, activeT) +
          hoverT * (1 - activeT) * hoverUpBoost
        : isEmptySlot
          ? emptyUp + 16 * waveG
          : 24 * waveG;

      const x = cx + dx;
      const strokeWidth = isMajor
        ? lerp(lerp(1.05, 1.25, hoverT), 1.35, activeT)
        : 1;

      line.setAttribute('x1', x.toFixed(2));
      line.setAttribute('y1', (axisY - upLen).toFixed(2));
      line.setAttribute('x2', x.toFixed(2));
      line.setAttribute('y2', (axisY + downLen).toFixed(2));
      line.setAttribute('stroke', isMajor ? mixTunerColor(accentT) : '#171717');
      line.setAttribute('stroke-width', strokeWidth.toFixed(2));
      line.setAttribute('stroke-opacity', opacity.toFixed(3));
    }

    // Center Braun-orange sweep needle that illuminates smoothly while tuning,
    // fading out whenever an article station needle is already sitting on center.
    const centerSweep = centerSweepRef.current;
    if (centerSweep) {
      let minMajorDx = Number.POSITIVE_INFINITY;
      for (let i = 0; i < articles.length; i += 1) {
        const d = Math.abs((i - pos) * slotPitch);
        if (d < minMajorDx) minMajorDx = d;
      }
      const separation = Math.max(0, Math.min(1, (minMajorDx - 3) / 14));
      const sweepAlpha =
        Math.min(1, waveEnergy * 1.45) * separation * introIndexAlpha;
      centerSweep.setAttribute('x1', cx.toFixed(2));
      centerSweep.setAttribute('y1', (axisY - 32).toFixed(2));
      centerSweep.setAttribute('x2', cx.toFixed(2));
      centerSweep.setAttribute('y2', (axisY + 16).toFixed(2));
      centerSweep.setAttribute('stroke-opacity', sweepAlpha.toFixed(3));
    }

    // Fixed center Braun-orange lower reference notch beneath the scale baseline.
    const centerIndex = centerIndexRef.current;
    if (centerIndex) {
      centerIndex.setAttribute('x1', cx.toFixed(2));
      centerIndex.setAttribute('y1', (axisY + 23).toFixed(2));
      centerIndex.setAttribute('x2', cx.toFixed(2));
      centerIndex.setAttribute('y2', (axisY + 31).toFixed(2));
      centerIndex.setAttribute('stroke-opacity', introIndexAlpha.toFixed(3));
    }

    // Position upright article station labels above their needles.
    articles.forEach((_, idx) => {
      const btn = labelRefs.current[idx];
      if (!btn) return;

      const dx = (idx - pos) * slotPitch;
      const absDx = Math.abs(dx);
      const hoverT = hoverArr[idx] ?? 0;
      const activeT = activeArr[idx] ?? 0;
      const accentT = Math.min(1, Math.max(activeT, hoverT));

      const edgeFade =
        absDx <= fadeStart
          ? 1
          : absDx >= fadeEnd
            ? 0
            : Math.max(0, 1 - (absDx - fadeStart) / (fadeEnd - fadeStart));

      const baseTipUp = lerp(majorUpBase, majorUpActive, activeT);
      const labelGap = compact ? 28 : 32;
      const lx = cx + dx;
      const ly = axisY - baseTipUp - labelGap;
      const labelOpacity = lerp(0.76, 1, accentT) * edgeFade * introLabelAlpha;

      btn.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate3d(-50%, -50%, 0)`;
      btn.style.opacity = labelOpacity.toFixed(3);
      btn.style.pointerEvents = labelOpacity < 0.15 ? 'none' : 'auto';

      const content = labelContentRefs.current[idx];
      if (content) {
        const lift = hoverT * (1 - activeT) * 4.5;
        content.style.transform = `translate3d(0, ${(-lift).toFixed(2)}px, 0)`;
      }
    });
  }, [articles]);

  const snapSpringsImmediate = useCallback(() => {
    introRef.current = 0;
    posRef.current = targetPosRef.current;
    waveEnergyRef.current = 0;
    const count = articleCountRef.current;
    syncSpringArray(hoverProgressRef.current, count);
    syncSpringArray(activeProgressRef.current, count);
    for (let i = 0; i < count; i += 1) {
      hoverProgressRef.current[i] = hoveredIndexRef.current === i ? 1 : 0;
      activeProgressRef.current[i] = activeIndexRef.current === i ? 1 : 0;
    }
    paintFrame();
  }, [paintFrame]);

  const startLoop = useCallback(() => {
    if (reducedMotionRef.current) {
      snapSpringsImmediate();
      return;
    }
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();
    scheduleTunerSpring({
      rafRef,
      lastTimeRef,
      introRef,
      posRef,
      targetPosRef,
      waveEnergyRef,
      activeIndexRef,
      hoveredIndexRef,
      hoverProgressRef,
      activeProgressRef,
      articleCountRef,
      draggingRef,
      dragMovedRef,
      paintFrame,
    });
  }, [paintFrame, snapSpringsImmediate]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      reducedMotionRef.current = mq.matches;
      if (mq.matches) {
        snapSpringsImmediate();
      }
    };
    syncMotion();
    mq.addEventListener('change', syncMotion);

    const measure = () => {
      const el = stageRef.current;
      if (!el) return;
      const width = el.clientWidth;
      const height = el.clientHeight;
      stageSizeRef.current = { width, height };
      const { compact, axisY } = computeScaleGeometry(width, height, 0);
      setCardTopPx(Math.round(axisY + (compact ? 54 : 62)));
      paintFrame();
    };
    measure();
    if (!reducedMotionRef.current && introRef.current > 0.001) {
      startLoop();
    }

    const ro =
      typeof ResizeObserver !== 'undefined' && stageRef.current
        ? new ResizeObserver(measure)
        : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      mq.removeEventListener('change', syncMotion);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [paintFrame, snapSpringsImmediate, startLoop]);

  const tuneToArticle = useCallback(
    (index: number) => {
      unlockDialAudio();
      const safe = Math.max(0, Math.min(articles.length - 1, index));
      activeIndexRef.current = safe;
      setActiveIndex(safe);
      targetPosRef.current = safe;
      startLoop();
    },
    [articles.length, startLoop],
  );

  const handleStationClick = (index: number) => {
    if (dragMovedRef.current) return;
    if (activeIndexRef.current === index) {
      const target = articles[index];
      if (target) router.push(`/writing/${target.slug}`);
      return;
    }
    tuneToArticle(index);
  };

  const handleStationHover = (index: number | null) => {
    if (hoveredIndexRef.current === index) return;
    hoveredIndexRef.current = index;
    setHoveredIndex(index);
    startLoop();
  };

  // Keyboard tuning: Left / Right steps across published articles; Enter opens active article.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        tuneToArticle(activeIndexRef.current + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        tuneToArticle(activeIndexRef.current - 1);
      } else if (
        event.key === 'Enter' &&
        (!target || target === document.body)
      ) {
        const current = articles[activeIndexRef.current];
        if (current) router.push(`/writing/${current.slug}`);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [articles, router, tuneToArticle]);

  // Tactile horizontal drag scrubbing with mechanical end-stops at published boundaries.
  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    unlockDialAudio();
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartYRef.current = event.clientY;
    dragStartPosRef.current = posRef.current;
  };

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - dragStartXRef.current;
    const dy = event.clientY - dragStartYRef.current;
    if (
      !dragMovedRef.current &&
      Math.abs(dx) > 6 &&
      Math.abs(dx) >= Math.abs(dy)
    ) {
      dragMovedRef.current = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!dragMovedRef.current) return;

    const compact = stageSizeRef.current.width < 640;
    const slotPitch = compact ? 74 : 108;
    const rawPos = dragStartPosRef.current - dx / slotPitch;
    const minPos = 0;
    const maxPos = Math.max(0, articles.length - 1);
    const maxOvershoot = 0.24;

    let boundedPos = rawPos;
    if (rawPos < minPos) {
      boundedPos = minPos - Math.min(maxOvershoot, (minPos - rawPos) * 0.22);
    } else if (rawPos > maxPos) {
      boundedPos = maxPos + Math.min(maxOvershoot, (rawPos - maxPos) * 0.22);
    }

    targetPosRef.current = boundedPos;
    startLoop();

    const nearest = Math.max(minPos, Math.min(maxPos, Math.round(boundedPos)));
    if (nearest !== activeIndexRef.current) {
      activeIndexRef.current = nearest;
      setActiveIndex(nearest);
    }
  };

  const handleStagePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (dragMovedRef.current) {
      const maxPos = Math.max(0, articles.length - 1);
      const snapped = Math.max(
        0,
        Math.min(maxPos, Math.round(targetPosRef.current)),
      );
      tuneToArticle(snapped);
      window.setTimeout(() => {
        dragMovedRef.current = false;
      }, 40);
    }
  };

  // Smooth wheel stepping across published articles (or tactile rubber-band micro-tug at boundaries).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let snapTimer: number | null = null;

    const onWheel = (event: WheelEvent) => {
      const primary =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      if (Math.abs(primary) < 10) return;
      unlockDialAudio();
      event.preventDefault();

      const maxIdx = Math.max(0, articles.length - 1);
      const dir = primary > 0 ? 1 : -1;
      const nextIdx = activeIndexRef.current + dir;

      if (nextIdx >= 0 && nextIdx <= maxIdx) {
        const now = performance.now();
        if (now - wheelLockRef.current < 260) return;
        wheelLockRef.current = now;
        tuneToArticle(nextIdx);
        return;
      }

      // Bounded elastic end-stop tug so sliding feels mechanically alive without entering empty slots.
      if (reducedMotionRef.current) return;
      const edge = activeIndexRef.current;
      const tug = Math.max(
        -0.18,
        Math.min(0.18, targetPosRef.current - edge + dir * 0.09),
      );
      targetPosRef.current = edge + tug;
      startLoop();

      if (snapTimer !== null) window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        snapTimer = null;
        targetPosRef.current = activeIndexRef.current;
        startLoop();
      }, 130);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      if (snapTimer !== null) window.clearTimeout(snapTimer);
      el.removeEventListener('wheel', onWheel);
    };
  }, [articles.length, startLoop, tuneToArticle]);

  const activeArticle = articles[activeIndex] ?? articles[0];

  if (!activeArticle) return null;

  return (
    <main
      id="main-content"
      className="writing-tuner-page"
      data-dragging={dragging ? 'true' : 'false'}
      lang={zh ? 'zh-CN' : 'en'}
    >
      <h1 className="visually-hidden">
        {zh ? '文章 — 徐现雨' : 'Writing — Xu Xianyu'}
      </h1>

      <div
        ref={stageRef}
        className="wt-stage"
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
      >
        {/* Horizontal 1px Braun optical tuning scale */}
        <svg ref={svgRef} className="wt-svg" aria-hidden="true">
          {Array.from({ length: TOTAL_TICKS }, (_, idx) => (
            <line
              key={idx}
              ref={(el) => {
                tickRefs.current[idx] = el;
              }}
              stroke="#171717"
              strokeWidth="1"
              strokeOpacity="0"
              strokeLinecap="butt"
            />
          ))}
          <line
            ref={centerSweepRef}
            stroke="var(--wt-accent, #ff670d)"
            strokeWidth="1.5"
            strokeOpacity="0"
            strokeLinecap="butt"
          />
          <line
            ref={centerIndexRef}
            stroke="var(--wt-accent, #ff670d)"
            strokeWidth="1.35"
            strokeOpacity="0"
            strokeLinecap="butt"
          />
        </svg>

        {/* Upright article station labels above populated ticks */}
        <div
          className="wt-labels"
          role="tablist"
          aria-label={zh ? '文章索引标尺' : 'Writing index tuning scale'}
        >
          {articles.map((article, idx) => {
            const isActive = idx === activeIndex;
            const isHovered = hoveredIndex === idx;
            const indexLabel = String(idx + 1).padStart(2, '0');
            const ym = article.publishedAt.slice(0, 7).replace('-', '.');
            const shortTitle =
              article.shortTitle?.[language] ?? article.title[language];
            return (
              <button
                key={article.slug}
                ref={(el) => {
                  labelRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${indexLabel} ${shortTitle} ${ym}`}
                className={`wt-label ${isActive ? 'is-active' : ''} ${isHovered ? 'is-hovered' : ''}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => handleStationClick(idx)}
                onMouseEnter={() => handleStationHover(idx)}
                onMouseLeave={() => handleStationHover(null)}
                onFocus={() => handleStationHover(idx)}
                onBlur={() => handleStationHover(null)}
              >
                <span
                  ref={(el) => {
                    labelContentRefs.current[idx] = el;
                  }}
                  className="wt-label__content"
                >
                  <span className="wt-label__index">{indexLabel}</span>
                  <span className="wt-label__date">{ym}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered article title aligned cleanly beneath center needle */}
        <section
          className="wt-card-wrap"
          style={{ paddingTop: `${cardTopPx}px` }}
          aria-live="polite"
        >
          <article
            key={activeArticle.slug}
            className="wt-card"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <Link
              href={`/writing/${activeArticle.slug}`}
              className="wt-card__title-link"
            >
              <h2 className="wt-card__title">
                {renderBalancedColonTitle(activeArticle.title[language])}
              </h2>
            </Link>
          </article>
        </section>
      </div>
    </main>
  );
}
