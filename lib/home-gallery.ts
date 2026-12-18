import { getProject } from './projects';
import { writingArticles, type LocalizedText } from './writing';

export type HeroSlide = {
  slug: string;
  indexLabel: string;
  href: string;
  image: string;
  objectPosition: string;
  alt: LocalizedText;
  projectTitle: LocalizedText;
  shortLabel: LocalizedText;
  tagline: LocalizedText;
};

function resolveProjectTitle(slug: string, fallback: LocalizedText) {
  return getProject(slug)?.title ?? fallback;
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    slug: 'filtra',
    indexLabel: '01',
    href: '/work/filtra',
    image: '/media/home/hero-filtra.jpg',
    objectPosition: '62% 50%',
    alt: {
      zh: '幽暗清水混凝土廊道中，一名身着深色工装的工人推开晨光微雾中的高门',
      en: 'A worker in plain dark workwear stepping from a dim raw concrete threshold toward a doorway of pale morning daylight',
    },
    projectTitle: resolveProjectTitle('filtra', {
      zh: '滤盾 · 滤盒全生命周期系统',
      en: 'Filtra · Filter Lifecycle System',
    }),
    shortLabel: { zh: '滤盾', en: 'Filtra' },
    tagline: {
      zh: '守护每一次呼吸，回到光里。',
      en: 'Guarding every breath, back into the light.',
    },
  },
  {
    slug: 'renbo-oil-mist',
    indexLabel: '02',
    href: '/work/renbo-oil-mist',
    image: '/media/home/hero-renbo.jpg',
    objectPosition: '60% 50%',
    alt: {
      zh: '安静洁净的混凝土精密车间内，清晨日光穿过高窗照亮空气中将散未散的薄雾',
      en: 'Morning daylight pouring through horizontal clerestory windows across a serene concrete workshop filled with clearing mist',
    },
    projectTitle: resolveProjectTitle('renbo-oil-mist', {
      zh: '仁博智能油雾过滤',
      en: 'Renbo Oil Mist Filtration',
    }),
    shortLabel: { zh: '仁博', en: 'Renbo' },
    tagline: {
      zh: '让车间的空气，重新清澈。',
      en: 'Letting the workshop air breathe clear again.',
    },
  },
  {
    slug: 'schneider-electric',
    indexLabel: '03',
    href: '/work/schneider-electric',
    image: '/media/home/hero-schneider.jpg',
    objectPosition: '64% 50%',
    alt: {
      zh: '柔和斜光照耀在哑光深灰金属与磨砂玻璃模数面板上，一只手轻触玻璃边缘',
      en: 'Angled daylight across a modular grid of matte dark anodized metal and frosted glass slabs touched gently by a human hand',
    },
    projectTitle: resolveProjectTitle('schneider-electric', {
      zh: '施耐德',
      en: 'Schneider Electric',
    }),
    shortLabel: { zh: '施耐德', en: 'Schneider' },
    tagline: {
      zh: '为复杂现场，建立同一套秩序。',
      en: 'One shared order for complex field screens.',
    },
  },
];

export type HomeWritingEntry = {
  id: string;
  status: 'published' | 'draft' | 'placeholder';
  date: string;
  dateTime?: string;
  href?: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  image?: string;
  imageAlt?: LocalizedText;
  placeholderLabel?: string;
};

const elementsArticle = writingArticles.find(
  (article) => article.slug === 'elements-without-structure',
);
const chaosDraft = writingArticles.find(
  (article) => article.slug === 'the-chaos-of-manufacturing-hmi',
);

// NOTE: `status: 'placeholder'` rows are strictly for local pacing review on
// the `feat/home-gallery` branch. Replace with real entries or remove before
// merging to `main`.
export const HOME_WRITING_ENTRIES: readonly HomeWritingEntry[] = [
  {
    id: 'elements-without-structure',
    status: 'published',
    date: '2026.11',
    dateTime: elementsArticle?.publishedAt ?? '2026-11-03',
    href: '/writing/elements-without-structure',
    title: elementsArticle?.title ?? {
      zh: '有元素，没有结构：装备制造业人机界面困境的系统性分析',
      en: 'Elements Without Structure: A Systemic Analysis of HMI in Equipment Manufacturing',
    },
    excerpt: elementsArticle?.description ?? {
      zh: '从 300 多家 OEM 的项目经验出发，梳理装备制造业 HMI 的界面现象、生产方式、经济约束与产业结构。',
      en: 'Drawn from projects with over 300 OEMs, a systemic analysis of HMI challenges in equipment manufacturing.',
    },
    image: '/media/home/writing-elements.jpg',
    imageAlt: {
      zh: '浅灰混凝土台面上，哑光黑与拉丝金属几何方块由左侧散落过渡为右侧有序网格',
      en: 'Matte dark basalt and brushed pewter blocks on pale concrete transitioning from scattered on the left to an ordered grid on the right',
    },
  },
  {
    id: 'the-chaos-of-manufacturing-hmi',
    status: 'draft',
    date: '2026.09',
    dateTime: chaosDraft?.publishedAt ?? '2026-09-19',
    title: chaosDraft?.title ?? {
      zh: '制造业 HMI 的混乱',
      en: 'The Chaos of Manufacturing HMI',
    },
    excerpt: chaosDraft?.description ?? {
      zh: '走进车间，每块屏幕都在各自为政。这份混乱来自视觉、信息架构，以及一个缺失的行业标准。',
      en: 'Walk into a workshop and every screen is doing its own thing.',
    },
    placeholderLabel: 'DRAFT · 02',
  },
  {
    id: 'placeholder-03',
    status: 'placeholder',
    date: '2026.07',
    title: {
      zh: '从物理旋钮到玻璃：工业界面的触觉秩序',
      en: 'From Rotary Dials to Glass: Tactile Order in Industry',
    },
    excerpt: {
      zh: '本地版面预览占位条目，用于评估四行编排节奏与图文留白比例，正式上线前将替换为真实文章。',
      en: 'Local layout preview placeholder to evaluate four-row pacing and whitespace; remove or replace before publishing.',
    },
    placeholderLabel: 'PLACEHOLDER · 03',
  },
  {
    id: 'placeholder-04',
    status: 'placeholder',
    date: '2026.05',
    title: {
      zh: '克制的色彩：为什么控制室不需要十种警报红',
      en: 'Restrained Color: Why Control Rooms Need Fewer Alarms',
    },
    excerpt: {
      zh: '本地版面预览占位条目，用于观察文章区底部与滑动显现页脚之间的衔接观感。',
      en: 'Local layout preview placeholder to evaluate the transition into the curtain-reveal footer.',
    },
    placeholderLabel: 'PLACEHOLDER · 04',
  },
];
