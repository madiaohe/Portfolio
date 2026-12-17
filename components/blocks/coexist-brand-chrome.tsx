'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CoexistIntro } from '@/components/blocks/coexist-intro';
import { CoexistMark } from '@/components/ui/coexist-mark';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import './coexist-brand-chrome.css';

const REVEAL_SETTLE_MS = 220;

export function CoexistBrandChrome() {
  const pathname = usePathname();
  const { language } = useSiteLanguage();
  const zh = language === 'zh';
  const [showIntro, setShowIntro] = useState(false);
  const revealedAtRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const clearIntroState = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    delete document.documentElement.dataset.coexistIntro;
  }, []);

  // Pick up the pending flag set synchronously by the <head> script on `/`
  useEffect(() => {
    const isPending =
      pathname === '/' &&
      document.documentElement.dataset.coexistIntro === 'pending';

    if (!isPending) {
      if (document.documentElement.dataset.coexistIntro === 'pending') {
        delete document.documentElement.dataset.coexistIntro;
      }
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      revealedAtRef.current = null;
      setShowIntro(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  // Hand off from the CSS ::before veil to the mounted CoexistIntro backdrop
  useEffect(() => {
    if (!showIntro) return;
    if (document.documentElement.dataset.coexistIntro === 'pending') {
      document.documentElement.dataset.coexistIntro = 'playing';
    }
  }, [showIntro]);

  // Abort cleanly if the user navigates away from `/` mid-intro
  useEffect(() => {
    if (pathname === '/' || !showIntro) return;
    const frame = window.requestAnimationFrame(() => {
      setShowIntro(false);
      clearIntroState();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, showIntro, clearIntroState]);

  useEffect(() => () => clearIntroState(), [clearIntroState]);

  const handleReveal = useCallback(() => {
    revealedAtRef.current = performance.now();
    document.documentElement.dataset.coexistIntro = 'revealing';
  }, []);

  const handleComplete = useCallback(() => {
    setShowIntro(false);
    const revealedAt = revealedAtRef.current;
    const wasSkipped =
      revealedAt === null || performance.now() - revealedAt < 100;

    if (wasSkipped) {
      clearIntroState();
      return;
    }

    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      clearIntroState();
    }, REVEAL_SETTLE_MS);
  }, [clearIntroState]);

  const handleCornerClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== '/') return;
    event.preventDefault();
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <>
      <Link
        href="/"
        className="coexist-corner-mark"
        aria-label={
          pathname === '/'
            ? zh
              ? 'coexist — 回到顶部'
              : 'coexist — Back to top'
            : zh
              ? 'coexist — 返回首页'
              : 'coexist — Back to home'
        }
        onClick={handleCornerClick}
      >
        <CoexistMark className="coexist-corner-mark__svg" />
      </Link>

      {showIntro ? (
        <CoexistIntro
          mode="fullscreen"
          active
          respectReducedMotion
          skipLabel={zh ? '跳过开场动画' : 'Skip intro animation'}
          onReveal={handleReveal}
          onComplete={handleComplete}
        />
      ) : null}
    </>
  );
}
