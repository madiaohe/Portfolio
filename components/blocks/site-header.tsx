'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CoexistMark } from '@/components/ui/coexist-mark';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { PROTOTYPE_PROJECT_SLUGS } from '@/lib/prototype-slugs';
import './site-header.css';

const BRAND_SWAP_INTERVAL_MS = 6000;
const NAV_ITEMS = [
  { href: '/work', zh: '项目', en: 'Work' },
  { href: '/writing', zh: '文章', en: 'Writing' },
  { href: '/about', zh: '关于', en: 'About' },
] as const;

type BrandMode = 'mark' | 'name';

export function SiteHeader() {
  const pathname = usePathname();
  const { language, changeLanguage } = useSiteLanguage();
  const zh = language === 'zh';
  const isHome = pathname === '/';
  const workMatch = pathname.match(/^\/work\/([^/]+)/);
  const isPrototypeWork =
    workMatch !== null &&
    (PROTOTYPE_PROJECT_SLUGS as readonly string[]).includes(workMatch[1]);
  const isHidden =
    isPrototypeWork ||
    pathname.startsWith('/journal') ||
    pathname === '/contact';

  const [brandMode, setBrandMode] = useState<BrandMode>('mark');
  const [brandPaused, setBrandPaused] = useState(false);
  const [introLocked, setIntroLocked] = useState(false);
  const timerRef = useRef<number | null>(null);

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

  const tone = isHome ? 'overlay' : 'solid';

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
    if (href === '/work')
      return pathname === '/work' || pathname.startsWith('/work/');
    if (href === '/writing')
      return pathname === '/writing' || pathname.startsWith('/writing/');
    return pathname === href;
  };

  return (
    <header className="site-header" data-tone={tone} lang={zh ? 'zh-CN' : 'en'}>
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
          <span className="site-header__divider" aria-hidden="true" />
          <button
            type="button"
            className="site-header__lang"
            aria-label={zh ? 'Switch to English' : '切换到中文'}
            onClick={() => changeLanguage(zh ? 'en' : 'zh')}
          >
            {zh ? 'EN' : '中'}
          </button>
        </nav>
      </div>
    </header>
  );
}
