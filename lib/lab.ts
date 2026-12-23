import type { LocalizedText } from './writing';

/**
 * Lab specimens: small self-contained interactive pieces served as static
 * files from `public/lab/<slug>/index.html` (each loads `public/lab/lab-bridge.js`).
 */
export type LabSpecimen = {
  slug: string;
  /** Catalogue number shown on the specimen label, e.g. "01". */
  number: string;
  title: LocalizedText;
  /** Optional series tag, e.g. 二十四节气 21/24. */
  series?: LocalizedText;
  medium: string;
  /** Static entry served from /public. */
  src: string;
  /** Plate colour shown while the specimen is out of focus or loading. */
  plate: string;
  /** One-line interaction hint for the label. */
  hint: LocalizedText;
};

export const LAB_SPECIMENS: readonly LabSpecimen[] = [
  {
    slug: 'daxue',
    number: '01',
    title: { zh: '大雪', en: 'Major Snow' },
    series: { zh: '二十四节气 · 21/24', en: 'Solar Terms · 21/24' },
    medium: 'WebGL · Three.js',
    src: '/lab/daxue/index.html',
    plate: '#000000',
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
    plate: '#0d1117',
    hint: {
      zh: '拂过冰封的文字，让春天生长',
      en: 'Sweep across the frozen glyphs to let spring grow',
    },
  },
];
