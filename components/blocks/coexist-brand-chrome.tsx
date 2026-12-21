'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { CoexistIntro } from '@/components/blocks/coexist-intro';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import './coexist-brand-chrome.css';

const INTRO_VARS = ['--coexist-nav-opacity'] as const;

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
  const zh = language === 'zh';
  const [showIntro, setShowIntro] = useState(false);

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
    clearIntroState();
    setShowIntro(false);
    window.dispatchEvent(new CustomEvent('coexist-intro-settled'));
  }, []);

  if (!showIntro) return null;

  return (
    <CoexistIntro
      mode="fullscreen"
      active
      language={language}
      respectReducedMotion
      skipLabel={zh ? '跳过开场动画' : 'Skip intro animation'}
      onReveal={handleReveal}
      onComplete={handleComplete}
    />
  );
}
