'use client';

import type { ReactNode } from 'react';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import './radial-dial.css';

export type RadialDialItem = {
  id: string;
  /** Primary short label shown above the major tick (e.g. "1024 × 600"). */
  title: string;
  /** Secondary compact tag beneath the title (e.g. "29.6% area" or "2024"). */
  subtitle?: string;
};

type RadialDialProps = {
  items: readonly RadialDialItem[];
  activeIndex: number;
  onChange: (index: number) => void;
  /** Quiet uppercase monospace corner label (e.g. "SCALE TIMELINE"). */
  specimenLabel?: string;
  /** Optional accessible label for the dial navigation. */
  ariaLabel?: string;
  /** Previous / next button accessible labels. */
  prevLabel?: string;
  nextLabel?: string;
  /** Content rendered inside the stage directly below the radial arc. */
  children?: ReactNode;
  className?: string;
};

function scheduleDialFrame(
  rafRef: React.RefObject<number | null>,
  posRef: React.RefObject<number>,
  targetRef: React.RefObject<number>,
  draggingRef: React.RefObject<boolean>,
  lastTimeRef: React.RefObject<number>,
  onFrame: (value: number) => void,
) {
  const step = (now: number) => {
    const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
    lastTimeRef.current = now;

    const diff = targetRef.current - posRef.current;
    if (Math.abs(diff) < 0.0015 && !draggingRef.current) {
      posRef.current = targetRef.current;
      onFrame(posRef.current);
      rafRef.current = null;
      return;
    }

    const lambda = draggingRef.current ? 26 : 11;
    posRef.current += diff * (1 - Math.exp(-lambda * dt));
    onFrame(posRef.current);
    rafRef.current = window.requestAnimationFrame(step);
  };

  rafRef.current = window.requestAnimationFrame(step);
}

/**
 * Reusable precision radial tick-mark dial inspired by physical optical
 * gauges and Devouring Details' Radial Timeline. Supports click selection,
 * smooth drag scrubbing with spring snap, and keyboard arrow navigation.
 */
export function RadialDial({
  items,
  activeIndex,
  onChange,
  specimenLabel,
  ariaLabel = 'Radial timeline',
  prevLabel = 'Previous',
  nextLabel = 'Next',
  children,
  className,
}: RadialDialProps) {
  const count = items.length;
  const clampedActive = Math.max(0, Math.min(count - 1, activeIndex));
  const dialId = useId();

  // Continuous interpolated dial position (in item index units) for fluid drag & spring snap.
  const [displayPos, setDisplayPos] = useState(clampedActive);
  const [dragging, setDragging] = useState(false);

  const posRef = useRef(clampedActive);
  const targetRef = useRef(clampedActive);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const dragMovedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      if (mq.matches) {
        posRef.current = targetRef.current;
        setDisplayPos(targetRef.current);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const animateToTarget = useCallback(() => {
    if (reducedMotionRef.current) {
      posRef.current = targetRef.current;
      setDisplayPos(targetRef.current);
      return;
    }
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();
    scheduleDialFrame(
      rafRef,
      posRef,
      targetRef,
      draggingRef,
      lastTimeRef,
      setDisplayPos,
    );
  }, []);

  // Sync external activeIndex changes into the spring target.
  useEffect(() => {
    if (draggingRef.current) return;
    targetRef.current = clampedActive;
    animateToTarget();
  }, [clampedActive, animateToTarget]);

  useEffect(() => stopAnimation, [stopAnimation]);

  const selectIndex = useCallback(
    (next: number) => {
      const safe = Math.max(0, Math.min(count - 1, next));
      targetRef.current = safe;
      animateToTarget();
      if (safe !== clampedActive) {
        onChange(safe);
      }
    },
    [animateToTarget, clampedActive, count, onChange],
  );

  // Arc geometry: large calm radius so the visible crown forms a gentle horizon arc.
  const RADIUS = 920;
  const STEP_DEG = 8.4;
  const SUB_TICKS_PER_STEP = 6;
  const EXTRA_TICKS_EACH_SIDE = 18;

  const subTicks = useMemo(() => {
    const start = -EXTRA_TICKS_EACH_SIDE;
    const end = (count - 1) * SUB_TICKS_PER_STEP + EXTRA_TICKS_EACH_SIDE;
    const list: {
      key: number;
      pos: number;
      isMajor: boolean;
      majorIndex: number;
    }[] = [];
    for (let s = start; s <= end; s += 1) {
      const isMajor =
        s >= 0 &&
        s <= (count - 1) * SUB_TICKS_PER_STEP &&
        s % SUB_TICKS_PER_STEP === 0;
      list.push({
        key: s,
        pos: s / SUB_TICKS_PER_STEP,
        isMajor,
        majorIndex: isMajor ? s / SUB_TICKS_PER_STEP : -1,
      });
    }
    return list;
  }, [count]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartPosRef.current = posRef.current;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - dragStartXRef.current;
    if (!dragMovedRef.current && Math.abs(dx) > 5) {
      dragMovedRef.current = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!dragMovedRef.current) return;

    // Dragging left advances forward along the timeline (natural scrub feel).
    const pxPerStep = 128;
    const raw = dragStartPosRef.current - dx / pxPerStep;
    const clamped = Math.max(-0.22, Math.min(count - 1 + 0.22, raw));
    targetRef.current = clamped;
    animateToTarget();

    const nearest = Math.max(0, Math.min(count - 1, Math.round(clamped)));
    if (nearest !== clampedActive) {
      onChange(nearest);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (dragMovedRef.current) {
      const snapped = Math.max(
        0,
        Math.min(count - 1, Math.round(targetRef.current)),
      );
      selectIndex(snapped);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      selectIndex(clampedActive + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectIndex(clampedActive - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectIndex(count - 1);
    }
  };

  return (
    <div
      className={cn('radial-dial', className)}
      data-dragging={dragging ? 'true' : 'false'}
    >
      {/* Upper interactive radial arc track */}
      <div
        className="radial-dial__arc-viewport"
        role="tablist"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          className="radial-dial__wheel"
          style={{
            width: `${RADIUS * 2}px`,
            height: `${RADIUS * 2}px`,
            marginLeft: `${-RADIUS}px`,
            transform: `rotate(${(-displayPos * STEP_DEG).toFixed(3)}deg)`,
          }}
        >
          {subTicks.map((tick) => {
            const angleDeg = tick.pos * STEP_DEG;
            const dist = Math.abs(tick.pos - displayPos);
            // Skip rendering far-off ticks for crisp performance.
            if (dist > 3.6) return null;

            const isActive = tick.isMajor && tick.majorIndex === clampedActive;
            const item = tick.isMajor ? items[tick.majorIndex] : null;
            const labelOpacity = tick.isMajor
              ? Math.max(0.28, 1 - dist * 0.34)
              : 1;

            return (
              <div
                key={tick.key}
                className={cn(
                  'radial-dial__spoke',
                  tick.isMajor ? 'is-major' : 'is-minor',
                  isActive && 'is-active',
                )}
                style={{
                  transform: `rotate(${angleDeg.toFixed(3)}deg)`,
                }}
              >
                {item ? (
                  <button
                    type="button"
                    role="tab"
                    id={`${dialId}-tab-${item.id}`}
                    aria-selected={isActive}
                    aria-controls={`${dialId}-panel`}
                    tabIndex={isActive ? 0 : -1}
                    className="radial-dial__label-btn"
                    style={{ opacity: Number(labelOpacity.toFixed(3)) }}
                    onClick={(e) => {
                      if (dragMovedRef.current) {
                        e.preventDefault();
                        return;
                      }
                      selectIndex(tick.majorIndex);
                    }}
                  >
                    <span className="radial-dial__label-title">
                      {item.title}
                    </span>
                    {item.subtitle ? (
                      <span className="radial-dial__label-sub">
                        {item.subtitle}
                      </span>
                    ) : null}
                  </button>
                ) : null}
                <span className="radial-dial__tick" aria-hidden="true" />
              </div>
            );
          })}
        </div>

        {/* Subtle tactile stepper buttons for effortless desktop/mobile stepping */}
        <button
          type="button"
          className="radial-dial__step radial-dial__step--prev"
          aria-label={prevLabel}
          disabled={clampedActive <= 0}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => selectIndex(clampedActive - 1)}
        >
          <ChevronLeft size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="radial-dial__step radial-dial__step--next"
          aria-label={nextLabel}
          disabled={clampedActive >= count - 1}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => selectIndex(clampedActive + 1)}
        >
          <ChevronRight size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      {/* Main specimen stage directly under the active radial pointer */}
      <div
        id={`${dialId}-panel`}
        role="tabpanel"
        aria-labelledby={`${dialId}-tab-${items[clampedActive]?.id ?? ''}`}
        className="radial-dial__stage"
      >
        {children}
      </div>

      {/* Quiet corner specimen signature (Devouring Details aesthetic) */}
      {specimenLabel ? (
        <div className="radial-dial__footer">
          <span className="radial-dial__signature">{specimenLabel}</span>
          <span className="radial-dial__counter" aria-hidden="true">
            {String(clampedActive + 1).padStart(2, '0')} /{' '}
            {String(count).padStart(2, '0')}
          </span>
        </div>
      ) : null}
    </div>
  );
}
