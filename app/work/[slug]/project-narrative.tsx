'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { getHeroSlide, getNextHeroSlide } from '@/lib/home-gallery';
import type { PublishedProject } from '@/lib/projects';
import { ProjectDiagram } from './project-diagrams';
import { ProjectPrototypeOverlay } from './project-prototype-overlay';
import './project-narrative.css';

export function ProjectNarrative({ project }: { project: PublishedProject }) {
  const { language } = useSiteLanguage();
  const zh = language === 'zh';
  const [prototypeOpen, setPrototypeOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const heroSlide = getHeroSlide(project.slug);
  const nextSlide = getNextHeroSlide(project.slug);

  const heroImage =
    heroSlide?.image ?? project.cover?.src ?? project.gallery?.[0]?.src ?? '';
  const heroAlt =
    heroSlide?.alt[language] ?? project.cover?.alt ?? project.title[language];
  const heroObjectPosition = heroSlide?.objectPosition ?? '50% 50%';
  const heroTagline =
    heroSlide?.tagline[language] ??
    project.description?.[language] ??
    project.title[language];
  const projectYear = heroSlide?.year ?? project.publishedAt.slice(0, 4);
  const projectCategory = heroSlide?.category[language];

  const markdownBody = project.markdown
    ? 'body' in project.markdown
      ? project.markdown.body
      : project.markdown[language]
    : null;
  const markdownLanguage =
    project.markdown && 'language' in project.markdown
      ? project.markdown.language
      : language;

  useEffect(() => {
    document.title = `${project.title[language]} — Xu Xianyu`;
  }, [language, project.title]);

  const handleClosePrototype = useCallback(() => {
    setPrototypeOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const handleScrollDown = () => {
    const target = document.getElementById('project-intro');
    if (!target) return;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  const chapters = project.chapters ?? [];
  const facts = project.facts ?? [];
  const prototypePreview = project.prototype?.previewImage ?? heroImage;

  return (
    <div className="narrative-page" lang={zh ? 'zh-CN' : 'en'}>
      {/* 1. Full-bleed Opening Hero (NDC bit-by-bit visual continuity) */}
      <section
        id="project-hero"
        className="narrative-hero"
        aria-labelledby="project-hero-title"
      >
        {heroImage ? (
          <Image
            src={heroImage}
            alt={heroAlt}
            width={1600}
            height={900}
            sizes="100vw"
            priority
            className="narrative-hero__image"
            style={{ objectPosition: heroObjectPosition }}
          />
        ) : null}
        <div className="narrative-hero__scrim-top" aria-hidden="true" />
        <div className="narrative-hero__scrim-bottom" aria-hidden="true" />

        <div className="narrative-hero__overlay">
          <div className="narrative-hero__copy">
            <h1 id="project-hero-title" className="narrative-hero__name">
              {project.title[language]}
            </h1>
            <p className="narrative-hero__tagline">{heroTagline}</p>
          </div>
          <button
            type="button"
            className="narrative-hero__scroll"
            aria-label={zh ? '向下浏览项目内容' : 'Scroll to project story'}
            onClick={handleScrollDown}
          >
            <ArrowDown size={22} strokeWidth={1.35} aria-hidden="true" />
          </button>
        </div>
      </section>

      <main id="main-content" className="narrative-main">
        {/* 2. Opening Project Introduction */}
        <section
          id="project-intro"
          className="narrative-section narrative-intro"
          aria-label={zh ? '项目简介' : 'Project introduction'}
        >
          {project.description ? (
            <p className="narrative-intro__lead">
              {project.description[language]}
            </p>
          ) : null}
          <div className="narrative-intro__meta">
            <span>
              {zh ? `年份 · ${projectYear}` : `Year : ${projectYear}`}
            </span>
            {projectCategory ? (
              <span>
                {zh
                  ? `类别 · ${projectCategory}`
                  : `Category : ${projectCategory}`}
              </span>
            ) : null}
          </div>
        </section>

        {/* 3. Interactive Prototype Entry (NDC Movie-style section) */}
        {project.prototype ? (
          <section
            id="project-prototype"
            className="narrative-section narrative-proto"
            aria-labelledby="project-prototype-heading"
          >
            <h2
              id="project-prototype-heading"
              className="narrative-section__heading"
            >
              {zh ? '交互原型' : 'Interactive Prototype'}
            </h2>
            <button
              ref={triggerRef}
              type="button"
              className="narrative-proto__trigger"
              onClick={() => setPrototypeOpen(true)}
            >
              {prototypePreview ? (
                <Image
                  src={prototypePreview}
                  alt={`${project.title[language]} — ${zh ? '交互原型界面预览' : 'Interactive prototype preview'}`}
                  width={1920}
                  height={1080}
                  sizes="(max-width: 1040px) 100vw, 960px"
                  className="narrative-proto__image"
                  unoptimized
                />
              ) : null}
              <span className="narrative-proto__veil" aria-hidden="true" />
              <span className="narrative-proto__cta">
                <span>
                  {zh ? '点击体验原型' : 'Launch Interactive Prototype'}
                </span>
                <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
              </span>
            </button>
            {project.prototype.hint ? (
              <p className="narrative-proto__hint">
                {project.prototype.hint[language]}
              </p>
            ) : null}
          </section>
        ) : null}

        {/* 4. Project Narrative Chapters & Full-Width Exhibition Plates */}
        {chapters.length > 0 ? (
          <div className="narrative-chapters">
            {chapters.map((chapter) => (
              <section
                key={chapter.id}
                id={chapter.id}
                className="narrative-section narrative-chapter"
                aria-label={chapter.heading[language]}
              >
                {chapter.hideHeading ? null : (
                  <header className="narrative-chapter__header">
                    {chapter.eyebrow ? (
                      <p className="narrative-section__eyebrow">
                        {chapter.eyebrow[language]}
                      </p>
                    ) : null}
                    <h2 className="narrative-section__heading">
                      {chapter.heading[language]}
                    </h2>
                  </header>
                )}
                <div className="narrative-chapter__body">
                  {chapter.blocks.map((block, index) => {
                    switch (block.type) {
                      case 'paragraph':
                        return (
                          <p key={index} className="narrative-prose">
                            {block.text[language]}
                          </p>
                        );
                      case 'heading':
                        return (
                          <h3
                            key={index}
                            id={block.id}
                            className="narrative-subheading"
                          >
                            {block.text[language]}
                          </h3>
                        );
                      case 'image':
                        return block.frame === 'mat' ? (
                          <figure
                            key={index}
                            className="narrative-exhibit narrative-plate"
                          >
                            <div className="narrative-mat">
                              <Image
                                src={block.src}
                                alt={block.alt}
                                width={block.width ?? 1920}
                                height={block.height ?? 1080}
                                sizes="(max-width: 1040px) 100vw, 864px"
                                className="narrative-mat__screen"
                                unoptimized
                              />
                            </div>
                            {block.caption ? (
                              <figcaption className="narrative-caption">
                                {block.caption[language]}
                              </figcaption>
                            ) : null}
                          </figure>
                        ) : (
                          <figure key={index} className="narrative-figure">
                            <Image
                              src={block.src}
                              alt={block.alt}
                              width={block.width ?? 1440}
                              height={block.height ?? 960}
                              sizes="(max-width: 1040px) 100vw, 960px"
                              unoptimized
                            />
                            {block.caption ? (
                              <figcaption>{block.caption[language]}</figcaption>
                            ) : null}
                          </figure>
                        );
                      case 'plate-pair':
                        return (
                          <figure
                            key={index}
                            className="narrative-exhibit narrative-pair"
                          >
                            <div className="narrative-pair__grid">
                              {block.items.map((item) => (
                                <div
                                  key={item.src}
                                  className="narrative-pair__cell"
                                >
                                  <div className="narrative-mat narrative-mat--compact">
                                    <Image
                                      src={item.src}
                                      alt={item.alt}
                                      width={item.width ?? 1600}
                                      height={item.height ?? 900}
                                      sizes="(max-width: 720px) 100vw, 440px"
                                      className="narrative-mat__screen"
                                      unoptimized
                                    />
                                  </div>
                                  {item.meta || item.label ? (
                                    <div className="narrative-pair__meta">
                                      {item.meta ? (
                                        <span className="narrative-pair__code">
                                          {item.meta}
                                        </span>
                                      ) : null}
                                      {item.label ? (
                                        <span className="narrative-pair__label">
                                          {item.label[language]}
                                        </span>
                                      ) : null}
                                    </div>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                            {block.caption ? (
                              <figcaption className="narrative-caption">
                                {block.caption[language]}
                              </figcaption>
                            ) : null}
                          </figure>
                        );
                      case 'scale-matrix':
                        return (
                          <figure
                            key={index}
                            className="narrative-exhibit narrative-scale"
                          >
                            <div className="narrative-mat narrative-scale__mat">
                              <div className="narrative-scale__primary">
                                <Image
                                  src={block.primary.src}
                                  alt={block.primary.alt}
                                  width={block.primary.width ?? 1920}
                                  height={block.primary.height ?? 1080}
                                  sizes="(max-width: 1040px) 100vw, 864px"
                                  className="narrative-mat__screen"
                                  unoptimized
                                />
                                {block.primary.meta || block.primary.label ? (
                                  <div className="narrative-scale__spec">
                                    {block.primary.meta ? (
                                      <span className="narrative-scale__code">
                                        {block.primary.meta}
                                      </span>
                                    ) : null}
                                    {block.primary.label ? (
                                      <span className="narrative-scale__label">
                                        {block.primary.label[language]}
                                      </span>
                                    ) : null}
                                  </div>
                                ) : null}
                              </div>

                              <div className="narrative-scale__secondary">
                                {block.secondary.map((item) => (
                                  <div
                                    key={item.src}
                                    className="narrative-scale__item"
                                  >
                                    <Image
                                      src={item.src}
                                      alt={item.alt}
                                      width={item.width ?? 1600}
                                      height={item.height ?? 937}
                                      sizes="(max-width: 720px) 100vw, 480px"
                                      className="narrative-mat__screen"
                                      unoptimized
                                    />
                                    {item.meta || item.label ? (
                                      <div className="narrative-scale__spec">
                                        {item.meta ? (
                                          <span className="narrative-scale__code">
                                            {item.meta}
                                          </span>
                                        ) : null}
                                        {item.label ? (
                                          <span className="narrative-scale__label">
                                            {item.label[language]}
                                          </span>
                                        ) : null}
                                      </div>
                                    ) : null}
                                  </div>
                                ))}
                              </div>
                            </div>
                            {block.caption ? (
                              <figcaption className="narrative-caption">
                                {block.caption[language]}
                              </figcaption>
                            ) : null}
                          </figure>
                        );
                      case 'diagram':
                        return (
                          <figure
                            key={index}
                            className="narrative-exhibit narrative-diagram-plate"
                          >
                            <div className="narrative-mat narrative-mat--diagram">
                              <ProjectDiagram
                                id={block.id}
                                language={language}
                              />
                            </div>
                            {block.caption ? (
                              <figcaption className="narrative-caption">
                                {block.caption[language]}
                              </figcaption>
                            ) : null}
                          </figure>
                        );
                      case 'ledger':
                        return (
                          <ul
                            key={index}
                            className="narrative-exhibit narrative-verification__list"
                          >
                            {block.items.map((entry, idx) => (
                              <li key={idx}>
                                <strong>{entry.label[language]}</strong>
                                {' — '}
                                {entry.detail[language]}
                                {entry.meta ? ` (${entry.meta[language]})` : ''}
                              </li>
                            ))}
                          </ul>
                        );
                      case 'verification':
                        return (
                          <div
                            key={index}
                            className="narrative-exhibit narrative-verification"
                          >
                            <div className="narrative-verification__col">
                              <h3 className="narrative-verification__title">
                                {block.verified.title[language]}
                              </h3>
                              <ul className="narrative-verification__list">
                                {block.verified.items.map((entry, idx) => (
                                  <li key={idx}>{entry[language]}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="narrative-verification__col">
                              <h3 className="narrative-verification__title is-open">
                                {block.open.title[language]}
                              </h3>
                              <ul className="narrative-verification__list">
                                {block.open.items.map((entry, idx) => (
                                  <li key={idx}>{entry[language]}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      case 'gallery':
                        return project.gallery && project.gallery.length > 0 ? (
                          <div key="gallery" className="narrative-gallery">
                            {project.gallery.map((photo, photoIndex) => (
                              <figure
                                key={photo.src}
                                className="narrative-gallery__plate"
                              >
                                <Image
                                  src={photo.src}
                                  alt={photo.alt}
                                  width={1440}
                                  height={960}
                                  sizes="(max-width: 1040px) 100vw, 960px"
                                  priority={
                                    photoIndex === 0 && !project.prototype
                                  }
                                  unoptimized
                                />
                              </figure>
                            ))}
                          </div>
                        ) : null;
                      default:
                        return null;
                    }
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : null}

        {/* 4b. Markdown Body (e.g. Filtra detailed architecture notes) */}
        {markdownBody ? (
          <section
            className="narrative-section narrative-markdown"
            lang={markdownLanguage === 'zh' ? 'zh-CN' : 'en'}
            aria-label={zh ? '项目说明' : 'Project notes'}
          >
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={{
                table: ({ children }) => (
                  <section
                    className="narrative-table-scroll"
                    aria-label={zh ? '项目数据表' : 'Project table'}
                    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                    tabIndex={0}
                  >
                    <table>{children}</table>
                  </section>
                ),
              }}
            >
              {markdownBody}
            </Markdown>
          </section>
        ) : null}

        {/* 5. Bottom Credit / Project Info Colophon (Standard Architecture × NDC) */}
        {facts.length > 0 ? (
          <section
            id="project-credit"
            className="narrative-section narrative-credit"
            aria-labelledby="project-credit-heading"
          >
            <h2
              id="project-credit-heading"
              className="narrative-section__heading"
            >
              {zh ? '项目信息' : 'Credit'}
            </h2>
            <dl className="narrative-credit__grid">
              {facts.map((fact, index) => (
                <div key={index} className="narrative-credit__item">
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

        {/* Breadcrumb trail above Next Project banner */}
        <nav
          className="narrative-breadcrumb"
          aria-label={zh ? '位置导航' : 'Breadcrumb'}
        >
          <Link href="/" className="narrative-breadcrumb__link">
            {zh ? '首页' : 'Home'}
          </Link>
          <span className="narrative-breadcrumb__sep" aria-hidden="true">
            /
          </span>
          <span className="narrative-breadcrumb__current">
            {project.title[language]}
          </span>
        </nav>
      </main>

      {/* 6. NDC-style Full-Width Next Project Visual Banner */}
      {nextSlide && nextSlide.slug !== project.slug ? (
        <Link href={nextSlide.href} className="narrative-next">
          <Image
            src={nextSlide.image}
            alt={nextSlide.alt[language]}
            width={1600}
            height={900}
            sizes="100vw"
            className="narrative-next__image"
            style={{ objectPosition: nextSlide.objectPosition }}
          />
          <div className="narrative-next__scrim" aria-hidden="true" />
          <div className="narrative-next__inner">
            <span className="narrative-next__eyebrow">
              {zh
                ? `下一个项目 · ${nextSlide.indexLabel}`
                : `Next Project · ${nextSlide.indexLabel}`}
            </span>
            <span className="narrative-next__tagline">
              {nextSlide.tagline[language]}
            </span>
            <span className="narrative-next__name">
              <span>{nextSlide.projectTitle[language]}</span>
              <span className="narrative-next__arrow" aria-hidden="true">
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
