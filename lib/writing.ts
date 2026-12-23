import type { HomeLanguage } from './home-copy';
import elementsWithoutStructureZh from '../content/writing/elements-without-structure.md?raw';
import elementsWithoutStructureEn from '../content/writing/elements-without-structure.en.md?raw';

export type LocalizedText = Record<HomeLanguage, string>;

export type WritingMarkdown =
  | { body: string; language: HomeLanguage }
  | LocalizedText;

/**
 * Template selection shared by projects and writing articles.
 * 'article' (default) uses DetailPage: prose-led with a directory,
 * references and 4:3 blocks. 'showcase' uses ShowcasePage: cover,
 * optional facts and image-led chapters.
 */
export type DetailLayout = 'article' | 'showcase' | 'editorial';

export type EditorialSpecimenId =
  | 'schneider-ergo-touch'
  | 'schneider-ergo-vision'
  | 'schneider-scale-floor'
  | 'schneider-scale-cuts'
  | 'schneider-contrast'
  | 'schneider-light-polarity'
  | 'schneider-guardrails'
  | 'schneider-ds-color'
  | 'schneider-ds-type'
  | 'schneider-ds-icons'
  | 'filtra-confidentiality-lock'
  | 'filtra-resistance-loop'
  | 'filtra-stakeholder-deadlock'
  | 'filtra-five-layer-arch'
  | 'filtra-two-lifelines'
  | 'filtra-domain-context'
  | 'filtra-unit-lifecycle'
  | 'filtra-paired-cartridges'
  | 'filtra-lifetime-math'
  | 'filtra-station-front'
  | 'filtra-commit-chain'
  | 'filtra-ops-loops'
  | 'filtra-four-terminals'
  | 'filtra-console-guardrails'
  | 'filtra-flow-station'
  | 'filtra-flow-console'
  | 'filtra-flow-mobile'
  | 'filtra-flow-screen'
  | 'filtra-ds-color'
  | 'filtra-ds-type'
  | 'filtra-ds-spacing'
  | 'filtra-composition-grammar'
  | 'filtra-wind-tunnel'
  | 'filtra-scope-convergence'
  | 'renbo-sku-config'
  | 'renbo-alarm-matrix'
  | 'renbo-reading-honesty';

export type ProjectEditorialMeta = {
  /** MAD-style vertical metadata lines rendered beneath the project title without key labels. */
  placard?: { text: LocalizedText; mono?: boolean }[];
  /** Single-column full-width opening statement beneath the placard. */
  opening?: LocalizedText;
  /** Legacy optional fields kept for compatibility. */
  kicker?: LocalizedText;
  openingLeft?: LocalizedText;
  openingRight?: LocalizedText;
  specs?: { label: LocalizedText; value: LocalizedText }[];
};

export type ShowcasePlateItem = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  label?: LocalizedText;
  /** Monospace hardware / technical spec tag (e.g. "1920 × 1080 · large"). */
  meta?: string;
};

export type ShowcaseDiagramId = 'schneider-density-matrix';

export type ShowcaseBlock =
  | { type: 'paragraph'; text: LocalizedText }
  | { type: 'statement'; text: LocalizedText }
  | { type: 'heading'; id: string; text: LocalizedText }
  | {
      type: 'image';
      src: string;
      alt: string;
      width?: number;
      height?: number;
      /** 'mat' mounts inside a #F4F4F3 gallery backing; default 'bleed' spans 960px. */
      frame?: 'mat' | 'bleed';
      caption?: LocalizedText;
    }
  | {
      type: 'plate-pair';
      items: [ShowcasePlateItem, ShowcasePlateItem];
      caption?: LocalizedText;
    }
  | {
      type: 'scale-matrix';
      primary: ShowcasePlateItem;
      secondary: [ShowcasePlateItem, ShowcasePlateItem];
      caption?: LocalizedText;
    }
  | {
      type: 'diagram';
      id: ShowcaseDiagramId;
      caption?: LocalizedText;
    }
  | {
      type: 'specimen';
      id: EditorialSpecimenId;
      caption?: LocalizedText;
    }
  | {
      type: 'prototype-launch';
      checks?: LocalizedText[];
      caption?: LocalizedText;
    }
  | {
      /** 3–4 column Swiss at-a-glance key constraints / metrics strip. */
      type: 'metrics';
      items: {
        value: LocalizedText;
        label: LocalizedText;
      }[];
    }
  | {
      /** Scannable 2- or 3-column structured step / principle strip. */
      type: 'points';
      columns?: 2 | 3;
      items: {
        code?: string | LocalizedText;
        title: LocalizedText;
        body: LocalizedText;
      }[];
    }
  | {
      /** Two-column scientific boundary declaration: simulated vs field-pending. */
      type: 'verification';
      verified: { title: LocalizedText; items: LocalizedText[] };
      open: { title: LocalizedText; items: LocalizedText[] };
    }
  | {
      /** Frameless white-sheet hairline ledger (e.g. prototype limitations or hardware checklist). */
      type: 'ledger';
      /** Optional anchor id when used as a standalone collapsible group. */
      id?: string;
      /**
       * Folding mode:
       * - `true` / `'rows'`: each row is an independent accordion item.
       * - `'group'`: folds the entire table behind one summary trigger row.
       */
      collapsible?: boolean | 'rows' | 'group';
      /** Trigger title shown on the single collapsed row when `collapsible === 'group'`. */
      summary?: LocalizedText;
      columns?: {
        label: LocalizedText;
        detail: LocalizedText;
        meta?: LocalizedText;
      };
      items: {
        label: LocalizedText;
        detail: LocalizedText;
        meta?: LocalizedText;
      }[];
    }
  | { type: 'gallery' };

export type ShowcaseCover = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  caption?: LocalizedText;
};

export type ShowcaseLogo = {
  src: string;
  alt: string;
  /** 'wordmark' (default) fits horizontal wordmarks; 'mark' gives compact emblem marks more optical height. */
  variant?: 'wordmark' | 'mark';
};

export type ShowcaseGalleryImage = {
  src: string;
  alt: string;
};

// Accept any CSS aspect-ratio value, e.g. '4 / 3', '16 / 9' or '1024 / 600'.
// Legacy '4:3' / '16:9' forms are also accepted and normalized at render time.
export type ShowcaseGalleryAspect = string;

export type ShowcaseFact = {
  label: LocalizedText;
  /** One value, or several tags rendered as vertically stacked lines. */
  value: LocalizedText | LocalizedText[];
};

export type ShowcaseChapter = {
  id: string;
  /** Quiet monospace section marker (e.g. "01 · 物理边界"). */
  eyebrow?: LocalizedText;
  /** Compact title used in the opening TOC and left vernier ruler. */
  shortTitle?: LocalizedText;
  heading: LocalizedText;
  /** Keep the chapter in the side directory but omit its heading from prose. */
  hideHeading?: boolean;
  blocks: ShowcaseBlock[];
};

export type WritingBlock =
  | { type: 'paragraph'; text: LocalizedText }
  | { type: 'heading'; id: string; text: LocalizedText }
  | { type: 'statement'; text: LocalizedText }
  | {
      type: 'observations';
      caption: LocalizedText;
      items: {
        title: LocalizedText;
        observation: LocalizedText;
        interpretation: LocalizedText;
        application: LocalizedText;
      }[];
    }
  | { type: 'exercise'; title: LocalizedText; steps: LocalizedText[] };

export type PublishedWritingArticle = {
  slug: string;
  publishedAt: string;
  status?: 'published';
  layout?: DetailLayout;
  /** Compact title displayed above the horizontal optical tuning scale on /writing. */
  shortTitle?: LocalizedText;
  /** Topic category shown in the tuning card and article placard. */
  category?: LocalizedText;
  /** Optional place/context line in the article placard (e.g. "SAVE HMI"). */
  location?: LocalizedText;
  /** Optional book-preface sign-off lines (落款), rendered right-aligned beneath the closing prose. */
  signoff?: LocalizedText[];
  title: LocalizedText;
  description: LocalizedText;
  blocks: WritingBlock[];
  /** Single-language Markdown ({ body, language }) or localized Markdown ({ zh, en }). */
  markdown?: WritingMarkdown;
  cover?: ShowcaseCover;
  logo?: ShowcaseLogo;
  gallery?: ShowcaseGalleryImage[];
  galleryAspect?: ShowcaseGalleryAspect;
  chapters?: ShowcaseChapter[];
  references?: { en: string[]; zh: string[] };
};

export type DraftWritingArticle = {
  slug: string;
  status: 'draft';
  title: LocalizedText;
  description?: LocalizedText;
  // Draft content may be prepared locally, but it is excluded from routes and paging.
  publishedAt?: string;
  blocks?: WritingBlock[];
  references?: { en: string[]; zh: string[] };
};

export type WritingArticle = PublishedWritingArticle | DraftWritingArticle;

export const writingArticles: WritingArticle[] = [
  {
    slug: 'elements-without-structure',
    publishedAt: '2026-11-03',
    shortTitle: {
      zh: '有元素，没有结构',
      en: 'Elements Without Structure',
    },
    category: {
      zh: '系统分析',
      en: 'Systems Analysis',
    },
    location: {
      zh: 'SAVE HMI',
      en: 'SAVE HMI',
    },
    signoff: [
      { zh: '2026年11月3日', en: '3 November 2026' },
      { zh: '于 SAVE HMI', en: 'At SAVE HMI' },
    ],
    title: {
      zh: '有元素，没有结构：装备制造业人机界面困境的系统性分析',
      en: 'Elements Without Structure: A Systemic Analysis of HMI in Equipment Manufacturing',
    },
    description: {
      zh: '从 300 多家 OEM 的项目经验出发，梳理装备制造业 HMI 的界面现象、生产方式、经济约束与产业结构。',
      en: 'Drawn from projects with over 300 OEMs, a systemic analysis of HMI challenges in equipment manufacturing—from interface symptoms and production workflows to economic constraints and industry structure.',
    },
    blocks: [],
    markdown: {
      zh: elementsWithoutStructureZh,
      en: elementsWithoutStructureEn,
    },
  },
];

export const publishedWritingArticles = writingArticles.filter(
  (article): article is PublishedWritingArticle => article.status !== 'draft',
);

export function getWritingArticle(slug: string) {
  return publishedWritingArticles.find((article) => article.slug === slug);
}

export function getWritingMarkdown(
  article: PublishedWritingArticle,
  language: HomeLanguage,
): { body: string | null; fixedLanguage?: HomeLanguage } {
  if (!article.markdown) return { body: null };
  if ('body' in article.markdown) {
    return {
      body: article.markdown.body,
      fixedLanguage: article.markdown.language,
    };
  }
  return { body: article.markdown[language] };
}

export function estimateReadingMinutes(markdown: string | null): number {
  if (!markdown) return 1;
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#>*_\-|[\]()]/g, ' ');
  const cjkChars = (plain.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = plain
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(cjkChars / 400 + latinWords / 220));
}
