'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  EditorialHighlightProvider,
  HighlightableText,
} from '@/components/blocks/editorial-highlighter';
import { getNextHeroSlide } from '@/lib/home-gallery';
import type { PublishedProject } from '@/lib/projects';
import type { EditorialSpecimenId } from '@/lib/writing';
import { ProjectPrototypeOverlay } from './project-prototype-overlay';
import {
  FiltraCommitChainSpecimen,
  FiltraCompositionGrammarSpecimen,
  FiltraConfidentialityLockSpecimen,
  FiltraConsoleFlowSpecimen,
  FiltraConsoleGuardrailsSpecimen,
  FiltraDesignColorSpecimen,
  FiltraDesignSpacingSpecimen,
  FiltraDesignTypeSpecimen,
  FiltraDomainContextSpecimen,
  FiltraFiveLayerArchSpecimen,
  FiltraFourTerminalsSpecimen,
  FiltraLifetimeMathSpecimen,
  FiltraMobileFlowSpecimen,
  FiltraOpsLoopsSpecimen,
  FiltraPairedCartridgesSpecimen,
  FiltraResistanceLoopSpecimen,
  FiltraScopeConvergenceSpecimen,
  FiltraScreenFlowSpecimen,
  FiltraStakeholderDeadlockSpecimen,
  FiltraStationFlowSpecimen,
  FiltraStationFrontSpecimen,
  FiltraTwoLifelinesSpecimen,
  FiltraUnitLifecycleSpecimen,
  FiltraWindTunnelSpecimen,
} from './filtra-specimens';
import {
  RenboAlarmMatrixSpecimen,
  RenboReadingHonestySpecimen,
  RenboSkuConfigSpecimen,
} from './renbo-specimens';
import {
  SchneiderContrastSpecimen,
  SchneiderDesignColorSpecimen,
  SchneiderDesignIconsSpecimen,
  SchneiderDesignTypeSpecimen,
  SchneiderGuardrailsSpecimen,
  SchneiderLightPolaritySpecimen,
  SchneiderScaleCutsSpecimen,
  SchneiderScaleFloorSpecimen,
  SchneiderTouchErgonomicsSpecimen,
  SchneiderVisualErgonomicsSpecimen,
} from './schneider-specimens';
import './project-editorial.css';

const RULER_TICK_PITCH = 7.2;
const RULER_MIN_TICK_PITCH = 6.4;
const RULER_MAX_TICK_PITCH = 8.5;
const RULER_SUBDIVISION_STEPS = [10, 5, 4, 3, 2, 1] as const;
const RULER_DEFAULT_HEIGHT = 360;
const RULER_DEFAULT_TICKS = 51;
const RULER_MIN_HEIGHT = 252;
const RULER_MAX_HEIGHT = 520;
const RULER_MAX_VH_RATIO = 0.6;
const RULER_STATION_COMFORT_GAP = 44;
const RULER_DENSE_GAP_THRESHOLD_PX = 24;
const RULER_CHAPTER_ANCHOR_TOP = 96;
const RULER_ACTIVE_TOLERANCE_PX = 28;
const RULER_TOP_LOCK_Y = 72;
const RULER_DOWN_DELTA = 12;
const RULER_UP_DELTA = 18;
const RULER_IDLE_MS = 3000;
const RULER_BOTTOM_GUARD = 24;
const COMPACT_TOC_SUBDIVISIONS = 5; // 5 equal intervals = 4 minor ticks per chapter segment
const COMPACT_TOC_TICK_PITCH = 7; // exact 7 px pitch between every adjacent tick (35 px per chapter)

interface RulerStation {
  id: string;
  label: string;
}

interface RulerMetrics {
  height: number;
  tickCount: number;
  stationTicks: number[];
  dense: boolean;
}

function buildUniformRulerMetrics(
  stationCount: number,
  viewportHeight: number,
): RulerMetrics {
  if (stationCount <= 1) {
    return {
      height: RULER_DEFAULT_HEIGHT,
      tickCount: RULER_DEFAULT_TICKS,
      stationTicks: stationCount === 1 ? [0] : [],
      dense: false,
    };
  }

  const segments = stationCount - 1;
  const maxHeight = Math.max(
    RULER_MIN_HEIGHT,
    Math.min(RULER_MAX_HEIGHT, Math.floor(viewportHeight * RULER_MAX_VH_RATIO)),
  );

  // Choose the largest uniform subdivision step (10 -> 5 -> 4 -> 3 -> 2 -> 1)
  // that keeps fine tick pitch clean inside the viewport envelope.
  let subdivisions: number =
    RULER_SUBDIVISION_STEPS[RULER_SUBDIVISION_STEPS.length - 1];
  for (const candidate of RULER_SUBDIVISION_STEPS) {
    if (segments * candidate * RULER_MIN_TICK_PITCH <= maxHeight) {
      subdivisions = candidate;
      break;
    }
  }

  const intervals = segments * subdivisions;
  const preferredHeight = Math.max(
    intervals * RULER_TICK_PITCH,
    Math.min(
      segments * RULER_STATION_COMFORT_GAP,
      intervals * RULER_MAX_TICK_PITCH,
    ),
  );
  const height = Math.round(
    Math.max(
      Math.min(RULER_MIN_HEIGHT, intervals * RULER_MAX_TICK_PITCH),
      Math.min(maxHeight, preferredHeight),
    ),
  );
  const stationTicks = Array.from(
    { length: stationCount },
    (_, index) => index * subdivisions,
  );
  const stationGapPx = height / segments;

  return {
    height,
    tickCount: intervals + 1,
    stationTicks,
    dense: stationGapPx < RULER_DENSE_GAP_THRESHOLD_PX,
  };
}

function isSameRulerMetrics(a: RulerMetrics, b: RulerMetrics): boolean {
  if (
    a.height !== b.height ||
    a.tickCount !== b.tickCount ||
    a.dense !== b.dense ||
    a.stationTicks.length !== b.stationTicks.length
  ) {
    return false;
  }
  for (let i = 0; i < a.stationTicks.length; i += 1) {
    if (a.stationTicks[i] !== b.stationTicks[i]) return false;
  }
  return true;
}

/**
 * Parses lightweight `==keyword==` annotations in editorial copy into
 * hand-drawn Braun-orange underlines, cycling across 3 organic stroke variants.
 */
function renderEditorialText(text: string): ReactNode {
  if (!text.includes('==')) return text;

  const parts = text.split(/(==[^=]+==)/g);
  let markIdx = 0;

  return parts.map((segment, index) => {
    if (
      segment.startsWith('==') &&
      segment.endsWith('==') &&
      segment.length > 4
    ) {
      const content = segment.slice(2, -2);
      const variant = (markIdx + content.length) % 3;
      markIdx += 1;
      return (
        <mark
          key={index}
          className="editorial-hand-underline"
          data-stroke={String(variant)}
        >
          {content}
        </mark>
      );
    }
    return segment;
  });
}

function renderSpecimen(id: EditorialSpecimenId, language: 'zh' | 'en') {
  switch (id) {
    case 'schneider-ergo-touch':
      return <SchneiderTouchErgonomicsSpecimen language={language} />;
    case 'schneider-ergo-vision':
      return <SchneiderVisualErgonomicsSpecimen language={language} />;
    case 'schneider-scale-floor':
      return <SchneiderScaleFloorSpecimen language={language} />;
    case 'schneider-scale-cuts':
      return <SchneiderScaleCutsSpecimen language={language} />;
    case 'schneider-contrast':
      return <SchneiderContrastSpecimen language={language} />;
    case 'schneider-light-polarity':
      return <SchneiderLightPolaritySpecimen language={language} />;
    case 'schneider-guardrails':
      return <SchneiderGuardrailsSpecimen language={language} />;
    case 'schneider-ds-color':
      return <SchneiderDesignColorSpecimen language={language} />;
    case 'schneider-ds-type':
      return <SchneiderDesignTypeSpecimen language={language} />;
    case 'schneider-ds-icons':
      return <SchneiderDesignIconsSpecimen language={language} />;
    case 'filtra-confidentiality-lock':
      return <FiltraConfidentialityLockSpecimen language={language} />;
    case 'filtra-resistance-loop':
      return <FiltraResistanceLoopSpecimen language={language} />;
    case 'filtra-stakeholder-deadlock':
      return <FiltraStakeholderDeadlockSpecimen language={language} />;
    case 'filtra-five-layer-arch':
      return <FiltraFiveLayerArchSpecimen language={language} />;
    case 'filtra-two-lifelines':
      return <FiltraTwoLifelinesSpecimen language={language} />;
    case 'filtra-domain-context':
      return <FiltraDomainContextSpecimen language={language} />;
    case 'filtra-unit-lifecycle':
      return <FiltraUnitLifecycleSpecimen language={language} />;
    case 'filtra-paired-cartridges':
      return <FiltraPairedCartridgesSpecimen language={language} />;
    case 'filtra-lifetime-math':
      return <FiltraLifetimeMathSpecimen language={language} />;
    case 'filtra-station-front':
      return <FiltraStationFrontSpecimen language={language} />;
    case 'filtra-commit-chain':
      return <FiltraCommitChainSpecimen language={language} />;
    case 'filtra-ops-loops':
      return <FiltraOpsLoopsSpecimen language={language} />;
    case 'filtra-four-terminals':
      return <FiltraFourTerminalsSpecimen language={language} />;
    case 'filtra-console-guardrails':
      return <FiltraConsoleGuardrailsSpecimen language={language} />;
    case 'filtra-flow-station':
      return <FiltraStationFlowSpecimen language={language} />;
    case 'filtra-flow-console':
      return <FiltraConsoleFlowSpecimen language={language} />;
    case 'filtra-flow-mobile':
      return <FiltraMobileFlowSpecimen language={language} />;
    case 'filtra-flow-screen':
      return <FiltraScreenFlowSpecimen language={language} />;
    case 'filtra-ds-color':
      return <FiltraDesignColorSpecimen language={language} />;
    case 'filtra-ds-type':
      return <FiltraDesignTypeSpecimen language={language} />;
    case 'filtra-ds-spacing':
      return <FiltraDesignSpacingSpecimen language={language} />;
    case 'filtra-composition-grammar':
      return <FiltraCompositionGrammarSpecimen language={language} />;
    case 'filtra-wind-tunnel':
      return <FiltraWindTunnelSpecimen language={language} />;
    case 'filtra-scope-convergence':
      return <FiltraScopeConvergenceSpecimen language={language} />;
    case 'renbo-sku-config':
      return <RenboSkuConfigSpecimen language={language} />;
    case 'renbo-alarm-matrix':
      return <RenboAlarmMatrixSpecimen language={language} />;
    case 'renbo-reading-honesty':
      return <RenboReadingHonestySpecimen language={language} />;
  }
}

export function ProjectEditorial({
  project,
  canEditHighlights = false,
}: {
  project: PublishedProject;
  canEditHighlights?: boolean;
}) {
  const { language } = useSiteLanguage();
  const zh = language === 'zh';
  const [prototypeOpen, setPrototypeOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('overview');
  const [rulerLabelsVisible, setRulerLabelsVisible] = useState(true);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLElement>(null);
  const scanlineRef = useRef<HTMLDivElement>(null);
  const tocListRef = useRef<HTMLDivElement>(null);
  const rulerIdleTimerRef = useRef<number | null>(null);
  const rulerHoverRef = useRef(false);
  const rulerFocusRef = useRef(false);

  // Enable the compact prototype-first reading column on migrated interactive case studies.
  const useCompactLayout =
    project.slug === 'schneider-electric' ||
    project.slug === 'renbo-oil-mist' ||
    project.slug === 'filtra';
  // Trial frameless exhibition-paper layout (no boxed white sheet) on Renbo.
  const isFramelessSheet = project.slug === 'renbo-oil-mist';
  // Enable the equal-pitch micro-ruler left directory on compact case studies and CAMERICH pavilions.
  const useCompactToc =
    useCompactLayout ||
    project.slug === 'camerich-interaction' ||
    project.slug === 'camerich-bamboo-field';

  const nextSlide = getNextHeroSlide(project.slug);
  const chapters = useMemo(() => project.chapters ?? [], [project.chapters]);
  const editorial = project.editorial;
  const openingText =
    editorial?.opening?.[language] ??
    editorial?.openingLeft?.[language] ??
    project.description?.[language] ??
    null;

  const hasExplicitOverview = useMemo(
    () => chapters.some((chapter) => chapter.id === 'overview'),
    [chapters],
  );

  // Unified ruler stations: overview + chapters (numeric prefix stripped).
  const rulerStations = useMemo<RulerStation[]>(() => {
    const chapterStations = chapters.map((chapter) => ({
      id: chapter.id,
      label: (
        chapter.shortTitle?.[language] ?? chapter.heading[language]
      ).replace(/^\d+\s*[·•.-]\s*/, ''),
    }));
    if (hasExplicitOverview) {
      return chapterStations;
    }
    return [
      { id: 'overview', label: zh ? '概览' : 'Overview' },
      ...chapterStations,
    ];
  }, [chapters, hasExplicitOverview, language, zh]);

  const compactTocTickCount =
    rulerStations.length > 1
      ? (rulerStations.length - 1) * COMPACT_TOC_SUBDIVISIONS + 1
      : rulerStations.length;
  const compactTocHeight = Math.max(
    1,
    (compactTocTickCount - 1) * COMPACT_TOC_TICK_PITCH + 1,
  );

  const [rulerMetrics, setRulerMetrics] = useState<RulerMetrics>(() => {
    const initialChapters = project.chapters ?? [];
    const initialCount = initialChapters.some((ch) => ch.id === 'overview')
      ? initialChapters.length
      : 1 + initialChapters.length;
    return buildUniformRulerMetrics(initialCount, 900);
  });
  const rulerHeightRef = useRef(rulerMetrics.height);
  const stationAnchorsRef = useRef<number[]>([]);
  const syncScrollRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    document.title = `${project.title[language]} — Xu Xianyu`;
  }, [language, project.title]);

  // Measure uniform equal-interval ruler geometry for any chapter count, and
  // record each chapter's scroll anchor within the foreground detail stage so
  // the scanline glides piecewise-linearly and locks onto every major tick.
  useEffect(() => {
    let measureRaf = 0;

    const measureRuler = () => {
      measureRaf = 0;
      const stageEl = stageRef.current;
      if (!stageEl) return;

      const vh = window.innerHeight || 900;
      const stageRect = stageEl.getBoundingClientRect();
      const stageTop = stageRect.top + window.scrollY;
      const stageScrollEnd = Math.max(1, stageEl.offsetHeight - vh);

      const anchors: number[] = [];
      for (let i = 0; i < rulerStations.length; i += 1) {
        if (i === 0) {
          anchors.push(0);
          continue;
        }
        const el = document.getElementById(rulerStations[i].id);
        const fallback =
          (i / Math.max(1, rulerStations.length - 1)) * stageScrollEnd;
        const raw = el
          ? el.getBoundingClientRect().top +
            window.scrollY -
            stageTop -
            RULER_CHAPTER_ANCHOR_TOP
          : fallback;
        const clamped = Math.max(0, Math.min(stageScrollEnd, raw));
        const prev = anchors[i - 1] ?? 0;
        anchors.push(Math.max(prev, clamped));
      }
      stationAnchorsRef.current = anchors;

      const nextMetrics = buildUniformRulerMetrics(rulerStations.length, vh);
      rulerHeightRef.current = nextMetrics.height;
      setRulerMetrics((prev) =>
        isSameRulerMetrics(prev, nextMetrics) ? prev : nextMetrics,
      );
      syncScrollRef.current?.();
    };

    const scheduleMeasure = () => {
      if (!measureRaf) {
        measureRaf = window.requestAnimationFrame(measureRuler);
      }
    };

    scheduleMeasure();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && stageRef.current
        ? new ResizeObserver(scheduleMeasure)
        : null;
    if (resizeObserver && stageRef.current) {
      resizeObserver.observe(stageRef.current);
    }

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    let active = true;
    document.fonts?.ready
      .then(() => {
        if (active) scheduleMeasure();
      })
      .catch(() => {});

    return () => {
      active = false;
      if (measureRaf) window.cancelAnimationFrame(measureRaf);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [rulerStations]);

  // Smooth rAF scroll sync for the stage-scoped left optical vernier ruler,
  // margin-confined Braun scanline, and header-matched immersive visibility.
  useEffect(() => {
    let rafId = 0;
    let lastY = Math.max(0, window.scrollY);
    let accumDelta = 0;

    const clearRulerIdleTimer = () => {
      if (rulerIdleTimerRef.current !== null) {
        window.clearTimeout(rulerIdleTimerRef.current);
        rulerIdleTimerRef.current = null;
      }
    };

    const scheduleRulerIdleHide = () => {
      clearRulerIdleTimer();
      if (
        rulerHoverRef.current ||
        rulerFocusRef.current ||
        window.scrollY <= RULER_TOP_LOCK_Y
      ) {
        return;
      }
      rulerIdleTimerRef.current = window.setTimeout(() => {
        rulerIdleTimerRef.current = null;
        if (
          !rulerHoverRef.current &&
          !rulerFocusRef.current &&
          window.scrollY > RULER_TOP_LOCK_Y
        ) {
          setRulerLabelsVisible(false);
        }
      }, RULER_IDLE_MS);
    };

    const update = () => {
      rafId = 0;
      const y = Math.max(0, window.scrollY);
      const vh = window.innerHeight || 900;
      const docMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - vh,
      );

      // Compute progress strictly against the foreground detail stage height.
      // Piecewise-linear mapping across real chapter scroll anchors keeps the
      // equal-interval ticks visually crisp while landing the orange scanline
      // dead-center on each major tick when reaching or clicking that chapter.
      const stageEl = stageRef.current;
      const stageTop = stageEl
        ? stageEl.getBoundingClientRect().top + window.scrollY
        : 0;
      const stageScrollEnd = stageEl
        ? Math.max(1, stageEl.offsetHeight - vh)
        : docMaxScroll;
      const stageScrollY = Math.max(0, Math.min(stageScrollEnd, y - stageTop));

      const anchors = stationAnchorsRef.current;
      let progress = stageScrollY / stageScrollEnd;
      if (anchors.length >= 2) {
        const segments = anchors.length - 1;
        const lastAnchor = anchors[segments];
        if (stageScrollY >= lastAnchor) {
          progress = 1;
        } else {
          for (let i = 0; i < segments; i += 1) {
            const startY = anchors[i];
            const endY = anchors[i + 1];
            if (stageScrollY <= endY || i === segments - 1) {
              const span = endY - startY;
              const local =
                span > 0
                  ? Math.max(0, Math.min(1, (stageScrollY - startY) / span))
                  : 1;
              progress = (i + local) / segments;
              break;
            }
          }
        }
      }

      const chromeEl = chromeRef.current;
      const chromeHeight = chromeEl?.clientHeight || vh;
      const rulerHeight = rulerHeightRef.current;
      const rulerTop = chromeHeight / 2 - rulerHeight / 2;
      const scanY = rulerTop + progress * rulerHeight;

      if (scanlineRef.current) {
        scanlineRef.current.style.setProperty(
          '--editorial-scan-y',
          `${scanY.toFixed(1)}px`,
        );
      }
      if (tocListRef.current) {
        tocListRef.current.style.setProperty(
          '--editorial-toc-progress',
          progress.toFixed(4),
        );
      }

      // Sync active section with the exact chapter anchor line (plus small tolerance)
      // so the highlighted title flips in unison as the scanline reaches its major tick.
      let currentId = rulerStations[0]?.id ?? 'overview';
      if (anchors.length === rulerStations.length) {
        for (let i = 1; i < anchors.length; i += 1) {
          if (stageScrollY >= anchors[i] - RULER_ACTIVE_TOLERANCE_PX) {
            currentId = rulerStations[i].id;
          }
        }
      } else {
        const threshold = RULER_CHAPTER_ANCHOR_TOP + RULER_ACTIVE_TOLERANCE_PX;
        for (const ch of chapters) {
          const el = document.getElementById(ch.id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= threshold) {
            currentId = ch.id;
          }
        }
      }
      if (progress >= 0.99 && chapters.length > 0) {
        currentId = chapters[chapters.length - 1].id;
      }
      setActiveSectionId((prev) => (prev === currentId ? prev : currentId));

      // Mirror SiteHeader's scroll-down / idle hide and scroll-up / top reveal.
      const delta = y - lastY;
      lastY = y;

      if (y <= RULER_TOP_LOCK_Y) {
        accumDelta = 0;
        clearRulerIdleTimer();
        setRulerLabelsVisible(true);
        return;
      }

      if (delta === 0) return;

      if (delta < 0 && y >= docMaxScroll - RULER_BOTTOM_GUARD) {
        return;
      }

      if ((delta > 0 && accumDelta < 0) || (delta < 0 && accumDelta > 0)) {
        accumDelta = 0;
      }
      accumDelta += delta;

      if (accumDelta >= RULER_DOWN_DELTA) {
        accumDelta = 0;
        clearRulerIdleTimer();
        if (!rulerHoverRef.current && !rulerFocusRef.current) {
          setRulerLabelsVisible(false);
        }
      } else if (accumDelta <= -RULER_UP_DELTA) {
        accumDelta = 0;
        setRulerLabelsVisible(true);
        scheduleRulerIdleHide();
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onRulerEnter = () => {
      rulerHoverRef.current = true;
      clearRulerIdleTimer();
      setRulerLabelsVisible(true);
    };

    const onRulerLeave = () => {
      rulerHoverRef.current = false;
      scheduleRulerIdleHide();
    };

    const onRulerFocusIn = () => {
      rulerFocusRef.current = true;
      clearRulerIdleTimer();
      setRulerLabelsVisible(true);
    };

    const onRulerFocusOut = (event: FocusEvent) => {
      const nav = rulerRef.current;
      if (nav && nav.contains(event.relatedTarget as Node | null)) return;
      rulerFocusRef.current = false;
      scheduleRulerIdleHide();
    };

    const navEl = rulerRef.current;
    navEl?.addEventListener('mouseenter', onRulerEnter);
    navEl?.addEventListener('mouseleave', onRulerLeave);
    navEl?.addEventListener('focusin', onRulerFocusIn);
    navEl?.addEventListener('focusout', onRulerFocusOut);

    syncScrollRef.current = update;
    update();
    if (window.scrollY > RULER_TOP_LOCK_Y) {
      scheduleRulerIdleHide();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      syncScrollRef.current = null;
      clearRulerIdleTimer();
      navEl?.removeEventListener('mouseenter', onRulerEnter);
      navEl?.removeEventListener('mouseleave', onRulerLeave);
      navEl?.removeEventListener('focusin', onRulerFocusIn);
      navEl?.removeEventListener('focusout', onRulerFocusOut);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [chapters, rulerStations]);

  const handleClosePrototype = useCallback(() => {
    setPrototypeOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const scrollToChapter = (id: string) => {
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';

    if (id === 'overview' && rulerStations[0]?.id === 'overview') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    const stageEl = stageRef.current;
    const vh = window.innerHeight || 900;
    const stageTop = stageEl
      ? stageEl.getBoundingClientRect().top + window.scrollY
      : 0;
    const stageScrollEnd = stageEl
      ? Math.max(0, stageEl.offsetHeight - vh)
      : Math.max(0, document.documentElement.scrollHeight - vh);
    const targetTop =
      target.getBoundingClientRect().top +
      window.scrollY -
      RULER_CHAPTER_ANCHOR_TOP;
    const clampedTop = Math.max(
      stageTop,
      Math.min(stageTop + stageScrollEnd, targetTop),
    );
    window.scrollTo({ top: clampedTop, behavior });
  };

  const majorTickMap = useMemo(() => {
    const map = new Map<number, RulerStation>();
    rulerStations.forEach((station, index) => {
      const tickIndex = rulerMetrics.stationTicks[index];
      if (typeof tickIndex === 'number') {
        map.set(tickIndex, station);
      }
    });
    return map;
  }, [rulerMetrics.stationTicks, rulerStations]);

  const renderPrototypePlate = (attachFocusRef = false) =>
    project.prototype ? (
      <figure className="editorial-specimen">
        <div className="editorial-proto-plate">
          <button
            ref={attachFocusRef ? triggerRef : undefined}
            type="button"
            className="editorial-proto-plate__trigger"
            style={{
              aspectRatio: `${project.prototype.width} / ${project.prototype.height}`,
            }}
            onClick={() => setPrototypeOpen(true)}
          >
            {project.prototype.previewImage ? (
              <Image
                src={project.prototype.previewImage}
                alt={`${project.title[language]} — ${zh ? '交互原型预览' : 'Interactive prototype preview'}`}
                width={project.prototype.width}
                height={project.prototype.height}
                sizes="(max-width: 960px) 100vw, 820px"
                className="editorial-proto-plate__img"
                unoptimized
              />
            ) : null}
            <span className="editorial-proto-plate__veil" aria-hidden="true" />
            <span className="editorial-proto-plate__cta">
              <span>
                {project.prototype.ctaLabel?.[language] ??
                  (zh ? '运行交互仿真原型' : 'Launch Interactive Prototype')}
              </span>
              <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
            </span>
          </button>
        </div>
      </figure>
    ) : null;

  const renderCoverPlate = () =>
    !project.prototype && project.cover ? (
      <figure className="editorial-specimen editorial-photo-plate editorial-photo-plate--opening">
        <div className="editorial-photo-plate__frame">
          <Image
            src={project.cover.src}
            alt={project.cover.alt}
            width={project.cover.width ?? 1500}
            height={project.cover.height ?? 1000}
            sizes="(max-width: 960px) 100vw, 680px"
            priority
            unoptimized
            className="editorial-photo-plate__img"
          />
        </div>
        {project.cover.caption ? (
          <figcaption className="editorial-specimen__caption">
            {project.cover.caption[language]}
          </figcaption>
        ) : null}
      </figure>
    ) : null;

  const placardItems = editorial?.placard ?? [];
  const identityName =
    placardItems.length > 0 ? placardItems[0].text[language] : null;
  const identityYear =
    placardItems.length > 0
      ? placardItems[placardItems.length - 1].text[language]
      : null;
  const identityTags =
    placardItems.length > 2
      ? placardItems.slice(1, -1).map((item) => item.text[language])
      : placardItems.length === 2
        ? [placardItems[0].text[language]]
        : [];

  return (
    <EditorialHighlightProvider
      slug={project.slug}
      language={language}
      editable={canEditHighlights}
    >
      <div
        className={`editorial-page${useCompactLayout ? ' editorial-page--compact' : ''}${isFramelessSheet ? ' editorial-page--frameless' : ''}`}
        data-editorial-sheet="true"
        lang={zh ? 'zh-CN' : 'en'}
      >
        {/* Foreground detail stage: desk + sheet + stage-scoped sticky navigation */}
        <div ref={stageRef} className="editorial-stage">
          {useCompactToc ? (
            <div className="editorial-toc-track" aria-hidden="false">
              <nav
                className={`editorial-toc${isFramelessSheet ? ' editorial-toc--plain' : ''}`}
                aria-label={
                  isFramelessSheet
                    ? zh
                      ? '章节目录'
                      : 'Chapter directory'
                    : zh
                      ? '章节刻度目录'
                      : 'Chapter ruler directory'
                }
              >
                {isFramelessSheet ? (
                  <div className="editorial-toc__plain-list">
                    {rulerStations.map((station) => {
                      const isActive = station.id === activeSectionId;
                      return (
                        <button
                          key={station.id}
                          type="button"
                          className={`editorial-toc__plain-item${isActive ? ' is-active' : ''}`}
                          aria-current={isActive ? 'location' : undefined}
                          onClick={() => scrollToChapter(station.id)}
                        >
                          <span className="editorial-toc__label">
                            {station.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    ref={tocListRef}
                    className="editorial-toc__list"
                    style={{ height: `${compactTocHeight}px` }}
                  >
                    <span className="editorial-toc__caret" aria-hidden="true" />
                    {Array.from(
                      { length: compactTocTickCount },
                      (_, tickIndex) => {
                        const isMajor =
                          tickIndex % COMPACT_TOC_SUBDIVISIONS === 0;
                        const station = isMajor
                          ? rulerStations[tickIndex / COMPACT_TOC_SUBDIVISIONS]
                          : undefined;
                        const isActive = station
                          ? station.id === activeSectionId
                          : false;
                        return (
                          <div
                            key={tickIndex}
                            className={`editorial-toc__tick-row ${station ? 'is-major' : ''} ${isActive ? 'is-active' : ''}`}
                          >
                            {station ? (
                              <button
                                type="button"
                                className={`editorial-toc__item ${isActive ? 'is-active' : ''}`}
                                aria-current={isActive ? 'location' : undefined}
                                onClick={() => scrollToChapter(station.id)}
                              >
                                <span
                                  className="editorial-toc__tick-slot"
                                  aria-hidden="true"
                                >
                                  <span className="editorial-toc__tick" />
                                </span>
                                <span className="editorial-toc__label">
                                  {station.label}
                                </span>
                              </button>
                            ) : (
                              <span
                                className="editorial-toc__minor-tick"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </nav>
            </div>
          ) : (
            <div className="editorial-chrome-track" aria-hidden="false">
              <div ref={chromeRef} className="editorial-chrome">
                <nav
                  ref={rulerRef}
                  className="editorial-ruler"
                  style={{ height: `${rulerMetrics.height}px` }}
                  data-labels-visible={rulerLabelsVisible ? 'true' : 'false'}
                  data-dense={rulerMetrics.dense ? 'true' : 'false'}
                  aria-label={zh ? '章节刻度导航' : 'Chapter ruler navigation'}
                >
                  {Array.from(
                    { length: rulerMetrics.tickCount },
                    (_, tickIndex) => {
                      const major = majorTickMap.get(tickIndex);
                      const isActive = major
                        ? major.id === activeSectionId
                        : false;
                      return (
                        <div
                          key={tickIndex}
                          className={`editorial-ruler__tick-row ${major ? 'is-major' : ''} ${isActive ? 'is-active' : ''}`}
                        >
                          <span
                            className="editorial-ruler__tick"
                            aria-hidden="true"
                          />
                          {major ? (
                            <button
                              type="button"
                              className="editorial-ruler__jump"
                              onClick={() => scrollToChapter(major.id)}
                            >
                              <span className="editorial-ruler__jump-text">
                                {major.label}
                              </span>
                            </button>
                          ) : null}
                        </div>
                      );
                    },
                  )}
                </nav>

                <div ref={scanlineRef} className="editorial-scanline">
                  <span
                    className="editorial-scanline__caret"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Centered crisp white editorial paper sheet */}
          <div className="editorial-sheet-wrap">
            <main id="main-content" className="editorial-sheet">
              {/* 1. Opening header: prototype-first compact flow (pilot) or classic 3-row letterhead */}
              <header
                id={hasExplicitOverview ? 'top' : 'overview'}
                className="editorial-placard"
              >
                {useCompactLayout ? (
                  <>
                    {renderPrototypePlate(true)}
                    {renderCoverPlate()}

                    <div className="editorial-lead">
                      <h1 className="editorial-placard__title">
                        {project.title[language]}
                      </h1>

                      {openingText ? (
                        <p className="editorial-placard__opening">
                          {openingText.includes('==') ? (
                            renderEditorialText(openingText)
                          ) : (
                            <HighlightableText
                              blockKey="opening"
                              text={openingText}
                            />
                          )}
                        </p>
                      ) : null}
                    </div>

                    {project.logo || identityTags.length > 0 || identityYear ? (
                      <div className="editorial-identity">
                        <div className="editorial-identity__brand">
                          {project.logo ? (
                            <Image
                              src={project.logo.src}
                              alt={project.logo.alt}
                              width={project.logo.variant === 'mark' ? 56 : 200}
                              height={project.logo.variant === 'mark' ? 63 : 40}
                              priority
                              unoptimized
                              className={`editorial-identity__logo${project.logo.variant === 'mark' ? ' editorial-identity__logo--mark' : ''}`}
                            />
                          ) : identityName ? (
                            <span className="editorial-identity__name">
                              {identityName}
                            </span>
                          ) : null}
                        </div>
                        {identityTags.length > 0 || identityYear ? (
                          <ul className="editorial-identity__list">
                            {identityTags.map((tag, idx) => (
                              <li
                                key={idx}
                                className="editorial-identity__meta"
                              >
                                {tag}
                              </li>
                            ))}
                            {identityYear ? (
                              <li className="editorial-identity__year">
                                {identityYear}
                              </li>
                            ) : null}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <div className="editorial-placard__grid">
                      {project.logo ? (
                        <div className="editorial-placard__logo-row">
                          <Image
                            src={project.logo.src}
                            alt={project.logo.alt}
                            width={project.logo.variant === 'mark' ? 56 : 200}
                            height={project.logo.variant === 'mark' ? 63 : 40}
                            priority
                            unoptimized
                            className={`editorial-placard__logo${project.logo.variant === 'mark' ? ' editorial-placard__logo--mark' : ''}`}
                          />
                        </div>
                      ) : null}

                      <h1 className="editorial-placard__title">
                        {project.title[language]}
                      </h1>

                      {editorial?.placard && editorial.placard.length > 0 ? (
                        <ul className="editorial-placard__meta">
                          {editorial.placard.map((item, idx) => (
                            <li key={idx}>{item.text[language]}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    {openingText ? (
                      <p className="editorial-placard__opening">
                        {openingText.includes('==') ? (
                          renderEditorialText(openingText)
                        ) : (
                          <HighlightableText
                            blockKey="opening"
                            text={openingText}
                          />
                        )}
                      </p>
                    ) : null}

                    {renderPrototypePlate(true)}
                    {renderCoverPlate()}
                  </>
                )}
              </header>

              {/* 2. Chapters with interactive specimens & tight prose */}
              {chapters.map((chapter) => (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  className="editorial-section"
                  aria-labelledby={`${chapter.id}-heading`}
                >
                  {chapter.hideHeading ? null : (
                    <header className="editorial-section__header">
                      <h2
                        id={`${chapter.id}-heading`}
                        className="editorial-section__heading"
                      >
                        {chapter.heading[language]}
                      </h2>
                    </header>
                  )}

                  {chapter.blocks.map((block, index) => {
                    switch (block.type) {
                      case 'statement': {
                        const statementText = block.text[language];
                        return (
                          <p key={index} className="editorial-statement">
                            {statementText.includes('==') ? (
                              renderEditorialText(statementText)
                            ) : (
                              <HighlightableText
                                blockKey={`${chapter.id}:statement:${index}`}
                                text={statementText}
                              />
                            )}
                          </p>
                        );
                      }
                      case 'paragraph': {
                        const paragraphText = block.text[language];
                        return (
                          <div key={index} className="editorial-prose-group">
                            <p className="editorial-prose">
                              {paragraphText.includes('==') ? (
                                renderEditorialText(paragraphText)
                              ) : (
                                <HighlightableText
                                  blockKey={`${chapter.id}:p:${index}`}
                                  text={paragraphText}
                                />
                              )}
                            </p>
                          </div>
                        );
                      }
                      case 'specimen': {
                        // Self-framed Swiss plates & bare grids sit directly on the white sheet.
                        const isBareGrid =
                          block.id.startsWith('schneider-') ||
                          block.id.startsWith('filtra-') ||
                          block.id.startsWith('renbo-');
                        return (
                          <figure key={index} className="editorial-specimen">
                            {isBareGrid ? (
                              renderSpecimen(block.id, language)
                            ) : (
                              <div className="editorial-specimen__frame">
                                {renderSpecimen(block.id, language)}
                              </div>
                            )}
                            {block.caption ? (
                              <figcaption className="editorial-specimen__caption">
                                {block.caption[language]}
                              </figcaption>
                            ) : null}
                          </figure>
                        );
                      }
                      case 'heading':
                        return (
                          <h3
                            key={index}
                            id={block.id}
                            className="editorial-subheading"
                          >
                            {block.text[language]}
                          </h3>
                        );
                      case 'image':
                        return (
                          <figure
                            key={index}
                            className={`editorial-photo-plate${block.caption ? ' has-caption' : ''}`}
                          >
                            <div
                              className={
                                block.frame === 'mat'
                                  ? 'editorial-photo-plate__mat'
                                  : 'editorial-photo-plate__frame'
                              }
                            >
                              <Image
                                src={block.src}
                                alt={block.alt}
                                width={block.width ?? 1500}
                                height={block.height ?? 1000}
                                sizes="(max-width: 960px) 100vw, 680px"
                                unoptimized
                                className="editorial-photo-plate__img"
                              />
                            </div>
                            {block.caption ? (
                              <figcaption className="editorial-specimen__caption">
                                {block.caption[language]}
                              </figcaption>
                            ) : null}
                          </figure>
                        );
                      case 'plate-pair':
                        return (
                          <figure
                            key={index}
                            className={`editorial-photo-pair${block.caption ? ' has-caption' : ''}`}
                          >
                            <div className="editorial-photo-pair__grid">
                              {block.items.map((item) => (
                                <div
                                  key={item.src}
                                  className="editorial-photo-pair__cell"
                                >
                                  <div className="editorial-photo-pair__frame">
                                    <Image
                                      src={item.src}
                                      alt={item.alt}
                                      width={item.width ?? 1000}
                                      height={item.height ?? 1500}
                                      sizes="(max-width: 560px) 100vw, 334px"
                                      unoptimized
                                      className="editorial-photo-pair__img"
                                    />
                                  </div>
                                  {item.meta || item.label ? (
                                    <div className="editorial-photo-pair__meta">
                                      {item.meta ? (
                                        <span className="editorial-photo-pair__code">
                                          {item.meta}
                                        </span>
                                      ) : null}
                                      {item.label ? (
                                        <span className="editorial-photo-pair__label">
                                          {item.label[language]}
                                        </span>
                                      ) : null}
                                    </div>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                            {block.caption ? (
                              <figcaption className="editorial-specimen__caption">
                                {block.caption[language]}
                              </figcaption>
                            ) : null}
                          </figure>
                        );
                      case 'gallery':
                        return project.gallery && project.gallery.length > 0 ? (
                          <div key={index} className="editorial-photo-stack">
                            {project.gallery.map((photo) => (
                              <figure
                                key={photo.src}
                                className="editorial-photo-plate"
                              >
                                <div className="editorial-photo-plate__frame">
                                  <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    width={1500}
                                    height={1000}
                                    sizes="(max-width: 960px) 100vw, 680px"
                                    unoptimized
                                    className="editorial-photo-plate__img"
                                  />
                                </div>
                              </figure>
                            ))}
                          </div>
                        ) : null;
                      case 'prototype-launch':
                        return (
                          <div key={index}>{renderPrototypePlate(false)}</div>
                        );
                      case 'metrics':
                        return (
                          <dl
                            key={index}
                            className="editorial-metrics"
                            data-cols={String(block.items.length)}
                          >
                            {block.items.map((item, idx) => (
                              <div
                                key={idx}
                                className="editorial-metrics__item"
                              >
                                <dt className="editorial-metrics__label">
                                  {item.label[language]}
                                </dt>
                                <dd className="editorial-metrics__value">
                                  {item.value[language]}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        );
                      case 'points':
                        return (
                          <div
                            key={index}
                            className="editorial-points"
                            data-cols={String(block.columns ?? 3)}
                          >
                            {block.items.map((item, idx) => (
                              <div key={idx} className="editorial-points__card">
                                {item.code ? (
                                  <span className="editorial-points__code">
                                    {typeof item.code === 'string'
                                      ? item.code
                                      : item.code[language]}
                                  </span>
                                ) : null}
                                <h3 className="editorial-points__title">
                                  <HighlightableText
                                    blockKey={`${chapter.id}:points:${index}:${idx}:title`}
                                    text={item.title[language]}
                                  />
                                </h3>
                                <p className="editorial-points__body">
                                  <HighlightableText
                                    blockKey={`${chapter.id}:points:${index}:${idx}:body`}
                                    text={item.body[language]}
                                  />
                                </p>
                              </div>
                            ))}
                          </div>
                        );
                      case 'ledger': {
                        const hasMeta = Boolean(
                          block.columns?.meta ||
                          block.items.some((item) => item.meta),
                        );
                        if (block.collapsible === 'group') {
                          const groupTitle =
                            block.summary?.[language] ??
                            block.columns?.label[language] ??
                            (zh ? '展开明细' : 'Show details');
                          const countLabel = zh
                            ? `${block.items.length} 项`
                            : `${block.items.length} items`;
                          return (
                            <Accordion
                              key={index}
                              id={block.id}
                              type="single"
                              collapsible
                              className={`editorial-ledger editorial-ledger--group${hasMeta ? ' has-meta' : ''}`}
                            >
                              <AccordionItem
                                value="group"
                                className="editorial-accordion__item"
                              >
                                <AccordionTrigger className="editorial-accordion__trigger editorial-accordion__trigger--group">
                                  <span className="editorial-accordion__group-head">
                                    <span className="editorial-accordion__title">
                                      {groupTitle}
                                    </span>
                                    <span className="editorial-accordion__count">
                                      {countLabel}
                                    </span>
                                  </span>
                                </AccordionTrigger>
                                <AccordionContent className="editorial-accordion__group-content">
                                  {block.columns ? (
                                    <div
                                      className="editorial-ledger__head"
                                      aria-hidden="true"
                                    >
                                      <span>
                                        {block.columns.label[language]}
                                      </span>
                                      <span>
                                        {block.columns.detail[language]}
                                      </span>
                                      {hasMeta ? (
                                        <span className="is-right">
                                          {block.columns.meta?.[language] ?? ''}
                                        </span>
                                      ) : null}
                                    </div>
                                  ) : null}
                                  <ul className="editorial-ledger__list">
                                    {block.items.map((item, idx) => (
                                      <li
                                        key={idx}
                                        className="editorial-ledger__row"
                                      >
                                        <span className="editorial-ledger__label">
                                          {item.label[language]}
                                        </span>
                                        <span className="editorial-ledger__detail">
                                          <HighlightableText
                                            blockKey={`${chapter.id}:ledger:${index}:${idx}`}
                                            text={item.detail[language]}
                                          />
                                        </span>
                                        {hasMeta ? (
                                          <span className="editorial-ledger__meta">
                                            {item.meta?.[language] ?? ''}
                                          </span>
                                        ) : null}
                                      </li>
                                    ))}
                                  </ul>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          );
                        }
                        if (block.collapsible) {
                          const metaLabel = block.columns?.meta?.[language];
                          return (
                            <Accordion
                              key={index}
                              type="single"
                              collapsible
                              className="editorial-ledger editorial-ledger--accordion"
                            >
                              {block.items.map((item, idx) => (
                                <AccordionItem
                                  key={idx}
                                  value={`row-${idx}`}
                                  className="editorial-accordion__item"
                                >
                                  <AccordionTrigger className="editorial-accordion__trigger">
                                    <span className="editorial-accordion__heading">
                                      <span
                                        className="editorial-accordion__index"
                                        aria-hidden="true"
                                      >
                                        {String(idx + 1).padStart(2, '0')}
                                      </span>
                                      <span className="editorial-accordion__title">
                                        {item.label[language]}
                                      </span>
                                    </span>
                                  </AccordionTrigger>
                                  <AccordionContent className="editorial-accordion__content">
                                    <div className="editorial-accordion__body">
                                      <p className="editorial-accordion__detail">
                                        <HighlightableText
                                          blockKey={`${chapter.id}:ledger:${index}:${idx}`}
                                          text={item.detail[language]}
                                        />
                                      </p>
                                      {hasMeta && item.meta ? (
                                        <span className="editorial-accordion__meta">
                                          {metaLabel ? (
                                            <span className="editorial-accordion__meta-key">
                                              {metaLabel}
                                            </span>
                                          ) : null}
                                          <span className="editorial-accordion__meta-val">
                                            {item.meta[language]}
                                          </span>
                                        </span>
                                      ) : null}
                                    </div>
                                  </AccordionContent>
                                </AccordionItem>
                              ))}
                            </Accordion>
                          );
                        }
                        return (
                          <div
                            key={index}
                            className={`editorial-ledger${hasMeta ? ' has-meta' : ''}`}
                          >
                            {block.columns ? (
                              <div
                                className="editorial-ledger__head"
                                aria-hidden="true"
                              >
                                <span>{block.columns.label[language]}</span>
                                <span>{block.columns.detail[language]}</span>
                                {hasMeta ? (
                                  <span className="is-right">
                                    {block.columns.meta?.[language] ?? ''}
                                  </span>
                                ) : null}
                              </div>
                            ) : null}
                            <ul className="editorial-ledger__list">
                              {block.items.map((item, idx) => (
                                <li key={idx} className="editorial-ledger__row">
                                  <span className="editorial-ledger__label">
                                    {item.label[language]}
                                  </span>
                                  <span className="editorial-ledger__detail">
                                    <HighlightableText
                                      blockKey={`${chapter.id}:ledger:${index}:${idx}`}
                                      text={item.detail[language]}
                                    />
                                  </span>
                                  {hasMeta ? (
                                    <span className="editorial-ledger__meta">
                                      {item.meta?.[language] ?? ''}
                                    </span>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      }
                      case 'verification':
                        return (
                          <div key={index} className="editorial-verification">
                            <div className="editorial-verification__card">
                              <div className="editorial-verification__head">
                                <h3 className="editorial-verification__title">
                                  {block.verified.title[language]}
                                </h3>
                                <span
                                  className="editorial-verification__mark is-verified"
                                  aria-hidden="true"
                                >
                                  <svg
                                    viewBox="0 0 14 14"
                                    width="13"
                                    height="13"
                                    fill="none"
                                  >
                                    <path
                                      d="M2.5 7.4 L5.7 10.6 L11.5 3.6"
                                      stroke="currentColor"
                                      strokeWidth="1.65"
                                      strokeLinecap="square"
                                      strokeLinejoin="miter"
                                    />
                                  </svg>
                                </span>
                              </div>
                              <ul className="editorial-verification__list">
                                {block.verified.items.map((entry, idx) => (
                                  <li key={idx}>{entry[language]}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="editorial-verification__card">
                              <div className="editorial-verification__head">
                                <h3 className="editorial-verification__title">
                                  {block.open.title[language]}
                                </h3>
                                <span
                                  className="editorial-verification__mark is-open"
                                  aria-hidden="true"
                                >
                                  <svg
                                    viewBox="0 0 14 14"
                                    width="13"
                                    height="13"
                                    fill="none"
                                  >
                                    <path
                                      d="M2.5 7 H11.5"
                                      stroke="currentColor"
                                      strokeWidth="1.65"
                                      strokeLinecap="square"
                                    />
                                  </svg>
                                </span>
                              </div>
                              <ul className="editorial-verification__list">
                                {block.open.items.map((entry, idx) => (
                                  <li key={idx}>{entry[language]}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      default:
                        return null;
                    }
                  })}
                </section>
              ))}

              {/* 2b. Optional Swiss Colophon / Specs Ledger */}
              {editorial?.specs && editorial.specs.length > 0 ? (
                <section
                  className="editorial-colophon"
                  aria-label={
                    zh ? '项目规格与合作信息' : 'Project specifications'
                  }
                >
                  <dl className="editorial-colophon__list">
                    {editorial.specs.map((spec, idx) => (
                      <div key={idx} className="editorial-colophon__row">
                        <dt className="editorial-colophon__label">
                          {spec.label[language]}
                        </dt>
                        <dd className="editorial-colophon__value">
                          {spec.value[language]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}

              {/* 3. Breadcrumb */}
              <nav
                className="editorial-breadcrumb"
                aria-label={zh ? '位置导航' : 'Breadcrumb'}
              >
                <Link href="/" className="editorial-breadcrumb__link">
                  {zh ? '首页' : 'Home'}
                </Link>
                <span aria-hidden="true">/</span>
                <span>{project.title[language]}</span>
              </nav>
            </main>
          </div>
        </div>

        {/* 4. Underlying sticky curtain reveal for Next Project */}
        {nextSlide && nextSlide.slug !== project.slug ? (
          <div className="editorial-next-layer">
            <Link
              href={nextSlide.href}
              className="editorial-next"
              aria-label={`${zh ? '下一个项目' : 'Next project'}: ${nextSlide.tagline[language]}`}
            >
              <Image
                src={nextSlide.image}
                alt={nextSlide.alt[language]}
                width={1600}
                height={900}
                sizes="100vw"
                className="editorial-next__image"
                style={{ objectPosition: nextSlide.objectPosition }}
              />
              <div className="editorial-next__scrim" aria-hidden="true" />
              <div className="editorial-next__inner">
                <span className="editorial-next__tagline">
                  {nextSlide.tagline[language]}
                </span>
              </div>
            </Link>
          </div>
        ) : null}

        {prototypeOpen && project.prototype ? (
          <ProjectPrototypeOverlay
            slug={project.slug}
            title={project.title}
            prototype={project.prototype}
            mode="overlay"
            onClose={handleClosePrototype}
          />
        ) : null}
      </div>
    </EditorialHighlightProvider>
  );
}
