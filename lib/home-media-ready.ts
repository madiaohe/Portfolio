import { HERO_SLIDES } from '@/lib/home-gallery';

export type HomeMediaSnapshot = {
  total: number;
  loaded: number;
  firstReady: boolean;
  allReady: boolean;
  progress: number;
};

type Listener = (snapshot: HomeMediaSnapshot) => void;

const TOTAL_SLIDES = HERO_SLIDES.length;

let currentSnapshot: HomeMediaSnapshot = {
  total: TOTAL_SLIDES,
  loaded: 0,
  firstReady: false,
  allReady: TOTAL_SLIDES === 0,
  progress: TOTAL_SLIDES === 0 ? 1 : 0,
};

const listeners = new Set<Listener>();

function emitSnapshot(next: HomeMediaSnapshot) {
  if (
    next.total === currentSnapshot.total &&
    next.loaded === currentSnapshot.loaded &&
    next.firstReady === currentSnapshot.firstReady &&
    next.allReady === currentSnapshot.allReady
  ) {
    return;
  }
  currentSnapshot = next;
  listeners.forEach((listener) => listener(currentSnapshot));
}

export function getHomeMediaSnapshot(): HomeMediaSnapshot {
  return currentSnapshot;
}

export function subscribeHomeMedia(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Observe the real rendered homepage slide `<img>` elements so we wait on the
 * exact URLs/srcSets chosen by `next/image` (including GPU bitmap `decode()`)
 * without triggering duplicate fetches.
 */
export function observeHomeSlideImages(
  elements: readonly (HTMLImageElement | null)[],
): () => void {
  const total = elements.length || TOTAL_SLIDES;
  if (total === 0) {
    emitSnapshot({
      total: 0,
      loaded: 0,
      firstReady: true,
      allReady: true,
      progress: 1,
    });
    return () => {};
  }

  let cancelled = false;
  const settled = new Uint8Array(total);
  const cleanups: Array<() => void> = [];

  const publish = () => {
    if (cancelled) return;
    let loaded = 0;
    for (let i = 0; i < total; i += 1) {
      loaded += settled[i];
    }
    emitSnapshot({
      total,
      loaded,
      firstReady: settled[0] === 1,
      allReady: loaded >= total,
      progress: total > 0 ? loaded / total : 1,
    });
  };

  const markSettled = (index: number) => {
    if (cancelled || settled[index] === 1) return;
    settled[index] = 1;
    publish();
  };

  const decodeThenSettle = (img: HTMLImageElement, index: number) => {
    if (typeof img.decode === 'function') {
      void img
        .decode()
        .catch(() => {})
        .finally(() => markSettled(index));
    } else {
      markSettled(index);
    }
  };

  // Reset snapshot for this fresh mount before inspecting cached images.
  emitSnapshot({
    total,
    loaded: 0,
    firstReady: false,
    allReady: false,
    progress: 0,
  });

  elements.forEach((img, index) => {
    if (!img) {
      markSettled(index);
      return;
    }

    if (img.complete && (img.currentSrc || img.getAttribute('src'))) {
      if (img.naturalWidth > 0) {
        decodeThenSettle(img, index);
      } else {
        markSettled(index);
      }
      return;
    }

    const handleLoad = () => {
      cleanup();
      if (img.naturalWidth > 0) {
        decodeThenSettle(img, index);
      } else {
        markSettled(index);
      }
    };
    const handleError = () => {
      cleanup();
      markSettled(index);
    };
    const cleanup = () => {
      img.removeEventListener('load', handleLoad);
      img.removeEventListener('error', handleError);
    };

    img.addEventListener('load', handleLoad, { once: true });
    img.addEventListener('error', handleError, { once: true });
    cleanups.push(cleanup);
  });

  return () => {
    cancelled = true;
    cleanups.forEach((fn) => fn());
  };
}
