'use client';

import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { LabSpecimen } from '@/lib/lab';
import { playDialTick, unlockDialAudio } from '@/lib/dial-sound';
import { cn } from '@/lib/utils';
import './lab-microscope.css';

const CHANNEL = 'portfolio-lab';
const WHEEL_STEP_PX = 180;
const WHEEL_SNAP_MS = 140;
const DRAG_STEP_PX = 150;
const FOCUS_LAMBDA = 7.2;
const OPEN_LAMBDA = 6.4;
const GAUGE_PITCH = 72;
const GAUGE_SUBDIVISIONS = 10;
const SOUND_STEPS = 2;

type Geometry = {
  compact: boolean;
  scale: number;
  slideW: number;
  slideH: number;
  cx: number;
  cy: number;
  depthStep: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Slide = the specimen's full stage, optically reduced (a scaled specimen). */
function computeGeometry(width: number, height: number): Geometry {
  const compact = width < 640;
  const aspect = width / Math.max(1, height);
  const maxW = compact ? width * 0.84 : width * 0.5;
  const maxH = compact ? height * 0.56 : Math.max(height * 0.5, height - 320);
  const slideW = Math.max(120, Math.min(maxW, maxH * aspect));
  const scale = slideW / Math.max(1, width);
  return {
    compact,
    scale,
    slideW,
    slideH: height * scale,
    cx: width / 2,
    cy: height * (compact ? 0.42 : 0.45),
    depthStep: compact ? 18 : 30,
  };
}

function mixLockColor(t: number): string {
  if (t <= 0.002) return 'var(--foreground)';
  if (t >= 0.998) return 'var(--lab-accent)';
  const r = Math.round(lerp(0, 255, t));
  const g = Math.round(lerp(0, 103, t));
  const b = Math.round(lerp(0, 13, t));
  return `rgb(${r} ${g} ${b})`;
}

export type LabMicroscopeProps = {
  specimens: readonly LabSpecimen[];
  language: 'zh' | 'en';
  /** 'page' fills the viewport; 'contained' fills a positioned parent. */
  mode?: 'page' | 'contained';
  className?: string;
};

export function LabMicroscope({
  specimens,
  language,
  mode = 'contained',
  className,
}: LabMicroscopeProps) {
  const zh = language === 'zh';
  const count = specimens.length;

  const stageRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const gaugeRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );
  const [active, setActive] = useState(0);
  const [liveIndex, setLiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [labelCollapsed, setLabelCollapsed] = useState(false);

  const motionRef = useRef({
    focus: 0,
    target: 0,
    open: 0,
    openTarget: 0,
    active: 0,
    live: 0,
    lastSoundStep: 0,
    interacted: false,
    reduced: false,
    dragging: false,
    dragMoved: false,
    dragStartY: 0,
    dragStartTarget: 0,
    dragLastY: 0,
    dragLastT: 0,
    dragVelocity: 0,
    suppressClickUntil: 0,
    openedAt: 0,
    snapTimer: 0 as number,
  });

  const postToFrame = useCallback((message: Record<string, unknown>) => {
    const win = frameRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ channel: CHANNEL, ...message }, window.location.origin);
  }, []);

  // Measure the stage (contained parent or viewport).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      setSize((prev) =>
        prev &&
        Math.round(prev.width) === Math.round(rect.width) &&
        Math.round(prev.height) === Math.round(rect.height)
          ? prev
          : { width: rect.width, height: rect.height },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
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

  const goTo = useCallback(
    (index: number) => {
      const s = motionRef.current;
      const next = clamp(Math.round(index), 0, count - 1);
      s.target = next;
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        stageRef.current?.querySelector('.lab-index')?.contains(activeEl)
      ) {
        stageRef.current
          .querySelectorAll<HTMLButtonElement>('.lab-index__tab')
          [next]?.focus({ preventScroll: true });
      }
    },
    [count],
  );

  const openSpecimen = useCallback(
    (index: number) => {
      const s = motionRef.current;
      const i = clamp(Math.round(index), 0, count - 1);
      s.target = i;
      if (s.live !== i) {
        s.live = i;
        setLiveIndex(i);
      }
      s.openTarget = 1;
      s.openedAt = performance.now();
      setOpen(true);
      postToFrame({ type: 'mode', mode: 'live' });
    },
    [count, postToFrame],
  );

  const closeSpecimen = useCallback(() => {
    const s = motionRef.current;
    if (s.openTarget === 0) return;
    s.openTarget = 0;
    setOpen(false);
    postToFrame({ type: 'mode', mode: 'preview' });
    window.requestAnimationFrame(() => {
      stageRef.current
        ?.querySelector<HTMLButtonElement>('.lab-label__enter')
        ?.focus({ preventScroll: true });
    });
  }, [postToFrame]);

  // Bridge messages from the live specimen.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data as { channel?: string; type?: string } | null;
      if (!data || data.channel !== CHANNEL) return;
      if (data.type === 'escape') closeSpecimen();
      if (data.type === 'ready') {
        postToFrame({ type: 'language', language });
        postToFrame({
          type: 'mode',
          mode: motionRef.current.openTarget === 1 ? 'live' : 'preview',
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [closeSpecimen, language, postToFrame]);

  useEffect(() => {
    postToFrame({ type: 'language', language });
  }, [language, postToFrame]);

  // Move focus to the back control only after the magnification settles, so
  // the Enter keystroke that opened the specimen can't also activate it.
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      backRef.current?.focus({ preventScroll: true });
    }, 360);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Wheel (non-passive so the page never scrolls behind the instrument).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      const s = motionRef.current;
      if (s.openTarget === 1) return;
      event.preventDefault();
      unlockDialAudio();
      s.interacted = true;
      const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX;
      s.target = clamp(
        s.target + delta / WHEEL_STEP_PX,
        -0.32,
        count - 1 + 0.32,
      );
      window.clearTimeout(s.snapTimer);
      s.snapTimer = window.setTimeout(() => {
        s.target = clamp(Math.round(s.target), 0, count - 1);
      }, WHEEL_SNAP_MS);
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [count]);

  // Drag to rack focus (vertical or horizontal).
  const onPointerDown = (event: PointerEvent) => {
    const s = motionRef.current;
    if (s.openTarget === 1 || event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, a')) return;
    unlockDialAudio();
    s.interacted = true;
    s.dragging = true;
    s.dragMoved = false;
    s.dragStartY = event.clientY;
    s.dragStartTarget = s.target;
    s.dragLastY = event.clientY;
    s.dragLastT = performance.now();
    s.dragVelocity = 0;

    const onMove = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dy = s.dragStartY - e.clientY;
      if (Math.abs(dy) > 6) s.dragMoved = true;
      s.target = clamp(
        s.dragStartTarget + dy / DRAG_STEP_PX,
        -0.32,
        count - 1 + 0.32,
      );
      const now = performance.now();
      const dt = Math.max(1, now - s.dragLastT);
      s.dragVelocity = ((s.dragLastY - e.clientY) / DRAG_STEP_PX / dt) * 1000;
      s.dragLastY = e.clientY;
      s.dragLastT = now;
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (!s.dragging) return;
      s.dragging = false;
      if (s.dragMoved) {
        s.suppressClickUntil = performance.now() + 250;
        const fling = clamp(s.dragVelocity * 0.12, -1, 1);
        s.target = clamp(Math.round(s.target + fling), 0, count - 1);
      } else {
        s.target = clamp(Math.round(s.target), 0, count - 1);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleStageClick = (event: MouseEvent) => {
    const s = motionRef.current;
    if (s.openTarget === 1 || event.timeStamp < s.suppressClickUntil) return;
    const hit = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-slide-index]',
    );
    if (!hit) return;
    const index = Number(hit.dataset.slideIndex);
    if (index === Math.round(s.target)) {
      openSpecimen(index);
    } else {
      goTo(index);
    }
  };

  const handleKey = useCallback(
    (event: KeyboardEvent | React.KeyboardEvent) => {
      const s = motionRef.current;
      if (s.openTarget === 1) {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeSpecimen();
        }
        return;
      }
      const current = Math.round(s.target);
      let handled = true;
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowRight':
        case 'PageDown':
          goTo(current + 1);
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
        case 'PageUp':
          goTo(current - 1);
          break;
        case 'Home':
          goTo(0);
          break;
        case 'End':
          goTo(count - 1);
          break;
        case 'Enter':
        case ' ':
          openSpecimen(current);
          break;
        default:
          handled = false;
      }
      if (handled) {
        event.preventDefault();
        unlockDialAudio();
        s.interacted = true;
      }
    },
    [closeSpecimen, count, goTo, openSpecimen],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const stage = stageRef.current;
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
      const inside = Boolean(target && stage?.contains(target));
      const onBody = !target || target === document.body;
      if (mode === 'contained' && !inside) return;
      if (
        mode === 'page' &&
        !inside &&
        !onBody &&
        (event.key === 'Enter' || event.key === ' ')
      ) {
        return;
      }
      if (target?.closest('.lab-chrome') && event.key !== 'Escape') return;
      handleKey(event);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleKey, mode]);

  // Pointer + click on the stack (native listeners; keyboard via tablist/window).
  const pointerDownRef = useRef(onPointerDown);
  const stageClickRef = useRef(handleStageClick);
  useEffect(() => {
    pointerDownRef.current = onPointerDown;
    stageClickRef.current = handleStageClick;
  });
  useEffect(() => {
    const stack = sliderRef.current;
    if (!stack) return;
    const down = (event: PointerEvent) => pointerDownRef.current(event);
    const click = (event: MouseEvent) => stageClickRef.current(event);
    stack.addEventListener('pointerdown', down);
    stack.addEventListener('click', click);
    return () => {
      stack.removeEventListener('pointerdown', down);
      stack.removeEventListener('click', click);
    };
  }, []);

  // Main paint loop: rack focus, depth stack, aperture-style enter/exit.
  useEffect(() => {
    if (!size) return;
    const { width, height } = size;
    let raf = 0;
    let last = performance.now();
    const g = computeGeometry(width, height);

    const paint = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const s = motionRef.current;

      if (s.reduced) {
        s.focus = s.target;
        s.open = s.openTarget;
      } else {
        s.focus += (s.target - s.focus) * (1 - Math.exp(-FOCUS_LAMBDA * dt));
        if (Math.abs(s.target - s.focus) < 0.0008) s.focus = s.target;
        s.open += (s.openTarget - s.open) * (1 - Math.exp(-OPEN_LAMBDA * dt));
        if (Math.abs(s.openTarget - s.open) < 0.001) s.open = s.openTarget;
      }

      const focus = s.focus;
      const openU = s.open;
      const front = clamp(Math.round(s.target), 0, count - 1);
      const nearest = clamp(Math.round(focus), 0, count - 1);

      if (nearest !== s.active) {
        s.active = nearest;
        setActive(nearest);
      }
      const settled = Math.abs(focus - s.target) < 0.004 && !s.dragging;
      if (settled && s.live !== front) {
        s.live = front;
        setLiveIndex(front);
      }

      const step = Math.round(focus * SOUND_STEPS);
      if (step !== s.lastSoundStep) {
        if (s.interacted && !s.reduced && openU < 0.05) {
          playDialTick(step % SOUND_STEPS === 0 ? 'major' : 'minor');
        }
        s.lastSoundStep = step;
      }

      // 1. Depth stack.
      for (let i = 0; i < count; i += 1) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const k = i - focus;
        if (k < -1.02 || k > 3.6) {
          el.style.visibility = 'hidden';
          continue;
        }
        el.style.visibility = 'visible';
        let depthScale: number;
        let ty: number;
        let alpha: number;
        let blur: number;
        if (k >= 0) {
          depthScale = 1 - 0.075 * k;
          ty = -k * g.depthStep;
          alpha = clamp(1 - 0.3 * k, 0, 1);
          blur = k * 2.8;
        } else {
          const a = -k;
          depthScale = 1 + 0.34 * a;
          ty = a * 12;
          alpha = clamp(1 - a * 1.5, 0, 1);
          blur = a * 9;
        }

        const isFront = i === front;
        const base = g.scale * depthScale;
        let scale = base;
        let cy = g.cy + ty;
        if (isFront) {
          scale = lerp(base, 1, openU);
          cy = lerp(cy, height / 2, openU);
          blur *= 1 - openU;
        } else {
          alpha *= 1 - openU;
        }
        if (s.reduced) blur = 0;
        if (alpha < 0.01) {
          // Fully faded slides must not intercept clicks meant for the front one.
          el.style.visibility = 'hidden';
          continue;
        }

        el.style.transform = `translate3d(${(g.cx - width / 2).toFixed(2)}px, ${(cy - height / 2).toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
        el.style.opacity = alpha.toFixed(4);
        el.style.filter =
          blur > 0.05
            ? `blur(${(blur / Math.max(scale, 0.01)).toFixed(2)}px)`
            : 'none';
        const ring = 1 / Math.max(scale, 0.01);
        el.style.boxShadow =
          openU > 0.98 && isFront
            ? 'none'
            : `0 0 0 ${ring.toFixed(3)}px var(--lab-frame)`;
        el.style.borderRadius = `${((4 / Math.max(scale, 0.01)) * (isFront ? 1 - openU : 1)).toFixed(2)}px`;
        el.style.zIndex = String(Math.round(200 - k * 20));
      }

      // 2. Label + gauge.
      const lock = 1 - clamp(Math.abs(focus - Math.round(focus)) * 3, 0, 1);
      const chromeAlpha = 1 - clamp(openU * 1.6, 0, 1);
      const label = labelRef.current;
      if (label) {
        // Placard never narrower than a readable line; centred under the slide.
        const labelW = Math.max(g.slideW, Math.min(width - 48, 320));
        label.style.transform = `translate3d(${(g.cx - labelW / 2).toFixed(2)}px, ${(g.cy + g.slideH / 2 + (g.compact ? 18 : 24)).toFixed(2)}px, 0)`;
        label.style.width = `${labelW.toFixed(2)}px`;
        label.style.opacity = (lock * chromeAlpha).toFixed(4);
      }
      const gauge = gaugeRef.current;
      if (gauge) {
        gauge.style.transform = `translate3d(${(g.cx + g.slideW / 2 + 28).toFixed(2)}px, ${g.cy.toFixed(2)}px, 0)`;
        gauge.style.opacity = (g.compact ? 0 : chromeAlpha).toFixed(4);
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(0, ${(-focus * GAUGE_PITCH).toFixed(2)}px, 0)`;
      }
      if (readoutRef.current) {
        const z = Math.max(0, focus + 1);
        readoutRef.current.textContent = `Z ${z.toFixed(2).padStart(5, '0')}`;
        readoutRef.current.style.color = mixLockColor(
          settled && lock > 0.99 ? 1 : 0,
        );
      }

      const stage = stageRef.current;
      if (stage) {
        stage.dataset.live =
          openU > 0.985 && s.openTarget === 1 ? 'true' : 'false';
      }

      raf = window.requestAnimationFrame(paint);
    };

    raf = window.requestAnimationFrame(paint);
    return () => window.cancelAnimationFrame(raf);
  }, [count, size]);

  const current = specimens[active];
  const live = specimens[liveIndex];

  const ticks: { y: number; major: boolean; label?: string }[] = [];
  for (
    let v = -GAUGE_SUBDIVISIONS / 2;
    v <= (count - 0.5) * GAUGE_SUBDIVISIONS;
    v += 1
  ) {
    const value = v / GAUGE_SUBDIVISIONS;
    const major = v % GAUGE_SUBDIVISIONS === 0;
    const index = Math.round(value);
    ticks.push({
      y: value * GAUGE_PITCH,
      major,
      label:
        major && index >= 0 && index < count
          ? specimens[index].number
          : undefined,
    });
  }

  return (
    <section
      ref={stageRef}
      className={cn(
        'lab-scope ui-scope',
        mode === 'page' ? 'lab-scope--page' : 'lab-scope--contained',
        className,
      )}
      data-open={open ? 'true' : 'false'}
      data-live="false"
      aria-label={zh ? '实验标本' : 'Lab specimens'}
    >
      <div ref={sliderRef} className="lab-stack">
        {size
          ? specimens.map((specimen, i) => (
              <div
                key={specimen.slug}
                ref={(node) => {
                  slideRefs.current[i] = node;
                }}
                className="lab-slide"
                data-slide-index={i}
                style={{
                  width: size.width,
                  height: size.height,
                  background: specimen.plate,
                }}
              >
                {liveIndex === i ? (
                  <iframe
                    key={`${specimen.slug}-frame`}
                    ref={frameRef}
                    className="lab-slide__frame"
                    src={`${specimen.src}?mode=preview`}
                    title={specimen.title[language]}
                    style={{ background: specimen.plate }}
                    inert={!open}
                  />
                ) : null}
              </div>
            ))
          : null}
      </div>

      <div
        className="lab-index"
        role="tablist"
        aria-label={zh ? '实验标本' : 'Lab specimens'}
      >
        {specimens.map((specimen, i) => (
          <button
            key={specimen.slug}
            type="button"
            role="tab"
            className="lab-index__tab"
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => {
              if (i === active) openSpecimen(i);
              else goTo(i);
            }}
          >
            {specimen.number} {specimen.title[language]}
          </button>
        ))}
      </div>

      <div ref={labelRef} className="lab-label" aria-live="polite">
        {current ? (
          <>
            <div className="lab-label__row">
              <span className="lab-label__number">
                {zh ? '标本' : 'Specimen'} {current.number}
              </span>
              <span className="lab-label__medium">{current.medium}</span>
            </div>
            <div className="lab-label__row lab-label__row--title">
              <span className="lab-label__title">
                {current.title[language]}
              </span>
              <button
                type="button"
                className="lab-label__enter"
                onClick={() => openSpecimen(active)}
              >
                {zh ? '进入' : 'Enter'}
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="lab-label__meta">
              {current.series ? `${current.series[language]} · ` : ''}
              {current.hint[language]}
            </div>
          </>
        ) : null}
      </div>

      <div ref={gaugeRef} className="lab-gauge" aria-hidden="true">
        <div className="lab-gauge__window">
          <div ref={trackRef} className="lab-gauge__track">
            {ticks.map((tick) => (
              <span
                key={tick.y}
                className={cn('lab-gauge__tick', tick.major && 'is-major')}
                style={{ top: tick.y }}
              >
                {tick.label ? (
                  <span className="lab-gauge__num">{tick.label}</span>
                ) : null}
              </span>
            ))}
          </div>
        </div>
        <span className="lab-gauge__pointer" />
        <span ref={readoutRef} className="lab-gauge__readout">
          Z 01.00
        </span>
      </div>

      <div className="lab-chrome" data-visible={open ? 'true' : 'false'}>
        <button
          ref={backRef}
          type="button"
          className="lab-chrome__back"
          onClick={(event) => {
            if (event.timeStamp - motionRef.current.openedAt < 320) return;
            closeSpecimen();
          }}
          tabIndex={open ? 0 : -1}
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {zh ? '返回标本' : 'Back to specimens'}
        </button>
        {live ? (
          <button
            type="button"
            className="lab-chrome__label"
            data-collapsed={labelCollapsed ? 'true' : 'false'}
            onClick={() => setLabelCollapsed((v) => !v)}
            tabIndex={open ? 0 : -1}
            aria-expanded={!labelCollapsed}
          >
            <span className="lab-chrome__number">
              {zh ? '标本' : 'Specimen'} {live.number}
            </span>
            <span className="lab-chrome__title">{live.title[language]}</span>
            {labelCollapsed ? null : (
              <span className="lab-chrome__hint">{live.hint[language]}</span>
            )}
          </button>
        ) : null}
      </div>
    </section>
  );
}
