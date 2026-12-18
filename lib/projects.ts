import type {
  DetailLayout,
  LocalizedText,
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
  'layout' | 'blocks' | 'prototype' | 'chapters' | 'status'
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
    layout: 'showcase',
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
    logo: {
      src: '/media/schneider-electric-logo.png',
      alt: 'Schneider Electric logo',
    },
    title: { zh: '施耐德', en: 'Schneider Electric' },
    description: {
      zh: '一套面向工业现场 HMI 的多分辨率设计系统与交互原型，覆盖 1920 × 1080 至 480 × 272 六档物理屏尺寸，涵盖离线配置、系统设置与诊断监控。',
      en: 'A multi-resolution industrial HMI design system and interactive prototype spanning six panel sizes from 1920 × 1080 down to 480 × 272, covering offline configuration, system settings and diagnostics.',
    },
    prototype: {
      src: '/prototypes/schneider-electric/index.html',
      width: 1920,
      height: 1080,
      previewImage: '/media/prototypes/schneider-electric.png',
      hint: {
        zh: '进入全屏后可通过底部「控制器」实时切换 6 档物理屏分辨率；点击界面左下角按钮可切换浅色与深色主题。',
        en: 'Once launched, use Controls at the bottom to switch across all six physical panel resolutions, or toggle light and dark modes from the bottom-left sidebar.',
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
          label: { zh: '覆盖规格', en: 'Panel Specs' },
          value: [
            {
              zh: '6 档分辨率 · 5 级密度',
              en: '6 resolutions · 5 density tiers',
            },
            { zh: '浅色 / 深色双主题', en: 'Light & dark themes' },
          ],
        },
        {
          label: { zh: '演示说明', en: 'Demo Scope' },
          value: [
            { zh: '前端交互仿真原型', en: 'Browser simulation prototype' },
            { zh: '未接入真实工业设备', en: 'Not connected to field hardware' },
          ],
        },
      ],
    },
    chapters: [
      {
        id: 'multi-resolution-order',
        heading: {
          zh: '从 4.3 寸到 21 寸：同一套心智',
          en: 'One Mental Model from 4.3" to 21"',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '工业现场的 HMI 面板尺寸跨度极大——从嵌在机柜门上的 4.3 寸屏（480 × 272），到立在中控台的 21 寸宽屏（1920 × 1080）。如果只做简单等比缩放，小屏的字号会小到无法辨认，触控热区也会失效。项目将 6 档硬件分辨率收敛为 5 级语义密度策略：不改变信息架构与位置记忆，只按物理尺度的边界逐级收束网格列数、状态条标签与侧边导航形态，让工程师面对任何一块屏幕都无需重新学习。',
              en: 'Industrial field HMIs span a dramatic range of physical enclosures—from compact 4.3-inch cabinet panels (480 × 272) to 21-inch control-desk displays (1920 × 1080). Naive proportional scaling breaks legibility and touch targets at the lower end. Instead, six hardware resolutions are consolidated into five semantic density tiers: information architecture and spatial memory stay constant while card grids, status labels, and navigation rails step down cleanly across physical thresholds.',
            },
          },
          {
            type: 'diagram',
            id: 'schneider-density-matrix',
            caption: {
              zh: '图 01 · 六档物理分辨率按 1:4 比例叠加，标注结构收敛边界与五级语义密度参数。',
              en: 'Fig. 01 · Six physical panel resolutions overlaid at 1:4 scale, mapping structural convergence thresholds and five density tiers.',
            },
          },
          {
            type: 'scale-matrix',
            primary: {
              src: '/media/schneider-electric/plate-1920x1080-light.png',
              alt: 'Schneider Electric HMI Offline screen rendered at 1920 by 1080 large density',
              width: 1920,
              height: 1080,
              meta: '1920 × 1080 · large',
              label: {
                zh: '3 列主卡片 · 284 px 完整侧栏与文字状态条',
                en: '3-col cards · 284 px rail & labeled status strip',
              },
            },
            secondary: [
              {
                src: '/media/schneider-electric/plate-1024x600-light.png',
                alt: 'Schneider Electric HMI Offline screen rendered at 1024 by 600 medium density',
                width: 1600,
                height: 937,
                meta: '1024 × 600 · medium',
                label: {
                  zh: '2 列卡片 · 188 px 紧凑侧栏',
                  en: '2-col cards · 188 px rail',
                },
              },
              {
                src: '/media/schneider-electric/plate-480x272-light.png',
                alt: 'Schneider Electric HMI Offline screen rendered at 480 by 272 compact density with icon-only sidebar',
                width: 1100,
                height: 623,
                meta: '480 × 272 · compact',
                label: {
                  zh: '48 px 纯图标导航 · 纯图标状态条',
                  en: '48 px icon rail · icon-only status',
                },
              },
            ],
            caption: {
              zh: '图 02 · 同一离线配置首页在三类代表屏宽下的实机渲染：大屏展开信息密度，小屏退去冗余文字、保住触控操作区。',
              en: 'Fig. 02 · The same Offline home screen rendered across three representative panel classes—expanding density on large screens while stripping redundant labels on compact panels.',
            },
          },
        ],
      },
      {
        id: 'ambient-themes',
        heading: {
          zh: '强光车间与暗室值守',
          en: 'Daylight Floor & Dark Control Room',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '工厂屏幕很少停留在理想的室内光照里：白天要对抗顶灯与天窗反光，夜间值守室又要避免大面积亮白界面刺眼。设计系统内置浅色与深色两套工业高对比语义主题——深色模式并非简单反色，而是将画布沉降至低眩光深灰（#090B0C）、将品牌绿明度由 #3DCD58 压低至 #008029，同时保持断连告警与在线状态的即时辨识度。',
              en: 'Factory panels rarely sit in controlled office lighting: by day they fight overhead glare, and during night shifts bright white surfaces cause rapid visual fatigue. The system pairs two high-contrast industrial themes—dark mode is not a naive inversion, lowering canvas luminance to #090B0C and stepping brand green down from #3DCD58 to #008029 while preserving instant recognition of active links and disconnection alarms.',
            },
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/schneider-electric/plate-1920x1080-light.png',
                alt: 'Schneider Electric HMI Offline home screen in high-contrast light mode',
                width: 1920,
                height: 1080,
                meta: 'LIGHT · #EEF0F2',
                label: {
                  zh: '浅色高对比 · 强光产线环境',
                  en: 'High-contrast light · Bright shop floor',
                },
              },
              {
                src: '/media/schneider-electric/plate-1920x1080-dark.png',
                alt: 'Schneider Electric HMI Offline home screen in low-glare dark mode',
                width: 1920,
                height: 1080,
                meta: 'DARK · #090B0C',
                label: {
                  zh: '深色低眩光 · 暗室值守环境',
                  en: 'Low-glare dark · Dim control room',
                },
              },
            ],
            caption: {
              zh: '图 03 · 浅色与深色主题同屏对照：告警红（Secure Connect）与运行状态在两种照度环境中维持一致的视觉层级。',
              en: 'Fig. 03 · Side-by-side comparison of light and dark themes, keeping fault states (Secure Connect) and status hierarchy consistent across ambient lighting conditions.',
            },
          },
        ],
      },
      {
        id: 'safeguards',
        heading: {
          zh: '信息架构与现场防误操作',
          en: 'Architecture & Field Safeguards',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '分散的以太网、无线 4G/Wi-Fi、VPN、IO 与串口自检被收拢进「离线配置 / 系统设置 / 诊断监控」三大主域，顶部常驻硬件状态条可一键直达对应配置页。面对站立操作与戴手套触控的现场容错需求，所有配置子页统一采用主卡片分组，并植入防误操作护栏：未保存修改离开时强制二次确认，数值输入自动唤起带边界校验（Min / Max）的大键距虚拟小键盘，降低现场配错网络参数的风险。',
              en: 'Ethernet, 4G/Wi-Fi, VPN, IO, and serial self-tests are consolidated under three primary domains—Offline, System, and Diagnostics—with a persistent top strip acting as direct hardware shortcuts. Designed for standing operators and gloved touch input, every subpage follows a unified master-card layout reinforced with field safeguards: navigating away with unsaved edits triggers a confirmation guard, while numeric fields summon range-bounded (Min / Max) touch keypads to prevent invalid network configurations.',
            },
          },
          {
            type: 'plate-pair',
            items: [
              {
                src: '/media/schneider-electric/plate-unsaved-guard.png',
                alt: 'Unsaved Changes confirmation modal intercepting navigation on the Network configuration screen',
                width: 1600,
                height: 900,
                meta: 'SAFEGUARD · 01',
                label: {
                  zh: '未保存修改离开拦截弹窗',
                  en: 'Unsaved-changes navigation guard',
                },
              },
              {
                src: '/media/schneider-electric/plate-numeric-keypad.png',
                alt: 'Range-bounded on-screen numeric keypad for IP Address octet input showing Min 0 and Max 255',
                width: 1600,
                height: 900,
                meta: 'SAFEGUARD · 02',
                label: {
                  zh: '范围约束工业触控小键盘',
                  en: 'Range-bounded touch numeric keypad',
                },
              },
            ],
            caption: {
              zh: '图 04 · 现场防错细节：左为参数变更后切换导航时的拦截确认，右为 IP 分段输入自动唤起的范围约束数字键盘（0–255）。',
              en: 'Fig. 04 · Field error prevention: unsaved-changes interception on navigation (left) and the range-constrained numeric keypad (0–255) summoned for IP octets (right).',
            },
          },
        ],
      },
    ],
  }),
  createShowcaseProject({
    slug: 'camerich-interaction',
    publishedAt: '2023-03-19',
    layout: 'showcase',
    title: {
      zh: '“合”之内外 · 锐驰白盒子展厅',
      en: 'Interaction · CAMERICH Pavilion',
    },
    description: {
      zh: '第 51 届中国（广州）国际家具博览会 CAMERICH 锐驰 436 ㎡「白盒子」现代合院展厅，以长窗、青砖与树影打破空间内外边界，在家具与建筑之间建立自然共生的居住情境。',
      en: 'A 436 m² “White Box” modern courtyard pavilion for CAMERICH at the 51st CIFF Guangzhou, blurring interior and exterior boundaries through horizontal framing windows, blue-gray brick, and dappled tree shadows.',
    },
    cover: {
      src: '/media/camerich-interaction/01-lounge-window.jpg',
      alt: 'Minimalist white lounge and horizontal framing window opening to a courtyard inside the CAMERICH pavilion',
    },
    galleryAspect: '3 / 2',
    gallery: [
      {
        src: '/media/camerich-interaction/01-lounge-window.jpg',
        alt: 'Minimalist sofa and horizontal framing window in the CAMERICH White Box pavilion',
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
        id: 'overview',
        heading: { zh: '项目概览', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '「“合”之内外」以中国传统园林与合院文化为线索，在 436 ㎡ 的白色建筑体量内组织出 4 大功能与 10 个生活分区。大面积素白墙面切出修长水平长窗，在保障私密尺度的同时联通内外视线与光线；地面由室内木面过渡至室外青砖，配合曲径动线、无障碍入口坡道与投射在白墙上的树影，弱化展厅与庭院的边界。',
              en: 'Drawing from traditional Chinese gardens and courtyard (he-yuan) architecture, Interaction organizes four functions and ten living zones inside a 436 m² matte-white volume. Long horizontal windows cut through solid planes to link sightlines and daylight without sacrificing calm enclosure, while pale interior timber transitions onto blue-gray brick paving, meandering paths, an accessible entrance ramp, and dappled botanical shadows.',
            },
          },
        ],
      },
      {
        id: 'gallery',
        heading: { zh: '现场摄影', en: 'Photography' },
        hideHeading: true,
        blocks: [{ type: 'gallery' }],
      },
      {
        id: 'furniture-and-space',
        heading: { zh: '家具与空间关系', en: 'Furniture & Space' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '展厅中将 RUBIX 魔方沙发、大理石茶桌、弧形落地灯与当代茶空间单品嵌入建筑序列：家具并非孤立陈列在展台之上，而是与墙洞借景、青砖肌理和光影变化构成互为依存的整体，传递人与空间、自然和谐共生的现代居住图景。',
              en: 'Rather than placing pieces on isolated plinths, the RUBIX modular sofa, stone tea table, curved floor lamp, and contemporary tea-room furniture are woven directly into the architectural sequence—interacting with framed window views, brick texture, and shifting light.',
            },
          },
        ],
      },
    ],
  }),
  createShowcaseProject({
    slug: 'camerich-bamboo-field',
    publishedAt: '2022-09-05',
    layout: 'showcase',
    title: {
      zh: '结构的维度 · 竹林空间',
      en: 'The Structural Field · Bamboo Pavilion',
    },
    description: {
      zh: '第 50 届中国（上海）国际家具博览会 CAMERICH 锐驰携手如恩设计共建的 907.5 ㎡ 可持续竹构展亭，以 56 × 28 轴网与约 39,000 根竹竿构筑十处自然沉静的人文空间。',
      en: 'A 907.5 m² sustainable bamboo pavilion co-created by CAMERICH and Neri&Hu at the 50th CIFF Shanghai, weaving ten serene living spaces within a 56 × 28 structural grid of ~39,000 bamboo poles.',
    },
    cover: {
      src: '/media/camerich-bamboo-field/00-poster.jpg',
      alt: 'Full architectural facade of The Structural Field bamboo pavilion with central dark bridge entrance over crushed gravel',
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
        id: 'overview',
        heading: { zh: '项目概览', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '「结构的维度」以可持续再生的竹材为媒介，围绕「自然与人工」「混沌与圣所」「物件与观者」「传统与创新」四组二元关系展开空间实验。理性克制的竹构矩阵在喧闹的展会大厅中围合出一座静谧圣所，以轻盈、模块化且可循环的建构方式回应低碳人居议题。',
              en: 'The Structural Field uses renewable bamboo to explore four dualities—Nature vs. Artificial, Chaos vs. Sanctuary, Object vs. Viewer, and Tradition vs. Innovation. Inside a bustling trade fair hall, the rational bamboo matrix carves out a quiet sanctuary built through lightweight, modular, and recyclable tectonics.',
            },
          },
        ],
      },
      {
        id: 'gallery',
        heading: { zh: '现场摄影', en: 'Photography' },
        hideHeading: true,
        blocks: [{ type: 'gallery' }],
      },
      {
        id: 'structure-and-living',
        heading: {
          zh: '建构秩序与栖居场景',
          en: 'Tectonic Order & Living Zones',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '整座竹构体量长 43.5 米、宽 21 米、高 6 米，由 56 × 28 轴网组织约 39,000 根竹竿、2,000 ㎡ 竹板、40 吨碎石及 27,500 余组金属连接件装配而成。黑色围合墙面与碎石步道在竹林中嵌入十处沉静的人文起居场景，涵盖配备 RUBIX 魔方沙发的百变中庭与竹影天顶下的轻茶室。',
              en: 'Measuring 43.5 m × 21 m × 6 m, the pavilion assembles roughly 39,000 bamboo poles, 2,000 m² of bamboo boards, 40 tons of crushed gravel, and over 27,500 metal connectors on a 56 × 28 grid. Matte black enclosure walls and gravel paths carve out ten tranquil domestic scenes—from a modular RUBIX sofa atrium to a light tea room beneath the woven bamboo canopy.',
            },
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
