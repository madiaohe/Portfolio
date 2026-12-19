'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { getNextHeroSlide } from '@/lib/home-gallery';
import type { PublishedProject } from '@/lib/projects';
import type { EditorialSpecimenId } from '@/lib/writing';
import { ProjectPrototypeOverlay } from './project-prototype-overlay';
import {
  SchneiderContrastSpecimen,
  SchneiderGuardrailsSpecimen,
  SchneiderLightPolaritySpecimen,
  SchneiderScaleCutsSpecimen,
  SchneiderScaleFloorSpecimen,
  SchneiderTouchErgonomicsSpecimen,
  SchneiderVisualErgonomicsSpecimen,
} from './schneider-specimens';
import './project-editorial.css';

const RULER_TICKS = 51;

/**
 * Parses lightweight `==keyword==` annotations in editorial copy into
 * hand-drawn Braun-orange underlines, cycling across 3 organic stroke variants.
 */
function renderEditorialText(text: string): ReactNode {
  if (!text.includes('==')) return text;

  const parts = text.split(/(==[^=]+==)/g);
  let markIdx = 0;

  return parts.map((segment, index) => {
    if (
      segment.startsWith('==') &&
      segment.endsWith('==') &&
      segment.length > 4
    ) {
      const content = segment.slice(2, -2);
      const variant = (markIdx + content.length) % 3;
      markIdx += 1;
      return (
        <mark
          key={index}
          className="editorial-hand-underline"
          data-stroke={String(variant)}
        >
          {content}
        </mark>
      );
    }
    return segment;
  });
}

function renderSpecimen(id: EditorialSpecimenId, language: 'zh' | 'en') {
  switch (id) {
    case 'schneider-ergo-touch':
      return <SchneiderTouchErgonomicsSpecimen language={language} />;
    case 'schneider-ergo-vision':
      return <SchneiderVisualErgonomicsSpecimen language={language} />;
    case 'schneider-scale-floor':
      return <SchneiderScaleFloorSpecimen language={language} />;
    case 'schneider-scale-cuts':
      return <SchneiderScaleCutsSpecimen language={language} />;
    case 'schneider-contrast':
      return <SchneiderContrastSpecimen language={language} />;
    case 'schneider-light-polarity':
      return <SchneiderLightPolaritySpecimen language={language} />;
    case 'schneider-guardrails':
      return <SchneiderGuardrailsSpecimen language={language} />;
  }
}

export function ProjectEditorial({ project }: { project: PublishedProject }) {
  const { language } = useSiteLanguage();
  const zh = language === 'zh';
  const [prototypeOpen, setPrototypeOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('overview');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const scanlineRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);

  const nextSlide = getNextHeroSlide(project.slug);
  const chapters = useMemo(() => project.chapters ?? [], [project.chapters]);
  const editorial = project.editorial;
  const openingText =
    editorial?.opening?.[language] ??
    editorial?.openingLeft?.[language] ??
    project.description?.[language] ??
    null;

  useEffect(() => {
    document.title = `${project.title[language]} — Xu Xianyu`;
  }, [language, project.title]);

  // Smooth rAF scroll sync for the left optical vernier ruler & margin-confined Braun scanline.
  useEffect(() => {
    let rafId = 0;
    const RULER_HEIGHT = 360;

    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const rulerTop = window.innerHeight / 2 - RULER_HEIGHT / 2;
      const scanY = rulerTop + progress * RULER_HEIGHT;

      if (scanlineRef.current) {
        scanlineRef.current.style.setProperty(
          '--editorial-scan-y',
          `${scanY.toFixed(1)}px`,
        );
        if (sheetRef.current) {
          const rect = sheetRef.current.getBoundingClientRect();
          scanlineRef.current.style.setProperty(
            '--editorial-sheet-left',
            `${rect.left.toFixed(1)}px`,
          );
          scanlineRef.current.style.setProperty(
            '--editorial-sheet-right',
            `${rect.right.toFixed(1)}px`,
          );
        }
      }

      // Track active section against upper reading line (starting at overview).
      const threshold = window.innerHeight * 0.36;
      let currentId = 'overview';
      for (const ch of chapters) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          currentId = ch.id;
        }
      }
      if (progress >= 0.985 && chapters.length > 0) {
        currentId = chapters[chapters.length - 1].id;
      }
      setActiveSectionId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [chapters]);

  const handleClosePrototype = useCallback(() => {
    setPrototypeOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const scrollToChapter = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  // Unified ruler stations: overview + chapters distributed evenly across 51 ticks (10-tick intervals).
  const rulerStations = useMemo(
    () => [
      { id: 'overview', label: zh ? '00 · 概览' : '00 · Overview' },
      ...chapters.map((chapter) => ({
        id: chapter.id,
        label: chapter.shortTitle?.[language] ?? chapter.heading[language],
      })),
    ],
    [chapters, language, zh],
  );

  const majorTickMap = useMemo(() => {
    const map = new Map<number, { id: string; label: string }>();
    if (rulerStations.length === 0) return map;
    if (rulerStations.length === 1) {
      map.set(0, rulerStations[0]);
      return map;
    }
    rulerStations.forEach((station, index) => {
      const tickIndex = Math.round(
        (index / (rulerStations.length - 1)) * (RULER_TICKS - 1),
      );
      map.set(tickIndex, station);
    });
    return map;
  }, [rulerStations]);

  const activeSectionLabel =
    rulerStations.find((station) => station.id === activeSectionId)?.label ??
    rulerStations[0]?.label ??
    '';

  const renderPrototypePlate = (attachFocusRef = false) =>
    project.prototype ? (
      <figure className="editorial-specimen">
        <div className="editorial-proto-wrap">
          <div className="editorial-proto-plate">
            <button
              ref={attachFocusRef ? triggerRef : undefined}
              type="button"
              className="editorial-proto-plate__trigger"
              onClick={() => setPrototypeOpen(true)}
            >
              {project.prototype.previewImage ? (
                <Image
                  src={project.prototype.previewImage}
                  alt={`${project.title[language]} — ${zh ? '交互原型预览' : 'Interactive prototype preview'}`}
                  width={1920}
                  height={1080}
                  sizes="(max-width: 960px) 100vw, 820px"
                  className="editorial-proto-plate__img"
                  unoptimized
                />
              ) : null}
              <span
                className="editorial-proto-plate__veil"
                aria-hidden="true"
              />
              <span className="editorial-proto-plate__cta">
                <span>
                  {zh ? '运行 6 屏仿真原型' : 'Launch 6-Panel Prototype'}
                </span>
                <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </button>
          </div>

          <div className="editorial-proto-note">
            <span>
              {zh
                ? '全屏底部「控制器」可切换 6 档分辨率 · 左下角切换日夜主题'
                : 'Switch all 6 panels via bottom Controls · toggle Day/Night at bottom left'}
            </span>
            <span className="editorial-proto-note__mono">
              1920 × 1080 → 480 × 272
            </span>
          </div>
        </div>
      </figure>
    ) : null;

  return (
    <div
      className="editorial-page"
      data-editorial-sheet="true"
      lang={zh ? 'zh-CN' : 'en'}
    >
      {/* Fixed desktop vernier ruler + margin-confined Braun orange scanline */}
      <div className="editorial-chrome" aria-hidden="false">
        <nav
          className="editorial-ruler"
          aria-label={zh ? '章节刻度导航' : 'Chapter ruler navigation'}
        >
          {Array.from({ length: RULER_TICKS }, (_, tickIndex) => {
            const major = majorTickMap.get(tickIndex);
            const isActive = major ? major.id === activeSectionId : false;
            return (
              <div
                key={tickIndex}
                className={`editorial-ruler__tick-row ${major ? 'is-major' : ''} ${isActive ? 'is-active' : ''}`}
              >
                <span className="editorial-ruler__tick" aria-hidden="true" />
                {major ? (
                  <button
                    type="button"
                    className="editorial-ruler__jump"
                    onClick={() => scrollToChapter(major.id)}
                  >
                    {major.label}
                  </button>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div ref={scanlineRef} className="editorial-scanline">
          <span className="editorial-scanline__caret" aria-hidden="true" />
          <span className="editorial-scanline__left" aria-hidden="true" />
          <span className="editorial-scanline__notch-l" aria-hidden="true" />
          <span className="editorial-scanline__notch-r" aria-hidden="true" />
          <span className="editorial-scanline__right" aria-hidden="true" />
          {activeSectionLabel ? (
            <span className="editorial-scanline__label" aria-live="polite">
              {activeSectionLabel}
            </span>
          ) : null}
        </div>
      </div>

      {/* Centered crisp white editorial paper sheet */}
      <div className="editorial-sheet-wrap">
        <main id="main-content" ref={sheetRef} className="editorial-sheet">
          {/* 1. Three-row letterhead placard: Row 1 top-right logo, Row 2 left title, Row 3 5-line metadata flush with logo's left edge */}
          <header id="overview" className="editorial-placard">
            <div className="editorial-placard__grid">
              {project.logo ? (
                <div className="editorial-placard__logo-row">
                  <Image
                    src={project.logo.src}
                    alt={project.logo.alt}
                    width={200}
                    height={40}
                    priority
                    unoptimized
                    className="editorial-placard__logo"
                  />
                </div>
              ) : null}

              <h1 className="editorial-placard__title">
                {project.title[language]}
              </h1>

              {editorial?.placard && editorial.placard.length > 0 ? (
                <ul className="editorial-placard__meta">
                  {editorial.placard.map((item, idx) => (
                    <li key={idx}>{item.text[language]}</li>
                  ))}
                </ul>
              ) : null}
            </div>

            {openingText ? (
              <p className="editorial-placard__opening">
                {renderEditorialText(openingText)}
              </p>
            ) : null}

            {renderPrototypePlate(true)}
          </header>

          {/* 2. Chapters with interactive specimens & tight prose */}
          {chapters.map((chapter) => (
            <section
              key={chapter.id}
              id={chapter.id}
              className="editorial-section"
              aria-labelledby={`${chapter.id}-heading`}
            >
              {chapter.hideHeading ? null : (
                <header className="editorial-section__header">
                  <h2
                    id={`${chapter.id}-heading`}
                    className="editorial-section__heading"
                  >
                    {chapter.heading[language]}
                  </h2>
                </header>
              )}

              {chapter.blocks.map((block, index) => {
                switch (block.type) {
                  case 'statement':
                    return (
                      <p key={index} className="editorial-statement">
                        {renderEditorialText(block.text[language])}
                      </p>
                    );
                  case 'paragraph':
                    return (
                      <div key={index} className="editorial-prose-group">
                        <p className="editorial-prose">
                          {renderEditorialText(block.text[language])}
                        </p>
                      </div>
                    );
                  case 'specimen': {
                    // Self-framed Swiss plates & bare grids sit directly on the white sheet.
                    const isBareGrid =
                      block.id === 'schneider-ergo-touch' ||
                      block.id === 'schneider-ergo-vision' ||
                      block.id === 'schneider-scale-floor' ||
                      block.id === 'schneider-scale-cuts' ||
                      block.id === 'schneider-contrast' ||
                      block.id === 'schneider-light-polarity' ||
                      block.id === 'schneider-guardrails';
                    return (
                      <figure key={index} className="editorial-specimen">
                        {isBareGrid ? (
                          renderSpecimen(block.id, language)
                        ) : (
                          <div className="editorial-specimen__frame">
                            {renderSpecimen(block.id, language)}
                          </div>
                        )}
                        {block.caption ? (
                          <figcaption className="editorial-specimen__caption">
                            {block.caption[language]}
                          </figcaption>
                        ) : null}
                      </figure>
                    );
                  }
                  case 'prototype-launch':
                    return <div key={index}>{renderPrototypePlate(false)}</div>;
                  case 'verification':
                    return (
                      <div key={index} className="editorial-verification">
                        <div className="editorial-verification__card">
                          <div className="editorial-verification__head">
                            <h3 className="editorial-verification__title">
                              {block.verified.title[language]}
                            </h3>
                            <span
                              className="editorial-verification__mark is-verified"
                              aria-hidden="true"
                            >
                              <svg
                                viewBox="0 0 14 14"
                                width="13"
                                height="13"
                                fill="none"
                              >
                                <path
                                  d="M2.5 7.4 L5.7 10.6 L11.5 3.6"
                                  stroke="currentColor"
                                  strokeWidth="1.65"
                                  strokeLinecap="square"
                                  strokeLinejoin="miter"
                                />
                              </svg>
                            </span>
                          </div>
                          <ul className="editorial-verification__list">
                            {block.verified.items.map((entry, idx) => (
                              <li key={idx}>{entry[language]}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="editorial-verification__card">
                          <div className="editorial-verification__head">
                            <h3 className="editorial-verification__title">
                              {block.open.title[language]}
                            </h3>
                            <span
                              className="editorial-verification__mark is-open"
                              aria-hidden="true"
                            >
                              <svg
                                viewBox="0 0 14 14"
                                width="13"
                                height="13"
                                fill="none"
                              >
                                <path
                                  d="M2.5 7 H11.5"
                                  stroke="currentColor"
                                  strokeWidth="1.65"
                                  strokeLinecap="square"
                                />
                              </svg>
                            </span>
                          </div>
                          <ul className="editorial-verification__list">
                            {block.open.items.map((entry, idx) => (
                              <li key={idx}>{entry[language]}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  default:
                    return null;
                }
              })}
            </section>
          ))}

          {/* 3. Breadcrumb */}
          <nav
            className="editorial-breadcrumb"
            aria-label={zh ? '位置导航' : 'Breadcrumb'}
          >
            <Link href="/" className="editorial-breadcrumb__link">
              {zh ? '首页' : 'Home'}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{project.title[language]}</span>
          </nav>
        </main>
      </div>

      {/* 4. Full-width Next Project visual banner */}
      {nextSlide && nextSlide.slug !== project.slug ? (
        <Link href={nextSlide.href} className="editorial-next">
          <Image
            src={nextSlide.image}
            alt={nextSlide.alt[language]}
            width={1600}
            height={900}
            sizes="100vw"
            className="editorial-next__image"
            style={{ objectPosition: nextSlide.objectPosition }}
          />
          <div className="editorial-next__scrim" aria-hidden="true" />
          <div className="editorial-next__inner">
            <span className="editorial-next__eyebrow">
              {zh
                ? `下一个项目 · ${nextSlide.indexLabel}`
                : `Next Project · ${nextSlide.indexLabel}`}
            </span>
            <span className="editorial-next__tagline">
              {nextSlide.tagline[language]}
            </span>
            <span className="editorial-next__name">
              <span>{nextSlide.projectTitle[language]}</span>
              <span className="editorial-next__arrow" aria-hidden="true">
                →
              </span>
            </span>
          </div>
        </Link>
      ) : null}

      {prototypeOpen && project.prototype ? (
        <ProjectPrototypeOverlay
          slug={project.slug}
          title={project.title}
          prototype={project.prototype}
          mode="overlay"
          onClose={handleClosePrototype}
        />
      ) : null}
    </div>
  );
}
