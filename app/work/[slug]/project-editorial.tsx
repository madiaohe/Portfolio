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
  SchneiderGuardrailsSpecimen,
  SchneiderLightPolaritySpecimen,
  SchneiderPrinciplesSpecimen,
  SchneiderRadialScaleSpecimen,
  SchneiderScaleFloorSpecimen,
  SchneiderTouchErgonomicsSpecimen,
  SchneiderVisualErgonomicsSpecimen,
} from './schneider-specimens';
import './project-editorial.css';

const RULER_TICKS = 49;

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
    case 'schneider-principles':
      return <SchneiderPrinciplesSpecimen language={language} />;
    case 'schneider-radial-scale':
      return <SchneiderRadialScaleSpecimen language={language} />;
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
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const scanlineRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);

  const nextSlide = getNextHeroSlide(project.slug);
  const chapters = useMemo(() => project.chapters ?? [], [project.chapters]);
  const facts = project.facts ?? [];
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

      // Track active chapter against upper reading line.
      const threshold = window.innerHeight * 0.36;
      let currentId = chapters[0]?.id ?? '';
      for (const ch of chapters) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          currentId = ch.id;
        }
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

  // Distribute chapters evenly across the 49-tick vertical vernier ruler.
  const majorTickMap = useMemo(() => {
    const map = new Map<number, { id: string; label: string }>();
    if (chapters.length === 0) return map;
    if (chapters.length === 1) {
      map.set(0, { id: chapters[0].id, label: chapters[0].heading[language] });
      return map;
    }
    chapters.forEach((chapter, index) => {
      const tickIndex = Math.round(
        (index / (chapters.length - 1)) * (RULER_TICKS - 1),
      );
      map.set(tickIndex, {
        id: chapter.id,
        label: chapter.shortTitle?.[language] ?? chapter.heading[language],
      });
    });
    return map;
  }, [chapters, language]);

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
          {project.prototype ? (
            <button
              ref={triggerRef}
              type="button"
              className="editorial-float-cta"
              onClick={() => setPrototypeOpen(true)}
            >
              <span>{zh ? '体验原型' : 'Run Prototype'}</span>
              <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
            </button>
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
                      block.id === 'schneider-principles' ||
                      block.id === 'schneider-guardrails';
                    return (
                      <figure key={index} className="editorial-specimen">
                        {isBareGrid ? (
                          renderSpecimen(block.id, language)
                        ) : (
                          <div
                            className={`editorial-specimen__frame ${block.id === 'schneider-radial-scale' ? 'editorial-specimen__frame--flush-top' : ''}`}
                          >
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
                    return project.prototype ? (
                      <figure key={index} className="editorial-specimen">
                        <div className="editorial-specimen__frame">
                          <div className="editorial-proto-plate">
                            <button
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
                                  {zh
                                    ? '全屏运行 6 屏仿真原型'
                                    : 'Launch Full 6-Panel Prototype'}
                                </span>
                                <ArrowUpRight
                                  size={15}
                                  strokeWidth={1.8}
                                  aria-hidden="true"
                                />
                              </span>
                            </button>

                            {block.checks && block.checks.length > 0 ? (
                              <div className="editorial-proto-plate__checks">
                                {block.checks.map((item, checkIdx) => (
                                  <div
                                    key={checkIdx}
                                    className="editorial-proto-plate__check"
                                  >
                                    <span className="editorial-proto-plate__check-num">
                                      {`TRY · 0${checkIdx + 1}`}
                                    </span>
                                    <p className="editorial-proto-plate__check-text">
                                      {item[language]}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        {block.caption ? (
                          <figcaption className="editorial-specimen__caption">
                            {block.caption[language]}
                          </figcaption>
                        ) : null}
                      </figure>
                    ) : null;
                  case 'verification':
                    return (
                      <div key={index} className="editorial-verification">
                        <div className="editorial-verification__card">
                          <div className="editorial-verification__head">
                            <span
                              className="editorial-verification__dot"
                              aria-hidden="true"
                            />
                            <h3 className="editorial-verification__title">
                              {block.verified.title[language]}
                            </h3>
                          </div>
                          <ul className="editorial-verification__list">
                            {block.verified.items.map((entry, idx) => (
                              <li key={idx}>{entry[language]}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="editorial-verification__card">
                          <div className="editorial-verification__head">
                            <span
                              className="editorial-verification__dot is-open"
                              aria-hidden="true"
                            />
                            <h3 className="editorial-verification__title">
                              {block.open.title[language]}
                            </h3>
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

          {/* 3. Colophon & Breadcrumb */}
          {facts.length > 0 ? (
            <section
              id="project-credit"
              className="editorial-colophon"
              aria-label={zh ? '项目信息' : 'Project credit'}
            >
              <dl className="editorial-colophon__grid">
                {facts.map((fact, index) => (
                  <div key={index} className="editorial-colophon__item">
                    <dt>{fact.label[language]}</dt>
                    {Array.isArray(fact.value) ? (
                      fact.value.map((entry) => (
                        <dd key={entry[language]}>{entry[language]}</dd>
                      ))
                    ) : (
                      <dd>{fact.value[language]}</dd>
                    )}
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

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
