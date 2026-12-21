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
  /** Custom label for the centered launch button on the editorial prototype plate. */
  ctaLabel?: LocalizedText;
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
    publishedAt: '2026-12-20',
    layout: 'editorial',
    logo: {
      src: '/media/filtra-logo.svg',
      alt: 'Filtra logo',
    },
    title: {
      zh: '滤盒全生命周期系统',
      en: 'Filter Lifecycle System',
    },
    description: {
      zh: '这是面向煤矿高粉尘作业的防尘滤盒全生命周期系统——通过井口一体化服务站、管理控制台、企微移动端与调度大屏四端协同，把入井前“该不该换滤盒”的扯皮，变成用 85 L/min 吸气阻力说话、60 秒内完成的自动测换闭环。项目从物理本质与「白纸开矿」从零重构整套软硬流程，交付可实时联动的四端仿真原型，关联系统方案已形成专利申请公开 CN122367044A。',
      en: 'A hardware-software lifecycle system for particulate respirator cartridges in high-dust coal mining. Connecting a pithead self-service kiosk, operations console, WeCom mobile companion, and control-room wallboard, it replaces guesswork and disputes over cartridge replacement with an objective 85 L/min breathing-resistance check completed in under 60 seconds. Rebuilt from first principles and Day-0 mine onboarding as a live four-terminal prototype, the underlying system architecture is published under patent application CN122367044A.',
    },
    editorial: {
      placard: [
        {
          text: { zh: '滤盾（Filtra）', en: 'Filtra' },
        },
        {
          text: { zh: '煤矿呼吸防护 · 软硬协同', en: 'Mining Respiratory UX' },
        },
        {
          text: {
            zh: '四端架构与可运行原型',
            en: '4-Terminal System & Prototype',
          },
        },
        {
          text: { zh: '产品、交互与领域建模', en: 'Product, UX & Modeling' },
        },
        {
          text: { zh: '2026', en: '2026' },
        },
      ],
      opening: {
        zh: '这是面向煤矿高粉尘作业的防尘滤盒全生命周期系统——通过井口一体化服务站、管理控制台、企微移动端与调度大屏四端协同，把入井前“该不该换滤盒”的扯皮，变成用 85 L/min 吸气阻力说话、60 秒内完成的自动测换闭环。项目从物理本质与「白纸开矿」从零重构整套软硬流程，交付可实时联动的四端仿真原型，关联系统方案已形成专利申请公开 CN122367044A。',
        en: 'A hardware-software lifecycle system for particulate respirator cartridges in high-dust coal mining. Connecting a pithead self-service kiosk, operations console, WeCom mobile companion, and control-room wallboard, it replaces guesswork and disputes over cartridge replacement with an objective 85 L/min breathing-resistance check completed in under 60 seconds. Rebuilt from first principles and Day-0 mine onboarding as a live four-terminal prototype, the underlying system architecture is published under patent application CN122367044A.',
      },
    },
    prototype: {
      src: '/prototypes/filtra/index.html?embed=portfolio',
      width: 1920,
      height: 1080,
      previewImage: '/media/prototypes/filtra.png',
      ctaLabel: {
        zh: '运行四端仿真原型',
        en: 'Launch 4-Terminal Prototype',
      },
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
            {
              zh: '37 页 V2.0 服务站 · 17 剧本',
              en: '37 V2.0 station views · 17 scripts',
            },
          ],
        },
        {
          label: { zh: '专利公开', en: 'Patent' },
          value: [
            { zh: 'CN122367044A', en: 'CN122367044A' },
            { zh: '关联方案申请公开', en: 'Published application' },
          ],
        },
      ],
    },
    chapters: [
      {
        id: 'physical-essence',
        shortTitle: { zh: '物理本质', en: 'First Principles' },
        heading: {
          zh: '换滤盒不是领耗材：先是安全问题，其次才是成本',
          en: 'Cartridge Replacement Is a Safety Problem First, Cost Second',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '在煤矿等高粉尘作业场景里，防尘滤盒更换长期卡死在一个三输死结里：按固定周期发（比如每周一对），低尘辅助队滤盒还远没堵就被提前扔掉，高尘采煤队却早早喘不上气；敞开按需去库房领，既缺乏依据容易囤积浪费，又让一线工人怕看库管脸色、被质疑浪费而硬扛不换。最初拿到的需求清单只是一份零散的功能表格，甚至缺了入库盘点与发放环节——如果照着清单画界面，换再多皮肤也解不开背后的激励死结。',
              en: 'In high-dust coal mining, cartridge replacement is stuck in a three-way dead end. Issuing on a fixed calendar schedule wastes half-fresh cartridges in low-dust crews while leaving high-dust crews suffocating before replacement day; open-ended warehouse requests lack objective grounds, inviting hoarding on one side and workers enduring clogged filters out of fear of being blamed for waste on the other. The initial requirements were only a scattered feature spreadsheet missing even receiving and dispensing—skinning those screens could never fix the underlying incentive loop.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '真正扭转产品方向的，是回到颗粒物滤盒的物理本质：滤盒积尘后过滤效率并不会突然崩塌，真正恶化的是透气性——即在 85 L/min 标定流量下的吸气阻力越来越大。矿工在井下干重体力活，一旦憋得难受，最本能的反应是把面罩拉下来透口气；就在拉下来的那一刻，呼吸防护瞬间归零，尘肺病正是在这些时刻里累积出来的。所以“什么时候换”首先是安全问题，其次才是成本问题。',
              en: 'The turning point came from returning to the physical failure mode of particulate filters. Dust loading does not abruptly destroy filtration efficiency; what degrades is breathability—inhalation resistance under a calibrated 85 L/min flow climbs steadily. Doing heavy physical work underground, a miner who feels starved for air instinctively pulls the respirator down to catch a breath. In that split second, respiratory protection drops to zero, and pneumoconiosis accumulates in exactly those moments. Deciding when to replace is therefore a safety problem first and a cost problem second.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-resistance-loop',
          },
          {
            type: 'paragraph',
            text: {
              zh: '顺着这条物理因果，整套系统的双内核水落石出：用客观吸气阻力决定该不该换（以检代换），同时确保判废件真正退出使用、新件发给本人（以旧换新）。管理层的北极星指标也随之从“本月发了多少个”扭转为「防护达标率」——在岗下井人员中，此刻在用滤盒处于有效状态的比例。前者只回答花了多少钱，后者才直接回答安全管理最关心的事：今天下井的人有没有被真正保护。',
              en: 'From that physical cause, the system’s two core pillars follow directly: measure breathing resistance to decide replacement objectively (measure-to-replace), and ensure discarded units truly exit circulation while new pairs reach the same worker (old-for-new exchange). The management North Star shifts accordingly from “how many cartridges did we spend this month” to Protection Compliance Rate—the share of active underground workers wearing valid cartridges right now. The first measures expense; the second answers whether today’s shift is actually protected.',
            },
          },
        ],
      },
      {
        id: 'mechanism-lifetime',
        shortTitle: { zh: '机制与寿命', en: 'Locks & Life' },
        heading: {
          zh: '堵住物理与账本漏洞，为什么不能按日历天算寿命',
          en: 'Physical Commit Locks, and Why Calendar Days Mislead',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '上一代方案用“检测回收柜 + 第三方售货机 + Web 后台”拼出闭环，但实操中暴露出三个硬伤：回收口靠光栅数“有东西掉下去”，测完判废后随手丢进异物就能骗额度；后台管理员还能直接手改余额，账目无从追溯；检测与发放拆成两台机器，工人要跑两趟还凭空造出跨机同步故障。根因在于旧方案管的是数据库里的数字计数，而不是物理世界里的滤盒。',
              en: 'The legacy setup stitched together a test-and-recycle kiosk, a third-party vending machine, and a web admin panel, exposing three structural cracks: an optical drop counter could be fooled by tossing any scrap into the chute; admins could directly overwrite credit balances with no audit trail; and splitting testing and dispensing across two machines forced miners to queue twice while creating cross-machine sync failures. Its root flaw was managing abstract database counters instead of physical cartridges.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '新架构把物理动作和数字记账锁成一条不可篡改的链：每只滤盒模内植入一物一码 RFID；判废后检测口直接向后松开，让旧盒直落单向回收仓——“检测口即回收口”，从结构上杜绝调包；额度改为只追加账本（Append-Only），彻底取消手动改余额，严格区分永不过期的挣得额度与带效期的配给额度，且额度归属个人不绑定品牌型号；所有账本写入必须晚于传感器的物理提交点，断电时检测口保持锁紧，来电按 CRC 日志恢复，宁可少记事后补，绝不多扣工人额度。',
              en: 'The redesigned model locks physical actions and ledger writes into one unbroken chain. Each cartridge carries an in-mold RFID tag with an individual lifecycle. When a cartridge fails inspection, the test port releases directly backward into a one-way recycle bin—the test port is the recycle chute, making mid-air swaps physically impossible. Credits live in an append-only ledger with no manual balance edits, separating earned credits from time-limited allowances and decoupling personal credit from cartridge brand or model. Every ledger write waits for a sensor-verified physical commit point; on power failure, ports stay locked and replay CRC logs on restart—preferring under-recording over ever over-deducting a worker.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-commit-chain',
          },
          {
            type: 'paragraph',
            text: {
              zh: '推演过程中还撞出了一个极隐蔽的算法坑：一线工人看不懂“187 Pa”，只关心“还能撑多久”。但如果系统简单拿“已消耗余量 ÷ 间隔日历天数”反推剩余天数，会在两个场景下彻底失真——全新滤盒刚领即测没有速率依据，强行报天数纯属瞎猜；更危险的是请假与井上培训会污染时间分母：假设领盒过了 3 天，其中 2 天休班、实际只下井 1 天，按日历天会把堵塞速度低估成真实的 1/3，把只剩 2 个班的滤盒误报成“还能用 7 天”，直接踩破安全红线。',
              en: 'Stress-testing also surfaced a dangerous estimation flaw. Miners cannot act on “187 Pa”—they want to know how much longer a cartridge will last. Yet computing remaining days from “margin lost ÷ elapsed calendar days” breaks down in two ways: brand-new units tested right after issue have no wear rate to extrapolate; worse, days off or surface training silently corrupt the denominator. If a miner takes two days off out of three and works only one shift underground, dividing by three calendar days underestimates clogging speed by 3×, reporting “7 days left” on a cartridge with roughly two shifts remaining.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-lifetime-math',
          },
          {
            type: 'paragraph',
            text: {
              zh: '滤盒积尘的真实自变量不是日历天数，而是有效井下暴露班次。因此系统确立四层防污染口径：屏幕始终以 85 L/min 实测「通气余量 %」为唯一物理锚点；在业务总纲中用「预计还能用约 X 个班」取代模糊的日历天；未接入井下定位系统时严禁拿日历天当分母，改用此刻实测余量去查本区队历史样本中堵塞较快的四分之一（P25 保守分位）映射表，接入定位后再按真实下井班次校准，同时把请假休班移出「防护达标率」分母。',
              en: 'Dust loading depends on effective underground shift exposure, not wall-clock days. The system therefore anchors the display on measured Ventilation Margin (%) at 85 L/min, shifts lifetime wording to estimated underground shifts, forbids calendar-day division when underground positioning is unavailable—mapping measured margin onto each crew’s conservative P25 fast-clogging quartile instead—and excludes off-shift workers from the Protection Compliance Rate denominator.',
            },
          },
        ],
      },
      {
        id: 'four-terminals',
        shortTitle: { zh: '四端与开矿', en: 'Four Terminals' },
        heading: {
          zh: '从 60 秒换新反推四端分工与白纸开矿后台',
          en: 'Four Terminals & Day-0 Onboarding, Derived from One 60-Second Loop',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '决定界面怎么分端，不是照着采购清单拆菜单，而是四个无法妥协的物理变量：是否必须在机柜前发生物理动作、观看距离与戴手套触控精度、60 秒交接班高峰 vs 10 秒快审 vs 数小时深度配置的任务节拍，以及井下禁带非防爆手机的矿山硬约束。四者交叉锁定，必然逼出服务站、管理控制台、企微移动端与调度大屏四端分工——底层共享同一套领域状态与实时事件流，视觉共享同一套 shadcn/ui 底座，只在信息密度与物理边界上严格分流。',
              en: 'Splitting the product into four terminals was driven not by hardware vendor boundaries, but by four irreconcilable physical variables: whether a task requires cabinet-side hardware confirmation, viewing distance and gloved touch accuracy, cadence (60-second shift changes vs. 10-second approvals vs. deep configuration), and the mining rule prohibiting non-explosion-proof phones underground. Crossing those constraints yields four non-overlapping terminals—Station HMI, Operations Console, WeCom Mobile, and Control-Room Wallboard—sharing one live domain state and shadcn/ui foundation while diverging sharply in density and scope.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '服务站终端在 V1.0 高保真后又完成了一轮彻底的 V2.0 工业极简重构：删掉卡片套娃、后台账本式回执与冗余选口页（38 页收口至 37 页），全局收束为 0px 直角、顶部贴边绿色状态刘海、85 L/min 3D 双滤盒标定台配左右游标刻度翼，以及底部 40 px 固定主按钮基线。凡是不重要的说明文字直接删除，留下的辅助文案一律 ≥ 18 px，守住站立 1 米外戴手套也能 60 秒内完成测换的物理门槛。',
              en: 'Following V1.0, the Station HMI underwent a complete V2.0 industrial-minimalist overhaul: eliminating nested cards, back-office ledger receipts, and a redundant port-picker screen (trimming 38 screens to 37), tightening everything to 0px geometry, a flush top status notch, a 3D 85 L/min twin-cartridge bench flanked by vernier wings, and a fixed 40 px bottom action rail. Low-value filler text was deleted outright, and remaining helper copy stays ≥ 18 px so gloved workers standing a meter away complete exchanges cleanly inside 60 seconds.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-four-terminals',
          },
          {
            type: 'paragraph',
            text: {
              zh: '管理控制台则经历了一次更彻底的自我否定：早期做到 v0.6 时工作台、报表、告警 10 个页面一应俱全，却始终透着“悬空感”——因为它只做了预设运行半年后的“下半身结果”，而支撑明天早上 7:00 张三完成那 60 秒换新的“上半身地基”全是写死的假前提。最终狠心删光旧代码，从一张白纸（Day 0）反推：机器怎么认出张三、谁签发站端管理卡并接停服告警、柜子和第一版判废规则怎么入网上柜——长出 4+3 七大模块与实时 6 步「白纸开矿」总控卡。同时在模型层严格拆开一线「人员 Person」（不登后台）与「管理账号 Account」，把细碎权限收口为矿方 3 档 + 原厂 1 档，且原厂端强制隔离矿工隐私并锁定站端运维有效期。',
              en: 'The Operations Console went through an even harder reset. An early v0.6 build had ten polished dashboards and reports yet felt hollow—it modeled only the “lower half” of a mine assumed to have been running for six months, while the Day-0 foundation enabling one miner’s 60-second exchange tomorrow morning was entirely hardcoded. Deleting that legacy console and deriving backwards from one 60-second atomic event produced seven structured modules (4 daily operations + 3 foundation) and a live 6-step Day-0 onboarding checklist. In the domain model, frontline Persons (who never log into the web console) are strictly separated from admin Accounts, permissions converge into 3 mine roles + 1 vendor engineer role, and vendor access enforces worker privacy isolation plus expiring station keys.',
            },
          },
        ],
      },
      {
        id: 'cuts-guardrails',
        shortTitle: { zh: '减法与护栏', en: 'Cuts & Guardrails' },
        heading: {
          zh: '主动砍掉五类过度设计，把安全放在防作弊之前',
          en: 'Five Deliberate Cuts, and Guardrails Putting Safety Ahead of Control',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '复杂系统最容易死在用技术复杂度掩盖对现场动线的逃避。迭代中我按 L1 核心内核、L2 工业护栏、L3 可插拔插件三层收敛，主动砍掉了五项早期看上去很“高级”的设计：砍掉站内深度相机面部测码与面罩 RFID（面罩一年才发一次，改库房线下试戴建轻量化 Kit，避免标定风险与井口排队）；砍掉站端人脸采集录入（回归后台同步，不把低频建档搬进交接班高峰）；把多页图文教程压成一屏「3 步操作速览」；剥离站端全量盘点、召回退柜与不稳定的回收仓称重（改精确落仓 RFID 明细 + 关门红外判空）。',
              en: 'Complex systems often fail when technical spectacle masks broken floor ergonomics. By structuring scope into L1 Core, L2 Industrial Guardrails, and L3 Optional Plugins, five ambitious early ideas were cut deliberately: cabinet depth-camera face sizing and respirator RFID tags (replaced with offline warehouse fitting and lightweight Kit records for annual-issue masks); kiosk face enrollment (moved off peak shift-change lanes into back-office onboarding); multi-page tutorials (condensed into a single 3-step glance); and low-frequency heavy maintenance or noisy bin scales at the kiosk (replaced by exact dropped-RFID manifests plus door-closed infrared empty checks).',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '把物理闭环锁死后，必须守住另一条高于防作弊的铁律：正常流程零摩擦，例外情况安全优先于防作弊。遇破损、遗失或只带回单只滤盒时，系统不把工人硬拦在井口导致无防护下井，而是在限额内“先发后审”或“先换一对、记 1 个欠交回”，同步推送带同队对比依据的复核单；断网照常测换，受每人 2 只离线透支上限保护并在联网后幂等对账；单检测口故障自动切单口依次测，单货道卡货自动切备用货道；工人中途走开 60 秒后，未取新盒收回暂存货道保留 24 小时且不扣额，遗留旧盒自动落仓防堵口。',
              en: 'Once physical locks are tight, a higher principle takes precedence: zero friction on the happy path, and safety over anti-abuse on exceptions. When a cartridge breaks, goes missing, or returns singly, the station never forces a miner underground unprotected—it issues under an advance-then-review cap or swaps a matched pair with a 3-day return reminder, pushing contextual review tickets to team leads. Offline queues run seamlessly under a 2-unit overdraft cap with idempotent reconciliation once online; single-port or slot faults degrade gracefully without halting service; and symmetrical 60-second walk-away timeouts reclaim untaken new units into 24-hour hold slots without charging credit while clearing abandoned old units.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-console-guardrails',
          },
          {
            type: 'paragraph',
            text: {
              zh: '在管理与公信力侧，系统把防错直接写进状态机和界面阻断里：已发布判废规则永久只读，起草新版本前自动用近 30 天真实检测样本画出阻力分布直方图并重算月消耗变化，防止凭感觉调低阈值次日击穿全矿库存；传感器校准严格隔离权责——矿方仅能用带芯片标准件走引导核验，手动覆写底层系数独占归属滤盾原厂并 100% 强制审计；设备健康页采用 Silence-First 静默优先原则，正常项全为灰字，仅异常与故障高亮；在账号与离职流程中，原型真实拦截停用全矿最后一位主管理员或 30 分钟停服唯一兜底人的操作，必须先交接才能放行。',
              en: 'On the governance side, credibility and safety invariants are enforced directly in software. Published discard rules stay immutable, and drafting a new threshold runs a 30-day historical re-evaluation histogram so teams see exact monthly consumption impact before shipping. Sensor calibration draws a hard boundary: mine staff run guided checks with chipped reference standards, while manual low-level offset overrides belong exclusively to audited vendor engineers. The 10-dimension health matrix applies Silence-First styling so healthy hardware recedes into gray and real faults stand out instantly. Finally, account and offboarding flows actively block disabling the sole Primary Admin or the sole 30-minute outage escalation fallback until a successor is assigned.',
            },
          },
        ],
      },
      {
        id: 'prototype-limits',
        shortTitle: { zh: '原型与边界', en: 'Limits' },
        heading: {
          zh: '把原型当方案实验台：亲手检验，也承认试点边界',
          en: 'Testing the System Live, and Naming the Field Limits',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '这个项目没有停在静态稿，而是借助 React + TypeScript + Vite 与 AI 编码协同，把可运行原型当作检验产品逻辑是否自洽的实验台——人类设计师主导物理推演、领域不变量、减法决策与逐屏走查，AI 承担状态机、确定性仿真历史与 BroadcastChannel 跨窗联动的工程加速。正是实际跑起来后，才连续揪出纸面看不见的隐蔽漏洞：比如「防护达标率」初版漏算了刚判废换新的人、主页展示 0 余额让工人误以为失去领用资格、按批次比寿命因新批次截尾偏差误伤正常货源、以及调参时判废率跳升远大于真实月消耗增幅。顶部可随时启动四端原型，在「演示控制器」里切换「白纸开矿 / 示范矿」或用四宫格新标签体验多端实时同步。',
              en: 'Rather than stopping at static screens, this project used a live React + TypeScript + Vite prototype built with AI coding collaboration as a systems testbed—human design leading first-principles modeling, invariants, cuts, and screen-by-screen audits, while AI accelerated state-machine reducers, deterministic mine history, and BroadcastChannel multi-window sync. Running the system live exposed real flaws invisible on paper: compliance math initially misclassifying freshly replaced pairs as non-compliant, a “0” credit balance reading like a ban, right-censoring bias unfairly penalizing newer batches in lifetime charts, and discard-rate spikes exaggerating true monthly stock growth. Launch the four-terminal prototype at the top to switch between Day-0 onboarding and the demo mine, or open multiple terminals side by side.',
            },
          },
          {
            type: 'verification',
            verified: {
              title: {
                zh: '原型里已经验证',
                en: 'Verified in the prototype',
              },
              items: [
                {
                  zh: '四端协同闭环与视口节奏：37 页 V2.0 服务站、4+3 白纸开矿控制台、5 视角企微移动端、1080p 监控大屏经 BroadcastChannel 实时同步。',
                  en: 'Four-terminal closed loop & ergonomics: 37-screen V2.0 Station HMI, 4+3 Day-0 Console, 5-role WeCom Mobile, and 1080p Wallboard synced live via BroadcastChannel.',
                },
                {
                  zh: '核心状态机与现场韧性：物理提交点、双口/单口降级、60 秒对称遗留兜底、离线透支对账裁决，以及 30 天规则重判直方图与 10 维静默优先健康矩阵。',
                  en: 'Core state machine & resilience: physical commit points, single-port fallback, symmetrical 60s walk-away handling, offline reconciliation, 30-day rule histograms, and 10-dim Silence-First health matrix.',
                },
                {
                  zh: '安全与治理硬护栏：真实拦截停用唯一矿方主管理员与 30 分钟停服唯一兜底人，并在实操走查中揪出并回写 8 类隐蔽业务逻辑漏洞。',
                  en: 'Live governance guardrails: hard blocks on disabling the sole Primary Admin or 30-min outage fallback, plus eight subtle domain bugs caught and patched through live walkthroughs.',
                },
              ],
            },
            open: {
              title: {
                zh: '必须上样机与试点验证',
                en: 'Must be tested on pilot hardware',
              },
              items: [
                {
                  zh: '真实行为权重：吸气阻力升高时工人拉下面罩的真实频次，以及多领、囤积或倒卖的严重程度（决定防作弊与寿命追溯的资源倾斜）。',
                  en: 'Real behavioral weights: actual frequency of miners pulling down respirators under high resistance and true rate of hoarding/abuse (governing anti-abuse vs. traceability priorities).',
                },
                {
                  zh: '煤尘环境硬件关口：双检测口间 RFID 近场防串读隔离度、「检测口即回收口」直落结构的气密与机构寿命（不通过则退回检测 + 投口两步方案）、煤灰安全帽下人脸识别率与红外判空误判率。',
                  en: 'Coal-dust hardware gates: dual-port RFID isolation against cross-reads, airtightness and longevity of the integrated drop-in chute (fallback: separate drop slot), face recognition under coal dust and hardhats, and IR empty-bin accuracy.',
                },
                {
                  zh: '核心参数实测校准：防护达标率周期、判废阻力阈值、从日历天切换到有效井下班次（P25 保守分位）的实测误差，以及月报损上限，均需 1–3 个月现场试点校准。',
                  en: 'Empirical parameter calibration: compliance window length, discard Pa thresholds, P25 underground-shift forecast error, and monthly loss caps all require 1–3 months of live mine pilot data.',
                },
              ],
            },
          },
        ],
      },
    ],
  }),
  createInteractiveProject({
    slug: 'renbo-oil-mist',
    publishedAt: '2026-10-19',
    layout: 'editorial',
    logo: {
      src: '/media/renbo-logo.png',
      alt: 'RAINBOW logo',
    },
    title: { zh: '油雾过滤控制系统', en: 'Oil Mist Control System' },
    description: {
      zh: '这是面向机加工车间油雾过滤设备的 800 × 480 固定横屏控制界面——把四级滤芯压差、入口负压、风机频率、回液泵流态、报警处置与分级参数收进同一套深蓝框架与浅灰展板之中。项目重构的核心，是在 7 寸物理屏幅内用严格的像素网格、解耦的色彩角色、非对称启停防误触与两级权限防线，让车间操作员看一眼就知道此刻设备是否健康、能不能继续跑、下一步该做什么。',
      en: 'A fixed 800 × 480 touchscreen HMI for industrial oil-mist filtration units in CNC workshops—bringing four-stage differential pressure, inlet vacuum, motor frequency, return-pump flow, alarm handling, and tiered parameters into one navy-framed canvas. Rebuilt around a strict 7-inch pixel budget, decoupled color semantics, asymmetric start/stop ergonomics, and two-tier access guardrails, the interface answers three floor questions at a glance: is it healthy, can it keep running, and what needs action next.',
    },
    editorial: {
      placard: [
        { text: { zh: '仁博 RAINBOW · RCS', en: 'RAINBOW · RCS' } },
        { text: { zh: '工业触控 HMI', en: 'Industrial Touch HMI' } },
        {
          text: {
            zh: '800 × 480 · 7 寸横屏',
            en: '800 × 480 · 7-inch Panel',
          },
        },
        { text: { zh: '界面重构与交互原型', en: 'HMI Redesign & Prototype' } },
        { text: { zh: '2026', en: '2026' } },
      ],
      opening: {
        zh: '这是面向机加工车间油雾过滤设备的 800 × 480 固定横屏控制界面——把四级滤芯压差、入口负压、风机频率、回液泵流态、报警处置与分级参数收进同一套深蓝框架与浅灰展板之中。项目重构的核心，是在 7 寸物理屏幅内用严格的像素网格、解耦的色彩角色、非对称启停防误触与两级权限防线，让车间操作员看一眼就知道此刻设备是否健康、能不能继续跑、下一步该做什么。',
        en: 'A fixed 800 × 480 touchscreen HMI for industrial oil-mist filtration units in CNC workshops—bringing four-stage differential pressure, inlet vacuum, motor frequency, return-pump flow, alarm handling, and tiered parameters into one navy-framed canvas. Rebuilt around a strict 7-inch pixel budget, decoupled color semantics, asymmetric start/stop ergonomics, and two-tier access guardrails, the interface answers three floor questions at a glance: is it healthy, can it keep running, and what needs action next.',
      },
    },
    prototype: {
      src: '/prototypes/renbo-oil-mist/index.html',
      width: 800,
      height: 480,
      previewImage: '/media/prototypes/renbo-oil-mist.png',
      ctaLabel: {
        zh: '运行 800 × 480 交互原型',
        en: 'Launch 800 × 480 Prototype',
      },
      controls: {
        resetMode: 'reload',
      },
    },
    facts: {
      date: { zh: '2026 年 10 月', en: 'October 2026' },
      type: [
        { zh: '工业 HMI', en: 'Industrial HMI' },
        { zh: '800 × 480 固定触控屏', en: '800 × 480 fixed touchscreen' },
        { zh: '交互原型', en: 'Interactive prototype' },
      ],
    },
    chapters: [
      {
        id: 'space-architecture',
        shortTitle: { zh: '800×480 构图', en: '800×480 Grid' },
        heading: {
          zh: '800 × 480 的固定画幅：把整台设备压进一屏不滚屏',
          en: 'A Fixed 800 × 480 Canvas: Fitting the Whole Machine on One Screen',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '7 寸工业触控屏只有 800 × 480 px 有效像素——既不能靠滚动条把关键运行状态藏到屏外，也不能把高频巡检拆进多层二级菜单。因此整屏先做纵向三段硬切片：顶部 52 px 深蓝顶栏（#0B1F3A）固定承载品牌、内嵌式 36 px 报警摘要槽、中/英/日三语与手自动模式及系统时钟；中部 372 px 浅灰展板（#EAF0F5）留给纯白业务卡片；底部 56 px 深蓝导航栏左侧排布 4 个 96 × 56 px 主入口，最右侧用 25 px 间隙与 1 px 暗线把本次运行时长与 48 × 48 px 圆形主启停键物理隔离，杜绝切页时手滑误停设备。',
              en: 'A 7-inch industrial panel offers exactly 800 × 480 pixels—no room to bury telemetry below a scroll fold, and no tolerance for multi-level menu diving during floor rounds. The canvas locks into three rigid horizontal bands: a 52 px navy header (#0B1F3A) holding brand mark, a nested 36 px alarm slot, language/mode toggles, and clock; a 372 px cool-gray stage (#EAF0F5) for crisp white cards; and a 56 px navy bottom bar placing four 96 × 56 px destinations on the left while isolating the run timer and 48 × 48 px circular command button on the far right behind a 25 px divider gap.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '主界面 784 × 356 px 工作区按 512 px : 264 px（约 2 : 1）非对称切分：左侧 2 × 2 网格把四级滤芯压差放在第一视区，每路使用 20 段圆角半圆弧表配 40 px 等宽大读数，滤芯饱和趋势一眼扫清；右侧三等分纵列按物理特性各自匹配最直觉的表达——入口压力用 −2000 ~ +2000 Pa 中零双向 12 段条区分负压吸风与正压异常，运行频率用 0–60 Hz 单向条呈现负载，回液泵则直接画成集油槽、泵体、管路流向与液面涟漪的动态流态图。全站文字收束为严格的 6 档字号（12 / 16 / 24 / 32 / 40 / 48 px）与 2 档字重（400 / 700），所有实时数值启用等宽数字且单位一律降为 12 px 常规体，彻底消除跳数抖动。',
              en: 'Inside the 784 × 356 px overview stage, an asymmetric 512 px : 264 px split gives two-thirds of the canvas to a 2 × 2 matrix of four differential-pressure stages—each rendered as a 20-segment arc gauge around a 40 px tabular numeral so filter loading reads in a single sweep. The three equal right-hand cards match each signal’s physics: a center-zero −2000 to +2000 Pa bidirectional bar for inlet vacuum, a 0–60 Hz linear bar for motor frequency, and a live schematic of sump drops, pipe flow, and oil ripples for the return pump. Typography stays disciplined at six sizes (12 / 16 / 24 / 32 / 40 / 48 px) and two weights (400 / 700) with tabular numerals throughout.',
            },
          },
          {
            type: 'specimen',
            id: 'renbo-canvas-anatomy',
          },
        ],
      },
      {
        id: 'color-semantics',
        shortTitle: { zh: '色彩与语义', en: 'Color Roles' },
        heading: {
          zh: '为什么横幅用高饱和警示黄，而仪表与启停键必须解耦色盘',
          en: 'Why the Banner Uses Safety Yellow While Gauges and Commands Decouple',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '传统设备界面最容易失控的根源，是把一套红黄绿复用在所有地方——运行绿直接拿去画启动键、故障红直接拿去画停止键、荧光黄直接铺满告警卡片。结果整块屏幕到处都在叫，操作员反而分不清“正在运行的正常按钮”和“必须立刻停机的严重故障”。重构后的色彩系统（colors.css v0.5）强制把表面角色拆开，即便某些视觉接近也保持语义独立，互不牵连。',
              en: 'Legacy equipment HMIs frequently break down by recycling one red-yellow-green palette everywhere—painting start buttons in status green, stop buttons in fault red, and entire cards in neon yellow until every surface shouts at once. The redesigned color specification (colors.css v0.5) decouples every functional role so header alarms, telemetry gauges, and physical commands never compete or bleed into each other.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '最关键的解耦发生在顶栏报警条与四级压差卡片之间：嵌入深蓝顶栏的 36 px 报警条肩负全屏任意页面下的第一打断职责，因此预警采用高明度工业安全黄 #FFD633 配极深棕墨 #241800，故障停机采用高饱和红 #E02020 配纯白字 #FFFFFF，并在文案内直接写明「可继续运行」或「设备已停机」的行动口径；但落到白色卡片内的压差弧表时，预警克制降饱和为暖琥珀 #C18D37 配 #FFFDF8 浅底，需换滤芯升级为 #CA414B 暗红弧块，既让异常路在四宫格中一眼跳出，又守住白底深蓝读数 #203D60 的清晰度。同时底栏命令键独立于设备状态色——运行态绿 #18845E 与启动键 #238264 分开，故障红 #E02020 与常规停止键 #C94753 分开。',
              en: 'The sharpest separation sits between the header banner and the gauge cards. Nested in the navy header, the 36 px alarm strip must break through from any screen—using high-visibility safety yellow (#FFD633) with deep ink (#241800) for warnings, and vivid red (#E02020) with white text for fault stops, while explicitly stating “Operation permitted” or “System stopped.” Down on the white gauge cards, warnings step down to muted amber (#C18D37 on #FFFDF8) and filter-replacement escalates to #CA414B, isolating the affected stage without ruining contrast on the #203D60 readout. Command buttons remain independent too: status green (#18845E) separates from Start (#238264), and fault red (#E02020) separates from normal Stop (#C94753).',
            },
          },
          {
            type: 'specimen',
            id: 'renbo-alarm-matrix',
          },
        ],
      },
      {
        id: 'control-ergonomics',
        shortTitle: { zh: '启停与反馈', en: 'Start & Stop' },
        heading: {
          zh: '停机一键直达、启动二次确认：面向现场风险的非对称交互',
          en: 'One-Tap Stop, Confirmed Start: Asymmetric Controls for Floor Risk',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '在机加工车间里，停机和启动承担的风险完全不对称。设备运行时一旦出现漏油、异响或异常工况，停机动作必须零延迟——按下底栏最右侧红底方块键立即进入 700 ms 平滑停机退潮，绝不弹出确认窗拖慢反应；反之，设备静止时极可能有人正在检修风道或拆装滤芯，误启动后果严重得多，因此点击绿底三角「启动」必须经过模态二次确认（对话框打开后默认聚焦在安全的「取消」键，且背后界面锁定为 inert 防误触）。当存在未复位故障或处于「远程控制」模式时，启动键物理置灰禁用并明确提示阻塞原因。',
              en: 'On a CNC shop floor, stopping and starting carry asymmetric risk. When oil leaks or abnormal vibration appear while running, stopping must have zero friction—tapping the red square button initiates a 700 ms spin-down immediately with no modal delay. Starting an idle unit, however, risks injuring someone servicing filters or ducts; tapping the green Start button therefore requires modal confirmation with focus defaulting safely to Cancel while the background UI becomes inert. Under latched faults or remote-control mode, Start locks visually disabled with an explicit reason.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '为避免操作员按下启动后怀疑“到底有没有反应”，系统在 1,200 ms 启动序列里编排了克制的物理扫表自检：0–450 ms 四路弧表满量程上扫，450–800 ms 回零（期间数字读数始终守住 0，绝不虚报假值），800–1,200 ms 再由 0 平滑爬升至真实工作压差、入口负压与运行频率；开启系统减少动态效果时自动跳过扫表直达稳态。同样讲求诚实的还有报警闭环与读数表达：报警复位前校验底层故障/超限条件是否仍在，条件未解除则拦截复位并提示排查；清除历史记录时强制保留当前仍激活的报警；监测读数把「真实 0 Pa」「断线无数据（—）」「通道未启用（灰底）」彻底拆成三种视觉形态，杜绝把传感器断线误看成 0 压差。',
              en: 'To confirm command execution without visual noise, the 1,200 ms startup sequence runs a deterministic self-check sweep: arcs climb to full scale over 0–450 ms, return to zero by 800 ms (keeping numeric readouts strictly at 0 so no false readings flash), and settle smoothly onto live working values by 1,200 ms—automatically skipped under prefers-reduced-motion. The same honesty governs alarms and telemetry: Reset blocks whenever the underlying fault condition persists, clearing history preserves active alarms, and displays separate true zero (0 Pa) from missing signal (— · No data) and disabled channels so a disconnected sensor never masquerades as zero pressure.',
            },
          },
          {
            type: 'specimen',
            id: 'renbo-asymmetric-control',
          },
        ],
      },
      {
        id: 'tiered-settings',
        shortTitle: { zh: '权限与防错', en: 'Tiered Guardrails' },
        heading: {
          zh: '一线调得顺手，厂家配得安全：参数防错与限时权限',
          en: 'Fast for Operators, Guarded for Engineers: Validation & Expiring Access',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '工业设备最容易出事故的页面往往是设置页——如果把压差报警线、PID 调节和传感器校准堆在同一级菜单里，一线操作工想改个延时停机就可能误动底层标定。因此设置页用左侧 168 px 导航把权限划成两层：用户参数免登录直达，只放四级压差两段阈值（① 预警线 / ② 换芯线，底部常驻三段色带图例）与运行控制（就地/远程、启停延时、入口压力设定）；高级参数须经密码门禁（演示密码 8888）进入，收纳 3 页功能开关（含液位传感器开关量/模拟量、品牌 Logo、版本号）、PID 控制调节（KP / TI / KD / TD 与压差量程）、5 通道两点校准以及登录会话设置。',
              en: 'Settings screens are where floor mistakes turn expensive if daily parameters sit beside factory calibration. A 168 px left rail splits Settings into two clean tiers: User parameters open directly for daily operations—four-stage dual thresholds (① Warning / ② Replace, paired with a permanent three-band legend) and operation control (local/remote source, start/stop delays, inlet target)—while Advanced settings sit behind PIN 8888 for OEM engineers, organizing 3-page feature toggles, PID tuning (KP / TI / KD / TD and gauge span), 5-channel two-point calibration, and session timeout rules.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '在交互层，系统把四道硬护栏直接焊进输入与流程：第一，修改任意一级压差的 ① 或 ② 阈值时，专用大键位数字键盘下方实时显示关联边界（如「必须小于设定值 2」），若输入 ① ≥ ② 当场标红拦截写入；第二，压力校准页所有 0 Pa / 3000 Pa 校准按钮默认锁定禁用，必须先点击「读取初始值」拉取当前基线后才逐行解锁，防止滑手覆写标定；第三，高级参数会话默认 2 分钟自动失效（支持 1–60 分钟固定时长或无操作超时），且只要离开设置页切回监控或主界面立即自动登出，避免工程师走开留下未锁后台；第四，界面原生支持中文、English、日本語三语切换，长词组在定宽卡片与表格内保持不溢出、不截断关键语义。',
              en: 'Four hard guardrails live directly in the interaction layer. First, editing any stage threshold opens a wide-key numeric keypad showing the coupled limit in real time and rejects any ① ≥ ② inversion on submit. Second, all 0 Pa and 3000 Pa calibration actions start disabled until the engineer explicitly clicks Read Initial Values to inspect current baselines. Third, factory sessions expire automatically after 2 minutes by default (configurable from 1 to 60 minutes as fixed or idle timeout) and revoke immediately upon leaving Settings. Fourth, native Chinese, English, and Japanese trilingual layouts keep fixed-width cards and tables legible across export machine tools without clipping.',
            },
          },
          {
            type: 'specimen',
            id: 'renbo-guardrails',
          },
        ],
      },
      {
        id: 'prototype-limits',
        shortTitle: { zh: '原型与边界', en: 'Limits' },
        heading: {
          zh: '在 800 × 480 原型里验真，也划清真机与现场的边界',
          en: 'Verified in the 800 × 480 Prototype, and Clear About Field Limits',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '上面四章拆解的每一项视觉、色彩、动效与防错规则，都已经完整跑在开篇的 800 × 480 可交互原型中。打开原型默认进入「三级压差偏高」运行报警态：可以直接点击顶部黄色报警条跳进报警页查看记录并尝试复位，点击右下角红键停机再体验绿键二次确认与 1,200 ms 扫表启动，进入设置页测试 ① < ② 阈值拦截或用演示密码 8888 解锁高级参数与两步校准，也可以在右上角实时切换中 / 英 / 日三语。与此同时，纯前端模拟并不等同于接通 PLC 的车间真机，涉及面板防油触控与真实电气联锁的部分仍须上机实测。',
              en: 'Every layout, color-decoupling, motion, and validation rule above runs live in the 800 × 480 prototype at the top. It opens in a Stage 3 high-ΔP warning state: click the yellow header banner to inspect Alarms and test Reset, tap Stop and confirm Restart to watch the 1,200 ms arc sweep, open Settings to test ① < ② validation or enter demo PIN 8888 for Advanced features and two-step calibration, and switch live across Chinese, English, and Japanese in the header. At the same time, frontend simulation is not a live PLC cabinet, and hardware-coupled behavior still requires workshop validation.',
            },
          },
          {
            type: 'verification',
            verified: {
              title: {
                zh: '原型里已经验证',
                en: 'Verified in the prototype',
              },
              items: [
                {
                  zh: '800 × 480 固定画幅信息密度与三语弹性：顶栏 52 px、内容区 372 px、底栏 56 px 零滚屏排布，四级压差弧表、双向入口负压条、动态回液泵与中/英/日三语切换无溢出。',
                  en: '800 × 480 fixed-canvas density & trilingual resilience: 52 / 372 / 56 px zero-scroll bands, 20-segment arc gauges, bidirectional inlet bar, live pump schematic, and ZH/EN/JA switching with zero overflow.',
                },
                {
                  zh: '非对称启停与色彩语义解耦：停机一键直达（700 ms 退潮）、启动二次确认（1,200 ms 扫表自检）、故障/远程联锁禁启，以及横幅、卡片、命令按钮三套独立色盘。',
                  en: 'Asymmetric commands & decoupled color roles: instant 700 ms stop, confirmed 1,200 ms sweep start, fault/remote interlock blocking, and independent banner, gauge, and command palettes.',
                },
                {
                  zh: '两级权限与四重防错闭环：压差双阈值 ① < ② 实时拦截、校准页「先读初值再解锁」、高级参数会话超时与切页自动登出，以及「正常 / 真实零值 / 无数据 / 未启用」四态隔离。',
                  en: 'Two-tier access & four guardrails: live ① < ② threshold validation, read-before-calibrate lock, auto-expiring & exit-revoked factory sessions, and four-state telemetry honesty.',
                },
              ],
            },
            open: {
              title: {
                zh: '必须上真机与车间验证',
                en: 'Must be tested on shop-floor hardware',
              },
              items: [
                {
                  zh: '7 寸实机防油触控与反光可读性：机加工切削液油雾附着屏幕、操作员戴防油手套点按 44–48 px 软键盘与 36 px 顶栏圆钮时的真实误触率与可读对比度。',
                  en: '7-inch physical touch & oil-mist glare: real mis-tap rate with oil-resistant gloves on 44–48 px keypad targets and 36 px header buttons under workshop lighting and coolant film.',
                },
                {
                  zh: '真实 PLC 联锁与压差防抖：接入实机风机变频器与 4 路压差变送器后，启停延时倒计时、气流脉动下的压差采样滤波，以及断电/通讯中断后的故障锁存策略。',
                  en: 'Live PLC interlocks & sensor filtering: real VFD start/stop delay timers, airflow-pulsation damping on differential pressure channels, and power-loss / bus-drop fault latching.',
                },
                {
                  zh: '生产级权限与寄存器标定：演示密码 8888 替换为可配置厂家口令、两点压力校准系数写入底层寄存器后的精度复测，以及 2 分钟超时时长在实机调试中的最佳阈值。',
                  en: 'Production credentials & register calibration: replacing demo PIN 8888 with configurable factory passwords, verifying 0/3000 Pa calibration accuracy in PLC registers, and tuning the 2-minute session timeout.',
                },
              ],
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
      ctaLabel: {
        zh: '运行 6 屏仿真原型',
        en: 'Launch 6-Panel Prototype',
      },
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
