import { HERO_SLIDES } from './home-gallery';

export const INTRO_SEEN_STORAGE_KEY = 'xianyu-coexist-intro-seen';
const SLIDE_INDEX_STORAGE_KEY = 'xianyu-home-slide-index';
const RETURN_MODE_STORAGE_KEY = 'xianyu-home-return-mode';
const POPSTATE_WINDOW_MS = 1200;

export type HomeReturnMode = 'instant' | 'plate';

let memorySlideIndex: number | null = null;
let memoryReturnMode: HomeReturnMode | null = null;
let lastPopstateMs = -Infinity;
let historyTrackerInstalled = false;

function normalizeSlideIndex(index: number): number {
  const count = HERO_SLIDES.length;
  if (count <= 0 || !Number.isFinite(index)) return 0;
  return ((Math.round(index) % count) + count) % count;
}

export function getHeroSlideIndexBySlug(slug: string): number {
  return HERO_SLIDES.findIndex((slide) => slide.slug === slug);
}

export function installHomeHistoryTracker(): void {
  if (typeof window === 'undefined' || historyTrackerInstalled) return;
  historyTrackerInstalled = true;
  window.addEventListener('popstate', () => {
    lastPopstateMs = performance.now();
  });
}

export function markCoexistIntroSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
  } catch {
    // Storage may be unavailable in restricted contexts.
  }
}

export function saveHomeSlideIndex(index: number): void {
  const normalized = normalizeSlideIndex(index);
  memorySlideIndex = normalized;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SLIDE_INDEX_STORAGE_KEY, String(normalized));
  } catch {
    // Storage may be unavailable in restricted contexts.
  }
}

export function saveHomeSlideBySlug(slug: string): void {
  const index = getHeroSlideIndexBySlug(slug);
  if (index >= 0) {
    saveHomeSlideIndex(index);
  }
}

export function readSavedHomeSlideIndex(): number {
  if (memorySlideIndex !== null) {
    return normalizeSlideIndex(memorySlideIndex);
  }
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.sessionStorage.getItem(SLIDE_INDEX_STORAGE_KEY);
    if (raw === null) return 0;
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return 0;
    const normalized = normalizeSlideIndex(parsed);
    memorySlideIndex = normalized;
    return normalized;
  } catch {
    return 0;
  }
}

export function setHomeReturnMode(mode: HomeReturnMode): void {
  memoryReturnMode = mode;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(RETURN_MODE_STORAGE_KEY, mode);
  } catch {
    // Storage may be unavailable in restricted contexts.
  }
}

export function recordNonHomeVisit(pathname: string): void {
  markCoexistIntroSeen();
  const projectMatch = pathname.match(/^\/work\/([^/]+)/);
  if (projectMatch) {
    saveHomeSlideBySlug(projectMatch[1]);
    setHomeReturnMode('instant');
    return;
  }
  setHomeReturnMode('plate');
}

/**
 * Pure (StrictMode-safe) check for whether mounting `/` should restore straight
 * into the settled full-bleed project instead of replaying the white-canvas
 * plate entrance animation.
 */
export function shouldUseInstantHomeReturn(): boolean {
  if (typeof window === 'undefined') return false;
  if (performance.now() - lastPopstateMs < POPSTATE_WINDOW_MS) {
    return true;
  }
  if (memoryReturnMode !== null) {
    return memoryReturnMode === 'instant';
  }
  try {
    const nav = performance.getEntriesByType?.('navigation')?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav?.type === 'back_forward') return true;
    return window.sessionStorage.getItem(RETURN_MODE_STORAGE_KEY) === 'instant';
  } catch {
    return false;
  }
}
