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

const RULER_TICK_PITCH = 7.2;
const RULER_MIN_TICK_PITCH = 6.4;
const RULER_MAX_TICK_PITCH = 8.5;
const RULER_SUBDIVISION_STEPS = [10, 5, 4, 3, 2, 1] as const;
const RULER_DEFAULT_HEIGHT = 360;
const RULER_DEFAULT_TICKS = 51;
const RULER_MIN_HEIGHT = 252;
const RULER_MAX_HEIGHT = 520;
const RULER_MAX_VH_RATIO = 0.6;
const RULER_STATION_COMFORT_GAP = 44;
const RULER_DENSE_GAP_THRESHOLD_PX = 24;
const RULER_CHAPTER_ANCHOR_TOP = 96;
const RULER_ACTIVE_TOLERANCE_PX = 28;
const RULER_TOP_LOCK_Y = 72;
const RULER_DOWN_DELTA = 12;
const RULER_UP_DELTA = 18;
const RULER_IDLE_MS = 3000;
const RULER_BOTTOM_GUARD = 24;

interface RulerStation {
  id: string;
  label: string;
}

interface RulerMetrics {
  height: number;
  tickCount: number;
  stationTicks: number[];
  dense: boolean;
}

function buildUniformRulerMetrics(
  stationCount: number,
  viewportHeight: number,
): RulerMetrics {
  if (stationCount <= 1) {
    return {
      height: RULER_DEFAULT_HEIGHT,
      tickCount: RULER_DEFAULT_TICKS,
      stationTicks: stationCount === 1 ? [0] : [],
      dense: false,
    };
  }

  const segments = stationCount - 1;
  const maxHeight = Math.max(
    RULER_MIN_HEIGHT,
    Math.min(RULER_MAX_HEIGHT, Math.floor(viewportHeight * RULER_MAX_VH_RATIO)),
  );

  let subdivisions: number =
    RULER_SUBDIVISION_STEPS[RULER_SUBDIVISION_STEPS.length - 1];
  for (const candidate of RULER_SUBDIVISION_STEPS) {
    if (segments * candidate * RULER_MIN_TICK_PITCH <= maxHeight) {
      subdivisions = candidate;
      break;
    }
  }

  const intervals = segments * subdivisions;
  const preferredHeight = Math.max(
    intervals * RULER_TICK_PITCH,
    Math.min(
      segments * RULER_STATION_COMFORT_GAP,
      intervals * RULER_MAX_TICK_PITCH,
    ),
  );
  const height = Math.round(
    Math.max(
      Math.min(RULER_MIN_HEIGHT, intervals * RULER_MAX_TICK_PITCH),
      Math.min(maxHeight, preferredHeight),
    ),
  );
  const stationTicks = Array.from(
    { length: stationCount },
    (_, index) => index * subdivisions,
  );
  const stationGapPx = height / segments;

  return {
    height,
    tickCount: intervals + 1,
    stationTicks,
    dense: stationGapPx < RULER_DENSE_GAP_THRESHOLD_PX,
  };
}

function isSameRulerMetrics(a: RulerMetrics, b: RulerMetrics): boolean {
  if (
    a.height !== b.height ||
    a.tickCount !== b.tickCount ||
    a.dense !== b.dense ||
    a.stationTicks.length !== b.stationTicks.length
  ) {
    return false;
  }
  for (let i = 0; i < a.stationTicks.length; i += 1) {
    if (a.stationTicks[i] !== b.stationTicks[i]) return false;
  }
  return true;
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

  const [activeSectionId, setActiveSectionId] = useState<string>('overview');
  const [rulerLabelsVisible, setRulerLabelsVisible] = useState(true);
  const [rulerMetrics, setRulerMetrics] = useState<RulerMetrics>(() =>
    buildUniformRulerMetrics(rulerStations.length, 900),
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLElement>(null);
  const scanlineRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const rulerIdleTimerRef = useRef<number | null>(null);
  const rulerHoverRef = useRef(false);
  const rulerFocusRef = useRef(false);
  const rulerHeightRef = useRef(rulerMetrics.height);
  const stationAnchorsRef = useRef<number[]>([]);
  const syncScrollRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    document.title = `${article.title[articleLanguage]} — Xu Xianyu`;
  }, [article.title, articleLanguage]);

  // Measure uniform equal-interval ruler geometry & real heading anchors inside stage.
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

      const nextMetrics = buildUniformRulerMetrics(rulerStations.length, vh);
      rulerHeightRef.current = nextMetrics.height;
      setRulerMetrics((prev) =>
        isSameRulerMetrics(prev, nextMetrics) ? prev : nextMetrics,
      );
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

  // Piecewise-linear rAF scroll sync for left equal-interval ruler & Braun scanline.
  useEffect(() => {
    let rafId = 0;
    let lastY = Math.max(0, window.scrollY);
    let accumDelta = 0;

    const clearRulerIdleTimer = () => {
      if (rulerIdleTimerRef.current !== null) {
        window.clearTimeout(rulerIdleTimerRef.current);
        rulerIdleTimerRef.current = null;
      }
    };

    const scheduleRulerIdleHide = () => {
      clearRulerIdleTimer();
      if (
        rulerHoverRef.current ||
        rulerFocusRef.current ||
        window.scrollY <= RULER_TOP_LOCK_Y
      ) {
        return;
      }
      rulerIdleTimerRef.current = window.setTimeout(() => {
        rulerIdleTimerRef.current = null;
        if (
          !rulerHoverRef.current &&
          !rulerFocusRef.current &&
          window.scrollY > RULER_TOP_LOCK_Y
        ) {
          setRulerLabelsVisible(false);
        }
      }, RULER_IDLE_MS);
    };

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

      const chromeEl = chromeRef.current;
      const chromeHeight = chromeEl?.clientHeight || vh;
      const rulerHeight = rulerHeightRef.current;
      const rulerTop = chromeHeight / 2 - rulerHeight / 2;
      const scanY = rulerTop + progress * rulerHeight;

      if (scanlineRef.current) {
        scanlineRef.current.style.setProperty(
          '--editorial-scan-y',
          `${scanY.toFixed(1)}px`,
        );
        if (sheetRef.current) {
          const rect = sheetRef.current.getBoundingClientRect();
          const chromeLeft = chromeEl
            ? chromeEl.getBoundingClientRect().left
            : 0;
          scanlineRef.current.style.setProperty(
            '--editorial-sheet-left',
            `${(rect.left - chromeLeft).toFixed(1)}px`,
          );
          scanlineRef.current.style.setProperty(
            '--editorial-sheet-right',
            `${(rect.right - chromeLeft).toFixed(1)}px`,
          );
        }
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

      const delta = y - lastY;
      lastY = y;

      if (y <= RULER_TOP_LOCK_Y) {
        accumDelta = 0;
        clearRulerIdleTimer();
        setRulerLabelsVisible(true);
        return;
      }

      if (delta === 0) return;

      if (delta < 0 && y >= docMaxScroll - RULER_BOTTOM_GUARD) {
        return;
      }

      if ((delta > 0 && accumDelta < 0) || (delta < 0 && accumDelta > 0)) {
        accumDelta = 0;
      }
      accumDelta += delta;

      if (accumDelta >= RULER_DOWN_DELTA) {
        accumDelta = 0;
        clearRulerIdleTimer();
        if (!rulerHoverRef.current && !rulerFocusRef.current) {
          setRulerLabelsVisible(false);
        }
      } else if (accumDelta <= -RULER_UP_DELTA) {
        accumDelta = 0;
        setRulerLabelsVisible(true);
        scheduleRulerIdleHide();
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onRulerEnter = () => {
      rulerHoverRef.current = true;
      clearRulerIdleTimer();
      setRulerLabelsVisible(true);
    };

    const onRulerLeave = () => {
      rulerHoverRef.current = false;
      scheduleRulerIdleHide();
    };

    const onRulerFocusIn = () => {
      rulerFocusRef.current = true;
      clearRulerIdleTimer();
      setRulerLabelsVisible(true);
    };

    const onRulerFocusOut = (event: FocusEvent) => {
      const nav = rulerRef.current;
      if (nav && nav.contains(event.relatedTarget as Node | null)) return;
      rulerFocusRef.current = false;
      scheduleRulerIdleHide();
    };

    const navEl = rulerRef.current;
    navEl?.addEventListener('mouseenter', onRulerEnter);
    navEl?.addEventListener('mouseleave', onRulerLeave);
    navEl?.addEventListener('focusin', onRulerFocusIn);
    navEl?.addEventListener('focusout', onRulerFocusOut);

    syncScrollRef.current = update;
    update();
    if (window.scrollY > RULER_TOP_LOCK_Y) {
      scheduleRulerIdleHide();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      syncScrollRef.current = null;
      clearRulerIdleTimer();
      navEl?.removeEventListener('mouseenter', onRulerEnter);
      navEl?.removeEventListener('mouseleave', onRulerLeave);
      navEl?.removeEventListener('focusin', onRulerFocusIn);
      navEl?.removeEventListener('focusout', onRulerFocusOut);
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

  const majorTickMap = useMemo(() => {
    const map = new Map<number, RulerStation>();
    rulerStations.forEach((station, index) => {
      const tickIndex = rulerMetrics.stationTicks[index];
      if (typeof tickIndex === 'number') {
        map.set(tickIndex, station);
      }
    });
    return map;
  }, [rulerMetrics.stationTicks, rulerStations]);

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
      {/* Foreground detail stage: desk + white sheet + stage-scoped sticky ruler & scanline */}
      <div ref={stageRef} className="editorial-stage">
        <div className="editorial-chrome-track" aria-hidden="false">
          <div ref={chromeRef} className="editorial-chrome">
            <nav
              ref={rulerRef}
              className="editorial-ruler"
              style={{ height: `${rulerMetrics.height}px` }}
              data-labels-visible={rulerLabelsVisible ? 'true' : 'false'}
              data-dense={rulerMetrics.dense ? 'true' : 'false'}
              aria-label={zh ? '文章章节刻度导航' : 'Article ruler navigation'}
            >
              {Array.from(
                { length: rulerMetrics.tickCount },
                (_, tickIndex) => {
                  const major = majorTickMap.get(tickIndex);
                  const isActive = major ? major.id === activeSectionId : false;
                  return (
                    <div
                      key={tickIndex}
                      className={`editorial-ruler__tick-row ${major ? 'is-major' : ''} ${isActive ? 'is-active' : ''}`}
                    >
                      <span
                        className="editorial-ruler__tick"
                        aria-hidden="true"
                      />
                      {major ? (
                        <button
                          type="button"
                          className="editorial-ruler__jump"
                          onClick={() => scrollToSection(major.id)}
                        >
                          <span className="editorial-ruler__jump-text">
                            {major.label}
                          </span>
                        </button>
                      ) : null}
                    </div>
                  );
                },
              )}
            </nav>

            <div ref={scanlineRef} className="editorial-scanline">
              <span className="editorial-scanline__caret" aria-hidden="true" />
              <span className="editorial-scanline__left" aria-hidden="true" />
              <span
                className="editorial-scanline__notch-l"
                aria-hidden="true"
              />
              <span
                className="editorial-scanline__notch-r"
                aria-hidden="true"
              />
              <span className="editorial-scanline__right" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Centered crisp white editorial paper sheet */}
        <div className="editorial-sheet-wrap">
          <main id="main-content" ref={sheetRef} className="editorial-sheet">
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
              className="editorial-crumb"
              aria-label={zh ? '页面路径' : 'Breadcrumb'}
            >
              <Link href="/">{zh ? '首页' : 'Home'}</Link>
              <span aria-hidden="true">/</span>
              <Link href="/writing">{zh ? '文章' : 'Writing'}</Link>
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
