'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playDialTick, unlockDialAudio } from '@/lib/dial-sound';
import type { LabSpecimen } from '@/lib/lab';
import { cn } from '@/lib/utils';
import './lab-bench.css';

const TICKS_PER_SLOT = 10;
const SOUND_STEPS_PER_SLOT = 3;
const SPRING_LAMBDA = 10.5;
const DRAG_LAMBDA = 24;
const WHEEL_COOLDOWN_MS = 240;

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
  const needleRef = useRef<HTMLDivElement>(null);

  const [rulerWidth, setRulerWidth] = useState(0);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);

  const motionRef = useRef({
    pos: 0,
    target: 0,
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

  // Horizontal pointer drag on the bottom ruler to scrub the orange vernier cursor.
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
        s.target = clamp(s.dragStartTarget + dx / pitch, -0.2, count - 1 + 0.2);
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
  const centerX = rulerWidth / 2;
  const firstStationX = centerX - ((count - 1) * slotPitch) / 2;

  // Spring-damped vernier cursor animation loop with Braun mechanical detent sound.
  useEffect(() => {
    if (rulerWidth <= 0) return;
    let raf = 0;
    let last = performance.now();

    const paint = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const s = motionRef.current;

      if (s.reduced) {
        s.pos = s.target;
      } else {
        const lambda = s.dragging ? DRAG_LAMBDA : SPRING_LAMBDA;
        s.pos += (s.target - s.pos) * (1 - Math.exp(-lambda * dt));
        if (Math.abs(s.target - s.pos) < 0.0008) s.pos = s.target;
      }

      const pos = s.pos;
      const nearest = clamp(Math.round(pos), 0, count - 1);
      if (nearest !== s.active) {
        s.active = nearest;
        setActive(nearest);
      }

      const soundStep = Math.round(pos * SOUND_STEPS_PER_SLOT);
      if (soundStep !== s.lastSoundStep) {
        if (s.interacted && !s.reduced) {
          playDialTick(
            soundStep % SOUND_STEPS_PER_SLOT === 0 ? 'major' : 'minor',
          );
        }
        s.lastSoundStep = soundStep;
      }

      if (needleRef.current) {
        const x = firstStationX + pos * slotPitch;
        needleRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      }

      raf = window.requestAnimationFrame(paint);
    };

    raf = window.requestAnimationFrame(paint);
    return () => window.cancelAnimationFrame(raf);
  }, [count, firstStationX, rulerWidth, slotPitch]);

  const current = specimens[active] ?? specimens[0];
  if (!current) return null;

  // Generate phase-locked 1px ticks spanning the full width of the bottom ruler.
  const tickPitch = slotPitch / TICKS_PER_SLOT;
  const ticks: {
    x: number;
    kind: 'station' | 'major' | 'half' | 'minor';
  }[] = [];

  if (rulerWidth > 0) {
    const startIdx = -Math.ceil(firstStationX / tickPitch) - 1;
    const endIdx = Math.ceil((rulerWidth - firstStationX) / tickPitch) + 1;
    for (let idx = startIdx; idx <= endIdx; idx += 1) {
      const x = firstStationX + idx * tickPitch;
      if (x < -2 || x > rulerWidth + 2) continue;
      const isTen = idx % TICKS_PER_SLOT === 0;
      const stationIdx = idx / TICKS_PER_SLOT;
      const isStation = isTen && stationIdx >= 0 && stationIdx < count;
      const isHalf = !isTen && Math.abs(idx) % (TICKS_PER_SLOT / 2) === 0;
      ticks.push({
        x,
        kind: isStation
          ? 'station'
          : isTen
            ? 'major'
            : isHalf
              ? 'half'
              : 'minor',
      });
    }
  }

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
            <Image
              key={current.slug}
              className="lb-plate__image"
              src={current.poster}
              alt={current.title[language]}
              width={1024}
              height={640}
              sizes="(max-width: 639px) 92vw, 680px"
              priority
            />
          </Link>

          <article key={current.slug} className="lb-caption">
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
      </section>

      {/* Full-width bottom Braun horizontal master scale */}
      <nav
        ref={rulerRef}
        className="lb-ruler"
        aria-label={zh ? '实验标本主刻度尺' : 'Lab specimen master scale'}
      >
        <div className="lb-ruler__stations" role="tablist">
          {rulerWidth > 0
            ? specimens.map((specimen, i) => {
                const isActive = i === active;
                const x = firstStationX + i * slotPitch;
                return (
                  <button
                    key={specimen.slug}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${specimen.number} ${specimen.title[language]}`}
                    className={cn('lb-ruler__station', isActive && 'is-active')}
                    style={{ left: `${x}px` }}
                    onClick={() => {
                      if (
                        performance.now() < motionRef.current.suppressClickUntil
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

        <div className="lb-ruler__track" aria-hidden="true">
          {rulerWidth > 0 ? (
            <svg
              className="lb-ruler__svg"
              width={rulerWidth}
              height="32"
              viewBox={`0 0 ${rulerWidth} 32`}
            >
              {ticks.map((tick) => {
                const height =
                  tick.kind === 'station'
                    ? 20
                    : tick.kind === 'major'
                      ? 13
                      : tick.kind === 'half'
                        ? 10
                        : 7;
                const opacity =
                  tick.kind === 'station'
                    ? 0.85
                    : tick.kind === 'major'
                      ? 0.3
                      : tick.kind === 'half'
                        ? 0.22
                        : 0.16;
                const y1 = 16 - height / 2;
                const y2 = 16 + height / 2;
                return (
                  <line
                    key={tick.x.toFixed(2)}
                    x1={tick.x}
                    y1={y1}
                    x2={tick.x}
                    y2={y2}
                    stroke="currentColor"
                    strokeOpacity={opacity}
                    strokeWidth="1"
                    strokeLinecap="butt"
                  />
                );
              })}
            </svg>
          ) : null}

          <div ref={needleRef} className="lb-ruler__needle" />
        </div>
      </nav>
    </main>
  );
}
