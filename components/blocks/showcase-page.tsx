'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { BufferedImage } from '@/components/ui/buffered-image';
import { useReducedMotion } from 'motion/react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { MinimalHeader } from '@/components/blocks/minimal-header';
import { ArticleDirectory } from '@/components/blocks/article-directory';
import { DetailPager } from '@/components/blocks/detail-pager';
import { markdownHeadings } from '@/lib/markdown-headings';
import type { DetailPagerItem } from '@/lib/reference-home';
import type {
  LocalizedText,
  ShowcaseChapter,
  ShowcaseCover,
  ShowcaseFact,
  ShowcaseGalleryAspect,
  ShowcaseGalleryImage,
  ShowcaseLogo,
  WritingMarkdown,
} from '@/lib/writing';
import { ScrollAutoplayDevice } from '@/components/ui/scroll-autoplay-device';

export type ShowcaseItem = {
  slug: string;
  publishedAt: string;
  title: LocalizedText;
  description?: LocalizedText;
  logo?: ShowcaseLogo;
  cover?: ShowcaseCover;
  facts?: ShowcaseFact[];
  gallery?: ShowcaseGalleryImage[];
  galleryAspect?: ShowcaseGalleryAspect;
  chapters?: ShowcaseChapter[];
  /** Optional Markdown body reusing DetailPage prose/table styling and h2 directory links. */
  markdown?: WritingMarkdown;
};

function getSectionScrollPositions(ids: readonly string[]) {
  const readingLine = 160;
  const scrollTop = window.scrollY;
  const positions = ids.map((id) => {
    const chapter = document.getElementById(id);
    return chapter
      ? chapter.getBoundingClientRect().top + scrollTop - readingLine
      : null;
  });
  const scrollRoot = document.scrollingElement;
  if (!scrollRoot) return positions;

  // Keep individual chapters reachable when their usual reading positions
  // extend past the scrollbar's end.
  const maxScroll = scrollRoot.scrollHeight - scrollRoot.clientHeight;
  const lastPosition = positions[positions.length - 1];
  if (maxScroll <= 0 || lastPosition == null || lastPosition <= maxScroll)
    return positions;

  const scale = maxScroll / lastPosition;
  return positions.map((position) =>
    position === null ? null : position * scale,
  );
}

/**
 * Image-led template shared by projects and writing articles: a scroll-linked
 * chapter directory on the left (fixed on wide viewports, like DetailPage),
 * then title, cover, facts and image-led chapters, then the always visible
 * pager. No references or 4:3 blocks. Swap `layout` back to 'article' in the
 * data source to use the full DetailPage template. Styles: app/showcase.css.
 */
export function ShowcasePage({
  item,
  backHref,
  backLabel,
  tocLabel,
  collection,
  hrefPrefix,
  clientBackNavigation = false,
  showBackLink = false,
}: {
  item: ShowcaseItem;
  backHref?: string;
  backLabel?: LocalizedText;
  tocLabel: LocalizedText;
  collection: readonly DetailPagerItem[];
  hrefPrefix: string;
  clientBackNavigation?: boolean;
  showBackLink?: boolean;
}) {
  const { language } = useSiteLanguage();
  const reduced = useReducedMotion() ?? false;
  const chapters = useMemo(() => item.chapters ?? [], [item.chapters]);
  const markdownBody = item.markdown
    ? 'body' in item.markdown
      ? item.markdown.body
      : item.markdown[language]
    : null;
  const markdownLanguage =
    item.markdown && 'language' in item.markdown
      ? item.markdown.language
      : language;
  const bodyHeadings = useMemo(
    () => (markdownBody ? markdownHeadings(markdownBody) : []),
    [markdownBody],
  );
  const sections = useMemo(
    () => [
      ...chapters.map((chapter) => ({
        id: chapter.id,
        label: chapter.heading[language],
      })),
      ...bodyHeadings.map(({ id, label }) => ({ id, label })),
    ],
    [bodyHeadings, chapters, language],
  );
  const sectionIds = useMemo(() => sections.map(({ id }) => id), [sections]);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleSectionChange = (index: number) => {
    const section = sections[index];
    if (!section) return;
    const position = getSectionScrollPositions(sectionIds)[index];
    if (position == null) return;
    setActiveIndex(index);
    window.scrollTo({
      top: Math.ceil(position),
      behavior: reduced ? 'auto' : 'smooth',
    });
    history.replaceState(history.state, '', `#${section.id}`);
  };

  useEffect(() => {
    document.title = `${item.title[language]} — Xu Xianyu`;
  }, [item, language]);

  useEffect(() => {
    if (!sectionIds.length) return;
    let frame = 0;
    const updateActiveSection = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const current = getSectionScrollPositions(sectionIds).reduce<number>(
          (active, position, index) =>
            position !== null && position <= scrollTop + 1 ? index : active,
          0,
        );
        setActiveIndex(current);
      });
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [sectionIds, language]);

  return (
    <div
      className="minimal-site showcase-site"
      lang={language === 'zh' ? 'zh-CN' : 'en'}
    >
      <MinimalHeader showIdentity={false} />
      <div className="detail-shell showcase-shell">
        <aside className="detail-aside">
          <ArticleDirectory
            clientBackNavigation={clientBackNavigation}
            backHref={showBackLink ? backHref : undefined}
            backLabel={
              showBackLink && backLabel ? backLabel[language] : undefined
            }
            tocLabel={tocLabel[language]}
            items={sections.map(({ label }) => label)}
            value={activeIndex}
            onChange={handleSectionChange}
          />
        </aside>
        <main id="main-content">
          <header className="showcase-header">
            {item.logo ? (
              <Image
                className="showcase-logo"
                src={item.logo.src}
                alt={item.logo.alt}
                width={200}
                height={40}
                unoptimized
              />
            ) : null}
            <h1 id="showcase-title">{item.title[language]}</h1>
            {item.description ? (
              <p className="showcase-deck">{item.description[language]}</p>
            ) : null}
          </header>

          {item.cover ? (
            <figure className="showcase-cover">
              <BufferedImage
                src={item.cover.src}
                alt={item.cover.alt}
                width={1254}
                height={1254}
                fetchPriority="high"
                unoptimized
              />
              {item.cover.caption ? (
                <figcaption>{item.cover.caption[language]}</figcaption>
              ) : null}
            </figure>
          ) : null}

          {item.facts && item.facts.length > 0 ? (
            <dl className="showcase-facts">
              {item.facts.map((fact, index) => (
                <div key={index} className="showcase-fact">
                  <dt>{fact.label[language]}</dt>
                  {Array.isArray(fact.value) ? (
                    fact.value.map((tag) => (
                      <dd key={tag[language]}>{tag[language]}</dd>
                    ))
                  ) : (
                    <dd>{fact.value[language]}</dd>
                  )}
                </div>
              ))}
            </dl>
          ) : null}

          {chapters.length > 0 ? (
            <div className="showcase-chapters">
              {chapters.map((chapter) => (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  className="showcase-chapter"
                  aria-label={chapter.heading[language]}
                >
                  {chapter.hideHeading ? null : (
                    <h2 className="showcase-chapter__heading">
                      <a href={`#${chapter.id}`}>{chapter.heading[language]}</a>
                    </h2>
                  )}
                  <div className="showcase-chapter__body">
                    {chapter.blocks.map((block, index) => {
                      switch (block.type) {
                        case 'paragraph':
                          return <p key={index}>{block.text[language]}</p>;
                        case 'heading':
                          return (
                            <h3 key={index} id={block.id}>
                              {block.text[language]}
                            </h3>
                          );
                        case 'image':
                          return (
                            <figure
                              key={index}
                              className="showcase-chapter__image"
                            >
                              <BufferedImage
                                src={block.src}
                                alt={block.alt}
                                width={1254}
                                height={1254}
                                unoptimized
                              />
                              {block.caption ? (
                                <figcaption>
                                  {block.caption[language]}
                                </figcaption>
                              ) : null}
                            </figure>
                          );
                        case 'gallery':
                          return item.gallery && item.gallery.length > 1 ? (
                            <ScrollAutoplayDevice
                              key="gallery"
                              className="showcase-gallery"
                              images={item.gallery}
                              aspect={item.galleryAspect ?? '4:3'}
                              fullscreenPreview
                            />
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

          {markdownBody ? (
            <div
              className="detail-prose showcase-markdown"
              lang={markdownLanguage === 'zh' ? 'zh-CN' : 'en'}
            >
              <div className="detail-markdown">
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({ node, children }) => {
                      const heading = bodyHeadings.find(
                        ({ line }) => line === node?.position?.start.line,
                      );
                      return (
                        <h2 id={heading?.id}>
                          <a href={heading ? `#${heading.id}` : undefined}>
                            {children}
                          </a>
                        </h2>
                      );
                    },
                    table: ({ children }) => (
                      <section
                        className="detail-table-scroll"
                        aria-label={
                          language === 'zh' ? '项目表格' : 'Project table'
                        }
                        // Keyboard users need focus here to scroll wide tables.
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
              </div>
            </div>
          ) : null}

          <DetailPager
            collection={collection}
            currentSlug={item.slug}
            hrefPrefix={hrefPrefix}
          />
        </main>
      </div>
    </div>
  );
}
