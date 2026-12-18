'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import { SiteFooter } from '@/components/blocks/site-footer';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import {
  HERO_SLIDES,
  HOME_WRITING_ENTRIES,
  type HomeWritingEntry,
} from '@/lib/home-gallery';

const SLIDE_DURATION_MS = 7000;

export function GalleryHome() {
  const { language } = useSiteLanguage();
  const zh = language === 'zh';
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Sync reduced-motion preference and pause autoplay while CoexistIntro plays.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    const syncIntro = () => {
      const state = document.documentElement.dataset.coexistIntro;
      setIntroActive(state === 'pending' || state === 'playing');
    };
    const frame = window.requestAnimationFrame(() => {
      syncMotion();
      syncIntro();
    });
    const observer = new MutationObserver(syncIntro);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-coexist-intro'],
    });
    mq.addEventListener('change', syncMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      mq.removeEventListener('change', syncMotion);
    };
  }, []);

  const isAutoPlaying = !paused && !introActive && !reducedMotion;

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isAutoPlaying]);

  const activeSlide = HERO_SLIDES[activeIndex];
  const heroStyle = {
    '--hero-duration': `${SLIDE_DURATION_MS}ms`,
    '--hero-play-state': isAutoPlaying ? 'running' : 'paused',
  } as CSSProperties;

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActiveIndex((index + 1) % HERO_SLIDES.length);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveIndex((index - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
    }
  };

  const renderWritingContent = (entry: HomeWritingEntry) => {
    const badge =
      entry.status === 'draft'
        ? zh
          ? '整理中'
          : 'Draft'
        : entry.status === 'placeholder'
          ? zh
            ? '占位示例'
            : 'Placeholder'
          : null;

    return (
      <>
        <div className="gallery-writing__left">
          <div className="gallery-writing__meta">
            {entry.dateTime ? (
              <time dateTime={entry.dateTime}>{entry.date}</time>
            ) : (
              <span>{entry.date}</span>
            )}
            {badge ? (
              <span className="gallery-writing__badge">· {badge}</span>
            ) : null}
          </div>
          <div className="gallery-writing__copy">
            <h3 className="gallery-writing__heading">
              {entry.title[language]}
            </h3>
            <p className="gallery-writing__excerpt">
              {entry.excerpt[language]}
            </p>
            {entry.status === 'published' ? (
              <span className="gallery-writing__read" aria-hidden="true">
                <span>{zh ? '阅读全文' : 'Read essay'}</span>
                <span className="gallery-writing__read-arrow">→</span>
              </span>
            ) : null}
          </div>
        </div>

        <div className="gallery-writing__media">
          {entry.image ? (
            <Image
              src={entry.image}
              alt={entry.imageAlt?.[language] ?? entry.title[language]}
              width={1248}
              height={832}
              sizes="(max-width: 839px) 100vw, 48vw"
              className="gallery-writing__img"
            />
          ) : (
            <div className="gallery-writing__placeholder" aria-hidden="true">
              {entry.placeholderLabel}
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="gallery-page" lang={zh ? 'zh-CN' : 'en'}>
      <div className="gallery-sheet">
        <main id="main-content">
          <section
            id="home-hero"
            className="gallery-hero"
            style={heroStyle}
            aria-roledescription={zh ? '轮播展示' : 'carousel'}
            aria-label={zh ? '精选项目' : 'Selected work'}
          >
            <div className="gallery-hero__slides" aria-hidden="true">
              {HERO_SLIDES.map((slide, index) => (
                <div
                  key={slide.slug}
                  className="gallery-hero__slide"
                  data-active={index === activeIndex ? 'true' : 'false'}
                >
                  <Image
                    src={slide.image}
                    alt={slide.alt[language]}
                    width={1344}
                    height={756}
                    sizes="100vw"
                    priority={index === 0}
                    className="gallery-hero__image"
                    style={{ objectPosition: slide.objectPosition }}
                  />
                </div>
              ))}
            </div>

            <div className="gallery-hero__scrim-top" aria-hidden="true" />
            <div className="gallery-hero__scrim-bottom" aria-hidden="true" />

            <Link
              href={activeSlide.href}
              className="gallery-hero__backdrop-link"
              tabIndex={-1}
              aria-hidden="true"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            />

            <div className="gallery-hero__content">
              <Link
                key={activeSlide.slug}
                href={activeSlide.href}
                className="gallery-hero__caption"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
              >
                <span className="gallery-hero__subtitle">
                  {activeSlide.projectTitle[language]}
                </span>
                <h1 className="gallery-hero__tagline">
                  {activeSlide.tagline[language]}
                </h1>
                <span className="gallery-hero__cta" aria-hidden="true">
                  <span>{zh ? '查看项目' : 'View project'}</span>
                  <span className="gallery-hero__cta-arrow">→</span>
                </span>
              </Link>

              <div
                className="gallery-hero__controls"
                role="tablist"
                aria-label={zh ? '切换精选项目' : 'Switch featured project'}
              >
                {HERO_SLIDES.map((slide, index) => {
                  const selected = index === activeIndex;
                  return (
                    <button
                      key={slide.slug}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`${slide.indexLabel} ${slide.projectTitle[language]}`}
                      className="gallery-hero__tab"
                      onClick={() => setActiveIndex(index)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                      onMouseEnter={() => setPaused(true)}
                      onMouseLeave={() => setPaused(false)}
                      onFocus={() => setPaused(true)}
                      onBlur={() => setPaused(false)}
                    >
                      <span className="gallery-hero__tab-meta">
                        <span className="gallery-hero__tab-index">
                          {slide.indexLabel}
                        </span>
                        <span className="gallery-hero__tab-label">
                          {slide.shortLabel[language]}
                        </span>
                      </span>
                      <span
                        className="gallery-hero__tab-track"
                        aria-hidden="true"
                      >
                        <span
                          key={selected ? `active-${activeIndex}` : slide.slug}
                          className="gallery-hero__tab-fill"
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section
            id="home-writing"
            className="gallery-writing"
            aria-labelledby="home-writing-heading"
          >
            <div className="gallery-writing__inner">
              <div className="gallery-writing__head">
                <h2
                  id="home-writing-heading"
                  className="gallery-writing__title"
                >
                  {zh ? '文章' : 'Writing'}
                </h2>
                <Link href="/writing" className="gallery-writing__all">
                  <span>{zh ? '全部文章' : 'All writing'}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <ul className="gallery-writing__list">
                {HOME_WRITING_ENTRIES.map((entry) => {
                  const isMuted = entry.status !== 'published';
                  return (
                    <li
                      key={entry.id}
                      className={
                        isMuted
                          ? 'gallery-writing__item gallery-writing__item--muted'
                          : 'gallery-writing__item'
                      }
                    >
                      {entry.status === 'published' && entry.href ? (
                        <Link
                          href={entry.href}
                          className="gallery-writing__link"
                        >
                          {renderWritingContent(entry)}
                        </Link>
                      ) : (
                        <article className="gallery-writing__static">
                          {renderWritingContent(entry)}
                        </article>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </main>
      </div>

      <SiteFooter reveal />
    </div>
  );
}
