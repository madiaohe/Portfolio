'use client';

import Link from 'next/link';
import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  estimateReadingMinutes,
  getWritingMarkdown,
  publishedWritingArticles,
  type PublishedWritingArticle,
} from '@/lib/writing';
import { markdownHeadings } from '@/lib/markdown-headings';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import '../../work/[slug]/project-editorial.css';
import './writing-editorial.css';

const RULER_CHAPTER_ANCHOR_TOP = 96;
const RULER_ACTIVE_TOLERANCE_PX = 28;
const COMPACT_TOC_SUBDIVISIONS = 5; // 5 equal intervals = 4 minor ticks per section segment
const COMPACT_TOC_TICK_PITCH = 7; // exact 7 px pitch between every adjacent tick (35 px per section)

interface RulerStation {
  id: string;
  label: string;
}

function renderBalancedColonTitle(title: string) {
  const match = title.match(/^(.+?[：:])\s*(.+)$/);
  if (!match) return title;
  return (
    <>
      {match[1]}
      <br />
      {match[2]}
    </>
  );
}

function compactRulerLabel(raw: string): string {
  const stripped = raw
    .replace(/^[一二三四五六七八九十百]+[、.．]\s*/, '')
    .replace(/^\d+\s*[.、·•-]\s*/, '')
    .trim();
  const colonIdx = stripped.search(/[：:]/);
  const head = colonIdx > 1 ? stripped.slice(0, colonIdx).trim() : stripped;
  return head || stripped || raw;
}

/**
 * Supports optional `==keyword==` hand-drawn Braun-orange underlines in prose
 * without altering plain text when no markers are present.
 */
function renderHandUnderlineText(text: string): ReactNode {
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

function applyHandUnderlines(children: ReactNode): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === 'string') {
      return renderHandUnderlineText(child);
    }
    if (isValidElement<{ children?: ReactNode }>(child)) {
      return child;
    }
    return child;
  });
}

export function WritingArticle({
  article,
}: {
  article: PublishedWritingArticle;
}) {
  const { language } = useSiteLanguage();
  const zh = language === 'zh';

  const { body: markdownBody, fixedLanguage } = getWritingMarkdown(
    article,
    language,
  );
  const articleLanguage = fixedLanguage ?? language;
  const readingMinutes = useMemo(
    () => estimateReadingMinutes(markdownBody),
    [markdownBody],
  );

  const bodyHeadings = useMemo(
    () => (markdownBody ? markdownHeadings(markdownBody) : []),
    [markdownBody],
  );

  const rulerStations = useMemo<RulerStation[]>(() => {
    const sectionItems = markdownBody
      ? bodyHeadings.map(({ id, label }) => ({
          id,
          label: compactRulerLabel(label),
        }))
      : article.blocks
          .filter((b) => b.type === 'heading')
          .map((b) => ({
            id: b.id,
            label: compactRulerLabel(b.text[language]),
          }));
    return [
      { id: 'overview', label: zh ? '概览' : 'Overview' },
      ...sectionItems,
    ];
  }, [article.blocks, bodyHeadings, language, markdownBody, zh]);

  const compactTocTickCount =
    rulerStations.length > 1
      ? (rulerStations.length - 1) * COMPACT_TOC_SUBDIVISIONS + 1
      : rulerStations.length;
  const compactTocHeight = Math.max(
    1,
    (compactTocTickCount - 1) * COMPACT_TOC_TICK_PITCH + 1,
  );

  const [activeSectionId, setActiveSectionId] = useState<string>('overview');

  const stageRef = useRef<HTMLDivElement>(null);
  const tocListRef = useRef<HTMLDivElement>(null);
  const stationAnchorsRef = useRef<number[]>([]);
  const syncScrollRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    document.title = `${article.title[articleLanguage]} — Xu Xianyu`;
  }, [article.title, articleLanguage]);

  // Measure real heading anchors inside stage so the micro-ruler caret locks onto every section tick.
  useEffect(() => {
    let measureRaf = 0;

    const measureRuler = () => {
      measureRaf = 0;
      const stageEl = stageRef.current;
      if (!stageEl) return;

      const vh = window.innerHeight || 900;
      const stageRect = stageEl.getBoundingClientRect();
      const stageTop = stageRect.top + window.scrollY;
      const stageScrollEnd = Math.max(1, stageEl.offsetHeight - vh);

      const anchors: number[] = [];
      for (let i = 0; i < rulerStations.length; i += 1) {
        if (i === 0) {
          anchors.push(0);
          continue;
        }
        const el = document.getElementById(rulerStations[i].id);
        const fallback =
          (i / Math.max(1, rulerStations.length - 1)) * stageScrollEnd;
        const raw = el
          ? el.getBoundingClientRect().top +
            window.scrollY -
            stageTop -
            RULER_CHAPTER_ANCHOR_TOP
          : fallback;
        const clamped = Math.max(0, Math.min(stageScrollEnd, raw));
        const prev = anchors[i - 1] ?? 0;
        anchors.push(Math.max(prev, clamped));
      }
      stationAnchorsRef.current = anchors;
      syncScrollRef.current?.();
    };

    const scheduleMeasure = () => {
      if (!measureRaf) {
        measureRaf = window.requestAnimationFrame(measureRuler);
      }
    };

    scheduleMeasure();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && stageRef.current
        ? new ResizeObserver(scheduleMeasure)
        : null;
    if (resizeObserver && stageRef.current) {
      resizeObserver.observe(stageRef.current);
    }

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    let active = true;
    document.fonts?.ready
      .then(() => {
        if (active) scheduleMeasure();
      })
      .catch(() => {});

    return () => {
      active = false;
      if (measureRaf) window.cancelAnimationFrame(measureRaf);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [rulerStations]);

  // Piecewise-linear rAF scroll sync for the equal-pitch compact micro-ruler directory.
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = Math.max(0, window.scrollY);
      const vh = window.innerHeight || 900;
      const docMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - vh,
      );

      const stageEl = stageRef.current;
      const stageTop = stageEl
        ? stageEl.getBoundingClientRect().top + window.scrollY
        : 0;
      const stageScrollEnd = stageEl
        ? Math.max(1, stageEl.offsetHeight - vh)
        : docMaxScroll;
      const stageScrollY = Math.max(0, Math.min(stageScrollEnd, y - stageTop));

      const anchors = stationAnchorsRef.current;
      let progress = stageScrollY / stageScrollEnd;
      if (anchors.length >= 2) {
        const segments = anchors.length - 1;
        const lastAnchor = anchors[segments];
        if (stageScrollY >= lastAnchor) {
          progress = 1;
        } else {
          for (let i = 0; i < segments; i += 1) {
            const startY = anchors[i];
            const endY = anchors[i + 1];
            if (stageScrollY <= endY || i === segments - 1) {
              const span = endY - startY;
              const local =
                span > 0
                  ? Math.max(0, Math.min(1, (stageScrollY - startY) / span))
                  : 1;
              progress = (i + local) / segments;
              break;
            }
          }
        }
      }

      if (tocListRef.current) {
        tocListRef.current.style.setProperty(
          '--editorial-toc-progress',
          progress.toFixed(4),
        );
      }

      let currentId = 'overview';
      if (anchors.length === rulerStations.length) {
        for (let i = 1; i < anchors.length; i += 1) {
          if (stageScrollY >= anchors[i] - RULER_ACTIVE_TOLERANCE_PX) {
            currentId = rulerStations[i].id;
          }
        }
      }
      if (progress >= 0.99 && rulerStations.length > 1) {
        currentId = rulerStations[rulerStations.length - 1].id;
      }
      setActiveSectionId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    syncScrollRef.current = update;
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      syncScrollRef.current = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [rulerStations]);

  const scrollToSection = (id: string) => {
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';
    if (id === 'overview') {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    const stageEl = stageRef.current;
    const vh = window.innerHeight || 900;
    const stageTop = stageEl
      ? stageEl.getBoundingClientRect().top + window.scrollY
      : 0;
    const stageScrollEnd = stageEl
      ? Math.max(1, stageEl.offsetHeight - vh)
      : Math.max(1, document.documentElement.scrollHeight - vh);
    const targetTop =
      target.getBoundingClientRect().top +
      window.scrollY -
      RULER_CHAPTER_ANCHOR_TOP;
    const clampedTop = Math.max(
      stageTop,
      Math.min(stageTop + stageScrollEnd, targetTop),
    );
    window.scrollTo({ top: clampedTop, behavior });
  };

  const currentIndex = publishedWritingArticles.findIndex(
    (entry) => entry.slug === article.slug,
  );
  const nextArticle =
    publishedWritingArticles.length > 1
      ? publishedWritingArticles[
          (currentIndex + 1) % publishedWritingArticles.length
        ]
      : null;

  const formattedDate = article.publishedAt.replace(/-/g, '.');
  const placardLines = [
    article.category?.[language] ?? (zh ? '长文' : 'Essay'),
    article.location?.[language],
    zh ? `约 ${readingMinutes} 分钟` : `${readingMinutes} min read`,
    formattedDate,
  ].filter((line): line is string => Boolean(line));

  const refs = article.references?.[language];

  return (
    <div
      className="editorial-page writing-editorial"
      data-editorial-sheet="true"
      lang={articleLanguage === 'zh' ? 'zh-CN' : 'en'}
    >
      {/* Foreground detail stage: desk + white sheet + equal-pitch micro-ruler directory */}
      <div ref={stageRef} className="editorial-stage">
        <div className="editorial-toc-track" aria-hidden="false">
          <nav
            className="editorial-toc"
            aria-label={zh ? '文章章节刻度目录' : 'Article ruler directory'}
          >
            <div
              ref={tocListRef}
              className="editorial-toc__list"
              style={{ height: `${compactTocHeight}px` }}
            >
              <span className="editorial-toc__caret" aria-hidden="true" />
              {Array.from({ length: compactTocTickCount }, (_, tickIndex) => {
                const isMajor = tickIndex % COMPACT_TOC_SUBDIVISIONS === 0;
                const station = isMajor
                  ? rulerStations[tickIndex / COMPACT_TOC_SUBDIVISIONS]
                  : undefined;
                const isActive = station
                  ? station.id === activeSectionId
                  : false;
                return (
                  <div
                    key={tickIndex}
                    className={`editorial-toc__tick-row ${station ? 'is-major' : ''} ${isActive ? 'is-active' : ''}`}
                  >
                    {station ? (
                      <button
                        type="button"
                        className={`editorial-toc__item ${isActive ? 'is-active' : ''}`}
                        aria-current={isActive ? 'location' : undefined}
                        title={station.label}
                        onClick={() => scrollToSection(station.id)}
                      >
                        <span
                          className="editorial-toc__tick-slot"
                          aria-hidden="true"
                        >
                          <span className="editorial-toc__tick" />
                        </span>
                        <span className="editorial-toc__label">
                          {station.label}
                        </span>
                      </button>
                    ) : (
                      <span
                        className="editorial-toc__minor-tick"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Centered crisp white editorial paper sheet */}
        <div className="editorial-sheet-wrap">
          <main id="main-content" className="editorial-sheet">
            <header id="overview" className="editorial-placard">
              <div className="editorial-placard__grid">
                <h1 className="editorial-placard__title">
                  {renderBalancedColonTitle(article.title[articleLanguage])}
                </h1>

                <ul className="editorial-placard__meta">
                  {placardLines.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
              </div>

              {article.description?.[articleLanguage] ? (
                <p className="editorial-placard__opening">
                  {renderHandUnderlineText(
                    article.description[articleLanguage],
                  )}
                </p>
              ) : null}
            </header>

            {markdownBody ? (
              <article className="writing-markdown">
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({ node, children }) => {
                      const heading = bodyHeadings.find(
                        ({ line }) => line === node?.position?.start.line,
                      );
                      return <h2 id={heading?.id}>{children}</h2>;
                    },
                    p: ({ children }) => <p>{applyHandUnderlines(children)}</p>,
                    li: ({ children }) => (
                      <li>{applyHandUnderlines(children)}</li>
                    ),
                    td: ({ children }) => (
                      <td>{applyHandUnderlines(children)}</td>
                    ),
                    table: ({ children }) => (
                      <div
                        className="writing-table-wrap"
                        // Keyboard users need focus here to scroll wide tables.
                        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                        tabIndex={0}
                      >
                        <table>{children}</table>
                      </div>
                    ),
                  }}
                >
                  {markdownBody}
                </Markdown>
              </article>
            ) : (
              <article className="writing-markdown">
                {article.blocks.map((block, index) => {
                  switch (block.type) {
                    case 'paragraph':
                      return (
                        <p key={index}>
                          {renderHandUnderlineText(block.text[articleLanguage])}
                        </p>
                      );
                    case 'heading':
                      return (
                        <h2 key={block.id} id={block.id}>
                          {block.text[articleLanguage]}
                        </h2>
                      );
                    case 'statement':
                      return (
                        <blockquote key={index}>
                          <p>
                            {renderHandUnderlineText(
                              block.text[articleLanguage],
                            )}
                          </p>
                        </blockquote>
                      );
                    default:
                      return null;
                  }
                })}
              </article>
            )}

            {article.signoff && article.signoff.length > 0 ? (
              <div className="writing-signoff">
                {article.signoff.map((line, idx) => (
                  <p key={idx} className="writing-signoff__line">
                    {line[articleLanguage]}
                  </p>
                ))}
              </div>
            ) : null}

            {refs && refs.length > 0 ? (
              <section
                className="writing-references"
                aria-labelledby="writing-refs-heading"
              >
                <h2
                  id="writing-refs-heading"
                  className="writing-references__heading"
                >
                  {zh ? '参考资料' : 'References'}
                </h2>
                <ol className="writing-references__list">
                  {refs.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ol>
              </section>
            ) : null}

            <nav
              className="editorial-breadcrumb"
              aria-label={zh ? '页面路径' : 'Breadcrumb'}
            >
              <Link href="/" className="editorial-breadcrumb__link">
                {zh ? '首页' : 'Home'}
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/writing" className="editorial-breadcrumb__link">
                {zh ? '文章' : 'Writing'}
              </Link>
              <span aria-hidden="true">/</span>
              <span>
                {article.shortTitle?.[articleLanguage] ??
                  article.title[articleLanguage]}
              </span>
            </nav>
          </main>
        </div>
      </div>

      {/* Layered bottom curtain reveal: next article or return to horizontal tuning scale */}
      <aside
        className="writing-curtain-layer"
        aria-label={
          nextArticle
            ? zh
              ? '下一篇文章'
              : 'Next essay'
            : zh
              ? '返回文章索引'
              : 'Back to writing'
        }
      >
        <Link
          href={nextArticle ? `/writing/${nextArticle.slug}` : '/writing'}
          className="writing-curtain"
        >
          <div className="writing-curtain__inner">
            <span className="writing-curtain__headline">
              {nextArticle
                ? nextArticle.title[language]
                : zh
                  ? '返回文章'
                  : 'All Writing'}
            </span>
          </div>
        </Link>
      </aside>
    </div>
  );
}
