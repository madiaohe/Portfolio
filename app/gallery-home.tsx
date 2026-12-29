'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { HERO_SLIDES } from '@/lib/home-gallery';
import {
  installHomeHistoryTracker,
  readSavedHomeSlideIndex,
  saveHomeSlideIndex,
  shouldUseInstantHomeReturn,
} from '@/lib/home-gallery-state';
import { observeHomeSlideImages } from '@/lib/home-media-ready';
import { playDialTick, unlockDialAudio } from '@/lib/dial-sound';

const SLIDE_COUNT = HERO_SLIDES.length;
const SLIDE_TOTAL_LABEL = String(SLIDE_COUNT).padStart(2, '0');
const TICK_COUNT = 9;
const TICK_CENTER = 4;
const TICK_PITCH_PX = 10;
const TICKS_PER_SLIDE = 4;
const SOUND_STEPS_PER_SLIDE = 2; // 1 calm midpoint tick + 1 project lock detent
const WHEEL_STEP_PX = 185;
const WHEEL_SNAP_DELAY_MS = 135;
const WHEEL_TAIL_THRESHOLD_PX = 2.4;
const TOUCH_DRAG_THRESHOLD_PX = 14;
const TOUCH_TAP_MAX_DRIFT_PX = 18;
const TOUCH_TAP_MAX_MS = 550;
const TOUCH_FLICK_MIN_DELTA = 0.12;
const POS_LAMBDA = 7.8;
const SHRINK_LAMBDA = 12.5;
const EXPAND_LAMBDA = 6.2;
const ENTRY_LAMBDA = 5.4;
const ENTRY_FAST_LAMBDA = 14;
const ENTRY_EXPAND_LAMBDA = 4.6;
const CURSOR_LAMBDA = 24;

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function wrapFloat(value: number, mod: number) {
  return ((value % mod) + mod) % mod;
}

function wrapIndex(value: number, mod: number) {
  return ((Math.round(value) % mod) + mod) % mod;
}

function shortestDelta(slideIndex: number, position: number, count: number) {
  let delta = slideIndex - wrapFloat(position, count);
  if (delta > count / 2) delta -= count;
  if (delta < -count / 2) delta += count;
  return delta;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

type CursorMode = 'view' | 'switch';
type EntryMode = 'none' | 'plate' | 'reveal';

export function GalleryHome() {
  const router = useRouter();
  const routerRef = useRef(router);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  const { language } = useSiteLanguage();
  const zh = language === 'zh';

  const [activeIndex, setActiveIndex] = useState(0);
  const [cursorMode, setCursorMode] = useState<CursorMode>('view');
  const [finePointer, setFinePointer] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const scrimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const catRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const nameRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tickRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const indexItemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const yearItemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);

  // Continuous motion state (mutated inside rAF with zero React re-renders).
  const stateRef = useRef({
    position: 0,
    target: 0,
    lastSoundTick: 0,
    imgExpand: 1,
    activeIndex: 0,
    introActive: false,
    entryMode: 'none' as EntryMode,
    entry: 0,
    entryHold: false,
    entryFastRelease: false,
    plateIntroActive: false,
    reducedMotion: false,
    wheelActive: false,
    touchActive: false,
    touchDragging: false,
    touchMulti: false,
    touchStartX: 0,
    touchStartY: 0,
    touchLastDy: 0,
    touchMaxDrift: 0,
    touchStartTime: 0,
    touchStartTarget: 0,
    touchStartedOnHit: false,
    touchStartedWheelIndex: null as number | null,
    suppressClickUntil: 0,
    snapTimer: 0 as number,
    pointerInside: false,
    pointerOverHeader: false,
    pointerX: 0,
    pointerY: 0,
    cursorX: 0,
    cursorY: 0,
    cursorInit: false,
    cursorVisible: false,
  });

  const releaseEntrance = useCallback(() => {
    const s = stateRef.current;
    if (s.plateIntroActive || s.entry > 0) {
      s.plateIntroActive = false;
      s.entryHold = false;
      s.entryFastRelease = true;
    }
  }, []);

  const stepBy = useCallback(
    (delta: number) => {
      const s = stateRef.current;
      if (s.introActive || delta === 0) return;
      releaseEntrance();
      unlockDialAudio();
      if (s.snapTimer) {
        window.clearTimeout(s.snapTimer);
        s.snapTimer = 0;
      }
      s.wheelActive = false;
      s.target = Math.round(s.target) + delta;
      saveHomeSlideIndex(wrapIndex(s.target, SLIDE_COUNT));
      if (s.reducedMotion) {
        s.position = s.target;
        s.imgExpand = 1;
      }
    },
    [releaseEntrance],
  );

  const stepToSlide = useCallback(
    (slideIndex: number) => {
      const s = stateRef.current;
      if (s.introActive) return;
      const delta = shortestDelta(slideIndex, s.position, SLIDE_COUNT);
      const steps = Math.round(delta);
      if (steps !== 0) stepBy(steps);
    },
    [stepBy],
  );

  // Track load + GPU decode readiness of all 5 hero cover images so
  // CoexistIntro can hold seamlessly in its three-body orbit until ready.
  useEffect(() => {
    const imgs = HERO_SLIDES.map(
      (_, index) => imageRefs.current[index] ?? null,
    );
    return observeHomeSlideImages(imgs);
  }, []);

  // Sync fine-pointer detection, reduced-motion, and CoexistIntro handoff.
  useEffect(() => {
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPrefs = () => {
      setFinePointer(pointerMq.matches && !motionMq.matches);
      const s = stateRef.current;
      s.reducedMotion = motionMq.matches;
      if (motionMq.matches) {
        s.entry = 0;
        s.entryMode = 'none';
        s.entryHold = false;
        s.entryFastRelease = false;
        s.plateIntroActive = false;
        s.imgExpand = 1;
        s.position = Math.round(s.target);
        s.target = s.position;
      }
    };
    const syncIntro = () => {
      const state = document.documentElement.dataset.coexistIntro;
      const active = state === 'pending' || state === 'playing';
      const s = stateRef.current;
      const wasActive = s.introActive;
      s.introActive = active;
      if (active) {
        s.position = 0;
        s.target = 0;
        s.lastSoundTick = 0;
        s.imgExpand = 1;
        s.plateIntroActive = false;
        saveHomeSlideIndex(0);
        if (!wasActive && !s.reducedMotion) {
          s.entryMode = 'reveal';
          s.entry = 1;
          s.entryHold = true;
          s.entryFastRelease = false;
        }
      } else if (wasActive) {
        s.entryHold = false;
      }
    };
    const handleIntroReveal = () => {
      const s = stateRef.current;
      if (s.entryMode === 'reveal') {
        s.entryHold = false;
      }
    };
    const handleReset = () => {
      const s = stateRef.current;
      if (s.introActive) return;
      const currentWrapped = wrapIndex(s.position, SLIDE_COUNT);
      if (currentWrapped === 0) return;
      const delta = shortestDelta(0, s.position, SLIDE_COUNT);
      stepBy(Math.round(delta));
    };

    const frame = window.requestAnimationFrame(() => {
      syncPrefs();
      syncIntro();
    });
    const observer = new MutationObserver(syncIntro);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-coexist-intro'],
    });
    pointerMq.addEventListener('change', syncPrefs);
    motionMq.addEventListener('change', syncPrefs);
    window.addEventListener('coexist-intro-reveal', handleIntroReveal);
    window.addEventListener('coexist-intro-settled', handleIntroReveal);
    window.addEventListener('home-stage-reset', handleReset);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      pointerMq.removeEventListener('change', syncPrefs);
      motionMq.removeEventListener('change', syncPrefs);
      window.removeEventListener('coexist-intro-reveal', handleIntroReveal);
      window.removeEventListener('coexist-intro-settled', handleIntroReveal);
      window.removeEventListener('home-stage-reset', handleReset);
    };
  }, [stepBy]);

  // Main physics + DOM paint loop (120fps GPU transforms, zero React churn).
  // Layout-effect initializes entrance geometry synchronously before first paint
  // so cross-page returns from /about or /writing never flash full-bleed first.
  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    const sInit = stateRef.current;
    installHomeHistoryTracker();

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const coexistState = root.dataset.coexistIntro;
    const coexistRunning =
      coexistState === 'pending' || coexistState === 'playing';
    const restoredIndex = coexistRunning ? 0 : readSavedHomeSlideIndex();
    const instantReturn = !coexistRunning && shouldUseInstantHomeReturn();

    sInit.reducedMotion = reduced;
    sInit.introActive = coexistRunning;
    sInit.entryFastRelease = false;
    sInit.position = restoredIndex;
    sInit.target = restoredIndex;
    sInit.activeIndex = restoredIndex;
    sInit.lastSoundTick = Math.round(restoredIndex * SOUND_STEPS_PER_SLIDE);

    if (coexistRunning) {
      saveHomeSlideIndex(0);
    }
    if (restoredIndex !== 0) {
      setActiveIndex(restoredIndex);
    }

    if (reduced || instantReturn) {
      sInit.entryMode = 'none';
      sInit.entry = 0;
      sInit.entryHold = false;
      sInit.plateIntroActive = false;
      sInit.imgExpand = 1;
    } else if (coexistRunning) {
      // Hold subtle optical reticle + lens settle behind CoexistIntro's white veil
      // until CoexistIntro's aperture starts dilating (coexist-intro-reveal).
      sInit.entryMode = 'reveal';
      sInit.entry = 1;
      sInit.entryHold = true;
      sInit.plateIntroActive = false;
      sInit.imgExpand = 1;
    } else {
      // Navigating into Home from /writing, /about, or /lab:
      // meet the white canvas with the centered gallery plate + dark header,
      // then bloom smoothly to full-bleed while the vertical vernier locks in.
      sInit.entryMode = 'plate';
      sInit.entry = 1;
      sInit.entryHold = false;
      sInit.plateIntroActive = true;
      sInit.imgExpand = 0;
    }

    root.style.setProperty('--home-stage-img', sInit.imgExpand.toFixed(4));

    let rafId = 0;
    let lastTime = performance.now();

    const paint = (now: number) => {
      const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
      if (now > lastTime) lastTime = now;
      const s = stateRef.current;

      if (s.reducedMotion) {
        s.position = s.target;
        s.imgExpand = 1;
        s.entry = 0;
        s.entryMode = 'none';
        s.entryHold = false;
        s.plateIntroActive = false;
      } else {
        const posAlpha = 1 - Math.exp(-POS_LAMBDA * dt);
        s.position += (s.target - s.position) * posAlpha;
        if (
          !s.wheelActive &&
          !s.touchDragging &&
          Math.abs(s.target - s.position) < 0.0008
        ) {
          s.position = s.target;
        }

        if (s.entry > 0 && !s.entryHold) {
          const entryLambda = s.entryFastRelease
            ? ENTRY_FAST_LAMBDA
            : ENTRY_LAMBDA;
          s.entry += -s.entry * (1 - Math.exp(-entryLambda * dt));
          if (s.entry < 0.001) {
            s.entry = 0;
            s.entryFastRelease = false;
            if (s.entryMode === 'reveal') {
              s.entryMode = 'none';
            }
          }
        }

        const travel = Math.abs(s.target - s.position);
        const distToInt = Math.abs(s.position - Math.round(s.position));
        const inTransit =
          s.wheelActive ||
          s.touchDragging ||
          travel > 0.055 ||
          distToInt > 0.035;
        const desiredExpand = s.introActive ? 1 : inTransit ? 0 : 1;
        const lambda =
          desiredExpand < s.imgExpand
            ? SHRINK_LAMBDA
            : s.plateIntroActive
              ? ENTRY_EXPAND_LAMBDA
              : EXPAND_LAMBDA;
        const expandAlpha = 1 - Math.exp(-lambda * dt);
        s.imgExpand += (desiredExpand - s.imgExpand) * expandAlpha;
        if (Math.abs(desiredExpand - s.imgExpand) < 0.001) {
          s.imgExpand = desiredExpand;
        }

        if (
          s.plateIntroActive &&
          s.entry <= 0.001 &&
          Math.abs(1 - s.imgExpand) < 0.002
        ) {
          s.plateIntroActive = false;
          s.entryMode = 'none';
        }
      }

      const stage = stageRef.current;
      const width = stage?.clientWidth || window.innerWidth;
      const height = stage?.clientHeight || window.innerHeight;
      const mobile = width < 768;

      const cardSx = mobile ? 0.84 : clamp(560 / width, 0.45, 0.56);
      const cardSy = mobile ? 0.56 : 0.62;
      const thumbSx = mobile ? 0.28 : clamp(156 / width, 0.11, 0.16);
      const thumbSy = mobile ? 0.16 : 0.19;
      const stepY = height * (mobile ? 0.45 : 0.48);
      const hiddenStepY = height * 0.76;
      const e = s.imgExpand;
      const entry = s.entry;
      const isPlateIntro = s.plateIntroActive && entry > 0.001;

      const plateRevealAlpha = isPlateIntro
        ? clamp(1 - Math.pow(entry, 5), 0, 1)
        : 1;
      const entryTickAlpha =
        entry <= 0.002 ? 1 : clamp(1 - Math.pow(entry, 2.2), 0, 1);
      const entryWheelAlpha =
        entry <= 0.002 ? 1 : clamp((0.86 - entry) / 0.54, 0, 1);
      const entrySlotAlpha = isPlateIntro
        ? smoothstep(0.58, 0.92, e)
        : entry <= 0.002
          ? 1
          : clamp((0.76 - entry) / 0.5, 0, 1);

      // Share live image expansion factor with SiteHeader and stage styles.
      // Keep header ink crisp black and top-scrim clear while white gallery wall
      // sits behind the header, inverting smoothly right as the plate edge arrives.
      const chromeImg = smoothstep(0.56, 0.92, e);
      const chromeStr = chromeImg.toFixed(4);
      root.style.setProperty('--home-stage-img', chromeStr);
      if (stage) {
        stage.style.setProperty('--ws-img', chromeStr);
        stage.style.setProperty('--ws-scrim', chromeStr);
      }

      // 1. Slides: full-bleed <-> centered gallery plate + adjacent thumbnails.
      for (let i = 0; i < SLIDE_COUNT; i += 1) {
        const slideEl = slideRefs.current[i];
        const innerEl = innerRefs.current[i];
        const scrimEl = scrimRefs.current[i];
        if (!slideEl || !innerEl) continue;

        const d = shortestDelta(i, s.position, SLIDE_COUNT);
        const a = Math.abs(d);
        const deckT = Math.min(a, 1);
        const deckSx = lerp(cardSx, thumbSx, deckT);
        const deckSy = lerp(cardSy, thumbSy, deckT);

        const activeWeight = 1 - smoothstep(0.15, 0.65, a);
        const expand = e * activeWeight;
        const sx = lerp(deckSx, 1, expand);
        const sy = lerp(deckSy, 1, expand);

        const y = d * lerp(stepY, hiddenStepY, e * (1 - activeWeight));
        const wrapFade = 1 - smoothstep(1.26, 1.48, a);
        const neighborFade =
          activeWeight > 0.5
            ? plateRevealAlpha
            : s.plateIntroActive
              ? 0
              : 1 - smoothstep(0.32, 0.84, e);
        const opacity = clamp(wrapFade * neighborFade, 0, 1);

        slideEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        slideEl.style.opacity = opacity.toFixed(3);
        slideEl.style.zIndex = activeWeight > 0.5 ? '2' : '1';

        const entryLensPull =
          activeWeight > 0.5 && entry > 0.001
            ? (s.entryMode === 'reveal' ? 0.055 : 0.03) * entry
            : 0;
        const coverScale =
          Math.max(sx, sy) * (lerp(1.06, 1, expand) + entryLensPull);
        const innerSx = coverScale / Math.max(sx, 0.001);
        const innerSy = coverScale / Math.max(sy, 0.001);
        innerEl.style.transform = `scale(${innerSx.toFixed(4)}, ${innerSy.toFixed(4)})`;

        if (scrimEl) {
          const scrimOpacity = lerp(
            lerp(0.18, 0.48, activeWeight),
            0.56,
            expand,
          );
          scrimEl.style.opacity = scrimOpacity.toFixed(3);
        }
      }

      // 2. Category & Project Name 3-row perspective wheels.
      const baseRowPitch = mobile ? 32 : 34;
      const rowPitch = baseRowPitch * (1 + (mobile ? 0.28 : 0.36) * entry);
      const wheelSpreadX = (mobile ? 8 : 14) * entry;
      for (let i = 0; i < SLIDE_COUNT; i += 1) {
        const d = shortestDelta(i, s.position, SLIDE_COUNT);
        const a = Math.abs(d);
        const y = d * rowPitch;
        const scale = lerp(1, 0.68, Math.min(a, 1));
        const baseOpacity =
          a <= 1 ? lerp(1, 0.52, a) : lerp(0.52, 0, smoothstep(1, 1.36, a));
        const opacity = baseOpacity * entryWheelAlpha;
        const isCurrent = a < 0.45;
        const clickable = !isCurrent && opacity > 0.15;

        const catEl = catRefs.current[i];
        if (catEl) {
          catEl.style.transform = `translate3d(${(-wheelSpreadX).toFixed(2)}px, calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
          catEl.style.opacity = opacity.toFixed(3);
          catEl.style.pointerEvents = clickable ? 'auto' : 'none';
          catEl.dataset.current = isCurrent ? 'true' : 'false';
          catEl.tabIndex = clickable ? 0 : -1;
        }
        const nameEl = nameRefs.current[i];
        if (nameEl) {
          nameEl.style.transform = `translate3d(${wheelSpreadX.toFixed(2)}px, calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
          nameEl.style.opacity = opacity.toFixed(3);
          nameEl.style.pointerEvents = clickable ? 'auto' : 'none';
          nameEl.dataset.current = isCurrent ? 'true' : 'false';
          nameEl.tabIndex = clickable ? 0 : -1;
        }
      }

      // 3. Center 9-tick optical vernier ruler + restrained mechanical detent sound.
      const currentTick = Math.round(s.position * SOUND_STEPS_PER_SLIDE);
      if (currentTick !== s.lastSoundTick) {
        s.lastSoundTick = currentTick;
        if (!s.introActive) {
          const isSlideDetent =
            ((currentTick % SOUND_STEPS_PER_SLIDE) + SOUND_STEPS_PER_SLIDE) %
              SOUND_STEPS_PER_SLIDE ===
            0;
          playDialTick(isSlideDetent ? 'major' : 'minor');
        }
      }
      const rawPhase = wrapFloat(s.position * TICKS_PER_SLIDE, 1);
      const frac = rawPhase > 0.5 ? rawPhase - 1 : rawPhase;
      const tickPitch = TICK_PITCH_PX * (1 + (mobile ? 0.48 : 0.65) * entry);
      const entryTickWidth = 1 - 0.18 * entry;
      for (let k = 0; k < TICK_COUNT; k += 1) {
        const tickEl = tickRefs.current[k];
        if (!tickEl) continue;
        const slotOffset = k - TICK_CENTER - frac;
        const yPx = slotOffset * tickPitch;
        const dist = Math.abs(slotOffset);
        const centerBoost = Math.exp(-(dist * dist) / 0.55);
        const nearBoost = Math.exp(-(dist * dist) / 2.2) * 0.14;
        const scaleX =
          (0.42 + 0.58 * centerBoost + nearBoost * (1 - centerBoost)) *
          entryTickWidth;
        const edgeFade = 1 - smoothstep(3.4, 4.45, dist);
        const opacity = (0.38 + 0.62 * centerBoost) * edgeFade * entryTickAlpha;

        tickEl.style.transform = `translate3d(-50%, calc(-50% + ${yPx.toFixed(2)}px), 0) scaleX(${scaleX.toFixed(4)})`;
        tickEl.style.opacity = opacity.toFixed(3);
      }

      // 4. Edge mechanical slot-roll for index (01..05) and year (2026..2022).
      for (let i = 0; i < SLIDE_COUNT; i += 1) {
        const d = shortestDelta(i, s.position, SLIDE_COUNT);
        const a = Math.abs(d);
        const yPct = d * 115;
        const opacity = (1 - smoothstep(0.7, 1.15, a)) * entrySlotAlpha;
        const transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;

        const idxEl = indexItemRefs.current[i];
        if (idxEl) {
          idxEl.style.transform = transform;
          idxEl.style.opacity = opacity.toFixed(3);
        }
        const yrEl = yearItemRefs.current[i];
        if (yrEl) {
          yrEl.style.transform = transform;
          yrEl.style.opacity = opacity.toFixed(3);
        }
      }

      // 5. Commit activeIndex to React only when crossing slide midpoint.
      const nextActive = wrapIndex(s.position, SLIDE_COUNT);
      if (nextActive !== s.activeIndex) {
        s.activeIndex = nextActive;
        saveHomeSlideIndex(nextActive);
        setActiveIndex(nextActive);
      }

      // 6. Monochrome custom cursor follow + photo/white-wall polarity check.
      const cursorEl = cursorRef.current;
      if (cursorEl) {
        const shouldShow =
          s.pointerInside &&
          !s.pointerOverHeader &&
          !s.introActive &&
          !s.reducedMotion;
        if (shouldShow) {
          if (!s.cursorInit) {
            s.cursorX = s.pointerX;
            s.cursorY = s.pointerY;
            s.cursorInit = true;
          } else {
            const cAlpha = 1 - Math.exp(-CURSOR_LAMBDA * dt);
            s.cursorX += (s.pointerX - s.cursorX) * cAlpha;
            s.cursorY += (s.pointerY - s.cursorY) * cAlpha;
          }
          const activeSx = lerp(cardSx, 1, e);
          const activeSy = lerp(cardSy, 1, e);
          const halfW = (width * activeSx) / 2;
          const halfH = (height * activeSy) / 2;
          const overCard =
            Math.abs(s.cursorX - width / 2) <= halfW &&
            Math.abs(s.cursorY - height / 2) <= halfH;
          const onPhoto = e > 0.72 || overCard ? '1' : '0';

          cursorEl.style.transform = `translate3d(${s.cursorX.toFixed(1)}px, ${s.cursorY.toFixed(1)}px, 0)`;
          cursorEl.dataset.onPhoto = onPhoto;
        }
        if (shouldShow !== s.cursorVisible) {
          s.cursorVisible = shouldShow;
          cursorEl.dataset.visible = shouldShow ? 'true' : 'false';
        }
      }

      rafId = window.requestAnimationFrame(paint);
    };

    // Paint initial frame synchronously so hydration never flashes unpositioned nodes.
    paint(lastTime);
    return () => {
      window.cancelAnimationFrame(rafId);
      root.style.removeProperty('--home-stage-img');
    };
  }, []);

  // Wheel, touch swipe, keyboard, and pointer listeners.
  useEffect(() => {
    const stage = stageRef.current;
    const state = stateRef.current;
    if (!stage) return;

    const scheduleSnap = () => {
      if (state.snapTimer) window.clearTimeout(state.snapTimer);
      state.snapTimer = window.setTimeout(() => {
        state.snapTimer = 0;
        state.wheelActive = false;
        state.target = Math.round(state.target);
      }, WHEEL_SNAP_DELAY_MS);
    };

    const handleWheel = (event: WheelEvent) => {
      const s = stateRef.current;
      if (s.introActive) return;
      unlockDialAudio();
      event.preventDefault();

      let deltaPx = event.deltaY;
      if (event.deltaMode === 1) deltaPx *= 32;
      else if (event.deltaMode === 2) deltaPx *= window.innerHeight;

      if (Math.abs(deltaPx) < WHEEL_TAIL_THRESHOLD_PX && !s.wheelActive) {
        return;
      }

      releaseEntrance();

      if (s.reducedMotion) {
        if (Math.abs(deltaPx) >= 24) {
          stepBy(deltaPx > 0 ? 1 : -1);
        }
        return;
      }

      const clamped = clamp(deltaPx, -170, 170);
      const wasSettled =
        !s.wheelActive && Math.abs(s.target - s.position) < 0.05;
      let stepDelta = clamped / WHEEL_STEP_PX;
      // Let a single discrete mouse-wheel notch cleanly cross the 0.5 snap threshold.
      if (wasSettled && Math.abs(clamped) >= 85 && Math.abs(stepDelta) < 0.58) {
        stepDelta = Math.sign(clamped) * 0.58;
      }

      s.wheelActive = true;
      s.target += stepDelta;
      scheduleSnap();
    };

    const handleTouchStart = (event: TouchEvent) => {
      const s = stateRef.current;
      if (s.introActive) return;
      if (event.touches.length !== 1) {
        s.touchMulti = true;
        s.touchActive = false;
        if (s.touchDragging) {
          s.touchDragging = false;
          s.target = Math.round(s.target);
        }
        return;
      }
      unlockDialAudio();
      if (s.snapTimer) {
        window.clearTimeout(s.snapTimer);
        s.snapTimer = 0;
      }
      const touch = event.touches[0];
      const targetEl = event.target as Element | null;
      const wheelBtn = targetEl?.closest<HTMLButtonElement>(
        '.ws-wheel__item[data-current="false"]',
      );
      const rawWheelIdx = wheelBtn?.dataset.wheelIndex;
      const parsedWheelIdx =
        rawWheelIdx !== undefined ? Number.parseInt(rawWheelIdx, 10) : NaN;

      s.touchActive = true;
      s.touchDragging = false;
      s.touchMulti = false;
      s.touchStartX = touch.clientX;
      s.touchStartY = touch.clientY;
      s.touchLastDy = 0;
      s.touchMaxDrift = 0;
      s.touchStartTime = performance.now();
      s.touchStartTarget = s.target;
      s.touchStartedWheelIndex = Number.isFinite(parsedWheelIdx)
        ? parsedWheelIdx
        : null;
      s.touchStartedOnHit =
        s.touchStartedWheelIndex === null &&
        Boolean(targetEl?.closest('.ws-stage__hit'));
    };

    const handleTouchMove = (event: TouchEvent) => {
      const s = stateRef.current;
      if (!s.touchActive || s.introActive) return;
      if (event.touches.length !== 1) {
        s.touchMulti = true;
        s.touchActive = false;
        if (s.touchDragging) {
          s.touchDragging = false;
          s.target = Math.round(s.target);
        }
        return;
      }
      const touch = event.touches[0];
      const dx = touch.clientX - s.touchStartX;
      const dy = s.touchStartY - touch.clientY;
      s.touchLastDy = dy;
      const drift = Math.hypot(dx, dy);
      if (drift > s.touchMaxDrift) {
        s.touchMaxDrift = drift;
      }

      if (
        !s.touchDragging &&
        Math.abs(dy) > TOUCH_DRAG_THRESHOLD_PX &&
        Math.abs(dy) >= Math.abs(dx) * 0.75
      ) {
        s.touchDragging = true;
        releaseEntrance();
      }

      if (s.touchDragging) {
        if (event.cancelable) event.preventDefault();
        if (!s.reducedMotion) {
          const effectiveDy = dy - Math.sign(dy) * TOUCH_DRAG_THRESHOLD_PX;
          const span = Math.max(window.innerHeight * 0.36, 220);
          s.target = s.touchStartTarget + effectiveDy / span;
        }
      }
    };

    const handleTouchEnd = (event: TouchEvent) => {
      const s = stateRef.current;
      if (!s.touchActive) return;
      s.touchActive = false;

      if (s.touchDragging) {
        s.touchDragging = false;
        s.suppressClickUntil = performance.now() + 400;
        if (s.reducedMotion) {
          if (Math.abs(s.touchLastDy) > 36) {
            s.target =
              Math.round(s.touchStartTarget) + Math.sign(s.touchLastDy);
          } else {
            s.target = Math.round(s.target);
          }
          s.position = s.target;
        } else {
          const delta = s.target - s.touchStartTarget;
          if (
            Math.abs(delta) > TOUCH_FLICK_MIN_DELTA &&
            Math.abs(delta) < 0.5
          ) {
            s.target = Math.round(s.touchStartTarget) + Math.sign(delta);
          } else {
            s.target = Math.round(s.target);
          }
        }
        saveHomeSlideIndex(wrapIndex(s.target, SLIDE_COUNT));
        return;
      }

      const elapsed = performance.now() - s.touchStartTime;
      const isCleanTap =
        !s.introActive &&
        !s.touchMulti &&
        event.changedTouches.length === 1 &&
        s.touchMaxDrift <= TOUCH_TAP_MAX_DRIFT_PX &&
        elapsed <= TOUCH_TAP_MAX_MS;

      if (!isCleanTap) return;

      if (s.touchStartedWheelIndex !== null) {
        s.suppressClickUntil = performance.now() + 450;
        stepToSlide(s.touchStartedWheelIndex);
        return;
      }

      if (s.touchStartedOnHit) {
        s.suppressClickUntil = performance.now() + 500;
        const targetIdx = wrapIndex(s.target, SLIDE_COUNT);
        const targetSlide = HERO_SLIDES[targetIdx];
        saveHomeSlideIndex(targetIdx);
        routerRef.current.push(targetSlide.href);
      }
    };

    const handleTouchCancel = () => {
      const s = stateRef.current;
      if (!s.touchActive) return;
      s.touchActive = false;
      if (s.touchDragging) {
        s.touchDragging = false;
        s.target = Math.round(s.target);
        if (s.reducedMotion) {
          s.position = s.target;
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const s = stateRef.current;
      if (
        s.introActive ||
        document.documentElement.dataset.mobileMenu === 'open'
      )
        return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        stepBy(1);
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        stepBy(-1);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const s = stateRef.current;
      s.pointerInside = true;
      s.pointerX = event.clientX;
      s.pointerY = event.clientY;
      const target = event.target as HTMLElement | null;
      s.pointerOverHeader = Boolean(
        target?.closest('.site-header, .site-mobile-menu'),
      );
    };

    const handlePointerLeave = () => {
      stateRef.current.pointerInside = false;
    };

    const handlePointerDown = () => {
      unlockDialAudio();
    };

    stage.addEventListener('pointerdown', handlePointerDown, { passive: true });
    stage.addEventListener('wheel', handleWheel, { passive: false });
    stage.addEventListener('touchstart', handleTouchStart, { passive: true });
    stage.addEventListener('touchmove', handleTouchMove, { passive: false });
    stage.addEventListener('touchend', handleTouchEnd, { passive: true });
    stage.addEventListener('touchcancel', handleTouchCancel, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    document.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      if (state.snapTimer) {
        window.clearTimeout(state.snapTimer);
        state.snapTimer = 0;
      }
      stage.removeEventListener('pointerdown', handlePointerDown);
      stage.removeEventListener('wheel', handleWheel);
      stage.removeEventListener('touchstart', handleTouchStart);
      stage.removeEventListener('touchmove', handleTouchMove);
      stage.removeEventListener('touchend', handleTouchEnd);
      stage.removeEventListener('touchcancel', handleTouchCancel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [releaseEntrance, stepBy, stepToSlide]);

  const activeSlide = HERO_SLIDES[activeIndex];

  const handleCanvasClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      stateRef.current.introActive ||
      performance.now() < stateRef.current.suppressClickUntil
    ) {
      event.preventDefault();
      return;
    }
    saveHomeSlideIndex(activeIndex);
  };

  const handleWheelItemClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (performance.now() < stateRef.current.suppressClickUntil) return;
    const rawIdx = event.currentTarget.dataset.wheelIndex;
    const idx = rawIdx !== undefined ? Number.parseInt(rawIdx, 10) : NaN;
    if (Number.isFinite(idx)) {
      stepToSlide(idx);
    }
  };

  return (
    <main
      id="main-content"
      ref={stageRef}
      className="ws-stage"
      data-custom-cursor={finePointer ? 'true' : 'false'}
      lang={zh ? 'zh-CN' : 'en'}
      aria-label={zh ? '精选项目展厅' : 'Selected projects exhibition'}
    >
      <div className="ws-slides" aria-hidden="true">
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.slug}
            ref={(el) => {
              slideRefs.current[index] = el;
            }}
            className="ws-slide"
          >
            <div
              ref={(el) => {
                innerRefs.current[index] = el;
              }}
              className="ws-slide__inner"
            >
              <Image
                ref={(el) => {
                  imageRefs.current[index] = el;
                }}
                src={slide.image}
                alt={slide.alt[language]}
                width={1344}
                height={756}
                sizes="100vw"
                priority={index === activeIndex}
                loading={index === activeIndex ? undefined : 'eager'}
                className="ws-slide__image"
                style={{ objectPosition: slide.objectPosition }}
              />
              <div
                ref={(el) => {
                  scrimRefs.current[index] = el;
                }}
                className="ws-slide__scrim"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="ws-top-scrim" aria-hidden="true" />

      <Link
        href={activeSlide.href}
        className="ws-stage__hit"
        draggable={false}
        aria-label={
          zh
            ? `查看项目：${activeSlide.projectTitle.zh}（${activeSlide.indexLabel} / ${SLIDE_TOTAL_LABEL}）`
            : `View project: ${activeSlide.projectTitle.en} (${activeSlide.indexLabel} / ${SLIDE_TOTAL_LABEL})`
        }
        onClick={handleCanvasClick}
      />

      <div className="ws-info">
        <div className="ws-slot ws-slot--index" aria-hidden="true">
          <div className="ws-slot__window">
            {HERO_SLIDES.map((slide, index) => (
              <span
                key={slide.slug}
                ref={(el) => {
                  indexItemRefs.current[index] = el;
                }}
                className="ws-slot__item"
              >
                {slide.indexLabel}
              </span>
            ))}
          </div>
        </div>

        <div
          className="ws-wheel ws-wheel--cat"
          aria-label={zh ? '项目类别切换' : 'Switch by category'}
        >
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.slug}
              ref={(el) => {
                catRefs.current[index] = el;
              }}
              type="button"
              className="ws-wheel__item"
              data-current={index === activeIndex ? 'true' : 'false'}
              data-wheel-index={index}
              aria-label={
                zh
                  ? `切换到 ${slide.indexLabel} ${slide.name.zh}`
                  : `Switch to ${slide.indexLabel} ${slide.name.en}`
              }
              onClick={handleWheelItemClick}
              onMouseEnter={() => {
                if (catRefs.current[index]?.dataset.current === 'false') {
                  setCursorMode('switch');
                }
              }}
              onMouseLeave={() => setCursorMode('view')}
            >
              {slide.category[language]}
            </button>
          ))}
        </div>

        <div className="ws-ticks" aria-hidden="true">
          {Array.from({ length: TICK_COUNT }, (_, tickIndex) => (
            <span
              key={tickIndex}
              ref={(el) => {
                tickRefs.current[tickIndex] = el;
              }}
              className="ws-tick"
            />
          ))}
        </div>

        <div
          className="ws-wheel ws-wheel--name"
          aria-label={zh ? '项目名称切换' : 'Switch by project'}
        >
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.slug}
              ref={(el) => {
                nameRefs.current[index] = el;
              }}
              type="button"
              className="ws-wheel__item"
              data-current={index === activeIndex ? 'true' : 'false'}
              data-wheel-index={index}
              aria-label={
                zh
                  ? `切换到 ${slide.indexLabel} ${slide.name.zh}`
                  : `Switch to ${slide.indexLabel} ${slide.name.en}`
              }
              onClick={handleWheelItemClick}
              onMouseEnter={() => {
                if (nameRefs.current[index]?.dataset.current === 'false') {
                  setCursorMode('switch');
                }
              }}
              onMouseLeave={() => setCursorMode('view')}
            >
              {slide.name[language]}
            </button>
          ))}
        </div>

        <div className="ws-slot ws-slot--year" aria-hidden="true">
          <div className="ws-slot__window">
            {HERO_SLIDES.map((slide, index) => (
              <span
                key={slide.slug}
                ref={(el) => {
                  yearItemRefs.current[index] = el;
                }}
                className="ws-slot__item"
              >
                {slide.year}
              </span>
            ))}
          </div>
        </div>
      </div>

      <h1 className="ws-sr-only">{activeSlide.projectTitle[language]}</h1>
      <div className="ws-sr-only" aria-live="polite" aria-atomic="true">
        {`${activeSlide.indexLabel} / ${SLIDE_TOTAL_LABEL} — ${activeSlide.projectTitle[language]}`}
      </div>

      {finePointer ? (
        <div
          ref={cursorRef}
          className="ws-cursor"
          data-visible="false"
          data-on-photo="1"
          aria-hidden="true"
        >
          <span className="ws-cursor__dot" />
          <span className="ws-cursor__label">
            {cursorMode === 'switch'
              ? zh
                ? '切换'
                : 'SWITCH'
              : zh
                ? '查看项目'
                : 'VIEW PROJECT'}
          </span>
        </div>
      ) : null}
    </main>
  );
}
