import type {
  DetailLayout,
  LocalizedText,
  ProjectEditorialMeta,
  ShowcaseChapter,
  ShowcaseCover,
  ShowcaseFact,
  ShowcaseGalleryAspect,
  ShowcaseGalleryImage,
  ShowcaseLogo,
  WritingBlock,
  WritingMarkdown,
} from './writing';
import filtraNotesZh from '../content/projects/filtra.md?raw';
import filtraNotesEn from '../content/projects/filtra.en.md?raw';

export type ProjectPrototypeResolution = {
  value: string;
  label: string;
  width: number;
  height: number;
};

export type ProjectPrototypeTerminal = {
  value: string;
  label: LocalizedText;
};

export type ProjectPrototypeControls = {
  /** Optional terminal / view switcher (e.g. multi-device prototypes). */
  terminals?: ProjectPrototypeTerminal[];
  /** The first scene is also the initial scene unless `autoStartScenario` is false. */
  scenarios?: {
    value: string;
    label: LocalizedText;
    description?: LocalizedText;
  }[];
  /** Set false when scenarios should only start after an explicit user click. */
  autoStartScenario?: boolean;
  /** 'reload' (default) remounts the iframe; 'message' sends a reset command in place. */
  resetMode?: 'reload' | 'message';
  /** The first resolution is also the initial resolution after loading or restarting. */
  resolutions?: ProjectPrototypeResolution[];
  /** Public demo credentials only. Never put real credentials in project data. */
  credentials?: { label: LocalizedText; value: string }[];
};

export type ProjectPrototype = {
  src: string;
  width: number;
  height: number;
  /** Real 16:9 interface still shown on the project narrative entry plate. */
  previewImage?: string;
  /** Quiet one-line interaction hint rendered beneath the prototype plate. */
  hint?: LocalizedText;
  allow?: string;
  controls?: ProjectPrototypeControls | false;
};

export type PublishedProject = {
  slug: string;
  publishedAt: string;
  status?: 'published';
  // 'article' (default) uses DetailPage; 'showcase' uses the image-led
  // ShowcasePage. Swap this field to switch templates without moving data.
  layout?: DetailLayout;
  prototype?: ProjectPrototype;
  title: LocalizedText;
  description?: LocalizedText;
  blocks: WritingBlock[];
  cover?: ShowcaseCover;
  logo?: ShowcaseLogo;
  gallery?: ShowcaseGalleryImage[];
  galleryAspect?: ShowcaseGalleryAspect;
  facts?: ShowcaseFact[];
  chapters?: ShowcaseChapter[];
  /** Optional editorial sheet opening spread metadata (used when layout === 'editorial'). */
  editorial?: ProjectEditorialMeta;
  /** Optional Markdown body reusing ShowcasePage's Markdown rendering and h2 TOC. */
  markdown?: WritingMarkdown;
  references?: { en: string[]; zh: string[] };
};

export type DraftProject = {
  slug: string;
  status: 'draft';
  layout?: DetailLayout;
  prototype?: ProjectPrototype;
  title: LocalizedText;
  description?: LocalizedText;
  // Draft content may be prepared locally, but it is excluded from routes and paging.
  publishedAt?: string;
  blocks?: WritingBlock[];
  cover?: ShowcaseCover;
  logo?: ShowcaseLogo;
  gallery?: ShowcaseGalleryImage[];
  galleryAspect?: ShowcaseGalleryAspect;
  facts?: ShowcaseFact[];
  chapters?: ShowcaseChapter[];
  editorial?: ProjectEditorialMeta;
  markdown?: WritingMarkdown;
  references?: { en: string[]; zh: string[] };
};

export type ExternalProject = {
  href: string;
  publishedAt: string;
  status: 'external';
  title: LocalizedText;
  description?: LocalizedText;
};

export type Project = PublishedProject | DraftProject | ExternalProject;

type ShowcaseFactsOverride = {
  /** Override Date, or set to null to omit the default row. */
  date?: ShowcaseFact['value'] | null;
  /** Override Role, or set to null to omit the default row. */
  role?: ShowcaseFact['value'] | null;
  /** Override Type, or set to null to omit the default row. */
  type?: ShowcaseFact['value'] | null;
  /** Add project-specific rows after the default rows. */
  extra?: ShowcaseFact[];
};

type ShowcaseProjectInput = Omit<PublishedProject, 'facts' | 'status'> & {
  status?: 'published' | 'draft';
  facts?: ShowcaseFactsOverride;
};

const SHOWCASE_FACT_DEFAULTS = {
  role: [
    { zh: 'UI 设计师', en: 'UI Designer' },
    { zh: 'UX 设计师', en: 'UX Designer' },
  ],
  type: [
    { zh: 'HMI', en: 'HMI' },
    { zh: '工业设计', en: 'Industrial design' },
    { zh: '交互设计', en: 'Interaction design' },
  ],
} satisfies {
  role: ShowcaseFact['value'];
  type: ShowcaseFact['value'];
};

function createShowcaseFacts(
  publishedAt: string,
  overrides: ShowcaseFactsOverride = {},
): ShowcaseFact[] {
  const rows: (ShowcaseFact | null)[] = [
    overrides.date === null
      ? null
      : {
          label: { zh: '时间', en: 'Date' },
          value: overrides.date ?? { zh: publishedAt, en: publishedAt },
        },
    overrides.role === null
      ? null
      : {
          label: { zh: '角色', en: 'Role' },
          value: overrides.role ?? SHOWCASE_FACT_DEFAULTS.role,
        },
    overrides.type === null
      ? null
      : {
          label: { zh: '类型', en: 'Type' },
          value: overrides.type ?? SHOWCASE_FACT_DEFAULTS.type,
        },
    ...(overrides.extra ?? []),
  ];

  return rows.filter(
    (row): row is ShowcaseFact => row !== null && row.value !== null,
  );
}

/**
 * New showcase projects get Date / Role / Type facts by default. The input's
 * `facts` only lists overrides, so a project can customise one row without
 * repeating the others. Pass `publishedAt` as the default display date or set
 * `facts.date` to a formatted label.
 */
function createShowcaseProject(
  project: ShowcaseProjectInput & { status: 'draft' },
): DraftProject;
function createShowcaseProject(
  project: ShowcaseProjectInput & { status?: 'published' },
): PublishedProject;
function createShowcaseProject(
  project: ShowcaseProjectInput,
): PublishedProject | DraftProject {
  const facts = createShowcaseFacts(project.publishedAt, project.facts);
  if (project.status === 'draft') {
    return {
      ...project,
      status: 'draft',
      facts,
    };
  }
  return {
    ...project,
    status: 'published',
    facts,
  };
}

export type InteractiveProjectInput = Omit<
  ShowcaseProjectInput,
  'blocks' | 'prototype' | 'chapters' | 'status'
> & {
  prototype: ProjectPrototype;
  chapters: ShowcaseChapter[];
};

/** Shared Demo / Notes template. All project-specific controls live in data. */
export function createInteractiveProject(
  project: InteractiveProjectInput,
): PublishedProject {
  const { src, width, height, controls } = project.prototype;
  if (
    !src.startsWith('/prototypes/') ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  )
    throw new Error(`Invalid prototype configuration for ${project.slug}`);
  const values =
    (controls || undefined)?.scenarios?.map((scene) => scene.value) ?? [];
  if (
    values.some((value) => !value.trim()) ||
    new Set(values).size !== values.length
  )
    throw new Error(
      `Scenario values must be non-empty and unique: ${project.slug}`,
    );
  const resolutions = (controls || undefined)?.resolutions ?? [];
  const resolutionValues = resolutions.map((item) => item.value);
  if (
    resolutionValues.some((value) => !value.trim()) ||
    new Set(resolutionValues).size !== resolutionValues.length ||
    resolutions.some(
      (item) =>
        !Number.isFinite(item.width) ||
        !Number.isFinite(item.height) ||
        item.width <= 0 ||
        item.height <= 0,
    )
  )
    throw new Error(
      `Resolution options must be valid and unique: ${project.slug}`,
    );
  return createShowcaseProject({
    ...project,
    layout: project.layout ?? 'showcase',
    blocks: [],
    facts: {
      type: [{ zh: '交互原型', en: 'Interactive prototype' }],
      ...project.facts,
    },
  });
}

function createProjectTemplateBlocks(): WritingBlock[] {
  return [
    {
      type: 'paragraph',
      text: {
        zh: '这里写项目的简介。项目详情页与文章共用同一套模板：左侧目录、统一标题、4:3 组件容器、底部参考文献与上一篇/下一篇翻页。',
        en: 'Write the project summary here. Project and article detail pages share one template: left directory, unified headings, 4:3 component blocks, references, and a previous/next pager.',
      },
    },
    {
      type: 'heading',
      id: 'overview',
      text: { zh: '概览', en: 'Overview' },
    },
    {
      type: 'paragraph',
      text: {
        zh: '这里写项目背景、目标与结果。',
        en: 'Write the background, goals, and outcomes here.',
      },
    },
    {
      type: 'statement',
      text: {
        zh: '一句话说清项目的核心价值。',
        en: 'One line about the project’s core value.',
      },
    },
    {
      type: 'heading',
      id: 'process',
      text: { zh: '过程', en: 'Process' },
    },
    {
      type: 'paragraph',
      text: {
        zh: '这里描述设计或开发过程。',
        en: 'Describe the design or development process.',
      },
    },
  ];
}

export const projects: Project[] = [
  createInteractiveProject({
    slug: 'filtra',
    publishedAt: '2026-12-16',
    title: {
      zh: '滤盾 · 滤盒全生命周期系统',
      en: 'Filtra · Filter Lifecycle System',
    },
    description: {
      zh: '面向煤矿呼吸防护的软硬协同全生命周期系统：从第一性原理与「白纸开矿」重构服务站、管理控制台、移动端与监控大屏四端闭环，并以可运行仿真原型验证核心状态机与护栏（专利申请公开号 CN122367044A）。',
      en: 'A ground-up hardware-software lifecycle system for mining respiratory protection—rebuilding kiosk, operations console, mobile, and wallboard workflows from first principles and Day-0 onboarding, validated in a live four-terminal prototype (patent application CN122367044A).',
    },
    prototype: {
      src: '/prototypes/filtra/index.html?embed=portfolio',
      width: 1920,
      height: 1080,
      previewImage: '/media/prototypes/filtra.png',
      allow: 'fullscreen; camera',
      controls: {
        autoStartScenario: false,
        resetMode: 'message',
      },
    },
    facts: {
      date: { zh: '2026 年 12 月', en: 'December 2026' },
      role: [
        { zh: '产品与交互设计', en: 'Product & Interaction Design' },
        { zh: '领域建模与原型', en: 'Domain Modeling & Prototyping' },
      ],
      type: [
        { zh: '复杂系统设计', en: 'Complex systems' },
        { zh: '工业 HMI', en: 'Industrial HMI' },
        { zh: '软硬协同', en: 'Hardware-software UX' },
        { zh: '交互原型', en: 'Interactive prototype' },
      ],
      extra: [
        {
          label: { zh: '交付范围', en: 'Scope' },
          value: [
            { zh: '四端可运行原型', en: '4-terminal live prototype' },
            { zh: '38 站端状态 · 17 剧本', en: '38 kiosk states · 17 scripts' },
          ],
        },
        {
          label: { zh: '专利公开', en: 'Patent' },
          value: [
            { zh: 'CN122367044A', en: 'CN122367044A' },
            { zh: '专利申请公开', en: 'Published application' },
          ],
        },
        {
          label: { zh: '当前阶段', en: 'Status' },
          value: [
            { zh: 'V1.0 仿真验证', en: 'V1.0 simulation' },
            { zh: '待硬件与现场试点', en: 'Pre-pilot' },
          ],
        },
      ],
    },
    chapters: [],
    markdown: {
      zh: filtraNotesZh,
      en: filtraNotesEn,
    },
  }),
  createInteractiveProject({
    slug: 'renbo-oil-mist',
    publishedAt: '2026-10-19',
    title: { zh: '仁博智能油雾过滤', en: 'Renbo Oil Mist Filtration' },
    description: {
      zh: '面向油雾过滤设备的 800 × 480 触屏交互原型，涵盖运行监测、启停控制、报警与分级参数设置。',
      en: 'An 800 × 480 touchscreen prototype for oil mist filtration, with monitoring, start/stop controls, alarms and role-based settings.',
    },
    prototype: {
      src: '/prototypes/renbo-oil-mist/index.html',
      width: 800,
      height: 480,
      previewImage: '/media/prototypes/renbo-oil-mist.png',
      controls: {
        resetMode: 'reload',
      },
    },
    facts: {
      type: [
        { zh: 'HMI', en: 'HMI' },
        { zh: '交互原型', en: 'Interactive prototype' },
      ],
    },
    chapters: [
      {
        id: 'overview',
        heading: { zh: '项目概览', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '将设备运行监测、启停、报警和参数设置组织在固定的 800 × 480 横屏中。主界面集中呈现入口压力、频率、各路压差与回液泵状态，让操作者从当前设备状态出发完成操作。',
              en: 'Monitoring, controls, alarms and settings share a fixed 800 × 480 landscape screen. The home view brings inlet pressure, frequency, differential-pressure channels and pump status together, so operations start from the current equipment state.',
            },
          },
        ],
      },
      {
        id: 'interaction',
        heading: { zh: '交互设计', en: 'Interaction design' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '底部启停按钮随设备状态切换操作。按下即可开始停机，启动需要确认。顶部报警摘要和底部导航都能进入报警页查看历史并复位。用户参数可直接编辑，高级参数需要输入演示密码。',
              en: 'The bottom control changes with the equipment state. Pressing Stop begins shutdown, and starting requires confirmation. The header summary and bottom navigation both open the alarm page for history and reset. User parameters are directly editable, and advanced settings require a demo password.',
            },
          },
        ],
      },
      {
        id: 'try-it',
        heading: { zh: '建议体验路径', en: 'Try it' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '原型打开时处于运行报警状态。点击顶部报警摘要可查看详情，也可以用底部按钮体验停机与确认启动。进入高级参数时使用演示密码 8888。原型支持中文、英文和日文。',
              en: 'The equipment opens in a running alarm state. Select the alarm summary to see details, or use the bottom control to try stopping and confirming a restart. Use the demo password 8888 to open advanced settings. The HMI supports Chinese, English and Japanese.',
            },
          },
        ],
      },
      {
        id: 'scope',
        heading: { zh: '演示范围', en: 'Demo scope' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '本作品展示前端交互与模拟状态，未连接真实设备或生产服务。演示身份不代表真实权限认证，读数与场景不用于推断设备实际联锁。刷新页面会回到初始报警场景。',
              en: 'This frontend prototype uses simulated states and is not connected to equipment or production services. Demo roles are not production authentication, and readings do not establish real equipment interlocks. Reloading the page restores the initial alarm state.',
            },
          },
        ],
      },
    ],
  }),
  {
    slug: 'smart-indoor-climate',
    status: 'draft',
    publishedAt: '2026-07-14',
    title: {
      zh: '室内环境智能调控系统',
      en: 'Smart Climate Control',
    },
    description: {
      zh: '室内环境智能调控系统项目。',
      en: 'A smart control system for indoor environments.',
    },
    blocks: createProjectTemplateBlocks(),
  },
  createShowcaseProject({
    slug: 'shaanxibeiren-hmi',
    status: 'draft',
    publishedAt: '2026-01-15',
    layout: 'showcase',
    logo: {
      src: '/media/shaanxibeiren-hmi/logo.png',
      alt: 'Shaanxibeiren logo',
    },
    title: { zh: '陕西北人 HMI', en: 'Shaanxibeiren HMI' },
    description: {
      zh: '陕西北人人机界面设计项目。',
      en: 'An HMI design project for Shaanxibeiren.',
    },
    blocks: createProjectTemplateBlocks(),
    galleryAspect: '1366 / 768',
    gallery: [
      {
        src: '/media/shaanxibeiren-hmi/01-overview.png',
        alt: 'Shaanxibeiren HMI overview',
      },
      {
        src: '/media/shaanxibeiren-hmi/02-overview-speed-settings.png',
        alt: 'Shaanxibeiren HMI overview speed settings',
      },
      {
        src: '/media/shaanxibeiren-hmi/03-production-preparation-parameters-a.png',
        alt: 'Shaanxibeiren HMI production preparation parameters A',
      },
      {
        src: '/media/shaanxibeiren-hmi/04-production-preparation-parameters-b.png',
        alt: 'Shaanxibeiren HMI production preparation parameters B',
      },
      {
        src: '/media/shaanxibeiren-hmi/05-production-preparation-recipe-parameters.png',
        alt: 'Shaanxibeiren HMI production preparation recipe parameters',
      },
      {
        src: '/media/shaanxibeiren-hmi/06-tension-settings-working-status.png',
        alt: 'Shaanxibeiren HMI tension settings working status',
      },
      {
        src: '/media/shaanxibeiren-hmi/07-tension-settings-parameter-b-tension-taper.png',
        alt: 'Shaanxibeiren HMI tension settings parameter B tension taper',
      },
      {
        src: '/media/shaanxibeiren-hmi/08-alarm-monitoring-current-alarms.png',
        alt: 'Shaanxibeiren HMI alarm monitoring current alarms',
      },
      {
        src: '/media/shaanxibeiren-hmi/09-system-management-date-time.png',
        alt: 'Shaanxibeiren HMI system management date and time',
      },
      {
        src: '/media/shaanxibeiren-hmi/10-system-management-user-management.png',
        alt: 'Shaanxibeiren HMI system management user management',
      },
    ],
    chapters: [
      {
        id: 'overview',
        heading: { zh: '概览', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '这个项目聚焦陕西北人复合生产线的操作界面：总览页把涂胶、放卷、收卷与复合单元映射到设备结构上，并在对应位置直接呈现当前张力、设定张力、当前卷径等关键参数。顶部集中显示运行状态、当前配方、线速度、报警与用户信息，让操作者在进入生产前先掌握全线状态。',
              en: 'This project focuses on the operating interface for the Shaanxibeiren laminating production line. The overview maps coating, unwinding, rewinding, and laminating units onto the equipment structure and shows key values—current tension, set tension, and roll diameter—directly beside them. The top bar centralises run status, active recipe, line speed, alarms, and user information so operators can grasp the full line before production.',
            },
          },
        ],
      },
      {
        id: 'gallery',
        heading: { zh: '滚动浏览', en: 'Gallery' },
        hideHeading: true,
        blocks: [{ type: 'gallery' }],
      },
      {
        id: 'goals',
        heading: { zh: '设计目标', en: 'Design goals' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '把分散在菜单中的生产准备、张力设定、报警处理与系统管理组织成清晰的操作路径：总览提供全线状态，子页面收纳高级参数，异常与维护信息保持可追踪。目标是降低学习成本，让操作者在不离开当前上下文的情况下完成检查、调整与确认。',
              en: 'Organise production preparation, tension settings, alarm handling, and system management into a clear operating path: the overview shows the whole line, sub-pages hold advanced parameters, and maintenance information stays traceable. The goal is to reduce learning cost and let operators inspect, adjust, and confirm without losing their current context.',
            },
          },
        ],
      },
      {
        id: 'capabilities',
        heading: { zh: '核心能力', en: 'Key capabilities' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '· 全线总览：设备示意图直接关联涂胶、放卷、收卷与复合单元，核心张力与卷径就近显示；\n· 生产准备：参数 A/B、配方参数分区管理，涂胶速度比率、摆辊位置与工艺参数集中维护；\n· 张力设定：工作状态与张力锥度曲线结合，支持卷径、报警、计长和清零等操作；\n· 报警监控：当前报警、历史报警、电机与 IO 状态分层呈现，报警故障号与伺服确认路径明确。',
              en: '· Full-line overview: equipment diagrams link coating, unwinding, rewinding, and laminating units, with tension and roll diameter shown close to each unit;\n· Production preparation: parameters A/B and recipes are managed in sections, centralising coating speed ratios, swing-roll positions, and process values;\n· Tension settings: working status and tension-taper curves support roll diameter, alarms, length counters, and resets;\n· Alarm monitoring: current alarms, historical alarms, motor status, and IO states are layered, with clear paths to alarm codes and servo confirmation.',
            },
          },
        ],
      },
      {
        id: 'innovation',
        heading: { zh: '设计语言与创新', en: 'Design language & innovation' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '界面使用浅色工业视觉，以蓝色作为主操作色，用状态色点标记关键单元；核心参数采用大号数值增强可读性，开关、分段按钮与弹窗让操作状态更明确。创新点在于「设备结构 + 参数面板」的双向组织：操作者既能从真实设备结构理解参数位置，也能从功能菜单进入详细设置，减少在总览、准备与维护之间的跳转成本。',
              en: 'The interface uses a light industrial visual language with blue as the primary action colour and status dots marking key units. Large numeric values improve legibility, while toggles, segmented controls, and dialogs make states explicit. The key idea is a two-way structure of “equipment diagram + parameter panels”: operators can understand values from the physical machine layout or enter detailed settings from functional menus, reducing jumps between overview, preparation, and maintenance.',
            },
          },
        ],
      },
    ],
  }),
  {
    href: 'https://www.tesko.com.cn/',
    publishedAt: '2025-12-24',
    status: 'external',
    title: { zh: 'TESKO Web', en: 'TESKO Web' },
  },
  createShowcaseProject({
    slug: 'tesko-hmi',
    status: 'draft',
    publishedAt: '2025-12-01',
    layout: 'showcase',
    logo: {
      src: '/media/tesko-hmi/logo.png',
      alt: 'TESKO logo',
    },
    title: { zh: 'TESKO HMI', en: 'TESKO HMI' },
    description: {
      zh: 'TESKO 人机界面设计项目。',
      en: 'An HMI design project for TESKO.',
    },
    blocks: createProjectTemplateBlocks(),
    galleryAspect: '16 / 9',
    gallery: [
      {
        src: '/media/tesko-hmi/01-work-page.png',
        alt: 'TESKO HMI — work page',
      },
      {
        src: '/media/tesko-hmi/02-alarm.png',
        alt: 'TESKO HMI — alarm monitoring',
      },
      {
        src: '/media/tesko-hmi/03-work-page-saw-blade-replacement-step-1.png',
        alt: 'TESKO HMI — work page saw blade replacement step 1',
      },
      {
        src: '/media/tesko-hmi/04-work-page-saw-blade-replacement-step-4.png',
        alt: 'TESKO HMI — work page saw blade replacement step 4',
      },
      {
        src: '/media/tesko-hmi/05-work-page-service-life.png',
        alt: 'TESKO HMI — work page service life adjustment',
      },
      {
        src: '/media/tesko-hmi/06-production-filling-step-1.png',
        alt: 'TESKO HMI — production filling step 1',
      },
      {
        src: '/media/tesko-hmi/07-production-filling-step-2.png',
        alt: 'TESKO HMI — production filling step 2',
      },
      {
        src: '/media/tesko-hmi/08-maintenance-bandsaw-blade-replacement-step-1.png',
        alt: 'TESKO HMI — maintenance bandsaw blade replacement step 1',
      },
      {
        src: '/media/tesko-hmi/09-maintenance-bandsaw-blade-replacement-step-2.png',
        alt: 'TESKO HMI — maintenance bandsaw blade replacement step 2',
      },
      {
        src: '/media/tesko-hmi/10-maintenance-saw-blade-replacement-step-2.png',
        alt: 'TESKO HMI — maintenance saw blade replacement step 2',
      },
      {
        src: '/media/tesko-hmi/11-maintenance-saw-blade-replacement-step-4-1.png',
        alt: 'TESKO HMI — maintenance saw blade replacement step 4-1',
      },
      {
        src: '/media/tesko-hmi/12-maintenance-coolant-replacement-step-2.png',
        alt: 'TESKO HMI — maintenance coolant replacement step 2',
      },
    ],
    chapters: [
      {
        id: 'overview',
        heading: { zh: '概览', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '这个项目聚焦 TESKO 设备的 HMI：工作页集中呈现设备状态、报警与生产数据，并通过分步引导支持生产填料、锯片和锯带更换、切削液更换等日常操作与维护。',
              en: 'This project focuses on the TESKO equipment HMI. The work page brings device status, alarms, and production data together, while step-by-step guidance supports production filling and routine maintenance such as saw blade, bandsaw blade, and coolant replacement.',
            },
          },
        ],
      },
      {
        id: 'gallery',
        heading: { zh: '滚动浏览', en: 'Gallery' },
        hideHeading: true,
        blocks: [{ type: 'gallery' }],
      },
    ],
  }),
  {
    slug: 'pack-pilot',
    status: 'draft',
    publishedAt: '2025-06-09',
    title: { zh: 'PackPilot', en: 'PackPilot' },
    description: {
      zh: '面向包装机 HMI 的生产 Agent。',
      en: 'A production agent for packaging-machine HMI.',
    },
    blocks: [
      {
        type: 'paragraph',
        text: {
          zh: 'PackPilot（包装领航员）— 将传统 HMI 改造为面向生产的智能体。项目关注如何把包装机 HMI 中的状态、操作与生产上下文，重新组织进真实生产流程。',
          en: 'PackPilot — turning a traditional HMI into a production agent. The project explores how status, controls, and production context on packaging-machine HMIs can be reorganised around real production flows.',
        },
      },
      {
        type: 'heading',
        id: 'from-hmi-to-production-agent',
        text: {
          zh: '从传统 HMI 到可协同生产',
          en: 'From HMI to production collaboration',
        },
      },
      {
        type: 'paragraph',
        text: {
          zh: 'PackPilot 的出发点，是从传统 HMI 走向可协同生产的智能体：界面不只呈现设备状态，也帮助操作者在生产流程中理解当前处境与下一步。',
          en: 'PackPilot starts by moving from a traditional HMI toward a production agent: the interface does not only show equipment status, it also helps operators understand the current situation and the next step in production.',
        },
      },
      {
        type: 'heading',
        id: 'production-first-expression',
        text: { zh: '生产优先的表达', en: 'Production-first expression' },
      },
      {
        type: 'paragraph',
        text: {
          zh: '界面优先呈现与当前生产相关的上下文，保持操作清晰、反馈明确，并让智能体建议停留在可以被人确认和执行的范围内。',
          en: 'The interface prioritises production context, keeps actions clear and feedback explicit, and keeps agent suggestions within a scope that people can review and execute.',
        },
      },
      {
        type: 'heading',
        id: 'current-status',
        text: { zh: '当前状态', en: 'Current status' },
      },
      {
        type: 'paragraph',
        text: {
          zh: '项目仍在准备中。这里记录的是改造方向，不把尚未验证的能力描述为已完成成果。',
          en: 'The project is still in preparation. These notes describe the direction of the transformation and do not present unverified capabilities as completed outcomes.',
        },
      },
    ],
  },
  createInteractiveProject({
    slug: 'schneider-electric',
    publishedAt: '2025-03-03',
    layout: 'editorial',
    logo: {
      src: '/media/schneider-electric-logo.png',
      alt: 'Schneider Electric logo',
    },
    title: {
      zh: '多分辨率 HMI 配置系统',
      en: 'Multi-Resolution HMI Configuration',
    },
    description: {
      zh: '这是施耐德工业触摸屏（HMI）的底层系统配置界面——供工程师在车间现场完成网络与 IO 驱动配置、硬件自检、系统设置和故障诊断，也是进入产线运行画面前的设备底座。项目核心是用同一套交互秩序覆盖从 4.3 寸机柜门到 21 寸中控台的 6 种工业屏，通过分档密度、日夜主题与现场防错，让跨机台调试始终保持一致的操作直觉。',
      en: 'This is the underlying system configuration interface for Schneider Electric industrial touch panels (HMI)—used by field engineers to set up networking and IO drivers, run hardware self-tests, manage system settings, and diagnose faults before entering production run mode. Its core challenge is holding one shared interaction order across six panels from 4.3-inch cabinet doors to 21-inch consoles, pairing tiered density, day/night themes, and field guardrails so commissioning feels consistent on every machine.',
    },
    editorial: {
      placard: [
        {
          text: { zh: '施耐德电气', en: 'Schneider Electric' },
        },
        {
          text: { zh: '工业 HMI', en: 'Industrial HMI' },
        },
        {
          text: { zh: '设计系统与原型', en: 'Design System & Prototype' },
        },
        {
          text: { zh: '产品与交互设计', en: 'Product & Interaction' },
        },
        {
          text: { zh: '2025', en: '2025' },
        },
      ],
      opening: {
        zh: '这是施耐德工业触摸屏（HMI）的底层系统配置界面——供工程师在车间现场完成网络与 IO 驱动配置、硬件自检、系统设置和故障诊断，也是进入产线运行画面前的设备底座。项目核心是用同一套交互秩序覆盖从 4.3 寸机柜门到 21 寸中控台的 6 种工业屏，通过分档密度、日夜主题与现场防错，让跨机台调试始终保持一致的操作直觉。',
        en: 'This is the underlying system configuration interface for Schneider Electric industrial touch panels (HMI)—used by field engineers to set up networking and IO drivers, run hardware self-tests, manage system settings, and diagnose faults before entering production run mode. Its core challenge is holding one shared interaction order across six panels from 4.3-inch cabinet doors to 21-inch consoles, pairing tiered density, day/night themes, and field guardrails so commissioning feels consistent on every machine.',
      },
    },
    prototype: {
      src: '/prototypes/schneider-electric/index.html',
      width: 1920,
      height: 1080,
      previewImage: '/media/prototypes/schneider-electric.png',
      hint: {
        zh: '原型可以直接运行。进入全屏后，用底部「控制器」在 6 种分辨率之间切换，下文提到的每一个取舍都能在里面亲手看到。',
        en: 'The prototype runs live. Go fullscreen and use Controls at the bottom to switch between all six resolutions—every trade-off described below can be seen first-hand.',
      },
      controls: {
        resolutions: [
          {
            value: '1920x1080',
            label: '1920 × 1080',
            width: 1920,
            height: 1080,
          },
          { value: '1366x768', label: '1366 × 768', width: 1366, height: 768 },
          { value: '1280x800', label: '1280 × 800', width: 1280, height: 800 },
          { value: '1024x600', label: '1024 × 600', width: 1024, height: 600 },
          { value: '800x480', label: '800 × 480', width: 800, height: 480 },
          { value: '480x272', label: '480 × 272', width: 480, height: 272 },
        ],
      },
    },
    facts: {
      date: { zh: '2025 年 3 月', en: 'March 2025' },
      type: [
        { zh: 'HMI', en: 'HMI' },
        { zh: '多分辨率设计系统', en: 'Multi-resolution design system' },
        { zh: '交互原型', en: 'Interactive prototype' },
      ],
      extra: [
        {
          label: { zh: '覆盖范围', en: 'Coverage' },
          value: [
            {
              zh: '6 种屏幕 · 面积相差约 16 倍',
              en: '6 screens · ~16× area span',
            },
            {
              zh: '5 档密度 · 浅色 / 深色',
              en: '5 density tiers · Light / Dark',
            },
          ],
        },
        {
          label: { zh: '演示范围', en: 'Demo Scope' },
          value: [
            { zh: '浏览器可运行原型', en: 'Live browser prototype' },
            {
              zh: '未接入真实 PLC / 总线硬件',
              en: 'No live PLC / fieldbus hardware',
            },
          ],
        },
      ],
    },
    chapters: [
      {
        id: 'two-dead-ends',
        eyebrow: { zh: '01 · 物理边界', en: '01 · PHYSICAL BOUNDARY' },
        shortTitle: { zh: '物理底线', en: 'Scale Floor' },
        heading: {
          zh: '6 种工业屏，为什么不能等比缩放，也不能分屏重做',
          en: 'Six Panels, and Why Neither Scaling Nor Bespoke Layouts Works',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '施耐德这套配置系统要装进 6 种不同规格的工业触摸屏：最大的是中控台上的 21 寸屏（1920 × 1080），最小的是机柜门上的 4.3 寸屏（480 × 272），两者的像素面积相差近 16 倍。',
              en: 'This Schneider Electric configuration system runs across six industrial touch panels: from a 21-inch control console (1920 × 1080) down to a 4.3-inch cabinet-door panel (480 × 272)—nearly a 16× drop in pixel area.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '面对这种跨度，常规有两种做法，但在车间现场都会失效。第一种是整页等比缩放——到了 480 × 272 的小屏上，原来 60 px 的按钮会被压成 15 px，21 px 的文字缩成 5.25 px，工程师戴着防护手套既点不准，也看不清。第二种是为大、中、小屏各画一套独立布局——但工程师每天要在不同机台之间切换调试，如果换块屏菜单位置和层级就全变了，每次都要重新找入口，反而增加误操作风险。',
              en: 'The two obvious approaches both break down on the factory floor. Uniformly scaling the canvas shrinks a 60 px button to 15 px and 21 px copy to 5.25 px on the 480 × 272 screen—impossible to read or tap cleanly with work gloves. Designing separate layouts for large, medium, and small panels fails in a different way: field engineers move between machines all shift, and changing menu positions or hierarchy on every screen breaks spatial memory and invites costly mistakes.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '以最小那块 4.3 寸工业屏（480 × 272）为例，它的有效显示区约 95 × 54 mm，像素密度约 128 PPI（换算下来 1 px ≈ 0.20 mm）。从触控接触面来看，成年人赤手食指指腹宽约 10–14 mm，戴上工业防护手套后，有效按压接触面与定位误差会扩大到 12–16 mm——等比缩出的 15 px 按钮物理高度只有 3.0 mm，不到戴手套指腹宽度的四分之一，一指压下去会同时盖住相邻几行，物理上根本无法点准；锁死 28 px 下限后，物理高度回到 5.5 mm（再配合行间距留出安全缓冲），才守住极限小屏上单行独立落指的最低门槛。',
              en: 'Take the smallest 4.3-inch panel (480 × 272): its active display area is roughly 95 × 54 mm at ~128 PPI (about 0.20 mm per pixel). For touch ergonomics, a bare adult index fingertip is 10–14 mm wide, and an industrial protective glove expands the effective contact patch and aiming error to 12–16 mm. A linearly scaled 15 px button measures just 3.0 mm tall—less than a quarter of a gloved fingertip, covering several rows at once and making accurate taps physically impossible. Holding a 28 px floor restores 5.5 mm of physical height (paired with row spacing for clearance), preserving the minimum threshold for clean single-row touch.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-ergo-touch',
          },
          {
            type: 'paragraph',
            text: {
              zh: '从操作视距与视角来看，工程师站在机柜门前伸手调试 4.3 寸屏，眼睛到屏幕的自然视距约 450–500 mm。按人因工程标准（ISO 9241-303），文字可清晰辨认的最小视角下限约为 16 弧分（16′），在 450–500 mm 视距下换算到屏面物理字高至少约 2.1–2.3 mm。等比缩出的 5.25 px 正文物理字高仅 1.0 mm，视角只有约 7′——不到人眼最低辨识底线的一半，加上车间反光和面板护膜根本看不清；锁死 11 px 下限后，物理字高约 2.2 mm（视角 15–17′），正好踩在近距清晰辨识的物理门槛上。',
              en: 'For legibility, an engineer reaching out to operate a cabinet-mounted 4.3-inch panel views the screen from roughly 450–500 mm away. Under ISO 9241-303 ergonomics guidance, clear character recognition requires a minimum visual angle of about 16 arcminutes (16′)—roughly 2.1–2.3 mm of physical height at that distance. Linearly scaled 5.25 px copy shrinks to just 1.0 mm (~7′), less than half the legibility floor and unreadable under workshop glare and protective film. Holding an 11 px floor keeps text at ~2.2 mm (15–17′), right on the threshold for close-range legibility.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-ergo-vision',
          },
          {
            type: 'paragraph',
            text: {
              zh: '因此这套系统的核心决策，是把界面位置和控件尺寸分开处理：无论屏幕大小，左侧三大功能域（Offline / System / Diagnostics）与核心入口的相对位置锁死不变，保住跨机台的肌肉记忆；同时把 6 种分辨率收拢为 5 档尺寸密度，字号、按钮和留白随屏宽逐步收紧，碰到 28 px 控件与 11 px 正文的物理下限即停。',
              en: 'The system therefore decouples layout position from control density. Regardless of panel size, the three primary domains (Offline, System, Diagnostics) and core entry points stay locked in the same relative places to preserve muscle memory across machines. Meanwhile, the six resolutions converge into five density tiers that tighten type, controls, and spacing with screen width—stopping hard at the 28 px touch target and 11 px body text floor.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-scale-floor',
          },
        ],
      },
      {
        id: 'scale-timeline',
        eyebrow: { zh: '02 · 三次减法', en: '02 · THREE CUTS' },
        shortTitle: { zh: '三次减法', en: 'Three Cuts' },
        heading: {
          zh: '面积缩到只剩 6.3%，装不下的信息按什么顺序退场',
          en: 'When Only 6.3% of the Area Remains, What Steps Back First',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '守住 28 px 控件和 11 px 正文下限之后，马上会撞上第二个现实问题：屏幕面积从 1920 × 1080 一路缩到 480 × 272 只剩 6.3%，控件又不肯再缩，装不下的内容去哪？如果随意删减功能，或者把小屏入口塞进二级抽屉，跨机台调试的工程师就会找不到菜单。因此这套系统定下一条明确的取舍次序：三大功能域的相对位置与 8 张核心入口一个不动，辅助文字和并行列数按优先级分三次有序退场。',
              en: 'Holding the 28 px control and 11 px text floors immediately triggers a second constraint: when screen area drops from 1920 × 1080 down to 6.3% on 480 × 272 while controls refuse to shrink further, something has to give. Cutting features or burying entries inside secondary drawers would break muscle memory across machines. The system therefore follows one clear priority order: keep all three primary domains and all eight entry cards locked in place, and retire parallel columns and secondary labels in three deliberate steps.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '从 1920 × 1080 降到 1366 × 768 与 1280 × 800 时，像素面积虽已减半，但横向宽度依然撑得住 3 列卡片，此时只收紧尺寸密度，不做结构调整。真正的三次结构减法发生在 1024 px 宽度以下：在 1024 × 600 上，主工作区由 3 列收成 2 列，宁可多排一行也绝不截断卡片里的 IP 地址与设备状态摘要；在 800 × 480 上，顶栏的 ETH、Wi-Fi、4G、VPN 率先剥离文字只留图标，防止挤压右侧时钟，同时完整保住左侧主导航文字；到了最小的 480 × 272，左侧栏收成 48 px 纯图标轨（仅占 10% 屏宽），左下角日夜双滑块合并为单键，把 90% 的横向空间完整留给 2 列共 8 张配置卡片。',
              en: 'Stepping down from 1920 × 1080 to 1366 × 768 and 1280 × 800 halves the pixel area, yet width still fits three columns cleanly—so only density tightens while structure stays intact. The three structural cuts begin at 1024 px and below. At 1024 × 600, the grid folds from three columns to two so IP addresses and hardware status summaries never truncate. At 800 × 480, top-bar ETH, Wi-Fi, 4G, and VPN chips drop text labels for icons first to keep the clock uncrowded while preserving the labeled sidebar. Finally, at 480 × 272, the sidebar collapses into a 48 px icon rail (10% of screen width) and the dual day/night slider merges into a single toggle—handing 90% of horizontal width back to the same two-column grid of eight cards.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-scale-cuts',
          },
        ],
      },
      {
        id: 'day-night-light',
        eyebrow: { zh: '03 · 日夜光线', en: '03 · DAY & NIGHT' },
        shortTitle: { zh: '日夜光线', en: 'Day & Night' },
        heading: {
          zh: '白班强光与夜班暗室：为什么深色主题不能直接反色',
          en: 'Daylight Glare vs. Night Control Rooms: Why Dark Mode Cannot Simply Invert',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '车间现场的光照跨度不亚于屏幕尺寸：白班头顶是刺眼的高棚灯，需要高明度浅色底压住屏幕反光；到了夜班中控室或暗光机柜间，整块白屏反而会变成刺眼光源，让工程师视线移开后产生明显残影。但如果只是把浅色界面机械反色成黑底，施耐德标志性的亮绿（#3DCD58，相对亮度 Y = 0.45）继续铺在左上角大块标识条上，在暗室里会变成整屏最亮的光斑，直接抢走红色故障告警的第一视线。',
              en: 'Factory lighting swings as widely as panel size. Under harsh daytime high-bay lamps, a bright surface fights screen glare; on the night shift in dim control rooms, a white screen becomes a glaring lamp that causes visual fatigue. Yet naively inverting a light UI creates a real hazard: keeping Schneider Electric’s bright green (#3DCD58, relative luminance Y = 0.45) across large header chrome turns it into the brightest patch in a dark room, pulling eyes away from red fault alerts.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '同时，从色彩光学对比度来看，浅底与深底也不能沿用同一组绿色。传统 WCAG 2.1 只算相对亮度比值，不区分浅底黑字与深底白字的极性差异；结合考虑人眼极性适应的新一代感知对比模型 APCA（以 Lc 衡量，正文与状态小字建议 |Lc| ≥ 60），问题就非常清晰：白班 #FFFFFF 卡片上，亮绿 #3DCD58 对比度仅 WCAG 2.1 : 1（APCA Lc 40），小字完全看不清，必须压成深绿 #008029（WCAG 5.1 : 1 · Lc 75）；切到夜班 #181E21 深底后，若沿用深绿，WCAG 看似仍有 3.3 : 1，但 APCA 感知对比会暴跌至 Lc −26，几乎糊进背景。',
              en: 'Color-contrast physics also rules out using the same green in both themes. Classic WCAG 2.1 computes a polarity-blind luminance ratio, whereas the perceptual APCA model (measured in Lc, targeting |Lc| ≥ 60 for small status copy) accounts for how the human eye adapts to dark vs. light surfaces. On a daytime #FFFFFF card, bright green #3DCD58 reaches only WCAG 2.1 : 1 (APCA Lc 40)—unreadable for small labels—so text and controls step down to deep green #008029 (WCAG 5.1 : 1 · Lc 75). On a night #181E21 card, keeping deep green looks passable at WCAG 3.3 : 1, yet collapses perceptually to APCA Lc −26.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-contrast',
          },
          {
            type: 'paragraph',
            text: {
              zh: '因此日夜两套主题刻意让亮绿（#3DCD58）与深绿（#008029）对调角色：夜班把左上角大块标识条压暗成深绿，表面亮度直降近三分之二（Y 从 0.45 降至 0.16），同时白字对比度反升至 WCAG 5.1 : 1（Lc −80）；而小面积的 IP 状态文字与激活指示条提亮为亮绿（WCAG 8.1 : 1 · Lc −60），主操作按钮 To Run Mode 同步将字色由白字反转为深墨 #090B0C（WCAG 9.5 : 1 · Lc 63）。经过这次极性对调，无论在什么光线下，红色断连告警卡始终保持整张画面的第一视觉焦点。',
              en: 'The two themes therefore intentionally swap bright green (#3DCD58) and deep green (#008029). At night, large header chrome dims to deep green—cutting surface luminance by nearly two-thirds (Y 0.45 → 0.16) while lifting white header legibility to WCAG 5.1 : 1 (Lc −80). Small IP statuses and active indicators lift to bright green (WCAG 8.1 : 1 · Lc −60), and the primary To Run Mode button flips its label from white to deep ink #090B0C (WCAG 9.5 : 1 · Lc 63). Across both lighting extremes, the red fault card remains the undisputed visual anchor.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-light-polarity',
          },
        ],
      },
      {
        id: 'field-guardrails',
        eyebrow: { zh: '04 · 现场防错', en: '04 · GUARDRAILS' },
        shortTitle: { zh: '现场防错', en: 'Guardrails' },
        heading: {
          zh: '现场防错：把最贵的误操作拦在提交之前',
          en: 'Field Guardrails: Stopping Costly Mistakes Before Commit',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '产线调试现场，工程师往往戴着防护手套站在机柜前，连续配置静态 IP、子网掩码与网关，中途还常需要核对串口或诊断状态。这种高频切换下最容易踩中两类误操作：一是改完一组网络参数后，手滑误触左侧导航或返回键——如果系统直接放行，十几项现场配置瞬间丢失；如果做成改完自动实时生效，半成品 IP 又会让正在通讯的设备当场断网。因此系统引入显式脏状态与导航拦截闸门：只要页面存在未提交修改，顶栏立即亮出 Unsaved 标记；此时任何离页或切模块操作都会先挂起目标路径并弹出三选一确认。弹窗特意将危险的 Discard Changes 隔离在最左侧，与右侧的 Cancel、Save & Leave 物理拉开距离，防止手套落指误触；选择保存后，系统再自动续完原本的跳转意图。',
              en: 'On the factory floor, engineers often stand at a cabinet wearing protective gloves while configuring static IPs, subnet masks, and gateways—frequently switching over to check serial ports or diagnostics mid-task. Two costly mistakes happen constantly here. The first is accidentally brushing the sidebar or Back button after editing network settings: navigating silently throws away minutes of field work, while auto-saving half-edited IP values can drop a live machine offline. The system therefore enforces an explicit dirty state and navigation gate: any uncommitted edit lights up an Unsaved badge beside Save, and attempting to leave suspends the target route behind a three-way dialog. Destructive Discard Changes is isolated on the far left—physically separated from Cancel and Save & Leave on the right to prevent gloved mis-taps—and choosing Save & Leave commits the values before completing the original jump automatically.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '第二类高频错误来自小屏参数录入。在 4.3 寸到 15 寸工业屏上直接弹 40 键全尺寸软键盘输入 IP 或端口，单键窄到根本按不准，还极易多敲小数点或输进大于 255 的非法数值。系统在交互结构层就把 IPv4 地址拆成 4 个独立数字槽位，点击任一段直接唤起大键位专用数字键盘：按键高度沿用第 01 节的触控底线，数字 0 占双倍宽，整数模式下小数点键直接物理置灰禁用，右侧独立归置 ESC、BS、Clr、Enter 四枚功能键。弹窗右上角常驻 Min: 0 | Max: 255 范围约束，一旦输入越界或为空，按下 Enter 时输入框边框立即翻红并拒绝写入，把非法配置彻底挡在底层状态之外。',
              en: 'The second failure mode is parameter entry on compact panels. Typing an IPv4 address or port on a cramped 40-key QWERTY keyboard invites typos, stray decimal points, and out-of-range numbers. Structurally, every IPv4 field splits into four dedicated octet slots so tapping any segment opens a wide-key numeric keypad: key height inherits the touch floor from Chapter 01, zero spans two columns, the decimal key is physically disabled in integer mode, and ESC, BS, Clr, and Enter sit cleanly along the right edge. A permanent Min: 0 | Max: 255 badge stays visible at top right; pressing Enter on an empty or out-of-range value flashes a red error border and blocks the write—keeping malformed network configs out of system state altogether.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-guardrails',
          },
        ],
      },
      {
        id: 'verify-and-limits',
        eyebrow: { zh: '05 · 实机验真与边界', en: '05 · PROTOTYPE & LIMITS' },
        shortTitle: { zh: '原型与边界', en: 'Limits' },
        heading: {
          zh: '亲手检验，也承认边界',
          en: 'Test Every Rule, Name the Limits',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '前面四节讨论的每一条规则——五档密度下限、三次结构减法、日夜极性对调，以及未保存拦截与 0–255 专用键盘——都不是停留在画稿里的设想，已全部跑在开篇的可交互仿真原型中。与此同时，浏览器仿真终究不是车间现场，有几类涉及物理触感、真实强光与总线延迟的问题，必须上了真机硬件才能给出最终答案。',
              en: 'Every rule laid out in the previous four chapters—the five density tiers, three structural cuts, day/night polarity inversion, unsaved-edit gate, and 0–255 keypad—runs live in the interactive prototype at the top rather than sitting as static mockups. At the same time, a browser is not a factory floor, and several questions around physical touch, direct glare, and fieldbus latency stay open until real hardware testing.',
            },
          },
          {
            type: 'verification',
            verified: {
              title: {
                zh: '原型里已经验证',
                en: 'Checked in Prototype',
              },
              items: [
                {
                  zh: '6 种分辨率下，5 档密度全部守住 28 px / 11 px 物理下限，结构减法切换不跳动。',
                  en: 'All five density tiers hold the 28 px / 11 px floors across six resolutions with zero layout shift.',
                },
                {
                  zh: '日夜两套主题对调亮绿与深绿角色后，对比度达标，红色故障告警始终保持第一权重。',
                  en: 'With bright and deep green swapped across themes, contrast holds and red fault alerts stay dominant.',
                },
                {
                  zh: '三大主域导航、未保存离页三选一拦截、0–255 专用数字键盘，以及串口与诊断模拟流程。',
                  en: 'Three-domain navigation, unsaved-edit three-way gate, 0–255 numeric keypad, and simulated serial & diagnostic flows.',
                },
              ],
            },
            open: {
              title: {
                zh: '必须上真机验证',
                en: 'Needs Real Hardware',
              },
              items: [
                {
                  zh: '4.3 寸电阻屏上 28 px 的控件，戴厚工业手套时的实际误触率与按压反馈。',
                  en: 'Actual mis-tap rate and tactile response of 28 px targets on a 4.3-inch resistive panel with heavy gloves.',
                },
                {
                  zh: '车间高棚灯直射下，浅色界面搭配不同防眩膜面板时的真实反光与可读性。',
                  en: 'Direct high-bay glare readability of the light theme across different industrial anti-glare panel coatings.',
                },
                {
                  zh: '接入真实 PLC 与 Modbus 总线后，高频轮询延迟、报警刷新节拍与断线重连耗时。',
                  en: 'Live polling latency, alarm refresh cadence, and reconnection time over a real PLC and Modbus fieldbus.',
                },
              ],
            },
          },
        ],
      },
    ],
  }),
  createShowcaseProject({
    slug: 'camerich-interaction',
    publishedAt: '2023-03-19',
    layout: 'editorial',
    logo: {
      src: '/media/camerich-logo.svg',
      alt: 'CAMERICH logo',
    },
    title: {
      zh: '“合”之内外 · 锐驰白盒子展厅',
      en: 'Interaction · CAMERICH Pavilion',
    },
    description: {
      zh: '第 51 届中国（广州）国际家具博览会上，锐驰以一方 436 ㎡ 的「白盒子」回应传统园林与合院空间。素白墙体切出修长水平窗洞，以青砖、曲径与树影柔化室内外边界，将 4 大功能与 10 个生活分区织入自然共生的居住序列。',
      en: 'At the 51st CIFF Guangzhou, CAMERICH presented a 436 m² “White Box” pavilion rooted in Chinese garden and courtyard traditions. Long horizontal apertures cut through matte-white planes, pairing blue-gray brick, meandering paths, and dappled tree shadows to dissolve boundaries across four functions and ten living zones.',
    },
    editorial: {
      placard: [
        { text: { zh: 'CAMERICH 锐驰', en: 'CAMERICH' } },
        { text: { zh: '展陈空间', en: 'Exhibition Space' } },
        { text: { zh: '第 51 届广州家博会', en: '51st CIFF Guangzhou' } },
        { text: { zh: '436 ㎡ · 白盒子合院', en: '436 m² · White Box' } },
        { text: { zh: '2023', en: '2023' } },
      ],
      opening: {
        zh: '第 51 届中国（广州）国际家具博览会上，锐驰以一方 436 ㎡ 的「白盒子」回应传统园林与合院空间。素白墙体切出修长水平窗洞，以青砖、曲径与树影柔化室内外边界，将 4 大功能与 10 个生活分区织入自然共生的居住序列。',
        en: 'At the 51st CIFF Guangzhou, CAMERICH presented a 436 m² “White Box” pavilion rooted in Chinese garden and courtyard traditions. Long horizontal apertures cut through matte-white planes, pairing blue-gray brick, meandering paths, and dappled tree shadows to dissolve boundaries across four functions and ten living zones.',
      },
      specs: [
        {
          label: { zh: '展出地点', en: 'Venue' },
          value: {
            zh: '广州 · 第 51 届中国国际家具博览会（CIFF）',
            en: 'Guangzhou · 51st China International Furniture Fair (CIFF)',
          },
        },
        {
          label: { zh: '展厅规模', en: 'Scale' },
          value: {
            zh: '436 ㎡ · 4 大功能 · 10 个生活分区',
            en: '436 m² · 4 functions · 10 living zones',
          },
        },
        {
          label: { zh: '品牌方', en: 'Brand' },
          value: { zh: 'CAMERICH 锐驰', en: 'CAMERICH' },
        },
      ],
    },
    cover: {
      src: '/media/camerich-interaction/01-lounge-window.jpg',
      alt: 'Minimalist white sofa beneath a long horizontal framing window opening to a cool-lit courtyard inside the CAMERICH pavilion',
      width: 1000,
      height: 667,
    },
    galleryAspect: '3 / 2',
    gallery: [
      {
        src: '/media/camerich-interaction/01-lounge-window.jpg',
        alt: 'Minimalist sofa and horizontal framing window in the CAMERICH White Box pavilion',
      },
      {
        src: '/media/camerich-interaction/12-courtyard-tree.jpg',
        alt: 'Central courtyard tree rising above white architectural walls with projected shadows and RUBIX sofa',
      },
      {
        src: '/media/camerich-interaction/03-tea-axis.jpg',
        alt: 'Blue-gray brick courtyard with RUBIX modular sofa and projected tree shadows on white walls',
      },
      {
        src: '/media/camerich-interaction/06-window-dialogue.jpg',
        alt: 'Contemporary tea space with marble table, arc floor lamp, and poufs on blue-gray brick paving',
      },
      {
        src: '/media/camerich-interaction/05-brick-tea.jpg',
        alt: 'Transition between quiet bedroom plane and open brick courtyard framed by white architectural walls',
      },
      {
        src: '/media/camerich-interaction/04-dining.jpg',
        alt: 'Minimalist dining room with stone table, glass pendant light, and indoor foliage',
      },
    ],
    facts: {
      date: { zh: '2023 年 3 月', en: 'March 2023' },
      role: null,
      type: [
        { zh: '建筑与家具', en: 'Architecture & Furniture' },
        { zh: '展陈空间', en: 'Exhibition Space' },
      ],
      extra: [
        {
          label: { zh: '地点', en: 'Location' },
          value: { zh: '广州 · 第 51 届 CIFF', en: 'Guangzhou · 51st CIFF' },
        },
        {
          label: { zh: '规模', en: 'Scale' },
          value: {
            zh: '436 ㎡ · 4 大功能 10 个分区',
            en: '436 m² · 4 functions, 10 zones',
          },
        },
        {
          label: { zh: '品牌', en: 'Brand' },
          value: { zh: 'CAMERICH 锐驰', en: 'CAMERICH' },
        },
      ],
    },
    blocks: [],
    chapters: [
      {
        id: 'white-box-windows',
        shortTitle: { zh: '白盒与长窗', en: 'Apertures' },
        heading: { zh: '白盒与长窗', en: 'White Box & Apertures' },
        blocks: [
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-interaction/07-window-looking-out.jpg',
                alt: 'Warm timber dining nook looking outward through a horizontal window into the brick courtyard',
                width: 1000,
                height: 1498,
              },
              {
                src: '/media/camerich-interaction/08-window-looking-in.jpg',
                alt: 'Looking inward from the cool blue courtyard through a rectangular aperture into the warm wooden dining room',
                width: 1000,
                height: 1503,
              },
            ],
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/09-bar-aperture.jpg',
            alt: 'Minimalist counter framed by an L-shaped horizontal window with a passing silhouette in cool exterior light',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-interaction/10-dining-corridor.jpg',
                alt: 'Symmetrical pale corridor with recessed dark light tracks leading toward a blue horizontal window',
                width: 1000,
                height: 1499,
              },
              {
                src: '/media/camerich-interaction/11-corner-cutout.jpg',
                alt: 'Architectural corner cutout piercing matte-white walls to reveal layered courtyard views',
                width: 1000,
                height: 1498,
              },
            ],
          },
        ],
      },
      {
        id: 'courtyard-shadows',
        shortTitle: { zh: '院落与树影', en: 'Courtyard' },
        heading: { zh: '院落与树影', en: 'Courtyard & Shadows' },
        blocks: [
          {
            type: 'image',
            src: '/media/camerich-interaction/12-courtyard-tree.jpg',
            alt: 'Courtyard with tall indoor tree rising over matte-white walls, dappled branch shadows, and modular lounge seating',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/13-tree-shadow-wall.jpg',
            alt: 'Projected botanical shadow cast across a matte-white courtyard wall above blue-gray brick paving and an accent chair',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/03-tea-axis.jpg',
            alt: 'Diagonal courtyard axis linking the RUBIX modular sofa on blue-gray brick with the contemporary tea room',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/14-rubix-overhead.jpg',
            alt: 'Overhead view of the ochre and ivory RUBIX modular sofa composed over blue-gray brick paving',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/15-rubix-courtyard.jpg',
            alt: 'Front elevation of the RUBIX modular sofa resting beneath the central courtyard tree',
            width: 1000,
            height: 667,
          },
        ],
      },
      {
        id: 'living-sequence',
        shortTitle: { zh: '栖居序列', en: 'Living Zones' },
        heading: { zh: '栖居序列', en: 'Living Sequence' },
        blocks: [
          {
            type: 'image',
            src: '/media/camerich-interaction/06-window-dialogue.jpg',
            alt: 'Contemporary tea space on blue-gray brick with veined marble table, arc floor lamp, and warm wall niches',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/16-tea-elevation.jpg',
            alt: 'Symmetrical view of the tea table framed by twin circular artworks and a curving chrome floor lamp',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-interaction/17-lounge-threshold.jpg',
                alt: 'Layered interior view looking past a pale sofa toward the dining space and glass pendant light',
                width: 1000,
                height: 1499,
              },
              {
                src: '/media/camerich-interaction/18-tea-vertical.jpg',
                alt: 'Vertical perspective of the tea table, low upholstered stools, and glowing wall opening',
                width: 1000,
                height: 1498,
              },
            ],
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/04-dining.jpg',
            alt: 'Minimalist dining room featuring a dark stone table, sculptural glass pendant, and tall indoor greenery',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/19-living-dining-wide.jpg',
            alt: 'Wide panoramic view uniting curved lounge seating and dining room under continuous recessed ceiling tracks',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/05-brick-tea.jpg',
            alt: 'Quiet bedroom plane transitioning across a matte-white threshold directly onto the brick courtyard',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/20-lounge-open.jpg',
            alt: 'Open white living gallery with a generous L-shaped sofa and warm timber shelving beyond',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/21-armchairs-tree.jpg',
            alt: 'Pair of sculptural timber lounge armchairs set beside an indoor tree and minimalist diptych',
            width: 1000,
            height: 667,
          },
        ],
      },
      {
        id: 'thresholds-details',
        shortTitle: { zh: '曲径与尺幅', en: 'Thresholds' },
        heading: { zh: '曲径与尺幅', en: 'Thresholds & Details' },
        blocks: [
          {
            type: 'image',
            src: '/media/camerich-interaction/22-entrance-ramp.jpg',
            alt: 'Pavilion entrance hall with a flush timber accessible ramp leading into the white living space',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-interaction/23-ramp-detail.jpg',
                alt: 'Precision joinery detail of the accessible oak ramp meeting the floor plane',
                width: 1000,
                height: 1500,
              },
              {
                src: '/media/camerich-interaction/24-corridor-tree.jpg',
                alt: 'Narrow white entry threshold framing the tall courtyard tree in bright daylight',
                width: 1000,
                height: 1499,
              },
            ],
          },
          {
            type: 'image',
            src: '/media/camerich-interaction/25-shadow-dialogue.jpg',
            alt: 'Quiet dialogue across the wall aperture between a visitor reading under tree shadows and a seated figure inside',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-interaction/26-passing-shadow.jpg',
                alt: 'Motion-blurred visitor passing a pale wood cabinet beneath soft projected tree shadows',
                width: 1000,
                height: 1500,
              },
              {
                src: '/media/camerich-interaction/27-light-corridor.jpg',
                alt: 'Tall white passageway with a lone silhouette crossing a band of light over dark brick paving',
                width: 1000,
                height: 1500,
              },
            ],
          },
        ],
      },
    ],
  }),
  createShowcaseProject({
    slug: 'camerich-bamboo-field',
    publishedAt: '2022-09-05',
    layout: 'editorial',
    logo: {
      src: '/media/camerich-logo.svg',
      alt: 'CAMERICH logo',
    },
    title: {
      zh: '结构的维度 · 竹林空间',
      en: 'The Structural Field · Bamboo Pavilion',
    },
    description: {
      zh: '第 50 届中国（上海）国际家具博览会上，锐驰携手如恩设计（Neri&Hu）以可持续再生的天然竹材，构筑出 907.5 ㎡ 的「结构的维度」竹林空间。在 56 × 28 的理性矩阵与黑色围合墙之间，约 39,000 根竹竿围合出十处自然沉静的栖居圣所。',
      en: 'At the 50th CIFF Shanghai, CAMERICH collaborated with Neri&Hu to build The Structural Field—a 907.5 m² sustainable pavilion woven from ~39,000 renewable bamboo poles. Set on a 56 × 28 structural grid with matte-black enclosure walls, the bamboo matrix carves ten quiet domestic sanctuaries out of the exhibition hall.',
    },
    editorial: {
      placard: [
        { text: { zh: 'CAMERICH × 如恩设计', en: 'CAMERICH × Neri&Hu' } },
        { text: { zh: '可持续竹构展亭', en: 'Sustainable Pavilion' } },
        { text: { zh: '第 50 届上海家博会', en: '50th CIFF Shanghai' } },
        {
          text: {
            zh: '907.5 ㎡ · 39,000 根竹',
            en: '907.5 m² · 39,000 Poles',
          },
        },
        { text: { zh: '2022', en: '2022' } },
      ],
      opening: {
        zh: '第 50 届中国（上海）国际家具博览会上，锐驰携手如恩设计（Neri&Hu）以可持续再生的天然竹材，构筑出 907.5 ㎡ 的「结构的维度」竹林空间。在 56 × 28 的理性矩阵与黑色围合墙之间，约 39,000 根竹竿围合出十处自然沉静的栖居圣所。',
        en: 'At the 50th CIFF Shanghai, CAMERICH collaborated with Neri&Hu to build The Structural Field—a 907.5 m² sustainable pavilion woven from ~39,000 renewable bamboo poles. Set on a 56 × 28 structural grid with matte-black enclosure walls, the bamboo matrix carves ten quiet domestic sanctuaries out of the exhibition hall.',
      },
      specs: [
        {
          label: { zh: '展出地点', en: 'Venue' },
          value: {
            zh: '上海 · 第 50 届中国国际家具博览会（CIFF）',
            en: 'Shanghai · 50th China International Furniture Fair (CIFF)',
          },
        },
        {
          label: { zh: '展厅尺寸', en: 'Dimensions' },
          value: {
            zh: '907.5 ㎡（长 43.5 m × 宽 21 m × 高 6 m）',
            en: '907.5 m² (43.5 m × 21 m × 6 m)',
          },
        },
        {
          label: { zh: '结构矩阵', en: 'Structural Grid' },
          value: {
            zh: '横向 56 轴 × 纵向 28 轴 · 约 39,000 根竹筒 · 约 2,000 ㎡ 竹板',
            en: '56 × 28 grid · ~39,000 bamboo poles · ~2,000 m² bamboo boards',
          },
        },
        {
          label: { zh: '装配节点', en: 'Joinery' },
          value: {
            zh: '约 27,500 个金属连接件 · 约 70,000 颗螺母',
            en: '~27,500 metal connectors · ~70,000 nuts',
          },
        },
        {
          label: { zh: '空间设计', en: 'Space Design' },
          value: {
            zh: '如恩设计研究室（Neri&Hu）',
            en: 'Neri&Hu Design and Research Office',
          },
        },
        {
          label: { zh: '结构与灯光', en: 'Structure & Lighting' },
          value: {
            zh: '清华大学建筑设计研究院（经杰）· 清华大学建筑学院（张昕团队）',
            en: 'THAD (Jing Jie) · Tsinghua Architecture (Prof. Zhang Xin Team)',
          },
        },
      ],
    },
    cover: {
      src: '/media/camerich-bamboo-field/00-poster.jpg',
      alt: 'Full architectural facade of The Structural Field bamboo pavilion with central dark bridge entrance over crushed gravel',
      width: 2000,
      height: 1112,
    },
    galleryAspect: '3 / 2',
    gallery: [
      {
        src: '/media/camerich-bamboo-field/00-poster.jpg',
        alt: 'Illuminated bamboo pavilion exterior facade and central dark bridge portal',
      },
      {
        src: '/media/camerich-bamboo-field/02-passage.jpg',
        alt: 'Dark corridor descending through the illuminated bamboo roof matrix',
      },
      {
        src: '/media/camerich-bamboo-field/08-bamboo-joint.jpg',
        alt: 'Close-up structural joint of orthogonal bamboo poles secured by recessed metal connectors',
      },
      {
        src: '/media/camerich-bamboo-field/12-atrium-wide.jpg',
        alt: 'Wide interior view of the modular RUBIX sofa atrium beneath the illuminated bamboo grid canopy',
      },
      {
        src: '/media/camerich-bamboo-field/05-tearoom.jpg',
        alt: 'Minimalist light tea room with stone table and dark wood chairs beneath the bamboo grid canopy',
      },
    ],
    facts: {
      date: { zh: '2022 年 9 月', en: 'September 2022' },
      role: null,
      type: [
        { zh: '建筑与家具', en: 'Architecture & Furniture' },
        { zh: '可持续建构', en: 'Sustainable Tectonics' },
      ],
      extra: [
        {
          label: { zh: '地点', en: 'Location' },
          value: { zh: '上海 · 第 50 届 CIFF', en: 'Shanghai · 50th CIFF' },
        },
        {
          label: { zh: '规模', en: 'Specs' },
          value: [
            {
              zh: '907.5 ㎡（43.5 × 21 × 6 m）',
              en: '907.5 m² (43.5 × 21 × 6 m)',
            },
            {
              zh: '56 × 28 轴网 · 约 39,000 根竹竿',
              en: '56 × 28 grid · ~39,000 bamboo poles',
            },
          ],
        },
        {
          label: { zh: '合作方', en: 'Credits' },
          value: [
            { zh: 'CAMERICH 锐驰', en: 'CAMERICH' },
            {
              zh: '如恩设计 Neri&Hu（空间设计）',
              en: 'Neri&Hu (Space Design)',
            },
            {
              zh: '清华大学建筑设计研究院 · 经杰（结构）',
              en: 'THAD · Jing Jie (Structure)',
            },
            {
              zh: '清华大学建筑学院 · 张昕团队（灯光）',
              en: 'Tsinghua Architecture · Prof. Zhang Xin Team (Lighting)',
            },
          ],
        },
      ],
    },
    blocks: [],
    chapters: [
      {
        id: 'bamboo-matrix',
        shortTitle: { zh: '竹构矩阵', en: 'Matrix' },
        heading: { zh: '竹构矩阵', en: 'The Bamboo Matrix' },
        blocks: [
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/02-passage.jpg',
            alt: 'Elevated dark bridge descending into an endless illuminated grid of vertical and horizontal bamboo poles',
            width: 1000,
            height: 563,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-bamboo-field/06-gravel-plinth.jpg',
                alt: 'Lightweight bamboo lattice hovering above crushed white gravel beside a matte-black reception volume',
                width: 1000,
                height: 1500,
              },
              {
                src: '/media/camerich-bamboo-field/07-stair-matrix.jpg',
                alt: 'Matte-black staircase rising through the dense bamboo lattice above a recessed seating enclave',
                width: 1000,
                height: 1500,
              },
            ],
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/08-bamboo-joint.jpg',
            alt: 'Macro view of three-axis bamboo poles locked together with precision recessed metal joinery',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-bamboo-field/09-bridge-portal.jpg',
                alt: 'Central dark entry bridge piercing the warm illuminated bamboo elevation',
                width: 1000,
                height: 666,
              },
              {
                src: '/media/camerich-bamboo-field/10-pavilion-twilight.jpg',
                alt: 'Warm glowing bamboo grid set against cool blue exhibition-hall light and a dark tree silhouette',
                width: 1000,
                height: 667,
              },
            ],
          },
        ],
      },
      {
        id: 'central-atrium',
        shortTitle: { zh: '百变中庭', en: 'Atrium' },
        heading: { zh: '百变中庭', en: 'The Modular Atrium' },
        blocks: [
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/11-atrium-overhead.jpg',
            alt: 'High overhead perspective looking down into the central atrium anchored by a modular RUBIX sofa island',
            width: 1000,
            height: 636,
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/12-atrium-wide.jpg',
            alt: 'Wide atmospheric view across the central lounge with a warm glowing table lamp beneath the bamboo lattice ceiling',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/13-atrium-canopy.jpg',
            alt: 'Low panoramic view across the ivory modular sofa beneath the dense woven bamboo canopy',
            width: 1000,
            height: 667,
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/14-atrium-sofa.jpg',
            alt: 'Bright modular sofa and sculpted dark side table framed by matte-black walls and glowing bamboo structure',
            width: 1000,
            height: 750,
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/15-armchairs-high.jpg',
            alt: 'Elevated view of paired lounge armchairs, long timber credenza, and twin warm table lamps inside the atrium',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-bamboo-field/16-armchairs-vertical.jpg',
                alt: 'Pair of black-and-ivory lounge armchairs set against vertical bamboo columns',
                width: 1000,
                height: 1500,
              },
              {
                src: '/media/camerich-bamboo-field/17-sofa-overhead-detail.jpg',
                alt: 'Overhead geometric composition of modular sofa cushions and textured pale rug',
                width: 1000,
                height: 1500,
              },
            ],
          },
        ],
      },
      {
        id: 'tea-and-living',
        shortTitle: { zh: '轻茶与栖居', en: 'Living Enclaves' },
        heading: { zh: '轻茶与栖居', en: 'Tea Room & Living Enclaves' },
        blocks: [
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/05-tearoom.jpg',
            alt: 'Minimalist light tea room with veined stone table, dark curved wood chairs, and pale sideboard under the bamboo canopy',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-bamboo-field/18-tearoom-through-bamboo.jpg',
                alt: 'Glimpse through vertical bamboo stalks into the serene contemporary tea room',
                width: 1000,
                height: 1500,
              },
              {
                src: '/media/camerich-bamboo-field/19-tearoom-chair-detail.jpg',
                alt: 'Detail of curved dark timber tea chair meeting the veined marble table edge',
                width: 1000,
                height: 1500,
              },
            ],
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/20-study-enclave.jpg',
            alt: 'Timber study desk and minimalist wooden chairs enclosed in matte-black walls beneath the illuminated bamboo roof',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-bamboo-field/21-study-corridor.jpg',
                alt: 'Vertical passage framing a timber study chair and glowing dome lamp inside the bamboo sanctuary',
                width: 1000,
                height: 1500,
              },
              {
                src: '/media/camerich-bamboo-field/22-leather-sofa.jpg',
                alt: 'Warm ochre leather sofa nestled between dark matte partitions and vertical bamboo stalks',
                width: 1000,
                height: 1500,
              },
            ],
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/23-dining-enclave.jpg',
            alt: 'Dining room enclave with dark sculptural table, cognac leather chairs, and sideboard beneath the bamboo lattice',
            width: 1000,
            height: 750,
          },
          {
            type: 'image',
            src: '/media/camerich-bamboo-field/24-living-oblique.jpg',
            alt: 'Elevated oblique view of an intimate living enclave with modular sofa, marble table, and low cabinet',
            width: 1000,
            height: 667,
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/camerich-bamboo-field/25-corner-chairs.jpg',
                alt: 'Patterned accent chairs resting in a quiet matte-black corner beneath vertical bamboo columns',
                width: 1000,
                height: 1500,
              },
              {
                src: '/media/camerich-bamboo-field/26-round-table-detail.jpg',
                alt: 'Sculptural round table with ceramic vessel and dining chair under the glowing bamboo matrix',
                width: 1000,
                height: 1500,
              },
            ],
          },
        ],
      },
    ],
  }),
];

export const publishedProjects = projects.filter(
  (project): project is PublishedProject =>
    project.status !== 'draft' && project.status !== 'external',
);

export function getProject(slug: string) {
  return publishedProjects.find((project) => project.slug === slug);
}
