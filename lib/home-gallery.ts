import { getProject } from './projects';
import type { LocalizedText } from './writing';

export type HeroSlide = {
  slug: string;
  indexLabel: string;
  year: string;
  href: string;
  image: string;
  objectPosition: string;
  alt: LocalizedText;
  category: LocalizedText;
  name: LocalizedText;
  projectTitle: LocalizedText;
  tagline: LocalizedText;
};

function resolveProjectTitle(slug: string, fallback: LocalizedText) {
  return getProject(slug)?.title ?? fallback;
}

function resolveProjectYear(slug: string, fallback: string) {
  const project = getProject(slug);
  if (project && 'publishedAt' in project && project.publishedAt) {
    return project.publishedAt.slice(0, 4);
  }
  return fallback;
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    slug: 'filtra',
    indexLabel: '01',
    year: resolveProjectYear('filtra', '2026'),
    href: '/work/filtra',
    image: '/media/home/hero-filtra.jpg',
    objectPosition: '50% 52%',
    alt: {
      zh: '纯净亮灰无影棚中静置的一对精工颗粒物防尘滤盒，珠光白外壳配太空灰金属卡口底座、博朗式同心微孔进气格栅、内部折叠滤纸与一条极细橙色密封腰线',
      en: 'A pair of precision-engineered particulate respirator filter cartridges resting in a seamless cool-pearl light-gray cyclorama studio, with matte white shells, anodized gray bayonet mounts, concentric micro-perforated intake grilles, pleated HEPA cores, and a hairline signal-orange gasket',
    },
    category: {
      zh: '软硬协同系统',
      en: 'Lifecycle System',
    },
    name: {
      zh: '滤盾',
      en: 'Filtra',
    },
    projectTitle: resolveProjectTitle('filtra', {
      zh: '滤盾 · 滤盒全生命周期系统',
      en: 'Filtra · Filter Lifecycle System',
    }),
    tagline: {
      zh: '守护每一次呼吸，回到光里。',
      en: 'Guarding every breath, back into the light.',
    },
  },
  {
    slug: 'renbo-oil-mist',
    indexLabel: '02',
    year: resolveProjectYear('renbo-oil-mist', '2026'),
    href: '/work/renbo-oil-mist',
    image: '/media/home/hero-renbo.jpg',
    objectPosition: '50% 50%',
    alt: {
      zh: '黑曜底高密度生成艺术流体丝线：左侧深蓝回旋涡流间点缀闪烁琥珀金砂微粒，向右舒展为澄亮流动的钴蓝与冰青波纹',
      en: 'A dense algorithmic curl-noise flow field on velvety obsidian black, with metallic amber-gold micro-particles swirling in left-hand eddies and clearing into luminous cobalt and cyan wave streamlines to the right',
    },
    category: {
      zh: '工业触控 HMI',
      en: 'Industrial HMI',
    },
    name: {
      zh: '仁博油雾过滤',
      en: 'Renbo Filtration',
    },
    projectTitle: resolveProjectTitle('renbo-oil-mist', {
      zh: '仁博智能油雾过滤',
      en: 'Renbo Oil Mist Filtration',
    }),
    tagline: {
      zh: '让车间的空气，重新清澈。',
      en: 'Letting the workshop air breathe clear again.',
    },
  },
  {
    slug: 'schneider-electric',
    indexLabel: '03',
    year: resolveProjectYear('schneider-electric', '2025'),
    href: '/work/schneider-electric',
    image: '/media/home/hero-schneider.jpg',
    objectPosition: '50% 50%',
    alt: {
      zh: '数字艺术风格派平面光屏构成：利落纯黑正交线切分高饱和翠绿、亮绿、炽烈朱红、太阳黄、纯白与正中深黑矩形',
      en: 'A luminous digital De Stijl orthogonal light-panel composition dividing electric emerald green, bright green, blazing vermilion red, solar yellow, crisp white, and a central obsidian-black rectangle',
    },
    category: {
      zh: '多分辨率系统',
      en: 'HMI Design System',
    },
    name: {
      zh: '施耐德电气',
      en: 'Schneider Electric',
    },
    projectTitle: resolveProjectTitle('schneider-electric', {
      zh: '施耐德',
      en: 'Schneider Electric',
    }),
    tagline: {
      zh: '为复杂现场，建立同一套秩序。',
      en: 'One shared order for complex field screens.',
    },
  },
  {
    slug: 'camerich-interaction',
    indexLabel: '04',
    year: resolveProjectYear('camerich-interaction', '2023'),
    href: '/work/camerich-interaction',
    image: '/media/home/hero-interaction.jpg',
    objectPosition: '50% 54%',
    alt: {
      zh: '素白墙面切出修长水平窗洞借景蓝调院落，窗下摆放极简白色沙发、深绿大理石茶几与一枝绿叶',
      en: 'A matte white architectural wall with a long horizontal window framing a cool-lit courtyard above a minimalist white sofa and stone side table',
    },
    category: {
      zh: '展陈空间',
      en: 'Exhibition Space',
    },
    name: {
      zh: '“合”之内外',
      en: 'Interaction',
    },
    projectTitle: resolveProjectTitle('camerich-interaction', {
      zh: '“合”之内外 · 锐驰白盒子展厅',
      en: 'Interaction · CAMERICH Pavilion',
    }),
    tagline: {
      zh: '打破内外边界，与自然共生。',
      en: 'Dissolving boundaries into natural coexistence.',
    },
  },
  {
    slug: 'camerich-bamboo-field',
    indexLabel: '05',
    year: resolveProjectYear('camerich-bamboo-field', '2022'),
    href: '/work/camerich-bamboo-field',
    image: '/media/home/hero-bamboo.jpg',
    objectPosition: '50% 52%',
    alt: {
      zh: '碎石地面之上由数万根竹竿构筑的暖光立体竹林矩阵，中央深黑色廊桥通向空间内部',
      en: 'An illuminated architectural bamboo grid pavilion resting on crushed gravel with a central dark bridge leading inside',
    },
    category: {
      zh: '可持续建构',
      en: 'Sustainable Tectonics',
    },
    name: {
      zh: '结构的维度',
      en: 'The Structural Field',
    },
    projectTitle: resolveProjectTitle('camerich-bamboo-field', {
      zh: '结构的维度 · 竹林空间',
      en: 'The Structural Field · Bamboo Pavilion',
    }),
    tagline: {
      zh: '以三万九千根竹，造一座静谧圣所。',
      en: 'Thirty-nine thousand bamboo poles woven into a quiet sanctuary.',
    },
  },
];

export function getHeroSlide(slug: string) {
  return HERO_SLIDES.find((slide) => slide.slug === slug);
}

export function getNextHeroSlide(slug: string) {
  const index = HERO_SLIDES.findIndex((slide) => slide.slug === slug);
  if (index === -1) return HERO_SLIDES[0];
  return HERO_SLIDES[(index + 1) % HERO_SLIDES.length];
}
