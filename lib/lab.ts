import type { LocalizedText } from './writing';

/**
 * Lab specimens: small self-contained interactive pieces served as static
 * files from `public/lab/<slug>/index.html` (each loads `public/lab/lab-bridge.js`).
 */
export type LabSpecimen = {
  slug: string;
  /** Catalogue number shown on the vernier rail and specimen sheet, e.g. "01". */
  number: string;
  title: LocalizedText;
  /** Optional series tag, e.g. 二十四节气 · 21/24. */
  series?: LocalizedText;
  medium: string;
  /** Static entry served from /public. */
  src: string;
  /** Static 16:10 archival still shown on the /lab index (no autoplay). */
  poster: string;
  /** Plate colour shown while loading or behind the still. */
  plate: string;
  /** Concise experiment note displayed on the bench ledger. */
  summary: LocalizedText;
  /** One-line interaction hint for the bench spec and live runner placard. */
  hint: LocalizedText;
  /** Whether the specimen exposes `window.__labReset()` via lab-bridge.js. */
  resettable?: boolean;
};

export const LAB_SPECIMENS: readonly LabSpecimen[] = [
  {
    slug: 'daxue',
    number: '01',
    title: { zh: '大雪', en: 'Major Snow' },
    series: { zh: '二十四节气 · 21/24', en: 'Solar Terms · 21/24' },
    medium: 'WebGL · Three.js',
    src: '/lab/daxue/index.html',
    poster: '/lab/daxue/poster.png',
    plate: '#000000',
    summary: {
      zh: '一万五千粒雪点在三维空间中缓缓沉降与旋转，指针在各粒子的真实深度平面施加排斥场，观察粒子群被扰动后重新归于寂静的过程。',
      en: 'Fifteen thousand snow particles drift and slowly rotate in 3D space, displaced in world-space depth by a radial pointer field before settling back into quiet fall.',
    },
    hint: {
      zh: '移动指针，扰动风雪',
      en: 'Move the pointer to stir the snow',
    },
  },
  {
    slug: 'frost-and-spring',
    number: '02',
    title: { zh: '数字冰封与春日诗篇', en: 'Digital Frost, Spring Verse' },
    medium: 'Canvas 2D',
    src: '/lab/frost-and-spring/index.html',
    poster: '/lab/frost-and-spring/poster.png',
    plate: '#0d1117',
    summary: {
      zh: '以冬日意象的汉字网格铺满暗色画布；指针拂过处字块融化为下落粒子，触底生根生长出蜿蜒藤蔓与花朵，天色随融化进度从寒夜渐变为春光。',
      en: 'A grid of winter glyphs blankets a dark canvas; sweeping the pointer melts characters into falling droplets that take root along the base, growing vines and blossoms as the sky warms.',
    },
    hint: {
      zh: '拂过冰封的文字，让春天生长',
      en: 'Sweep across the frozen glyphs to let spring grow',
    },
    resettable: true,
  },
];

export function getLabSpecimenBySlug(slug: string): LabSpecimen | undefined {
  return LAB_SPECIMENS.find((item) => item.slug === slug);
}
