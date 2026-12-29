'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { CoexistIntro } from '@/components/blocks/coexist-intro';
import {
  installHomeHistoryTracker,
  markCoexistIntroSeen,
  recordNonHomeVisit,
} from '@/lib/home-gallery-state';
import {
  getHomeMediaSnapshot,
  type HomeMediaSnapshot,
  subscribeHomeMedia,
} from '@/lib/home-media-ready';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import './coexist-brand-chrome.css';

const INTRO_VARS = ['--coexist-nav-opacity'] as const;
/** Release once hero #01 is ready if slower secondary slides keep the ring waiting past 4s. */
const RING_HOLD_SOFT_TIMEOUT_MS = 4000;
/** Hard safety cap so an unreachable network never traps the intro indefinitely. */
const RING_HOLD_HARD_TIMEOUT_MS = 8000;

function clearIntroState() {
  const root = document.documentElement;
  delete root.dataset.coexistIntro;
  for (const name of INTRO_VARS) {
    root.style.removeProperty(name);
  }
}

export function CoexistBrandChrome() {
  const pathname = usePathname();
  const { language, ready: languageReady } = useSiteLanguage();
  const [showIntro, setShowIntro] = useState(false);
  const [media, setMedia] = useState<HomeMediaSnapshot>(() =>
    getHomeMediaSnapshot(),
  );
  const [holdingInOrbit, setHoldingInOrbit] = useState(false);
  const [softTimedOut, setSoftTimedOut] = useState(false);
  const [hardTimedOut, setHardTimedOut] = useState(false);

  useEffect(() => {
    installHomeHistoryTracker();
  }, []);

  useEffect(() => {
    if (pathname !== '/') {
      recordNonHomeVisit(pathname);
    }
  }, [pathname]);

  useEffect(() => {
    const sync = () => setMedia(getHomeMediaSnapshot());
    const frame = window.requestAnimationFrame(sync);
    const unsubscribe = subscribeHomeMedia(setMedia);
    return () => {
      window.cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, []);

  // Two-tier safety timers starting only while the clockwise ring waits on media:
  // 1) after 4s, release as soon as the opening hero image (#01) is decoded;
  // 2) after 8s, release unconditionally even if the network fails completely.
  useEffect(() => {
    if (!showIntro || !holdingInOrbit) {
      const frame = window.requestAnimationFrame(() => {
        setSoftTimedOut(false);
        setHardTimedOut(false);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const softTimer = window.setTimeout(() => {
      setSoftTimedOut(true);
    }, RING_HOLD_SOFT_TIMEOUT_MS);
    const hardTimer = window.setTimeout(() => {
      setHardTimedOut(true);
    }, RING_HOLD_HARD_TIMEOUT_MS);

    return () => {
      window.clearTimeout(softTimer);
      window.clearTimeout(hardTimer);
    };
  }, [showIntro, holdingInOrbit]);

  // Pick up the pending flag set synchronously by the <head> script on `/`,
  // waiting until saved language hydration finishes so the opening statement
  // never flashes the wrong locale on frame 0.
  useEffect(() => {
    if (!languageReady) return;

    const isPending =
      pathname === '/' &&
      document.documentElement.dataset.coexistIntro === 'pending';

    if (!isPending) {
      if (document.documentElement.dataset.coexistIntro === 'pending') {
        clearIntroState();
      }
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      setShowIntro(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, languageReady]);

  // Hand off from the synchronous CSS ::before veil once CoexistIntro mounts.
  useEffect(() => {
    if (!showIntro) return;
    markCoexistIntroSeen();
    if (document.documentElement.dataset.coexistIntro === 'pending') {
      document.documentElement.dataset.coexistIntro = 'playing';
    }
  }, [showIntro]);

  // Abort cleanly if the user navigates away from `/` mid-intro.
  useEffect(() => {
    if (pathname === '/' || !showIntro) return;
    const frame = window.requestAnimationFrame(() => {
      clearIntroState();
      setShowIntro(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, showIntro]);

  useEffect(() => () => clearIntroState(), []);

  const handleReveal = useCallback(() => {
    window.dispatchEvent(new CustomEvent('coexist-intro-reveal'));
  }, []);

  const handleComplete = useCallback(() => {
    markCoexistIntroSeen();
    clearIntroState();
    setHoldingInOrbit(false);
    setShowIntro(false);
    window.dispatchEvent(new CustomEvent('coexist-intro-settled'));
  }, []);

  if (!showIntro) return null;

  const readyToReveal =
    media.allReady || (softTimedOut && media.firstReady) || hardTimedOut;

  return (
    <CoexistIntro
      mode="fullscreen"
      active
      allowSkip={false}
      language={language}
      respectReducedMotion
      waitForReady
      readyToReveal={readyToReveal}
      loadingStatus={{ loaded: media.loaded, total: media.total }}
      onHoldChange={setHoldingInOrbit}
      onReveal={handleReveal}
      onComplete={handleComplete}
    />
  );
}
