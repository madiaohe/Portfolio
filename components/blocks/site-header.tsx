'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CoexistMark } from '@/components/ui/coexist-mark';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import './site-header.css';

const BRAND_SWAP_INTERVAL_MS = 6000;
const AUTO_HIDE_TOP_LOCK_Y = 72;
const AUTO_HIDE_DOWN_DELTA = 12;
const AUTO_HIDE_UP_DELTA = 18;
const AUTO_HIDE_IDLE_MS = 3000;
const AUTO_HIDE_BOTTOM_GUARD = 24;
const AUTO_HIDE_EDGE_PEEK_Y = 12;
const NAV_ITEMS = [
  { href: '/writing', zh: '文章', en: 'Writing' },
  { href: '/lab', zh: '实验', en: 'Lab' },
  { href: '/about', zh: '关于', en: 'About' },
] as const;

type BrandMode = 'mark' | 'name';

export function SiteHeader() {
  const pathname = usePathname();
  const { language, changeLanguage } = useSiteLanguage();
  const zh = language === 'zh';
  const isHome = pathname === '/';
  const isPrototypeRoute =
    pathname.startsWith('/work/') && pathname.endsWith('/prototype');
  const isProjectNarrative = /^\/work\/[^/]+$/.test(pathname);
  const isHidden =
    isPrototypeRoute ||
    pathname.startsWith('/journal') ||
    pathname === '/contact';

  const [brandMode, setBrandMode] = useState<BrandMode>('mark');
  const [brandPaused, setBrandPaused] = useState(false);
  const [introLocked, setIntroLocked] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const timerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const pointerOverRef = useRef(false);
  const focusWithinRef = useRef(false);

  const autoHideEnabled = !isHome && !isHidden;

  // Auto-hide header while scrolling down or during prolonged quiet reading,
  // and reveal smoothly on deliberate upward scroll, near top, hover, or focus.
  useEffect(() => {
    const clearIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    if (!autoHideEnabled) {
      clearIdleTimer();
      const frame = window.requestAnimationFrame(() => setNavHidden(false));
      return () => window.cancelAnimationFrame(frame);
    }

    let rafId = 0;
    let lastY = Math.max(0, window.scrollY);
    let accumDelta = 0;

    const scheduleIdleHide = () => {
      clearIdleTimer();
      if (
        pointerOverRef.current ||
        focusWithinRef.current ||
        window.scrollY <= AUTO_HIDE_TOP_LOCK_Y
      ) {
        return;
      }
      idleTimerRef.current = window.setTimeout(() => {
        idleTimerRef.current = null;
        if (
          !pointerOverRef.current &&
          !focusWithinRef.current &&
          window.scrollY > AUTO_HIDE_TOP_LOCK_Y
        ) {
          setNavHidden(true);
        }
      }, AUTO_HIDE_IDLE_MS);
    };

    const showHeader = () => {
      setNavHidden(false);
      scheduleIdleHide();
    };

    const hideHeader = () => {
      clearIdleTimer();
      if (pointerOverRef.current || focusWithinRef.current) return;
      setNavHidden(true);
    };

    const evaluateScroll = () => {
      rafId = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      lastY = y;

      if (y <= AUTO_HIDE_TOP_LOCK_Y) {
        accumDelta = 0;
        clearIdleTimer();
        setNavHidden(false);
        return;
      }

      if (delta === 0) return;

      // Ignore elastic rubber-band bounce at the very bottom of the document.
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      if (delta < 0 && y >= maxScroll - AUTO_HIDE_BOTTOM_GUARD) {
        return;
      }

      // Reset directional accumulator on direction reversal.
      if ((delta > 0 && accumDelta < 0) || (delta < 0 && accumDelta > 0)) {
        accumDelta = 0;
      }
      accumDelta += delta;

      if (accumDelta >= AUTO_HIDE_DOWN_DELTA) {
        accumDelta = 0;
        hideHeader();
      } else if (accumDelta <= -AUTO_HIDE_UP_DELTA) {
        accumDelta = 0;
        showHeader();
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(evaluateScroll);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (
        event.clientY <= AUTO_HIDE_EDGE_PEEK_Y &&
        window.scrollY > AUTO_HIDE_TOP_LOCK_Y
      ) {
        showHeader();
      }
    };

    const resetFrame = window.requestAnimationFrame(() => {
      setNavHidden(false);
      if (window.scrollY > AUTO_HIDE_TOP_LOCK_Y) {
        scheduleIdleHide();
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(resetFrame);
      if (rafId) window.cancelAnimationFrame(rafId);
      clearIdleTimer();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [autoHideEnabled, pathname]);

  // Sync overlay -> solid header tone against `#project-hero` on `/work/[slug]`.
  useEffect(() => {
    if (!isProjectNarrative || isHidden) {
      const frame = window.requestAnimationFrame(() =>
        setScrolledPastHero(false),
      );
      return () => window.cancelAnimationFrame(frame);
    }

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const hero = document.getElementById('project-hero');
      if (hero) {
        setScrolledPastHero(hero.getBoundingClientRect().bottom <= 68);
        return;
      }
      // Without a full-bleed dark hero (e.g. light editorial sheet pages),
      // keep the dark-ink solid header tone immediately from y = 0.
      setScrolledPastHero(true);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    rafId = window.requestAnimationFrame(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isProjectNarrative, isHidden, pathname]);

  // Keep the brand anchor pinned to CoexistMark while the intro is active,
  // then start a fresh 6s cycle once CoexistIntro hands off.
  useEffect(() => {
    if (isHidden) return;
    const syncIntroState = () => {
      const state = document.documentElement.dataset.coexistIntro;
      const active = state === 'pending' || state === 'playing';
      setIntroLocked(active);
      if (active) setBrandMode('mark');
    };
    const handleSettled = () => {
      setIntroLocked(false);
      setBrandMode('mark');
    };
    const frame = window.requestAnimationFrame(syncIntroState);
    const observer = new MutationObserver(syncIntroState);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-coexist-intro'],
    });
    window.addEventListener('coexist-intro-settled', handleSettled);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('coexist-intro-settled', handleSettled);
    };
  }, [isHidden, pathname]);

  // Gentle 6s cross-fade swap between CoexistMark and "Xu Xianyu".
  useEffect(() => {
    if (isHidden || brandPaused || introLocked) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    timerRef.current = window.setInterval(() => {
      setBrandMode((current) => (current === 'mark' ? 'name' : 'mark'));
    }, BRAND_SWAP_INTERVAL_MS);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isHidden, brandPaused, introLocked]);

  if (isHidden) return null;

  const tone =
    isHome || (isProjectNarrative && !scrolledPastHero) ? 'overlay' : 'solid';

  const handleBrandClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isHome) return;
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('home-stage-reset'));
  };

  const handleBrandEngage = () => {
    setBrandPaused(true);
    if (!introLocked) {
      setBrandMode((current) => (current === 'mark' ? 'name' : 'mark'));
    }
  };

  const handleBrandRelease = () => {
    setBrandPaused(false);
  };

  const isRouteActive = (href: string) => {
    if (href === '/writing')
      return pathname === '/writing' || pathname.startsWith('/writing/');
    if (href === '/lab')
      return pathname === '/lab' || pathname.startsWith('/lab/');
    return pathname === href;
  };

  const restartIdleHideIfScrolled = () => {
    if (!autoHideEnabled) return;
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (
      pointerOverRef.current ||
      focusWithinRef.current ||
      window.scrollY <= AUTO_HIDE_TOP_LOCK_Y
    ) {
      return;
    }
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      if (
        !pointerOverRef.current &&
        !focusWithinRef.current &&
        window.scrollY > AUTO_HIDE_TOP_LOCK_Y
      ) {
        setNavHidden(true);
      }
    }, AUTO_HIDE_IDLE_MS);
  };

  const handleHeaderMouseEnter = () => {
    pointerOverRef.current = true;
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (autoHideEnabled) setNavHidden(false);
  };

  const handleHeaderMouseLeave = () => {
    pointerOverRef.current = false;
    restartIdleHideIfScrolled();
  };

  const handleHeaderFocus = () => {
    focusWithinRef.current = true;
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (autoHideEnabled) setNavHidden(false);
  };

  const handleHeaderBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    focusWithinRef.current = false;
    restartIdleHideIfScrolled();
  };

  return (
    <header
      className="site-header"
      data-tone={tone}
      data-hidden={autoHideEnabled && navHidden ? 'true' : 'false'}
      lang={zh ? 'zh-CN' : 'en'}
      onMouseEnter={handleHeaderMouseEnter}
      onMouseLeave={handleHeaderMouseLeave}
      onFocus={handleHeaderFocus}
      onBlur={handleHeaderBlur}
    >
      <div className="site-header__inner">
        <Link
          href="/"
          className="site-header__brand"
          aria-label={zh ? 'Xu Xianyu · coexist，返回首页' : 'Xu Xianyu — Home'}
          onClick={handleBrandClick}
          onMouseEnter={handleBrandEngage}
          onMouseLeave={handleBrandRelease}
          onFocus={handleBrandEngage}
          onBlur={handleBrandRelease}
        >
          <span
            className="site-header__brand-layer site-header__brand-layer--mark"
            data-active={brandMode === 'mark' ? 'true' : 'false'}
            aria-hidden={brandMode !== 'mark'}
          >
            <CoexistMark
              size={20}
              className="site-header__brand-mark"
              data-coexist-header-mark="true"
            />
          </span>
          <span
            className="site-header__brand-layer site-header__brand-layer--name"
            data-active={brandMode === 'name' ? 'true' : 'false'}
            aria-hidden={brandMode !== 'name'}
          >
            Xu Xianyu
          </span>
        </Link>

        <nav
          className="site-header__nav"
          aria-label={zh ? '主导航' : 'Primary navigation'}
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="site-header__link"
              aria-current={isRouteActive(item.href) ? 'page' : undefined}
            >
              {zh ? item.zh : item.en}
            </Link>
          ))}
          <button
            type="button"
            className="site-header__lang"
            aria-label={zh ? 'Switch to English' : '切换到中文'}
            onClick={() => changeLanguage(zh ? 'en' : 'zh')}
          >
            <Globe
              className="site-header__lang-icon"
              size={15}
              strokeWidth={1.35}
              nonScalingStroke
              aria-hidden="true"
            />
            <span className="site-header__lang-hint" aria-hidden="true">
              {zh ? 'EN' : '中'}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
