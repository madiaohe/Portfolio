'use client';

import { useEffect, useRef, useState } from 'react';
import { referenceSections, type ReferenceItem } from '@/lib/reference-home';
import { homeCopy } from '@/lib/home-copy';
import { MinimalHeader } from '@/components/blocks/minimal-header';
import { SiteFooter } from '@/components/blocks/site-footer';
import { NotionMentionLink } from '@/components/ui/notion-mention-link';
import { Tooltip } from '@/components/ui/tooltip';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';

type ContactKey = 'github' | 'rednote' | 'email';
type DirectoryKey = 'projects' | 'writing';

const COPY_FEEDBACK_MS = 1800;

async function copyText(text: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function ReferenceHome({
  view = 'about',
}: {
  view?: 'about' | 'projects' | 'writing';
} = {}) {
  const { language } = useSiteLanguage();
  const copy = homeCopy[language];
  const [copiedContact, setCopiedContact] = useState<{
    key: ContactKey;
    ok: boolean;
    value: string;
  } | null>(null);
  const [expandedDrafts, setExpandedDrafts] = useState<
    Record<DirectoryKey, boolean>
  >({
    projects: false,
    writing: false,
  });
  const copyTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  const handleCopyContact = async (key: ContactKey, value: string) => {
    const ok = await copyText(value);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopiedContact({ key, ok, value });
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedContact(null);
      copyTimerRef.current = null;
    }, COPY_FEEDBACK_MS);
  };

  const toggleDrafts = (key: DirectoryKey) => {
    setExpandedDrafts((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderContactTooltip = (key: ContactKey, value: string) => {
    if (copiedContact?.key !== key) return value;
    return copiedContact.ok
      ? `${copy.copied} · ${value}`
      : `${copy.copyFailed} · ${value}`;
  };

  const locale = language === 'zh' ? 'zh-CN' : 'en-US';
  const monthFormatter = new Intl.DateTimeFormat(locale, {
    month: 'short',
    timeZone: 'UTC',
  });
  const monthYearFormatter = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const parseItemDate = (date: string) =>
    new Date(`${date.length === 7 ? `${date}-01` : date}T00:00:00Z`);
  const projects = referenceSections.find(
    (section) => section.id === 'projects',
  );
  const writing = referenceSections.find((section) => section.id === 'writing');

  const renderReferenceItem = (
    item: ReferenceItem,
    index: number,
    items: readonly ReferenceItem[],
  ) => {
    const isExternal = item.status === 'external';
    const previous = index > 0 ? items[index - 1] : undefined;
    const previousYear = previous?.date?.slice(0, 4) ?? null;
    const year = item.date?.slice(0, 4) ?? '';
    const startsYear = Boolean(item.date) && year !== previousYear;
    const next = items[index + 1];
    const nextYear = next?.date?.slice(0, 4) ?? null;
    const endsYear = Boolean(next?.date) && nextYear !== year;
    const itemDate = item.date ? parseItemDate(item.date) : null;
    const dateLabel = itemDate ? monthFormatter.format(itemDate) : '';
    const fullDateLabel = itemDate ? monthYearFormatter.format(itemDate) : '';

    const contentLanguage =
      item.status === 'published' ? item.contentLanguage : undefined;
    const showLanguageTag =
      Boolean(contentLanguage) && contentLanguage !== language;
    const languageTagLabel =
      contentLanguage === 'zh'
        ? language === 'zh'
          ? '中文原文'
          : 'Written in Chinese'
        : language === 'zh'
          ? '英文原文'
          : 'Written in English';

    const content = (
      <>
        <span className="minimal-writing-year" aria-hidden="true">
          {startsYear ? year : ''}
        </span>
        <span className="minimal-writing-title">
          {item.title[language]}
          {isExternal ? (
            <span className="minimal-writing-external" aria-hidden="true">
              ↗
            </span>
          ) : null}
          {showLanguageTag ? (
            <span
              className="minimal-writing-lang"
              aria-label={languageTagLabel}
            >
              {contentLanguage === 'zh' ? 'ZH' : 'EN'}
            </span>
          ) : null}
        </span>
        {item.date ? (
          <time
            className="minimal-writing-date"
            dateTime={item.date}
            aria-label={fullDateLabel}
          >
            {dateLabel}
          </time>
        ) : (
          <span className="minimal-writing-date" />
        )}
      </>
    );

    return (
      <li
        key={item.href ?? item.title.en}
        className={endsYear ? 'minimal-writing-list-item--year-end' : undefined}
      >
        {isExternal ? (
          <a
            className="minimal-writing-link"
            href={item.href}
            target="_blank"
            rel="noreferrer"
          >
            {content}
          </a>
        ) : (
          <a className="minimal-writing-link" href={item.href}>
            {content}
          </a>
        )}
      </li>
    );
  };

  const renderDirectory = (
    key: DirectoryKey,
    title: string,
    items: readonly ReferenceItem[],
    moreTemplate: string,
  ) => {
    const published = items.filter((item) => item.status !== 'draft');
    const drafts = items.filter((item) => item.status === 'draft');
    const isExpanded = expandedDrafts[key];
    const draftsId = `${key}-drafts`;

    return (
      <section
        className={`minimal-section minimal-directory minimal-${key}`}
        aria-labelledby={`${key}-heading`}
      >
        <h2 className="minimal-heading" id={`${key}-heading`}>
          {title}
        </h2>
        <ul className="minimal-writing-list">
          {published.map(renderReferenceItem)}
        </ul>
        {drafts.length > 0 ? (
          <div className="minimal-drafts">
            <button
              type="button"
              className="minimal-drafts__toggle"
              aria-expanded={isExpanded}
              aria-controls={draftsId}
              onClick={() => toggleDrafts(key)}
            >
              <span>
                {moreTemplate.replace('{count}', String(drafts.length))}
              </span>
              <span className="minimal-drafts__symbol" aria-hidden="true">
                {isExpanded ? '−' : '+'}
              </span>
            </button>
            {isExpanded ? (
              <ul id={draftsId} className="minimal-drafts__list">
                {drafts.map((item) => (
                  <li key={item.title.en} className="minimal-drafts__item">
                    <span>{item.title[language]}</span>
                    <span className="minimal-drafts__status">
                      {copy.comingSoon}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </section>
    );
  };

  const showProfile = view === 'about';
  const showProjects = view === 'projects';
  const showWriting = view === 'writing';
  const directoryHeading =
    view === 'projects'
      ? language === 'zh'
        ? '项目'
        : 'Work'
      : language === 'zh'
        ? '文章'
        : 'Writing';

  return (
    <div className="subpage-wrap">
      <div className="subpage-sheet">
        <div
          className={
            showProfile
              ? 'minimal-site minimal-home'
              : 'minimal-site minimal-home subpage-directory-only'
          }
          lang={language === 'zh' ? 'zh-CN' : 'en'}
        >
          <div className="minimal-shell">
            {showProfile ? (
              <MinimalHeader
                avatarSrc="/media/xu-xianyu-avatar.jpg"
                asHeading
              />
            ) : null}

            <main id="main-content">
              {showProfile ? (
                <div>
                  <p className="minimal-intro">{copy.lead}</p>
                  <p className="minimal-intro">
                    {copy.workPrefix}
                    <NotionMentionLink
                      url="https://www.savehmi.com"
                      className="minimal-pending-link"
                      previewLogo="/media/save-hmi-logo.png"
                      metadata={{
                        url: 'https://www.savehmi.com',
                        title: 'SAVE HMI',
                        description:
                          '英特费斯是一家面向中国装备制造业的设计与数字创新公司：人机交互业务、装备企业数字化营销、软件开发（RISEMAP 装备制造业数字化平台）。让中国装备制造业，更美好。',
                        siteName: 'SAVE HMI',
                        domain: 'savehmi.com',
                        image: '/media/save-hmi-link-preview.jpg',
                        favicon: 'https://www.savehmi.com/assets/favicon.svg',
                      }}
                      unavailableLabel={
                        language === 'zh'
                          ? '暂时无法加载预览，你仍然可以直接打开链接。'
                          : 'Preview unavailable. You can still open the link directly.'
                      }
                    >
                      SAVE HMI
                    </NotionMentionLink>
                    {copy.workMiddle}
                    <NotionMentionLink
                      url="https://www.camerich.com"
                      className="minimal-pending-link"
                      metadata={{
                        url: 'https://www.camerich.com',
                        title: 'CAMERICH',
                        description:
                          'CAMERICH锐驰具有前瞻的国际化视野，与国内外设计师跨界合作，例如张轲、阿尔瓦罗·西扎、郭锡恩、胡如珊等优秀建筑师。在国际展会上推出超前概念展。以品牌力量将中国原创推向国际，探索未来人居环境的可持续性。',
                        siteName: 'CAMERICH',
                        domain: 'camerich.com',
                        image: '/media/camerich-link-preview.jpg',
                        favicon: 'https://www.camerich.com/favicon.ico',
                      }}
                      unavailableLabel={
                        language === 'zh'
                          ? '暂时无法加载预览，你仍然可以直接打开链接。'
                          : 'Preview unavailable. You can still open the link directly.'
                      }
                    >
                      CAMERICH
                    </NotionMentionLink>
                    {copy.workSuffix}
                  </p>
                  <p className="minimal-intro">
                    {copy.profileSocialPrefix}
                    <Tooltip
                      content={renderContactTooltip('github', 'MaDiaohe')}
                      open={copiedContact?.key === 'github' ? true : undefined}
                      side="top"
                    >
                      <button
                        type="button"
                        className="minimal-pending-link"
                        aria-label={
                          language === 'zh'
                            ? '复制 GitHub 账号 MaDiaohe'
                            : 'Copy GitHub handle MaDiaohe'
                        }
                        onClick={() =>
                          void handleCopyContact('github', 'MaDiaohe')
                        }
                      >
                        GitHub
                      </button>
                    </Tooltip>
                    {copy.profileSocialJoin}
                    <Tooltip
                      content={renderContactTooltip('rednote', '9493694295')}
                      open={copiedContact?.key === 'rednote' ? true : undefined}
                      side="top"
                    >
                      <button
                        type="button"
                        className="minimal-pending-link"
                        aria-label={
                          language === 'zh'
                            ? '复制小红书号 9493694295'
                            : 'Copy RedNote ID 9493694295'
                        }
                        onClick={() =>
                          void handleCopyContact('rednote', '9493694295')
                        }
                      >
                        RedNote
                      </button>
                    </Tooltip>
                    {copy.profileEmailPrefix}
                    <Tooltip
                      content={renderContactTooltip(
                        'email',
                        '572987849@qq.com',
                      )}
                      open={copiedContact?.key === 'email' ? true : undefined}
                      side="top"
                    >
                      <button
                        type="button"
                        className="minimal-pending-link"
                        aria-label={
                          language === 'zh'
                            ? '复制邮箱 572987849@qq.com'
                            : 'Copy email 572987849@qq.com'
                        }
                        onClick={() =>
                          void handleCopyContact('email', '572987849@qq.com')
                        }
                      >
                        {copy.profileEmailLabel}
                      </button>
                    </Tooltip>
                    {copy.profileSocialSuffix}
                    <output className="visually-hidden" aria-live="polite">
                      {copiedContact
                        ? copiedContact.ok
                          ? `${copy.copied} ${copiedContact.value}`
                          : `${copy.copyFailed} ${copiedContact.value}`
                        : ''}
                    </output>
                  </p>
                </div>
              ) : (
                <h1 className="subpage-heading">{directoryHeading}</h1>
              )}

              {showProjects && projects && projects.items.length > 0
                ? renderDirectory(
                    'projects',
                    projects.title[language],
                    projects.items,
                    copy.moreProjectsInProgress,
                  )
                : null}

              {showWriting && writing
                ? renderDirectory(
                    'writing',
                    writing.title[language],
                    writing.items,
                    copy.moreWritingInProgress,
                  )
                : null}
            </main>
          </div>
        </div>
      </div>

      <SiteFooter reveal />
    </div>
  );
}
