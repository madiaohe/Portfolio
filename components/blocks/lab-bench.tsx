'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BufferedImage } from '@/components/ui/buffered-image';
import { playDialTick, unlockDialAudio } from '@/lib/dial-sound';
import type { LabSpecimen } from '@/lib/lab';
import { cn } from '@/lib/utils';
import './lab-bench.css';

const TICKS_PER_SLOT = 10;
const SOUND_STEPS_PER_SLOT = 3;
const INTRO_LAMBDA = 5.4;
const SPRING_LAMBDA = 5.2;
const DRAG_LAMBDA = 14;
const WHEEL_COOLDOWN_MS = 260;
const SVG_HEIGHT = 52;
const TICK_CENTER_Y = 32;
const WAVE_ATTACK_LAMBDA = 16;
const WAVE_RELEASE_LAMBDA = 3.2;

type TickKind = 'station' | 'major' | 'half' | 'minor';

const TICK_STYLE: Record<
  TickKind,
  { height: number; opacity: number; maxBoost: number; opacityBoost: number }
> = {
  station: { height: 20, opacity: 0.85, maxBoost: 9, opacityBoost: 0.1 },
  major: { height: 13, opacity: 0.3, maxBoost: 18, opacityBoost: 0.48 },
  half: { height: 10, opacity: 0.22, maxBoost: 21, opacityBoost: 0.52 },
  minor: { height: 7, opacity: 0.16, maxBoost: 24, opacityBoost: 0.56 },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getSlotPitch(width: number) {
  return width < 640 ? 96 : 136;
}

export type LabBenchProps = {
  specimens: readonly LabSpecimen[];
  language: 'zh' | 'en';
  className?: string;
};

export function LabBench({ specimens, language, className }: LabBenchProps) {
  const router = useRouter();
  const zh = language === 'zh';
  const count = specimens.length;

  const pageRef = useRef<HTMLElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const stationsTrackRef = useRef<HTMLDivElement>(null);
  const stationRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const svgTrackRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(SVGLineElement | null)[]>([]);
  const tickLiftedRef = useRef<boolean[]>([]);
  const introDirtyRef = useRef(true);

  const [rulerWidth, setRulerWidth] = useState(0);
  const [active, setActive] = useState(0);
  const [hasSwitched, setHasSwitched] = useState(false);
  const [dragging, setDragging] = useState(false);

  const motionRef = useRef({
    intro: 1,
    pos: 0,
    target: 0,
    waveEnergy: 0,
    active: 0,
    lastSoundStep: 0,
    interacted: false,
    reduced: false,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartTarget: 0,
    suppressClickUntil: 0,
    wheelLockAt: 0,
    snapTimer: 0,
  });

  // Measure the bottom master ruler width for crisp 1px SVG graduation.
  useEffect(() => {
    const el = rulerRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      setRulerWidth((prev) => (prev === next ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      motionRef.current.reduced = mq.matches;
      if (mq.matches) motionRef.current.intro = 0;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const selectStation = useCallback(
    (index: number) => {
      const s = motionRef.current;
      const next = clamp(Math.round(index), 0, count - 1);
      unlockDialAudio();
      s.interacted = true;
      s.target = next;
    },
    [count],
  );

  // Keyboard navigation: arrows step across stations, Enter launches the active specimen.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const s = motionRef.current;
      const current = clamp(Math.round(s.target), 0, count - 1);

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
          event.preventDefault();
          selectStation(current + 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          event.preventDefault();
          selectStation(current - 1);
          break;
        case 'Home':
          event.preventDefault();
          selectStation(0);
          break;
        case 'End':
          event.preventDefault();
          selectStation(count - 1);
          break;
        case 'Enter': {
          const onBody = !target || target === document.body;
          const onStation = Boolean(target?.closest('.lb-ruler__station'));
          if (!onBody && !onStation) return;
          const specimen = specimens[current];
          if (!specimen) return;
          event.preventDefault();
          router.push(`/lab/${specimen.slug}`);
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [count, router, selectStation, specimens]);

  // Wheel tuning anywhere on the stage: crisp station detent + elastic end-stop tug.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const onWheel = (event: WheelEvent) => {
      const primary =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      if (Math.abs(primary) < 8) return;

      event.preventDefault();
      const s = motionRef.current;
      unlockDialAudio();
      s.interacted = true;

      const current = clamp(Math.round(s.target), 0, count - 1);
      const dir = primary > 0 ? 1 : -1;
      const next = current + dir;

      if (next >= 0 && next <= count - 1) {
        const now = performance.now();
        if (now - s.wheelLockAt < WHEEL_COOLDOWN_MS) return;
        s.wheelLockAt = now;
        window.clearTimeout(s.snapTimer);
        s.target = next;
        return;
      }

      if (s.reduced) return;
      s.target = clamp(current + dir * 0.16, -0.18, count - 1 + 0.18);
      window.clearTimeout(s.snapTimer);
      s.snapTimer = window.setTimeout(() => {
        s.target = current;
      }, 130);
    };

    page.addEventListener('wheel', onWheel, { passive: false });
    return () => page.removeEventListener('wheel', onWheel);
  }, [count]);

  // Natural 1:1 horizontal drag on the sliding ruler under the fixed center needle.
  useEffect(() => {
    const ruler = rulerRef.current;
    if (!ruler) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const s = motionRef.current;
      unlockDialAudio();
      s.interacted = true;
      s.dragging = true;
      s.dragMoved = false;
      s.dragStartX = event.clientX;
      s.dragStartTarget = s.target;

      const pitch = getSlotPitch(ruler.getBoundingClientRect().width);

      const onMove = (e: PointerEvent) => {
        if (!s.dragging) return;
        const dx = e.clientX - s.dragStartX;
        if (Math.abs(dx) > 5 && !s.dragMoved) {
          s.dragMoved = true;
          setDragging(true);
        }
        if (!s.dragMoved) return;
        // Dragging left pulls higher-numbered stations into the center needle.
        s.target = clamp(s.dragStartTarget - dx / pitch, -0.2, count - 1 + 0.2);
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        if (!s.dragging) return;
        s.dragging = false;
        setDragging(false);
        if (s.dragMoved) {
          s.suppressClickUntil = performance.now() + 240;
          s.target = clamp(Math.round(s.target), 0, count - 1);
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    };

    ruler.addEventListener('pointerdown', onPointerDown);
    return () => ruler.removeEventListener('pointerdown', onPointerDown);
  }, [count]);

  const slotPitch = getSlotPitch(rulerWidth || 1280);
  const tickPitch = slotPitch / TICKS_PER_SLOT;
  const centerX = rulerWidth / 2;

  // Pre-build a generous continuous ruler spanning well past both edges
  // across the entire slide range [0 .. count - 1], animated via single GPU transform.
  const marginTicks =
    rulerWidth > 0 ? Math.ceil((rulerWidth * 0.7) / tickPitch) : 0;
  const startIdx = -marginTicks;
  const endIdx = Math.max(0, count - 1) * TICKS_PER_SLOT + marginTicks;
  const svgLeftX = centerX + startIdx * tickPitch;
  const svgTotalWidth = Math.max(0, (endIdx - startIdx) * tickPitch);

  const ticks = useMemo(() => {
    const list: {
      idx: number;
      x: number;
      kind: TickKind;
    }[] = [];
    if (rulerWidth <= 0) return list;
    for (let idx = startIdx; idx <= endIdx; idx += 1) {
      const isTen = idx % TICKS_PER_SLOT === 0;
      const stationIdx = idx / TICKS_PER_SLOT;
      const isStation = isTen && stationIdx >= 0 && stationIdx < count;
      const isHalf = !isTen && Math.abs(idx) % (TICKS_PER_SLOT / 2) === 0;
      list.push({
        idx,
        x: (idx - startIdx) * tickPitch,
        kind: isStation
          ? 'station'
          : isTen
            ? 'major'
            : isHalf
              ? 'half'
              : 'minor',
      });
    }
    return list;
  }, [count, endIdx, rulerWidth, startIdx, tickPitch]);

  // Silky optical convergence intro + GPU sliding loop + bell-curve ripple under center needle.
  useEffect(() => {
    if (rulerWidth <= 0) return;
    tickLiftedRef.current.length = ticks.length;
    tickLiftedRef.current.fill(false);
    introDirtyRef.current = true;

    let raf = 0;
    let last = performance.now();
    const introExpand = rulerWidth < 640 ? 0.42 : 0.58;
    const sigma = tickPitch * 3.4;
    const twoSigmaSq = 2 * sigma * sigma;
    const waveCutoff = sigma * 4;

    const paint = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const s = motionRef.current;
      const prevPos = s.pos;

      if (s.reduced) {
        s.intro = 0;
        s.pos = s.target;
        s.waveEnergy = 0;
      } else {
        if (s.intro > 0) {
          s.intro += -s.intro * (1 - Math.exp(-INTRO_LAMBDA * dt));
          if (s.intro < 0.001) s.intro = 0;
        }

        const lambda = s.dragging ? DRAG_LAMBDA : SPRING_LAMBDA;
        s.pos += (s.target - s.pos) * (1 - Math.exp(-lambda * dt));
        if (Math.abs(s.target - s.pos) < 0.0005) s.pos = s.target;

        const speed = dt > 0.0001 ? Math.abs(s.pos - prevPos) / dt : 0;
        const drive =
          s.intro < 0.05
            ? clamp(Math.max(speed / 0.72, s.dragging ? 0.72 : 0), 0, 1)
            : 0;
        const envLambda =
          drive > s.waveEnergy ? WAVE_ATTACK_LAMBDA : WAVE_RELEASE_LAMBDA;
        s.waveEnergy +=
          (drive - s.waveEnergy) * (1 - Math.exp(-envLambda * dt));
        if (drive === 0 && s.waveEnergy < 0.002) s.waveEnergy = 0;
      }

      const intro = s.intro;
      const introActive = intro > 0 || introDirtyRef.current;
      const introScale = 1 + introExpand * intro;
      const introTickAlpha =
        intro <= 0.002 ? 1 : clamp(1 - Math.pow(intro, 2.4), 0, 1);
      const introLabelAlpha =
        intro <= 0.002 ? 1 : clamp((0.88 - intro) / 0.56, 0, 1);
      const introNeedleAlpha =
        intro <= 0.002 ? 1 : clamp((0.72 - intro) / 0.5, 0, 1);

      const pos = s.pos;
      const nearest = clamp(Math.round(pos), 0, count - 1);
      if (nearest !== s.active) {
        s.active = nearest;
        setActive(nearest);
        setHasSwitched(true);
      }

      const soundStep = Math.round(pos * SOUND_STEPS_PER_SLOT);
      if (soundStep !== s.lastSoundStep) {
        if (s.interacted && !s.reduced && intro < 0.05) {
          playDialTick(
            soundStep % SOUND_STEPS_PER_SLOT === 0 ? 'major' : 'minor',
          );
        }
        s.lastSoundStep = soundStep;
      }

      const tx = `translate3d(${(-pos * slotPitch).toFixed(2)}px, 0, 0)`;
      if (stationsTrackRef.current)
        stationsTrackRef.current.style.transform = tx;
      if (svgTrackRef.current) svgTrackRef.current.style.transform = tx;

      // Converge station numbers & illuminate the fixed center Braun needle on mount.
      if (introActive) {
        const trackCenterX = centerX + pos * slotPitch;
        for (let i = 0; i < count; i += 1) {
          const btn = stationRefs.current[i];
          if (!btn) continue;
          const x =
            intro > 0
              ? trackCenterX + (i - pos) * slotPitch * introScale
              : centerX + i * slotPitch;
          btn.style.left = `${x.toFixed(2)}px`;
          btn.style.opacity = introLabelAlpha.toFixed(3);
          btn.style.transform =
            intro > 0
              ? `translate3d(-50%, ${(intro * 4).toFixed(2)}px, 0)`
              : 'translate3d(-50%, 0, 0)';
        }

        const needle = needleRef.current;
        if (needle) {
          needle.style.opacity = introNeedleAlpha.toFixed(3);
          needle.style.transform =
            intro > 0
              ? `translateX(-50%) scaleY(${(0.45 + 0.55 * introNeedleAlpha).toFixed(3)})`
              : 'translateX(-50%)';
        }
      }

      // Apply optical convergence intro + silky bell-curve ripple to ticks.
      const energy = s.waveEnergy;
      const lines = tickRefs.current;
      const lifted = tickLiftedRef.current;
      const centerTickPos = pos * TICKS_PER_SLOT;
      const svgCenterX = (centerTickPos - startIdx) * tickPitch;

      for (let i = 0; i < ticks.length; i += 1) {
        const line = lines[i];
        if (!line) continue;
        const tick = ticks[i];
        const dx = (tick.idx - centerTickPos) * tickPitch;
        const spec = TICK_STYLE[tick.kind];

        if (introActive) {
          const x = intro > 0 ? svgCenterX + dx * introScale : tick.x;
          const xStr = x.toFixed(2);
          line.setAttribute('x1', xStr);
          line.setAttribute('x2', xStr);
        }

        if (energy > 0.002 && Math.abs(dx) < waveCutoff) {
          const g = Math.exp(-(dx * dx) / twoSigmaSq);
          const boost = spec.maxBoost * g * energy;
          const y1 = TICK_CENTER_Y - spec.height / 2 - boost * 0.8;
          const y2 = TICK_CENTER_Y + spec.height / 2 + boost * 0.2;
          const op =
            Math.min(0.88, spec.opacity + spec.opacityBoost * g * energy) *
            introTickAlpha;
          line.setAttribute('y1', y1.toFixed(2));
          line.setAttribute('y2', y2.toFixed(2));
          line.setAttribute('stroke-opacity', op.toFixed(3));
          lifted[i] = true;
        } else if (lifted[i] || introActive) {
          const y1 = TICK_CENTER_Y - spec.height / 2;
          const y2 = TICK_CENTER_Y + spec.height / 2;
          line.setAttribute('y1', y1.toFixed(2));
          line.setAttribute('y2', y2.toFixed(2));
          line.setAttribute(
            'stroke-opacity',
            (spec.opacity * introTickAlpha).toFixed(3),
          );
          lifted[i] = false;
        }
      }

      if (intro === 0) introDirtyRef.current = false;

      raf = window.requestAnimationFrame(paint);
    };

    raf = window.requestAnimationFrame(paint);
    return () => window.cancelAnimationFrame(raf);
  }, [centerX, count, rulerWidth, slotPitch, startIdx, tickPitch, ticks]);

  const current = specimens[active] ?? specimens[0];
  if (!current) return null;

  return (
    <main
      ref={pageRef}
      className={cn('lab-bench-page ui-scope', className)}
      data-dragging={dragging ? 'true' : 'false'}
      lang={zh ? 'zh-CN' : 'en'}
    >
      <section className="lb-stage" aria-live="polite">
        <div className="lb-specimen">
          <Link
            href={`/lab/${current.slug}`}
            className="lb-plate"
            style={{ background: current.plate }}
            aria-label={
              zh
                ? `运行实验：${current.title.zh}`
                : `Launch experiment: ${current.title.en}`
            }
          >
            <BufferedImage
              key={current.slug}
              fillContainer
              shimmerTone={current.slug === 'daxue' ? 'dark' : 'light'}
              className="lb-plate__image"
              data-switched={hasSwitched ? 'true' : 'false'}
              src={current.poster}
              alt={current.title[language]}
              width={1440}
              height={900}
              quality={95}
              sizes="(max-width: 639px) 100vw, 680px"
              preload
              loading="eager"
              fetchPriority="high"
            />
          </Link>

          <div className="lb-caption-shell">
            <article
              key={current.slug}
              className="lb-caption"
              data-switched={hasSwitched ? 'true' : 'false'}
            >
              <h1 className="lb-caption__title">
                <Link
                  href={`/lab/${current.slug}`}
                  className="lb-caption__title-link"
                >
                  {current.title[language]}
                </Link>
              </h1>
              <p className="lb-caption__summary">{current.summary[language]}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Full-width bottom sliding Braun horizontal master scale */}
      <nav
        ref={rulerRef}
        className="lb-ruler"
        aria-label={zh ? '实验标本主刻度尺' : 'Lab specimen master scale'}
      >
        <div className="lb-ruler__stations">
          <div
            ref={stationsTrackRef}
            className="lb-ruler__stations-track"
            role="tablist"
          >
            {rulerWidth > 0
              ? specimens.map((specimen, i) => {
                  const isActive = i === active;
                  const x = centerX + i * slotPitch;
                  return (
                    <button
                      key={specimen.slug}
                      ref={(el) => {
                        stationRefs.current[i] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`${specimen.number} ${specimen.title[language]}`}
                      className={cn(
                        'lb-ruler__station',
                        isActive && 'is-active',
                      )}
                      style={{ left: `${x}px` }}
                      onClick={() => {
                        if (
                          performance.now() <
                          motionRef.current.suppressClickUntil
                        ) {
                          return;
                        }
                        selectStation(i);
                      }}
                    >
                      {specimen.number}
                    </button>
                  );
                })
              : null}
          </div>
        </div>

        <div className="lb-ruler__track" aria-hidden="true">
          <div ref={svgTrackRef} className="lb-ruler__svg-track">
            {rulerWidth > 0 ? (
              <svg
                className="lb-ruler__svg"
                width={svgTotalWidth}
                height={SVG_HEIGHT}
                viewBox={`0 0 ${svgTotalWidth} ${SVG_HEIGHT}`}
                style={{ left: `${svgLeftX}px` }}
              >
                {ticks.map((tick, i) => {
                  const spec = TICK_STYLE[tick.kind];
                  const y1 = TICK_CENTER_Y - spec.height / 2;
                  const y2 = TICK_CENTER_Y + spec.height / 2;
                  return (
                    <line
                      key={tick.idx}
                      ref={(el) => {
                        tickRefs.current[i] = el;
                      }}
                      x1={tick.x}
                      y1={y1}
                      x2={tick.x}
                      y2={y2}
                      stroke="currentColor"
                      strokeOpacity={0}
                      strokeWidth="1"
                      strokeLinecap="butt"
                    />
                  );
                })}
              </svg>
            ) : null}
          </div>

          {/* Fixed center Braun signal-orange optical datum needle */}
          <div ref={needleRef} className="lb-ruler__needle" />
        </div>
      </nav>
    </main>
  );
}
