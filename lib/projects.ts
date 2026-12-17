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
} from './writing';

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
    {
      label: { zh: '时间', en: 'Date' },
      value: overrides.date ?? { zh: publishedAt, en: publishedAt },
    },
    {
      label: { zh: '角色', en: 'Role' },
      value: overrides.role ?? SHOWCASE_FACT_DEFAULTS.role,
    },
    {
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
      zh: '面向煤矿呼吸防护的软硬协同全生命周期系统：以“以检代换 + 以旧换新”重构服务站、管理控制台、移动端与监控大屏四端体验，并用可运行仿真原型验证完整状态闭环。',
      en: 'An end-to-end hardware-software lifecycle system for mining respiratory protection—unifying kiosk, operations console, mobile, and monitoring wallboard around test-driven replacement and verifiable return-to-issue workflows.',
    },
    prototype: {
      src: '/prototypes/filtra/index.html?embed=portfolio',
      width: 1920,
      height: 1080,
      allow: 'fullscreen; camera',
      controls: {
        autoStartScenario: false,
        resetMode: 'message',
      },
    },
    facts: {
      date: { zh: '2026 年 12 月', en: 'December 2026' },
      role: [
        { zh: '产品与交互设计', en: 'Product & Interaction Designer' },
        { zh: '领域建模与原型', en: 'Domain Modeling & Prototyping' },
      ],
      type: [
        { zh: '复杂系统设计', en: 'Complex systems' },
        { zh: '工业 HMI', en: 'Industrial HMI' },
        { zh: '软硬协同', en: 'Hardware-software UX' },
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
              zh: '在煤矿等高粉尘作业场景中，防尘口罩滤盒的更换长期面临两难：按固定周期发放，低尘区队换早浪费、高尘区队换晚危险；按需自由领取缺乏客观依据，既容易多领囤积，也会让工人因怕麻烦而拖延更换。上一代“检测回收柜 + 第三方发放柜 + 后台”组合把设备按采购来源割裂，且仅靠光栅计数与可手改额度，账目不可追溯、跨机同步脆弱。',
              en: 'In high-dust mining environments, respirator filter replacement faces a persistent dilemma: fixed schedules waste filters in low-dust teams while leaving high-dust workers under-protected, whereas free on-demand pickup invites both hoarding and delayed replacement. The earlier generation split a test-and-recycle cabinet, a third-party vending machine, and a backend by vendor rather than user journey—relying on optical drop counts and manually editable quotas that broke auditability.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '滤盾（Filtra）从第一性原理重构这套软硬件系统：用客观物理数据决定什么时候换滤盒，把换新做成一个可信、可追溯、目标 60 秒内完成、几乎零摩擦的多端闭环。',
              en: 'Filtra re-architects the system from first principles around one goal: let objective physical measurements decide when to replace a filter, turning replacement into a trustworthy, traceable, near-zero-friction loop targeting completion within 60 seconds.',
            },
          },
        ],
      },
      {
        id: 'modeling',
        heading: { zh: '问题推导与领域建模', en: 'First-principles modeling' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '颗粒物滤盒积尘后，真正恶化的是 85 L/min 标定流量下的吸气阻力。阻力过大时，重体力作业中的工人会本能地拉下面罩透气，防护瞬间归零。由此确立“以检代换”与“以旧换新”双内核，并用五项机制补齐闭环：一物一码（RFID）与“检测口即回收口”从物理结构杜绝调包；只追加额度账本区分挣得额度与配给额度，禁止直接改余额；版本化判废规则在调参前先用近 30 天历史数据重算影响；一体化模块化服务站减少跨机跑动；带芯片快换适配器与型号无关额度解除跨品牌锁定。',
              en: 'As particulate filters load with dust, breathing resistance—not filtration efficiency—is what degrades first, pushing workers under heavy exertion to pull down their masks and lose protection altogether. That anchors the dual core of test-based replacement and return-to-issue accountability, reinforced by five safeguards: item-level RFID paired with a unified test-and-recycle port to prevent swapping; an append-only credit ledger separating earned and allotted credits; versioned rejection rules with 30-day historical impact previews; a modular all-in-one kiosk; and chipped quick-swap adapters with model-agnostic credits.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '系统同时将核心指标从“本月发放量”转向“防护达标率”（当前在用滤盒处于有效状态的人数 ÷ 在岗人数），直接回应安全管理最关心的问题：此刻每个下井的人是否被有效保护。',
              en: 'The north-star metric also shifts from raw issuance volume to Protection Compliance Rate—active workers currently holding valid filters divided by active workforce—directly answering whether every worker going underground is protected right now.',
            },
          },
        ],
      },
      {
        id: 'terminals',
        heading: { zh: '四端协同架构', en: 'Multi-terminal architecture' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '系统按角色、视距、停留时长与任务闭环重构为四个协同端，共享同一套领域状态与跨窗口实时事件流。滤盾服务站（1920 × 1080 井口触屏 + 双实体键）面向戴手套站立操作的矿工，采用无感识别与自动推进流程，以“通气余量 % + 预计可用天数”替代冰冷的 Pa 数值，并在无手机环境下提供补发申请、面罩尺码、隐私撤回与佩戴教学等等价入口，同时支持浅色/深色双主题与中英双语。',
              en: 'Rather than mirroring hardware vendors, Filtra splits into four synchronized terminals sharing one domain state and real-time event stream. The Service Station (1920 × 1080 touchscreen with dual physical keys) serves gloved miners with passive identification and auto-advancing flows, translating raw Pascals into breathing margin percentage and estimated days left while covering full phone-free workflows across light/dark themes and Chinese/English locales.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '管理控制台划分为场地运营与设备运维双工作区，提供待办驱动首页、人员/滤盒/服务站对象时间线、规则影响预估、10 维健康矩阵、遥测曲线与标准件校准闭环；移动端（企微内嵌视角）围绕区队长审批、库管补给、现场运维与矿工查询提供 10 秒快操作；1920 × 1080 监控大屏集中呈现防护达标率、区队对比、消耗预测与多站库存水位。',
              en: 'The Management Console divides into Site Operations and Device Operations workspaces with action-driven queues, entity-centric timelines, 30-day rule impact previews, a 10-dimension station health matrix, telemetry curves, and calibration tracking. The Mobile Companion (embedded enterprise-chat view) provides fast role-tailored flows for team leaders, warehouse keepers, technicians, and workers, while the 1920 × 1080 Command Wallboard surfaces compliance rates, team comparisons, consumption forecasts, and station stock levels.',
            },
          },
        ],
      },
      {
        id: 'constraints',
        heading: {
          zh: '工程约束与取舍',
          en: 'Engineering constraints & trade-offs',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '面向断网、断电、煤尘与卡货常态，方案在状态机中前置了离线兜底与物理提交点：服务站本地缓存快照并支持断网作业，恢复联网后按唯一事件 ID 幂等对账，离线领取受透支上限约束；额度和归属只在传感器确认落仓或取走后提交，断电时锁紧检测口，宁可少记事后补也不多扣工人额度。',
              en: 'Designed for intermittent connectivity, power cuts, coal dust, and mechanical jams, the state machine enforces offline resilience and sensor-verified commit points. Stations cache snapshots locally, cap offline overdrafts, and reconcile queued events idempotently upon reconnect. Credits mutate only after physical sensors confirm disposal or pickup, keeping test ports locked during power loss to avoid over-deducting workers.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '单检测口故障自动降级为单口依次检测，货道卡货自动切换备用货道，满仓或缺货在主页前置提示；工人中途走开时，未取走的新滤盒回收至 24 小时暂存货道且不扣额度，遗留旧滤盒则按对称规则托管回收。对于超限报失或单带滤盒，采用“先发保障当班防护 + 区队长事后复核”的权衡，避免把安全风险转嫁给一线工人。',
              en: 'Hardware faults degrade gracefully: a failed port falls back to sequential single-port testing, jammed lanes reroute, and full bins or stockouts are surfaced before a worker inserts a cartridge. Walk-away timeouts retract unclaimed new filters into a 24-hour reserved lane without charging credits, while exceptional losses use an issue-now, audit-later rule so shift safety is never blocked by paperwork.',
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
              zh: '原型默认进入滤盾服务站 1 号站。点击画布下方收起胶囊左侧的四宫格图标可打开「四端任务视图」，在服务站、管理控制台、移动端与监控大屏之间切换，也可以点击卡片右上角在新标签页同时打开多个终端，体验通过 BroadcastChannel 的跨端实时联动。',
              en: 'The prototype opens on Service Station 1. Select the four-square icon on the collapsed pill inside the prototype to open the four-terminal Task View and switch between the station, console, mobile view, and monitoring wallboard—or open multiple terminals in separate tabs to observe live cross-window synchronization over BroadcastChannel.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '点击胶囊右侧「展开控制器」可调出完整演示控制栏，触发有人靠近、刷定位卡、插入滤盒、人脸识别、矿方补货、标准件校准、故障降级或按内置剧本逐步推进；也可使用其中的重置动作恢复初始仿真状态。',
              en: 'Expand the controller pill to access the full simulation dock—triggering approach detection, badge scans, cartridge insertion, face scan, replenishment, calibration, fault degradation, and guided scenarios, or resetting the simulated mine state.',
            },
          },
        ],
      },
      {
        id: 'scope',
        heading: {
          zh: '演示范围与待验证假设',
          en: 'Scope & open hypotheses',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '本阶段交付为系统重构方案与纯前端可交互仿真原型（内置 240 人、6 区队、3 台服务站、6 个月约 6,700 条滤盒履历的确定性仿真数据），尚未进入矿山现场部署试点，未连接真实设备或云端服务；页面中涉及的公司、矿井与型号均为脱敏示例。',
              en: 'This phase delivers a system architecture and a browser-only interactive prototype backed by a deterministic simulator (240 workers, 6 teams, 3 stations, and ~6,700 filter records spanning 6 months). It has not yet entered live mine pilot deployment and connects to no real hardware or cloud services; all company, site, and model names are anonymized examples.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '四端信息架构、正常与异常会话状态机、跨端联动、规则重算与离线对账流已在仿真原型中跑通；工人拉下面罩的真实频次、RFID 双口近场隔离度、“检测口即回收口”在煤尘环境下的气密与寿命、煤灰与安全帽下的人脸识别率，以及默认判废阈值与达标周期，仍需在硬件样机与 1–3 个月现场试点中实测校准。',
              en: 'While the multi-terminal flows, state machines, live sync, rule recalculation, and offline reconciliation are validated in simulation, key assumptions remain to be calibrated in hardware prototyping and a 1–3 month field pilot: actual mask pull-down frequency, adjacent-port RFID isolation, dust durability of the unified test-and-recycle port, facial recognition under coal dust and hard hats, and empirical rejection thresholds.',
            },
          },
        ],
      },
    ],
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
      controls: false,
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
        { zh: '工业设计', en: 'Industrial design' },
        { zh: '交互设计', en: 'Interaction design' },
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
              zh: '施耐德工业现场 HMI 需要部署在尺寸跨度极大的硬件面板上——从 4.3 寸的 480 × 272 到 21 寸的 1920 × 1080。项目核心是用一套统一的设计系统与信息架构，把分散的网络、IO、无线 4G/Wi-Fi、VPN、串口自检与系统诊断整合进来，让工程师无论面对哪一种规格的屏幕，都能沿用同一套操作心智完成调试。',
              en: 'Industrial field HMIs are deployed across panels that vary dramatically in physical size—from compact 480 × 272 screens to full-HD 1920 × 1080 displays. The core goal of this project is a single design system and information architecture that brings network, IO, wireless 4G/Wi-Fi, VPN, serial self-tests and diagnostics together, so engineers follow the same mental model regardless of panel size.',
            },
          },
        ],
      },
      {
        id: 'design-system',
        heading: {
          zh: '多分辨率与日夜设计系统',
          en: 'Multi-resolution & theming',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '为避免简单等比缩放导致小屏文字过小或触控区失效，系统将 6 档分辨率归纳为 5 级密度策略，通过语义 Token 联动控制字号、间距、卡片与触控目标尺寸。在 800 × 480 及以下规格中，顶部硬件状态条自动隐去文字仅保留图标；进入 480 × 272 紧凑模式后，左侧导航转为纯图标布局、日夜切换收起为单按钮，并配合零位移悬浮滚动条维持稳定版面。同时提供浅色与深色两套工业高对比主题，适配强光车间与暗室值守环境。',
              en: 'Instead of naive proportional scaling—which makes text illegible and touch targets unusable on small panels—the system maps six resolutions onto five density profiles driven by semantic tokens for typography, spacing and control sizing. At 800 × 480 and below, top status blocks drop labels for icons; in the 480 × 272 compact profile, the sidebar collapses to icon-only navigation and a single-button theme toggle, paired with zero-shift overlay scrollbars. Both light and dark high-contrast industrial themes are built in for bright shop floors and dim control rooms.',
            },
          },
        ],
      },
      {
        id: 'interaction',
        heading: {
          zh: '信息架构与防误操作',
          en: 'Information architecture & safeguards',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '界面围绕「离线配置 / 系统设置 / 诊断监控」三大主模块展开，顶部常驻 ETH、Wi-Fi、4G 与 VPN 硬件状态条，点击即可直达对应配置页。所有子页面统一采用主卡片式分组，并加入面向现场触控的防误操作机制：修改参数后直接离开页面会触发未保存更改拦截弹窗，输入框自动唤起数字或全尺寸虚拟键盘，保存动作提供明确的过程与结果反馈。',
              en: 'Navigation is structured around three primary sections—Offline, System and Diagnostics—while a persistent top strip surfaces ETH, Wi-Fi, 4G and VPN states as direct shortcuts to their configuration pages. Sub-pages share a unified master-card layout with field-oriented safeguards: navigating away with unsaved edits triggers a confirmation guard, inputs summon numeric or full on-screen keyboards, and save actions provide explicit progress and outcome feedback.',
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
              zh: '原型默认以 1920 × 1080 进入离线配置主页。点击底部工具条右侧的「原型控制台」，可在 6 档实体屏分辨率间实时切换，重点对比 1920 × 1080、1024 × 600 与 480 × 272 下的导航、状态条与表单密度变化。你也可以进入 Network 或 Wireless 任意修改一项参数后切换页面触发未保存拦截，点击左下角开关切换日夜主题，或体验串口自检与诊断轮询。',
              en: 'The prototype opens on Offline Configuration at 1920 × 1080. Open Prototype controls from the bottom bar to switch across all six panel resolutions—comparing 1920 × 1080, 1024 × 600 and 480 × 272 shows how navigation, status strips and form density adapt. You can also edit any parameter in Network or Wireless and switch pages to trigger the unsaved-changes guard, toggle light/dark themes from the bottom-left sidebar, or run serial self-tests and diagnostic polls.',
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
              zh: '本作品为纯前端交互原型，所有网络接口、串口自检、Wi-Fi 扫描、VPN 状态与诊断轮询均为本地模拟数据，未连接真实工业设备或云端服务。点击控制台中的「重新开始」或刷新页面可恢复初始演示状态。',
              en: 'This prototype runs entirely in the browser with simulated states for network interfaces, serial self-tests, Wi-Fi scanning, VPN status and diagnostic polling, and is not connected to field hardware or cloud services. Use Restart demo or reload the page to restore the initial state.',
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
