'use client';

import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BufferedImage } from '@/components/ui/buffered-image';
import {
  ABOUT_CONTACTS,
  ABOUT_MILESTONES,
  type AboutMilestone,
} from '@/lib/about-timeline';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { playDialTick, unlockDialAudio } from '@/lib/dial-sound';
import './radial-timeline.css';

const TOTAL_TICKS = 120; // 3° per fine tick around a crisp 360° optical dial
const SLOT_COUNT = 12; // 12 primary stations around the ring (every 10 ticks / 30°)
const TICKS_PER_SLOT = TOTAL_TICKS / SLOT_COUNT;
const DEG_PER_TICK = 360 / TOTAL_TICKS;
const DEG_PER_SLOT = TICKS_PER_SLOT * DEG_PER_TICK;
const SOUND_STEPS_PER_SLOT = 3; // every 10° (2 light ticks + 1 station lock per 30° milestone)
const DEG_PER_SOUND_STEP = DEG_PER_SLOT / SOUND_STEPS_PER_SLOT;
const SPRING_LAMBDA = 5.2;
const DRAG_LAMBDA = 14;
const WAVE_ATTACK_LAMBDA = 16;
const WAVE_RELEASE_LAMBDA = 3.2;
const COPY_FEEDBACK_MS = 1800;

type ContactKey = (typeof ABOUT_CONTACTS)[number]['key'];

/**
 * Places populated milestones on the 12-station optical dial (every 10 ticks / 30°).
 * Up to 12 entries crown symmetrically around 12 o'clock (e.g. 3 -> -30°, 0°, +30°);
 * remaining stations stay as shorter, non-interactive placeholder ticks.
 */
function computeMilestoneAngles(count: number): {
  tickIndex: number;
  angleDeg: number;
}[] {
  if (count <= 0) return [];
  if (count === 1) return [{ tickIndex: 0, angleDeg: 0 }];

  if (count <= SLOT_COUNT) {
    const startSlot = -Math.floor((count - 1) / 2);
    return Array.from({ length: count }, (_, idx) => {
      const slotOffset = startSlot + idx;
      const offsetTicks = slotOffset * TICKS_PER_SLOT;
      const tickIndex =
        ((offsetTicks % TOTAL_TICKS) + TOTAL_TICKS) % TOTAL_TICKS;
      return { tickIndex, angleDeg: offsetTicks * DEG_PER_TICK };
    });
  }

  // Fallback if 13+ milestones are ever added: distribute evenly across 330°.
  const startDeg = -165;
  const spanDeg = 330;
  return Array.from({ length: count }, (_, idx) => {
    const rawDeg = startDeg + (idx / (count - 1)) * spanDeg;
    const tickIndex =
      ((Math.round(rawDeg / DEG_PER_TICK) % TOTAL_TICKS) + TOTAL_TICKS) %
      TOTAL_TICKS;
    return { tickIndex, angleDeg: rawDeg };
  });
}

function normalizeSignedDeg(deg: number): number {
  let d = ((((deg + 180) % 360) + 360) % 360) - 180;
  if (d === -180) d = 180;
  return d;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixDialColor(t: number): string {
  if (t <= 0.002) return '#171717';
  if (t >= 0.998) return 'var(--rt-accent, #ff670d)';
  const r = Math.round(lerp(23, 255, t));
  const g = Math.round(lerp(23, 103, t));
  const b = Math.round(lerp(23, 13, t));
  return `rgb(${r} ${g} ${b})`;
}

function syncSpringArray(arr: number[], length: number) {
  while (arr.length < length) arr.push(0);
  if (arr.length > length) arr.length = length;
}

function computeDialGeometry(
  width: number,
  height: number,
  zoom: number,
  intro: number,
) {
  const compact = width < 640;
  const rOverviewBase = compact
    ? Math.max(106, Math.min(138, (width - 116) / 2))
    : Math.max(150, Math.min(204, Math.min(width - 280, height - 240) / 2));
  const introExpand = compact ? 0.44 : 0.72;
  const rOverview = rOverviewBase * (1 + introExpand * intro);

  const rFocused = compact
    ? Math.max(380, Math.min(480, width * 1.2))
    : Math.max(660, Math.min(840, width * 0.56));

  const arcTopY = compact ? 148 : 172;
  const viewportH = window.innerHeight || height;
  const overviewCy = Math.min(height, viewportH) * (compact ? 0.5 : 0.52);
  const focusedCy = arcTopY + rFocused;

  return {
    compact,
    cx: width / 2,
    cy: lerp(overviewCy, focusedCy, zoom),
    radius: lerp(rOverview, rFocused, zoom),
  };
}

async function copyText(text: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function formatClockTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function formatClockTimezone(date: Date): string {
  const totalMinutes = -date.getTimezoneOffset();
  const sign = totalMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(totalMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0
    ? `UTC${sign}${h}`
    : `UTC${sign}${h}:${String(m).padStart(2, '0')}`;
}

function scheduleRadialSpring(params: {
  rafRef: React.RefObject<number | null>;
  lastTimeRef: React.RefObject<number>;
  introRef: React.RefObject<number>;
  zoomRef: React.RefObject<number>;
  targetZoomRef: React.RefObject<number>;
  rotRef: React.RefObject<number>;
  targetRotRef: React.RefObject<number>;
  waveEnergyRef: React.RefObject<number>;
  modeRef: React.RefObject<'overview' | 'focused'>;
  activeIndexRef: React.RefObject<number>;
  hoveredIndexRef: React.RefObject<number | null>;
  hoverProgressRef: React.RefObject<number[]>;
  activeProgressRef: React.RefObject<number[]>;
  milestoneCountRef: React.RefObject<number>;
  draggingRef: React.RefObject<boolean>;
  dragMovedRef: React.RefObject<boolean>;
  paintFrame: () => void;
}) {
  const {
    rafRef,
    lastTimeRef,
    introRef,
    zoomRef,
    targetZoomRef,
    rotRef,
    targetRotRef,
    waveEnergyRef,
    modeRef,
    activeIndexRef,
    hoveredIndexRef,
    hoverProgressRef,
    activeProgressRef,
    milestoneCountRef,
    draggingRef,
    dragMovedRef,
    paintFrame,
  } = params;

  const step = (now: number) => {
    const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
    lastTimeRef.current = now;

    const prevRot = rotRef.current;
    const introDiff = -introRef.current;
    const zoomDiff = targetZoomRef.current - zoomRef.current;
    const rotDiff = targetRotRef.current - rotRef.current;
    const lambdaIntro = modeRef.current === 'focused' ? 12 : 5.4;
    const lambdaZoom = 8.8;
    const lambdaRot = draggingRef.current ? DRAG_LAMBDA : SPRING_LAMBDA;
    const hoverAlpha = 1 - Math.exp(-11.5 * dt);
    const activeAlpha = 1 - Math.exp(-10.5 * dt);

    introRef.current += introDiff * (1 - Math.exp(-lambdaIntro * dt));
    zoomRef.current += zoomDiff * (1 - Math.exp(-lambdaZoom * dt));
    rotRef.current += rotDiff * (1 - Math.exp(-lambdaRot * dt));

    // Convert angular rotation speed into slot-units/s so the focused-arc wave
    // shares the exact oil-damped dynamics of /writing and /lab.
    const slotSpeed =
      dt > 0.0001 ? Math.abs(rotRef.current - prevRot) / dt / DEG_PER_SLOT : 0;
    const activeDrag = draggingRef.current && dragMovedRef.current;
    const waveDrive =
      introRef.current < 0.05 && zoomRef.current > 0.35
        ? Math.min(1, Math.max(slotSpeed / 0.72, activeDrag ? 0.72 : 0))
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

    const count = milestoneCountRef.current;
    const hoverArr = hoverProgressRef.current;
    const activeArr = activeProgressRef.current;
    syncSpringArray(hoverArr, count);
    syncSpringArray(activeArr, count);

    let springsSettled = true;
    for (let i = 0; i < count; i += 1) {
      const targetH = hoveredIndexRef.current === i ? 1 : 0;
      const targetA =
        modeRef.current === 'focused' && activeIndexRef.current === i ? 1 : 0;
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
      Math.abs(zoomDiff) < 0.001 &&
      Math.abs(rotDiff) < 0.02
    ) {
      introRef.current = 0;
      zoomRef.current = targetZoomRef.current;
      rotRef.current = targetRotRef.current;
      waveEnergyRef.current = 0;
      for (let i = 0; i < count; i += 1) {
        hoverArr[i] = hoveredIndexRef.current === i ? 1 : 0;
        activeArr[i] =
          modeRef.current === 'focused' && activeIndexRef.current === i ? 1 : 0;
      }
      paintFrame();
      rafRef.current = null;
      return;
    }

    rafRef.current = window.requestAnimationFrame(step);
  };

  rafRef.current = window.requestAnimationFrame(step);
}

export function AboutRadialTimeline({
  milestones = ABOUT_MILESTONES,
}: {
  milestones?: readonly AboutMilestone[];
}) {
  const { language } = useSiteLanguage();
  const zh = language === 'zh';

  const [mode, setMode] = useState<'overview' | 'focused'>('overview');
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copiedContact, setCopiedContact] = useState<{
    key: ContactKey;
    ok: boolean;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tickRefs = useRef<(SVGLineElement | null)[]>([]);
  const centerSweepRef = useRef<SVGLineElement>(null);
  const centerIndexRef = useRef<SVGLineElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelContentRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const clockGroupRef = useRef<SVGGElement>(null);
  const hourHandRef = useRef<SVGLineElement>(null);
  const minuteHandRef = useRef<SVGLineElement>(null);
  const secondHandRef = useRef<SVGLineElement>(null);
  const pivotOuterRef = useRef<SVGCircleElement>(null);
  const pivotInnerRef = useRef<SVGCircleElement>(null);
  const digitalTimeRef = useRef<HTMLSpanElement>(null);
  const digitalTzRef = useRef<HTMLSpanElement>(null);
  const lastDigitalSecRef = useRef<string>('');
  const copyTimerRef = useRef<number | null>(null);

  // Continuous spring state driven via rAF without re-rendering React each frame.
  const introRef = useRef(1);
  const zoomRef = useRef(0);
  const targetZoomRef = useRef(0);
  const rotRef = useRef(0);
  const targetRotRef = useRef(0);
  const waveEnergyRef = useRef(0);
  const lastSoundTickRef = useRef(0);
  const modeRef = useRef<'overview' | 'focused'>('overview');
  const activeIndexRef = useRef(0);
  const hoveredIndexRef = useRef<number | null>(null);
  const hoverProgressRef = useRef<number[]>(milestones.map(() => 0));
  const activeProgressRef = useRef<number[]>(milestones.map(() => 0));
  const milestoneCountRef = useRef(milestones.length);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const pointerMovedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragStartRotRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const stageSizeRef = useRef({ width: 1200, height: 820 });

  const layout = useMemo(
    () => computeMilestoneAngles(milestones.length),
    [milestones.length],
  );

  const tickToMilestoneMap = useMemo(() => {
    const map = new Map<number, number>();
    layout.forEach((entry, idx) => map.set(entry.tickIndex, idx));
    return map;
  }, [layout]);

  const minAngle = layout[0]?.angleDeg ?? 0;
  const maxAngle = layout[layout.length - 1]?.angleDeg ?? 0;

  useEffect(() => {
    milestoneCountRef.current = milestones.length;
    syncSpringArray(hoverProgressRef.current, milestones.length);
    syncSpringArray(activeProgressRef.current, milestones.length);
  }, [milestones.length]);

  useEffect(() => {
    document.title = `${zh ? '关于' : 'About'} — Xu Xianyu`;
  }, [zh]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  const syncDigitalClock = useCallback((now: Date) => {
    const timeStr = formatClockTime(now);
    if (timeStr === lastDigitalSecRef.current) return;
    lastDigitalSecRef.current = timeStr;
    if (digitalTimeRef.current) {
      digitalTimeRef.current.textContent = timeStr;
    }
    if (digitalTzRef.current && !digitalTzRef.current.textContent) {
      digitalTzRef.current.textContent = formatClockTimezone(now);
    }
  }, []);

  // Paint live analog hour, minute, and Braun-orange second hands at the dial center.
  const paintClockHands = useCallback(() => {
    const now = new Date();
    syncDigitalClock(now);

    const group = clockGroupRef.current;
    if (!group) return;

    const { width, height } = stageSizeRef.current;
    if (width <= 0 || height <= 0) return;

    const zoom = zoomRef.current;
    const intro = introRef.current;
    const introHandAlpha =
      intro <= 0.002 ? 1 : Math.max(0, Math.min(1, (0.68 - intro) / 0.54));
    const clockOpacity =
      (zoom <= 0.01 ? 1 : zoom >= 0.42 ? 0 : 1 - zoom / 0.42) * introHandAlpha;

    if (clockOpacity <= 0.004) {
      group.setAttribute('opacity', '0');
      return;
    }

    const { compact, cx, cy, radius } = computeDialGeometry(
      width,
      height,
      zoom,
      intro,
    );
    const minorIn = lerp(12, 16, zoom);
    const dialR = Math.max(48, radius - minorIn);

    const rawSec = reducedMotionRef.current
      ? now.getSeconds()
      : now.getSeconds() + now.getMilliseconds() / 1000;
    const rawMin = now.getMinutes() + rawSec / 60;
    const rawHour = (now.getHours() % 12) + rawMin / 60;

    const placeHand = (
      el: SVGLineElement | null,
      angleDeg: number,
      frontLen: number,
      tailLen: number,
      strokeWidth: number,
    ) => {
      if (!el) return;
      const rad = ((angleDeg - 90) * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      el.setAttribute('x1', (cx - cosA * tailLen).toFixed(2));
      el.setAttribute('y1', (cy - sinA * tailLen).toFixed(2));
      el.setAttribute('x2', (cx + cosA * frontLen).toFixed(2));
      el.setAttribute('y2', (cy + sinA * frontLen).toFixed(2));
      el.setAttribute('stroke-width', strokeWidth.toFixed(2));
    };

    placeHand(
      hourHandRef.current,
      rawHour * 30,
      dialR * 0.5,
      dialR * 0.08,
      compact ? 2.0 : 2.35,
    );
    placeHand(
      minuteHandRef.current,
      rawMin * 6,
      dialR * 0.75,
      dialR * 0.1,
      compact ? 1.35 : 1.55,
    );
    placeHand(
      secondHandRef.current,
      rawSec * 6,
      dialR * 0.86,
      dialR * 0.17,
      compact ? 1.05 : 1.15,
    );

    const outer = pivotOuterRef.current;
    if (outer) {
      outer.setAttribute('cx', cx.toFixed(2));
      outer.setAttribute('cy', cy.toFixed(2));
      outer.setAttribute('r', (compact ? 2.8 : 3.2).toFixed(2));
    }

    const inner = pivotInnerRef.current;
    if (inner) {
      inner.setAttribute('cx', cx.toFixed(2));
      inner.setAttribute('cy', cy.toFixed(2));
      inner.setAttribute('r', (compact ? 1.35 : 1.5).toFixed(2));
    }

    group.setAttribute('opacity', clockOpacity.toFixed(3));
  }, [syncDigitalClock]);

  // Render all 120 vector ticks and upright horizontal milestone buttons at exact geometry.
  const paintFrame = useCallback(() => {
    const { width, height } = stageSizeRef.current;
    if (width <= 0 || height <= 0) return;

    const zoom = zoomRef.current;
    const intro = introRef.current;
    const rot = rotRef.current;

    // Restrained watch-bezel detent click every 10° while rotating (2 light ticks + 1 station lock).
    const currentSoundTick = Math.round(rot / DEG_PER_SOUND_STEP);
    if (currentSoundTick !== lastSoundTickRef.current) {
      lastSoundTickRef.current = currentSoundTick;
      if (zoom > 0.12 && intro < 0.05) {
        const isStation =
          ((currentSoundTick % SOUND_STEPS_PER_SLOT) + SOUND_STEPS_PER_SLOT) %
            SOUND_STEPS_PER_SLOT ===
          0;
        playDialTick(isStation ? 'major' : 'minor');
      }
    }
    const hoverArr = hoverProgressRef.current;
    const activeArr = activeProgressRef.current;
    const introRingAlpha =
      intro <= 0.002 ? 1 : Math.max(0, Math.min(1, 1 - Math.pow(intro, 2.4)));
    const introLabelAlpha =
      intro <= 0.002 ? 1 : Math.max(0, Math.min(1, (0.88 - intro) / 0.56));
    const { compact, cx, cy, radius } = computeDialGeometry(
      width,
      height,
      zoom,
      intro,
    );

    const svgEl = svgRef.current;
    if (svgEl) {
      svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
    }

    const minorIn = lerp(12, 16, zoom);
    const emptyIn = lerp(13, 16, zoom);
    const majorIn = lerp(14, 16, zoom);
    const emptyOut = lerp(10, 11, zoom);
    const majorOutBase = lerp(22, 24, zoom);
    const majorOutActive = lerp(28, 38, zoom);
    const hoverOutBoost = lerp(7, 6, zoom);
    const showEmptySlots = milestones.length <= SLOT_COUNT;

    const waveEnergy = waveEnergyRef.current * zoom;
    const waveSigmaDeg = DEG_PER_TICK * 3.4;
    const twoWaveSigmaSq = 2 * waveSigmaDeg * waveSigmaDeg;
    const waveCutoffDeg = waveSigmaDeg * 4;

    for (let i = 0; i < TOTAL_TICKS; i += 1) {
      const line = tickRefs.current[i];
      if (!line) continue;

      const milestoneIdx = tickToMilestoneMap.get(i);
      const isMajor = milestoneIdx !== undefined;
      const isEmptySlot =
        showEmptySlots && !isMajor && i % TICKS_PER_SLOT === 0;
      const hoverT = isMajor ? (hoverArr[milestoneIdx] ?? 0) : 0;
      const activeT = isMajor ? (activeArr[milestoneIdx] ?? 0) : 0;
      const accentT = isMajor ? Math.min(1, Math.max(activeT, hoverT)) : 0;

      const worldDeg = normalizeSignedDeg(i * DEG_PER_TICK + rot);
      const absDeg = Math.abs(worldDeg);

      const waveG =
        waveEnergy > 0.002 && absDeg < waveCutoffDeg
          ? Math.exp(-(worldDeg * worldDeg) / twoWaveSigmaSq) * waveEnergy
          : 0;

      // In focused arc mode, softly taper distant ticks away from the visible upper horizon.
      let opacity = isMajor
        ? lerp(0.85, 1, accentT)
        : isEmptySlot
          ? 0.42
          : 0.17;
      if (zoom > 0.01) {
        const focusFade =
          absDeg <= 36 ? 1 : absDeg >= 62 ? 0 : 1 - (absDeg - 36) / (62 - 36);
        const focusedAlpha = isMajor
          ? lerp(0.82 * focusFade, 1, accentT)
          : isEmptySlot
            ? Math.min(0.88, (0.38 + 0.44 * waveG) * focusFade)
            : Math.min(0.84, (0.19 + 0.56 * waveG) * focusFade);
        opacity = lerp(opacity, focusedAlpha, zoom);
      }

      opacity *= introRingAlpha;

      if (opacity <= 0.004) {
        line.setAttribute('stroke-opacity', '0');
        continue;
      }

      const rad = ((worldDeg - 90) * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);

      const innerLen = isMajor
        ? majorIn
        : isEmptySlot
          ? emptyIn + 3.5 * waveG
          : minorIn + 4.5 * waveG;
      const outerLen = isMajor
        ? lerp(majorOutBase, majorOutActive, activeT) +
          hoverT * (1 - activeT) * hoverOutBoost
        : isEmptySlot
          ? emptyOut + 15 * waveG
          : 24 * waveG;

      const r1 = radius - innerLen;
      const r2 = radius + outerLen;
      const strokeWidth = isMajor
        ? lerp(lerp(1.05, 1.25, hoverT), 1.35, activeT)
        : 1;

      line.setAttribute('x1', (cx + cosA * r1).toFixed(2));
      line.setAttribute('y1', (cy + sinA * r1).toFixed(2));
      line.setAttribute('x2', (cx + cosA * r2).toFixed(2));
      line.setAttribute('y2', (cy + sinA * r2).toFixed(2));
      line.setAttribute('stroke', isMajor ? mixDialColor(accentT) : '#171717');
      line.setAttribute('stroke-width', strokeWidth.toFixed(2));
      line.setAttribute('stroke-opacity', opacity.toFixed(3));
    }

    // Fixed 12 o'clock Braun-orange sweep needle & reference notch in focused arc mode,
    // fading out whenever a milestone needle is already locked at 12 o'clock.
    const topY = cy - radius;
    const focusedIndexVis =
      zoom <= 0.45 ? 0 : Math.min(1, (zoom - 0.45) / 0.45) * introRingAlpha;
    const centerSweep = centerSweepRef.current;
    if (centerSweep) {
      let minMajorDeg = Number.POSITIVE_INFINITY;
      for (let i = 0; i < layout.length; i += 1) {
        const d = Math.abs(normalizeSignedDeg(layout[i].angleDeg + rot));
        if (d < minMajorDeg) minMajorDeg = d;
      }
      const separation = Math.max(0, Math.min(1, (minMajorDeg - 0.6) / 3));
      const sweepAlpha =
        Math.min(1, waveEnergy * 1.45) * separation * focusedIndexVis;
      centerSweep.setAttribute('x1', cx.toFixed(2));
      centerSweep.setAttribute('y1', (topY - 32).toFixed(2));
      centerSweep.setAttribute('x2', cx.toFixed(2));
      centerSweep.setAttribute('y2', (topY + 16).toFixed(2));
      centerSweep.setAttribute('stroke-opacity', sweepAlpha.toFixed(3));
    }
    const centerIndex = centerIndexRef.current;
    if (centerIndex) {
      centerIndex.setAttribute('x1', cx.toFixed(2));
      centerIndex.setAttribute('y1', (topY + 23).toFixed(2));
      centerIndex.setAttribute('x2', cx.toFixed(2));
      centerIndex.setAttribute('y2', (topY + 31).toFixed(2));
      centerIndex.setAttribute('stroke-opacity', focusedIndexVis.toFixed(3));
    }

    // Position upright horizontal milestone buttons just outside their radial pointer tip.
    layout.forEach((entry, idx) => {
      const btn = labelRefs.current[idx];
      if (!btn) return;

      const worldDeg = normalizeSignedDeg(entry.angleDeg + rot);
      const absDeg = Math.abs(worldDeg);
      const rad = ((worldDeg - 90) * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);

      const hoverT = hoverArr[idx] ?? 0;
      const activeT = activeArr[idx] ?? 0;
      const accentT = Math.min(1, Math.max(activeT, hoverT));

      // Keep outer button hit-box stable on hover (no cursor-edge flicker);
      // glide inner content radially in lockstep with the extending tick needle.
      const baseTipOut = lerp(majorOutBase, majorOutActive, activeT);
      const labelGap = lerp(compact ? 28 : 34, compact ? 28 : 32, zoom);
      const horizExtra = Math.abs(cosA) * lerp(14, 6, zoom);
      const labelR = radius + baseTipOut + labelGap + horizExtra;

      const lx = cx + cosA * labelR;
      const ly = cy + sinA * labelR;

      let labelOpacity = 1;
      if (zoom > 0.01) {
        const arcVis =
          absDeg <= 40 ? 1 : absDeg >= 60 ? 0 : 1 - (absDeg - 40) / (60 - 40);
        const focusedLabelAlpha = lerp(0.72 * arcVis, 1, accentT);
        labelOpacity = lerp(1, focusedLabelAlpha, zoom);
      }
      labelOpacity *= introLabelAlpha;

      btn.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate3d(-50%, -50%, 0)`;
      btn.style.opacity = labelOpacity.toFixed(3);
      btn.style.pointerEvents = labelOpacity < 0.15 ? 'none' : 'auto';

      const content = labelContentRefs.current[idx];
      if (content) {
        const lift = hoverT * (1 - activeT) * 4.5;
        content.style.transform = `translate3d(${(cosA * lift).toFixed(2)}px, ${(sinA * lift).toFixed(2)}px, 0)`;
      }
    });

    paintClockHands();
  }, [layout, milestones.length, paintClockHands, tickToMilestoneMap]);

  const snapSpringsImmediate = useCallback(() => {
    introRef.current = 0;
    zoomRef.current = targetZoomRef.current;
    rotRef.current = targetRotRef.current;
    waveEnergyRef.current = 0;
    const count = milestoneCountRef.current;
    syncSpringArray(hoverProgressRef.current, count);
    syncSpringArray(activeProgressRef.current, count);
    for (let i = 0; i < count; i += 1) {
      hoverProgressRef.current[i] = hoveredIndexRef.current === i ? 1 : 0;
      activeProgressRef.current[i] =
        modeRef.current === 'focused' && activeIndexRef.current === i ? 1 : 0;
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
    scheduleRadialSpring({
      rafRef,
      lastTimeRef,
      introRef,
      zoomRef,
      targetZoomRef,
      rotRef,
      targetRotRef,
      waveEnergyRef,
      modeRef,
      activeIndexRef,
      hoveredIndexRef,
      hoverProgressRef,
      activeProgressRef,
      milestoneCountRef,
      draggingRef,
      dragMovedRef,
      paintFrame,
    });
  }, [paintFrame, snapSpringsImmediate]);

  // Keep digital time & timezone readout ticking smoothly in all modes.
  useEffect(() => {
    const update = () => syncDigitalClock(new Date());
    update();
    const timer = window.setInterval(update, 500);
    return () => window.clearInterval(timer);
  }, [syncDigitalClock]);

  // Drive smooth real-time analog clock sweep while in 360° Overview mode.
  useEffect(() => {
    if (mode !== 'overview') return;

    let clockRaf: number | null = null;
    let clockInterval: number | null = null;

    const stopClock = () => {
      if (clockRaf !== null) {
        window.cancelAnimationFrame(clockRaf);
        clockRaf = null;
      }
      if (clockInterval !== null) {
        window.clearInterval(clockInterval);
        clockInterval = null;
      }
    };

    const startClock = () => {
      stopClock();
      if (document.visibilityState === 'hidden') return;
      paintClockHands();

      if (reducedMotionRef.current) {
        clockInterval = window.setInterval(paintClockHands, 1000);
        return;
      }

      const tick = () => {
        if (rafRef.current === null) {
          paintClockHands();
        }
        clockRaf = window.requestAnimationFrame(tick);
      };
      clockRaf = window.requestAnimationFrame(tick);
    };

    startClock();
    document.addEventListener('visibilitychange', startClock);

    return () => {
      stopClock();
      document.removeEventListener('visibilitychange', startClock);
    };
  }, [mode, paintClockHands]);

  // Measure stage container & react cleanly to viewport resize and reduced motion.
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
      stageSizeRef.current = {
        width: el.clientWidth,
        height: el.clientHeight,
      };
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

  const focusMilestone = useCallback(
    (index: number) => {
      unlockDialAudio();
      const safe = Math.max(0, Math.min(milestones.length - 1, index));
      syncSpringArray(hoverProgressRef.current, milestones.length);
      syncSpringArray(activeProgressRef.current, milestones.length);
      activeProgressRef.current[safe] = Math.max(
        activeProgressRef.current[safe],
        hoverProgressRef.current[safe],
      );
      hoveredIndexRef.current = null;
      setHoveredIndex(null);
      modeRef.current = 'focused';
      activeIndexRef.current = safe;
      setMode('focused');
      setActiveIndex(safe);
      targetZoomRef.current = 1;
      targetRotRef.current = -(layout[safe]?.angleDeg ?? 0);
      startLoop();
    },
    [layout, milestones.length, startLoop],
  );

  const returnToOverview = useCallback(() => {
    modeRef.current = 'overview';
    setMode('overview');
    setHoveredIndex(null);
    hoveredIndexRef.current = null;
    targetZoomRef.current = 0;
    targetRotRef.current = 0;
    startLoop();
    if (window.scrollY > 0) {
      window.scrollTo({
        top: 0,
        behavior: reducedMotionRef.current ? 'auto' : 'smooth',
      });
    }
  }, [startLoop]);

  const handleMilestoneClick = (index: number) => {
    if (dragMovedRef.current) return;
    if (modeRef.current === 'focused' && activeIndexRef.current === index) {
      returnToOverview();
      return;
    }
    focusMilestone(index);
  };

  const handleMilestoneHover = (index: number | null) => {
    if (hoveredIndexRef.current === index) return;
    hoveredIndexRef.current = index;
    setHoveredIndex(index);
    startLoop();
  };

  // Keyboard controls: Left/Right to step milestones, Escape to return to 360° Overview.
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
      if (modeRef.current !== 'focused') return;

      if (event.key === 'Escape') {
        event.preventDefault();
        returnToOverview();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        focusMilestone(activeIndexRef.current + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        focusMilestone(activeIndexRef.current - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMilestone, returnToOverview]);

  // Tactile horizontal drag scrubbing on the upper arc in focused mode.
  const findNearestMilestone = useCallback(
    (rotDeg: number) => {
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      layout.forEach((entry, idx) => {
        const dist = Math.abs(normalizeSignedDeg(entry.angleDeg + rotDeg));
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    },
    [layout],
  );

  const handleArcPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (modeRef.current !== 'focused' || event.button !== 0) return;
    unlockDialAudio();
    draggingRef.current = true;
    dragMovedRef.current = false;
    pointerMovedRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartYRef.current = event.clientY;
    dragStartRotRef.current = rotRef.current;
  };

  const handleArcPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - dragStartXRef.current;
    const dy = event.clientY - dragStartYRef.current;
    if (!pointerMovedRef.current && Math.hypot(dx, dy) > 6) {
      pointerMovedRef.current = true;
    }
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

    const degPerPx = 0.14;
    const rawRot = dragStartRotRef.current + dx * degPerPx;
    const minRot = -maxAngle;
    const maxRot = -minAngle;
    const maxOvershoot = 10;
    let boundedRot = rawRot;
    if (rawRot < minRot) {
      boundedRot = minRot - Math.min(maxOvershoot, (minRot - rawRot) * 0.18);
    } else if (rawRot > maxRot) {
      boundedRot = maxRot + Math.min(maxOvershoot, (rawRot - maxRot) * 0.18);
    }

    targetRotRef.current = boundedRot;
    startLoop();

    const nearest = findNearestMilestone(boundedRot);
    if (nearest !== activeIndexRef.current) {
      activeIndexRef.current = nearest;
      setActiveIndex(nearest);
    }
  };

  const handleArcPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (dragMovedRef.current) {
      const snapped = findNearestMilestone(targetRotRef.current);
      focusMilestone(snapped);
      window.setTimeout(() => {
        dragMovedRef.current = false;
      }, 40);
      return;
    }
    // Clean click outside the story card / around the arc returns to 360° Overview.
    if (
      event.type === 'pointerup' &&
      !pointerMovedRef.current &&
      modeRef.current === 'focused'
    ) {
      returnToOverview();
    }
  };

  const handleCopyContact = async (key: ContactKey, value: string) => {
    const ok = await copyText(value);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopiedContact({ key, ok });
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedContact(null);
      copyTimerRef.current = null;
    }, COPY_FEEDBACK_MS);
  };

  const activeMilestone = milestones[activeIndex] ?? milestones[0];
  const isFocused = mode === 'focused';

  return (
    <main
      id="main-content"
      className="about-radial-page"
      data-mode={mode}
      data-dragging={dragging ? 'true' : 'false'}
      lang={zh ? 'zh-CN' : 'en'}
    >
      <h1 className="visually-hidden">
        {zh ? '关于徐现雨 · 时间轴' : 'About Xu Xianyu — Radial Timeline'}
      </h1>

      {/* Full-viewport interactive optical radial dial stage */}
      <div
        ref={stageRef}
        className="rt-stage"
        onPointerDown={handleArcPointerDown}
        onPointerMove={handleArcPointerMove}
        onPointerUp={handleArcPointerUp}
        onPointerCancel={handleArcPointerUp}
      >
        {/* Crisp 1px vector ring of 120 radiating ticks */}
        <svg ref={svgRef} className="rt-svg" aria-hidden="true">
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
            stroke="var(--rt-accent, #ff670d)"
            strokeWidth="1.5"
            strokeOpacity="0"
            strokeLinecap="butt"
          />
          <line
            ref={centerIndexRef}
            stroke="var(--rt-accent, #ff670d)"
            strokeWidth="1.35"
            strokeOpacity="0"
            strokeLinecap="butt"
          />
          <g ref={clockGroupRef} opacity="0">
            <line
              ref={hourHandRef}
              stroke="#171717"
              strokeWidth="2.35"
              strokeOpacity="0.9"
              strokeLinecap="butt"
            />
            <line
              ref={minuteHandRef}
              stroke="#171717"
              strokeWidth="1.55"
              strokeOpacity="0.85"
              strokeLinecap="butt"
            />
            <line
              ref={secondHandRef}
              stroke="var(--rt-accent, #ff670d)"
              strokeWidth="1.15"
              strokeOpacity="0.96"
              strokeLinecap="butt"
            />
            <circle ref={pivotOuterRef} r="3.2" fill="#171717" />
            <circle
              ref={pivotInnerRef}
              r="1.5"
              fill="var(--rt-accent, #ff670d)"
            />
          </g>
        </svg>

        {/* Horizontal upright milestone buttons anchored beyond radial pointer tips */}
        <div
          className="rt-labels"
          role="tablist"
          aria-label={zh ? '个人经历时间轴' : 'Personal radial timeline'}
        >
          {milestones.map((item, idx) => {
            const isActive = isFocused && idx === activeIndex;
            const isHovered = hoveredIndex === idx;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  labelRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${item.title[language]} ${item.year}`}
                className={`rt-label ${isActive ? 'is-active' : ''} ${isHovered ? 'is-hovered' : ''}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => handleMilestoneClick(idx)}
                onMouseEnter={() => handleMilestoneHover(idx)}
                onMouseLeave={() => handleMilestoneHover(null)}
                onFocus={() => handleMilestoneHover(idx)}
                onBlur={() => handleMilestoneHover(null)}
              >
                <span
                  ref={(el) => {
                    labelContentRefs.current[idx] = el;
                  }}
                  className="rt-label__content"
                >
                  <span className="rt-label__title">
                    {item.title[language]}
                  </span>
                  <span className="rt-label__year">{item.year}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Focused Archival Story Card tucked cleanly beneath the 12 o'clock orange tick */}
        <section
          className="rt-story"
          data-visible={isFocused ? 'true' : 'false'}
          aria-hidden={!isFocused}
          aria-live="polite"
        >
          <article
            key={activeMilestone.id}
            className="rt-story__inner"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="rt-story__media">
              <BufferedImage
                src={activeMilestone.image}
                alt={activeMilestone.imageAlt[language]}
                width={960}
                height={576}
                sizes="(max-width: 640px) 92vw, 460px"
                preload
                loading="eager"
                fetchPriority="high"
                fillContainer
                className="rt-story__img"
                style={{
                  objectPosition: activeMilestone.imagePosition ?? '50% 50%',
                }}
              />
            </div>

            <h2 className="rt-story__subtitle">
              {activeMilestone.subtitle[language]}
            </h2>

            <div className="rt-story__body">
              {activeMilestone.paragraphs.map((para, idx) => (
                <p key={idx}>{para[language]}</p>
              ))}
            </div>

            {activeMilestone.showContacts ? (
              <div className="rt-story__actions">
                {ABOUT_CONTACTS.map((contact) => {
                  const copied = copiedContact?.key === contact.key;
                  return (
                    <button
                      key={contact.key}
                      type="button"
                      className="rt-story__action"
                      onClick={() =>
                        void handleCopyContact(contact.key, contact.value)
                      }
                    >
                      <span>{contact.label[language]}</span>
                      <span className="rt-story__action-val">
                        {copied
                          ? copiedContact.ok
                            ? zh
                              ? '已复制'
                              : 'Copied'
                            : contact.value
                          : contact.value}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {activeMilestone.links && activeMilestone.links.length > 0 ? (
              <div className="rt-story__links">
                {activeMilestone.links.map((entry) => (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    className="rt-story__link"
                  >
                    <span>{entry.label[language]}</span>
                    <ArrowUpRight
                      size={13}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            ) : null}
          </article>
        </section>

        {/* Live local time + UTC offset shown beneath the 360° clock */}
        <div
          className="rt-clock-readout"
          data-visible={!isFocused ? 'true' : 'false'}
          aria-hidden={isFocused}
          aria-label={zh ? '当前时间与时区' : 'Local time and timezone'}
        >
          <span ref={digitalTimeRef} className="rt-clock-readout__time" />
          <span className="rt-clock-readout__sep" aria-hidden="true" />
          <span ref={digitalTzRef} className="rt-clock-readout__tz" />
        </div>
      </div>
    </main>
  );
}
