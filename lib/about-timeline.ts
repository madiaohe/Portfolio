import type { LocalizedText } from './writing';

export type AboutMilestoneLink = {
  label: LocalizedText;
  href: string;
  external?: boolean;
};

export type AboutMilestone = {
  id: string;
  year: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  imagePosition?: string;
  paragraphs: LocalizedText[];
  links?: AboutMilestoneLink[];
  showContacts?: boolean;
};

/**
 * Extensible milestone list for the /about dual-state 12-station Radial Timeline.
 * Appending a new entry automatically fills the next station around the 360° ring.
 */
export const ABOUT_MILESTONES: readonly AboutMilestone[] = [
  {
    id: 'intro',
    year: '2000',
    title: {
      zh: 'XUXIANYU',
      en: 'XUXIANYU',
    },
    subtitle: {
      zh: '徐现雨 · 产品与交互设计师',
      en: 'Xu Xianyu · Product & Interaction Designer',
    },
    image: '/media/xu-xianyu-portrait.jpg',
    imageAlt: {
      zh: '徐现雨黑白职业肖像，桌前摆放着建筑模型与手绘草图',
      en: 'Black-and-white studio portrait of Xu Xianyu seated by sketches and an architectural model',
    },
    imagePosition: '50% 50%',
    paragraphs: [
      {
        zh: '我是一名设计师，习惯先把复杂的事理顺，让工具既好用，也耐看。本科毕业于中南民族大学视觉传达设计，早期在建筑与家具空间里训练出克制的视觉品味，后来一头扎进装备制造业的工业触摸屏与软硬协同系统。',
        en: 'I’m a product and interaction designer focused on untangling complexity—making tools clear to use and quiet to look at. Trained in visual communication, I built a restrained visual sensibility through architectural and furniture exhibitions before focusing on industrial HMI and hardware-software systems.',
      },
      {
        zh: '相比停留在静态设计稿，我更习惯用可运行代码原型提前验证状态流转与现场护栏——回到物理本质做减法，让每一次真实操作都少一点摩擦。',
        en: 'Rather than stopping at static mockups, I rely on working code prototypes to test state machines and field guardrails early—simplifying from first principles so every real-world interaction carries less friction.',
      },
    ],
    showContacts: true,
  },
  {
    id: 'camerich',
    year: '2022',
    title: {
      zh: 'CAMERICH',
      en: 'CAMERICH',
    },
    subtitle: {
      zh: '视觉设计管培生 · 北京（2022.03 — 2023.09）',
      en: 'Visual Design Management Trainee · Beijing (2022.03 — 2023.09)',
    },
    image: '/media/camerich-link-preview.jpg',
    imageAlt: {
      zh: '北京锐驰园区建筑改造与庭院实景',
      en: 'CAMERICH Beijing campus architectural renovation',
    },
    imagePosition: '50% 50%',
    paragraphs: [
      {
        zh: '以管培生身份加入中国原创家具品牌 CAMERICH 锐驰，参与品牌视觉、展览陈列与产品影像工作。先后深度参与普利兹克奖得主阿尔瓦罗·西扎合作的「西扎椅（BAIANA）」、如恩设计胡如珊主创的第 50 届上海 CIFF「结构的维度」竹林空间，以及标准营造张轲主持的锐驰园区改造「枯树开花」。',
        en: 'Joined original furniture brand CAMERICH in Beijing across brand visuals, exhibition design, and product photography—contributing to collaborations with Pritzker laureate Álvaro Siza (BAIANA chair), Neri&Hu’s Rossana Hu (The Structural Field bamboo pavilion at CIFF Shanghai), and Standardarchitecture’s Zhang Ke (campus renovation).',
      },
      {
        zh: '这段与建筑师近距离协作的经历构成了我职业早期最重要的视觉训练：学会用克制的比例、材质与光线组织秩序，也逐渐确立了对真实空间体验细节的敏感度。',
        en: 'Collaborating closely with architects formed my earliest design discipline—teaching restraint in proportion, materiality, and light, and sharpening how I read real physical experiences.',
      },
    ],
    links: [
      {
        label: { zh: '结构的维度 · 竹林空间', en: 'The Structural Field' },
        href: '/work/camerich-bamboo-field',
      },
      {
        label: { zh: '“合”之内外 · 白盒子展厅', en: 'Interaction · Pavilion' },
        href: '/work/camerich-interaction',
      },
    ],
  },
  {
    id: 'save-hmi',
    year: '2025',
    title: {
      zh: 'SAVE HMI',
      en: 'SAVE HMI',
    },
    subtitle: {
      zh: 'HMI 与工业系统设计师 · 合肥（2025.03 — 至今）',
      en: 'HMI & Industrial Systems Designer · Hefei (2025.03 — Present)',
    },
    image: '/media/save-hmi-link-preview.jpg',
    imageAlt: {
      zh: '车间现场工程师操作工业触摸屏界面',
      en: 'Field engineer operating an industrial HMI touchscreen on the shop floor',
    },
    imagePosition: '50% 42%',
    paragraphs: [
      {
        zh: '在英特费斯（SAVE HMI）独立负责装备制造业人机界面与工业系统设计，面向真实车间与矿山现场梳理设备状态、生产参数与异常处理流程。代表项目涵盖施耐德多分辨率 HMI 配置系统、煤矿呼吸防护系统（滤盾）与仁博智能油雾过滤终端。',
        en: 'Leading industrial HMI and equipment software design at SAVE HMI in Hefei—structuring machine states, production parameters, and fault recovery for live factory and mining floors across Schneider Electric multi-resolution HMI, Filtra’s mine respiratory protection system, and Renbo oil-mist controls.',
      },
      {
        zh: '工作重心从界面视觉延伸到领域建模、状态机与软硬协同验证：借助 Figma 与可运行前端原型提前推演极端工况和防错护栏，并配合研发在实机上反复打磨响应流畅度。',
        en: 'My craft expanded from visual UI into domain modeling, state machines, and hardware-software validation—using Figma alongside live code prototypes to test edge cases early and refine runtime smoothness directly on equipment.',
      },
    ],
    links: [
      {
        label: { zh: '多分辨率 HMI 配置系统', en: 'Multi-Resolution HMI' },
        href: '/work/schneider-electric',
      },
      {
        label: {
          zh: '煤矿呼吸防护系统',
          en: 'Mine Respiratory Protection System',
        },
        href: '/work/filtra',
      },
    ],
  },
];

export const ABOUT_CONTACTS = [
  {
    key: 'github' as const,
    label: { zh: 'GitHub', en: 'GitHub' },
    value: 'MaDiaohe',
  },
  {
    key: 'rednote' as const,
    label: { zh: '小红书', en: 'RedNote' },
    value: '9493694295',
  },
  {
    key: 'email' as const,
    label: { zh: '邮箱', en: 'Email' },
    value: '572987849@qq.com',
  },
] as const;
