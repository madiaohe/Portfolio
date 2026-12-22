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

export type ProjectPrototypeScenario = {
  value: string;
  label: LocalizedText;
  description?: LocalizedText;
  group?: LocalizedText;
};

export type ProjectPrototypeControls = {
  /** Optional terminal / view switcher (e.g. multi-device prototypes). */
  terminals?: ProjectPrototypeTerminal[];
  /** The first scene is also the initial scene unless `autoStartScenario` is false. */
  scenarios?: ProjectPrototypeScenario[];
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
  /** Optional fixed initial language sent to the embedded prototype instead of mirroring the site language. */
  defaultLanguage?: 'zh' | 'en';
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
    publishedAt: '2026-12-22',
    layout: 'editorial',
    logo: {
      src: '/media/filtra-logo.svg',
      alt: 'Filtra logo',
      variant: 'mark',
    },
    title: {
      zh: '煤矿呼吸防护系统',
      en: 'Mine Respiratory Protection System',
    },
    description: {
      zh: '用客观吸气阻力重构煤矿滤盒测换闭环，从领域模型到四端协同平衡安全与成本。',
      en: 'Rebuilding mine cartridge swaps around breathing resistance across four live terminals.',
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
            zh: '0→1 领域建模、四端架构与仿真原型',
            en: '0→1 Domain Model & 4-Terminal Prototype',
          },
        },
        {
          text: { zh: '产品与系统设计', en: 'Product & Systems Design' },
        },
        {
          text: { zh: '2026', en: '2026' },
        },
      ],
      opening: {
        zh: '用客观吸气阻力重构煤矿滤盒测换闭环，从领域模型到四端协同平衡安全与成本。',
        en: 'Rebuilding mine cartridge swaps around breathing resistance across four live terminals.',
      },
    },
    prototype: {
      src: '/prototypes/filtra/index.html?embed=portfolio',
      width: 1920,
      height: 1080,
      defaultLanguage: 'zh',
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
        { zh: '产品与系统设计', en: 'Product & Systems Design' },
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
            { zh: '发明专利初审公开', en: 'Published patent application' },
          ],
        },
      ],
    },
    chapters: [
      /* ── Overview ─────────────────────────────────────────────────────── */
      {
        id: 'overview',
        shortTitle: { zh: '概述', en: 'Overview' },
        heading: { zh: '概述', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '出于保密原因，本项目由某信息科技有限公司「滤盒全生命周期管理系统」脱敏改造。原项目由作者主导，已落地工程样机，在第二十届榆林国际煤炭暨高端能源化工产业博览会亮相并广受好评，关联发明专利已通过初审公开（申请公布号 CN122367044A）。',
              en: 'For confidentiality, this case study is an anonymized reconstruction of an industrial Filter Lifecycle Management System led by the author for a technology enterprise. The original system reached engineering prototype validation, received strong reception at the 20th Yulin International Coal & High-End Energy Chemical Industry Expo, and passed preliminary examination for its invention patent (CN122367044A).',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-confidentiality-lock',
          },
          {
            type: 'paragraph',
            text: {
              zh: '滤盒首先是安全问题，其次才是成本问题；从「滤盒消耗量」还是「防护达标率」看问题，是两种完全不同的视角，关键在于以人为本。项目在内容上沿着「定义问题 → 提出解决方案 → 建立领域模型 → 推演流程状态机 → 组织四端信息架构与设计系统 → 仿真验证与再回归问题」递归推进；在形式上，则着力解决设计系统中最易被忽略的一层——视觉元素的组合。',
              en: 'Respirator cartridges are a safety problem first and a cost problem second. Framing the system around cartridge consumption versus Protection Compliance Rate yields two entirely different architectures—the difference lies in putting people first. Recursively moving through problem definition, domain modeling, state machines, four-terminal IA, simulation, and system convergence, the project also tackles the most overlooked layer of design systems: how visual elements compose on screen.',
            },
          },
        ],
      },

      /* ── 01 · Problem Discovery ───────────────────────────────────────── */
      {
        id: 'problem',
        shortTitle: { zh: '发现问题', en: 'Problem' },
        heading: {
          zh: '01 · 发现问题：物理失效、三方死结与旧方案根因',
          en: '01 · Problem Discovery: Physical Failure, Incentives & Legacy Flaws',
        },
        blocks: [
          {
            type: 'heading',
            id: 'problem-physics',
            text: {
              zh: '滤盒究竟是如何「坏」的',
              en: 'How a Particulate Cartridge Actually Fails',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '颗粒物滤盒靠滤料拦截煤尘，使用越久、积尘越多。但积尘后过滤效率并不会明显下降，真正恶化的是透气性——也就是在 85 L/min 标定流量下的吸气阻力持续攀升。井下重体力作业一旦憋气，矿工最本能的反应不是填单报修，而是把面罩往下拉两厘米透口气；就在那几秒里防护归零，尘肺病正是在这些瞬间累积而成。超期滤盒的真实风险不是过滤衰减，而是「人不戴了」。',
              en: 'Dust loading does not abruptly degrade a particulate cartridge’s filtration efficiency; what deteriorates is breathability—inhalation resistance under a calibrated 85 L/min airflow climbs steadily. Doing heavy underground labor, a miner who feels starved for air instinctively pulls the respirator down for a breath. In those seconds protection drops to zero, and pneumoconiosis accumulates precisely there. The real hazard of an overdue cartridge is not filter breakdown, but non-compliance.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-resistance-loop',
          },
          {
            type: 'heading',
            id: 'problem-stakeholders',
            text: {
              zh: '现有做法为何无解：三方经济利益死结',
              en: 'Why Existing Practices Stall: The Three-Party Deadlock',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '固定周期发盒（如每周一对）让低尘区队成筐浪费、高尘区队换晚憋气；敞开按需去库房领又缺乏依据，库管怀疑囤积倒卖，矿工怕看脸色硬扛不换。把视角放进煤矿真实的经济与权责结构里，换滤盒长期卡死在三方互相猜忌的死结中：',
              en: 'Issuing on a fixed schedule wastes half-fresh units in low-dust crews while suffocating high-dust teams; open warehouse requests lack objective evidence, breeding hoarding suspicions on one side and workers enduring clogged filters out of reluctance to ask on the other. Across the mine’s real economic incentives, three parties stay locked in conflict:',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '利益方', en: 'Stakeholder' },
              detail: {
                zh: '现实处境、经济死结与真实诉求',
                en: 'Incentive Deadlock & Core Need',
              },
              meta: { zh: '核心矛盾', en: 'Tension' },
            },
            items: [
              {
                label: { zh: '一线矿工', en: 'Miners' },
                detail: {
                  zh: '零成本领用但关乎生命；敞开领易提前换，卡太严又怕被质疑浪费、硬扛摘罩。需要呼吸顺畅、换盒有客观依据不扯皮，60 秒办完不排队。',
                  en: 'Zero personal cost yet life-critical protection; overly loose rules invite early swaps, while strict scrutiny discourages replacement. Needs effortless, objective 60-second swaps.',
                },
                meta: { zh: '安全 vs 尊严', en: 'Safety / Trust' },
              },
              {
                label: { zh: '矿厂管理', en: 'Mine Ops' },
                detail: {
                  zh: '固定周期两头落空，敞开发放账目失控；安监检查只拿得出采购消耗账，缺防护落地证据。需要客观控损耗，并用「防护达标率」证明落实到人。',
                  en: 'Fixed schedules fail both ways and open issue loses budget control; safety audits demand proof of active protection rather than purchase receipts.',
                },
                meta: { zh: '成本 vs 合规', en: 'Cost / Audit' },
              },
              {
                label: { zh: '耗材厂商', en: 'Vendor' },
                detail: {
                  zh: '单纯卖滤盒陷入低价红海易被替代；旧设备不好用、数据失真会导致矿方整体弃用。需借软硬协同与真实井下寿命数据升级为按需持续服务。',
                  en: 'Selling bare cartridges traps vendors in a low-margin commodity race; unreliable kiosks cause site churn. Needs connected lifecycle data to shift toward recurring supply.',
                },
                meta: { zh: '耗材 vs 服务', en: 'Parts / Service' },
              },
            ],
          },
          {
            type: 'heading',
            id: 'problem-legacy',
            text: {
              zh: '旧方案为什么修修补补走不通',
              en: 'Four Structural Flaws in the Legacy Setup',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '早期行业尝试用「检测回收柜 + 第三方售货机 + 23 菜单后台」拼出闭环，按功能清单逐条堆砌，却留下了四个结构性硬伤：',
              en: 'Earlier attempts stitched together a test kiosk, a third-party vending machine, and a 23-screen admin panel—leaving four structural defects unresolved:',
            },
          },
          {
            type: 'points',
            columns: 2,
            items: [
              {
                code: '01',
                title: {
                  zh: '管的是计数器，不是实物',
                  en: 'Counters Instead of Cartridges',
                },
                body: {
                  zh: '后台把待回收与待领用存成可随意手改的数字，回收口光栅只数「有东西掉下去」。扔个异物就能骗新盒，账目无法追溯。',
                  en: 'Balances could be manually edited and an optical chute sensor counted any falling object—allowing scrap drops to mint credits with no audit trail.',
                },
              },
              {
                code: '02',
                title: {
                  zh: '按采购来源切设备，不是按旅程',
                  en: 'Hardware Split by Procurement',
                },
                body: {
                  zh: '因为借用现成售货机，检测回收与发放被迫拆成两台机器；工人来回跑两趟，还凭空多出跨机数据同步失败的难题。',
                  en: 'Reusing an off-the-shelf vendor split testing and dispensing across two machines, forcing double queues and fragile cross-device sync.',
                },
              },
              {
                code: '03',
                title: {
                  zh: '品牌、接口与判废标准全无建模',
                  en: 'Unmodeled Interfaces & Rules',
                },
                body: {
                  zh: '客户换滤盒品牌后接口怎么兼容、货道发哪种、额度怎么算全无答案；检测记录也不锁版本，改一次参数历史数据即失真。',
                  en: 'Switching brands broke slot matching and credit pools, while mutable device parameters silently invalidated historical verdicts.',
                },
              },
              {
                code: '04',
                title: {
                  zh: '只有消耗报表，没有防护视角',
                  en: 'Spend Reports Without Safety Proof',
                },
                body: {
                  zh: '后台与大屏只回答「本月花了多少钱」，回答不了安全科最关心的事：此刻在井下干活的人，有多少正戴着有效滤盒。',
                  en: 'Legacy dashboards tracked unit spend, never answering the safety inspector’s real question: how many underground workers are protected right now.',
                },
              },
            ],
          },
        ],
      },

      /* ── 02 · Global Solution ─────────────────────────────────────────── */
      {
        id: 'solution',
        shortTitle: { zh: '解决方案', en: 'Solution' },
        heading: {
          zh: '02 · 全局解决方案：五层架构、两条主线与工程边界',
          en: '02 · System Solution: Five-Layer Architecture & Engineering Boundaries',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '方案的核心目标只有一句话：用客观物理数据决定「什么时候换滤盒」，把换滤盒做成一个可信、可追溯、安全兜底、几乎零摩擦的闭环。由此确立双内核——以检代换（用 85 L/min 实测吸气阻力替代拍脑袋周期）+ 以旧换新（判废件确认退出流通后才释放换新权利）。',
              en: 'One objective anchors the architecture: let objective physical data decide when to replace a cartridge through a trustworthy, traceable, near-zero-friction closed loop. Two inseparable pillars follow—measure-to-replace (85 L/min breathing resistance) paired with old-for-new exchange (confirming retired units exit circulation before issuing new pairs).',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-five-layer-arch',
          },
          {
            type: 'heading',
            id: 'solution-mapping',
            text: {
              zh: '问题与方案对照：每一项机制都在堵一个闭环漏洞',
              en: 'Failure Modes Mapped Directly to System Mechanisms',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '闭环漏洞', en: 'Failure Mode' },
              detail: {
                zh: '对应方案机制与闭环兜底',
                en: 'Countermeasure Built Into the System',
              },
              meta: { zh: '落位层', en: 'Layer' },
            },
            items: [
              {
                label: { zh: '判废无依据', en: 'No Basis' },
                detail: {
                  zh: '服务站实测 85 L/min 吸气阻力 + 版本化判废规则 + 区队 P25 保守寿命估算',
                  en: '85 L/min station resistance test + versioned discard rules + crew P25 conservative life estimate',
                },
                meta: { zh: '②③', en: 'L2 / L3' },
              },
              {
                label: { zh: '调包骗光栅', en: 'Drop Swap' },
                detail: {
                  zh: '一物一码模内 RFID + 检测口即回收口（判废向后直落单向防回取仓）',
                  en: 'In-mold unit RFID + drop-in test port releasing failed cartridges directly into a one-way bin',
                },
                meta: { zh: '①②', en: 'L1 / L2' },
              },
              {
                label: { zh: '手改余额账', en: 'Credit Edit' },
                detail: {
                  zh: '只追加额度账本（Append-Only），禁止改数，补发报失与冲正一律走流水与审批',
                  en: 'Append-only credit ledger forbidding balance edits; every exception requires a sourced entry',
                },
                meta: { zh: '③', en: 'L3' },
              },
              {
                label: { zh: '调参失真', en: 'Rule Shift' },
                detail: {
                  zh: '已发布判废规则永久只读，历史记录锁版本；调参前先用近 30 天真实样本重判预估',
                  en: 'Immutable published rules locked per test; drafting changes simulates 30-day stock impact first',
                },
                meta: { zh: '③④', en: 'L3 / L4' },
              },
              {
                label: { zh: '双机同步难', en: 'Two Kiosks' },
                detail: {
                  zh: '主机与发放模块合为一体化模块化服务站 + 在线预占额度 + 离线本地优先',
                  en: 'Modular all-in-one kiosk eliminating cross-machine hops, with online credit holds and offline cache',
                },
                meta: { zh: '②③', en: 'L2 / L3' },
              },
              {
                label: { zh: '换品牌瘫痪', en: 'Brand Swap' },
                detail: {
                  zh: '带芯片快换检测口适配器 + 额度不绑型号，靠物理接口类型与轻量化 Kit 推导兼容',
                  en: 'Chipped quick-swap port adapters + model-free personal credits matched via physical interface',
                },
                meta: { zh: '①③', en: 'L1 / L3' },
              },
              {
                label: { zh: '严管卡安全', en: 'Rigid Gate' },
                detail: {
                  zh: '60 秒无感主旅程（全程可不碰屏）+ 破损、报失、单盒欠交回统一「先发后审」',
                  en: 'Hands-off 60-second main loop plus advance-then-review handling for breaks, loss, or single returns',
                },
                meta: { zh: '②④', en: 'L2 / L4' },
              },
              {
                label: { zh: '断网断电乱', en: 'Outages' },
                detail: {
                  zh: '4 个物理提交点 + 断电弹簧锁紧 + 能力降级矩阵 + 幂等事件上云自动对账',
                  en: 'Four sensor commit points, spring-locked power fail-safe, degradation matrix, and idempotent sync',
                },
                meta: { zh: '②③', en: 'L2 / L3' },
              },
            ],
          },
          {
            type: 'heading',
            id: 'solution-lifelines',
            text: {
              zh: '两条贯穿主线与两条工程红线',
              en: 'Two Physical Lifelines & Two Engineering Boundaries',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '无论系统拆出多少功能，全部运转只围绕两条物理主线：一根是「一个滤盒的一生」（出厂赋码 → 入库 → 仓库装料盒 → 上柜 → 发放绑定 → 多次测阻累积曲线 → 判废直落 → 红外判空清运 → 批次寿命回流）；另一根是「矿工的 60 秒原子事件」（走近无感识别 → 插双盒自动测 → 合格取回 / 判废直落出新 → 取走扣额绑定）。',
              en: 'Every capability serves just two physical lifelines: the full trajectory of one cartridge (factory RFID tag → warehouse cassette → cabinet slot → miner issue → repeated resistance tests → bin drop → IR-verified clearing → batch quality feedback) and one miner’s 60-second atomic loop from walk-up recognition to putting fresh filters on the respirator.',
            },
          },
          {
            type: 'points',
            columns: 2,
            items: [
              {
                code: 'BOUNDARY 01',
                title: {
                  zh: 'MCU 硬实时与 Android 业务层解耦',
                  en: 'MCU Real-Time vs. Android App Split',
                },
                body: {
                  zh: '气路闭环、压差采样、电控锁紧、货道电机与门锁联锁全部下沉至独立单片机固件（MCU）；屏幕端仅通过协议交互。即便界面卡死重启，执行机构也不会失控夹盒或误出货。',
                  en: 'Airflow loops, pressure sampling, solenoid locks, and slot motors run inside dedicated MCU firmware; the touchscreen app talks over a strict serial protocol so UI crashes never jam or misfire hardware.',
                },
              },
              {
                code: 'BOUNDARY 02',
                title: {
                  zh: '共享领域核心：规则只写一份',
                  en: 'Single Shared Domain Core',
                },
                body: {
                  zh: '滤盒状态机、判废求值、成对更换与双池账本抽离为无平台依赖的纯逻辑核心，服务站离线端与云平台共用同一份代码，保证离线判定、云端对账与 30 天重判天然 100% 一致。',
                  en: 'State transitions, verdict evaluation, paired swaps, and dual-pool ledger math compile from one pure domain library shared by offline stations and cloud—guaranteeing identical verdicts everywhere.',
                },
              },
            ],
          },
        ],
      },

      /* ── 03 · Domain Modeling ─────────────────────────────────────────── */
      {
        id: 'domain-model',
        shortTitle: { zh: '领域模型', en: 'Domain Model' },
        heading: {
          zh: '03 · 建立领域模型：统一语言、状态机、不变量与寿命口径',
          en: '03 · Domain Modeling: Contexts, Lifecycle, Invariants & Lifetime Math',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '在画第一张界面之前，先把系统里的对象边界与不可打破的规则定成唯一真理源，文档、仿真代码与四端界面严格共用同一套统一语言。整个模型按限界上下文划分为三圈，之间只通过领域事件协作；真正区别于「售货机 + 后台」的核心域只有三块：滤盒履历（FilterUnit）、检测与判定（Testing）与额度账本（Entitlement）。',
              en: 'Before drawing a single screen, ubiquitous terminology, entity boundaries, and non-negotiable invariants were locked as the single source of truth across docs, simulation, and all four UIs. Only three bounded contexts form the true core domain differentiating Filtra from a vending machine: FilterUnit Lifecycle, Testing & Verdict, and Credit Ledger.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-domain-context',
          },
          {
            type: 'heading',
            id: 'domain-decoupling',
            text: {
              zh: '基础结构解耦：组织、人账分离、接口与周转料盒',
              en: 'Structural Decoupling: Org, Identities, Interfaces & Cassettes',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '模型对象', en: 'Entity' },
              detail: {
                zh: '领域结构约束与根治的现场问题',
                en: 'Structural Constraint & Field Problem Solved',
              },
              meta: { zh: '锚点', en: 'Anchor' },
            },
            items: [
              {
                label: { zh: '二级组织', en: 'Org & Crew' },
                detail: {
                  zh: '租户 → 场地 → 一级区队（绑粉尘档位）→ 二级班组；调岗带生效时段 MembershipPeriod，历史消耗不随调岗漂移，组织只停用不物理删除。',
                  en: 'Site → Crew (dust tier) → Shift with time-bounded MembershipPeriod so transfers never rewrite historical team spend; units deactivate without deletion.',
                },
                meta: { zh: '不漂移历史', en: 'Time-Bound' },
              },
              {
                label: { zh: '人账分离', en: 'Person/Acct' },
                detail: {
                  zh: '矿工是 Person（在岗/请假休班/停用/已离职 4 态，不登后台）；管理者是 Account（矿方 3 档 + 原厂 1 档），兼任时仅关联不合并；请假移出达标率分母，离职触发 4 项清退。',
                  en: 'Miners are 4-state Persons who never log into web admin; staff are 3+1 role Accounts linked only when needed. Leave exits compliance denominator; offboarding runs a 4-step revoke.',
                },
                meta: { zh: 'Person ≠ Acct', en: 'Decoupled' },
              },
              {
                label: { zh: '接口与 Kit', en: 'Kit & Port' },
                detail: {
                  zh: 'Brand → FilterModel（含 Interface）与带芯片 Adapter 靠物理接口推导兼容；库房线下试戴发面罩后建轻量化 Kit（型号+尺码+365 天效期），换品牌不断档、不伤额度。',
                  en: 'Compatibility derives from physical Interface matched by chipped adapters. Warehouse mask fitting creates a lightweight Kit (size + 365d expiry) so brand switches never break credits.',
                },
                meta: { zh: '换牌兼容', en: 'Model-Free' },
              },
              {
                label: { zh: '周转料盒', en: 'Cassette' },
                detail: {
                  zh: '每条货道对应可整体抽出的周转料盒，一盒只装同一生产批次（FEFO 先到期先出），仓库装盒台预装封签并记 UID 清单，召回时整盒精准抽出。',
                  en: 'Swappable ATM-style tray cassettes each carry one production batch (FEFO), pre-packed and RFID-manifested at the warehouse so recalls pull entire trays cleanly.',
                },
                meta: { zh: '一盒一批', en: '1-Batch Tray' },
              },
            ],
          },
          {
            type: 'heading',
            id: 'domain-lifecycle',
            text: {
              zh: '滤盒实体 8 态生命周期与 4 条绝对不变量',
              en: 'FilterUnit 8-State Lifecycle & Four Absolute Invariants',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '每一只带 RFID 的滤盒都是独立实体对象，状态只能沿 8 态状态机跃迁，且任何状态变更都必须由带来源与幂等键的领域事件驱动；系统不存在「直接修改滤盒状态」的后门。',
              en: 'Each RFID-tagged cartridge moves strictly along an 8-state lifecycle driven solely by sourced, idempotent domain events—no manual state override exists anywhere in the system.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-unit-lifecycle',
          },
          {
            type: 'heading',
            id: 'domain-rules-calibration',
            text: {
              zh: '成对判定、版本化规则与校准权责红线',
              en: 'Paired Verdicts, Immutable Rules & Calibration Isolation',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '双滤盒面罩两侧承担同步气流，只换一只会导致气流偏向新盒、加速失衡。系统默认开启成对更换（双口各自留存实测数据，整对结论取较差者），同时在报表里单独统计「成对连带提前回收量」供矿方权衡成本。判废规则绑定型号冻结版本，调参前必须以近 30 天真实采样重判预估库存冲击；传感器校准实行硬性权责隔离——矿方仅能持带芯片有效标准件在服务站引导核验，底层系数微调独占归属原厂并 100% 强制审计。',
              en: 'Twin-cartridge respirators split airflow evenly; replacing just one skews flow toward the fresh filter. Paired replacement is therefore default (recording both readings individually while transparently reporting early-retired partner volume). Published discard rules are permanently immutable and require a 30-day sample simulation before drafting updates. Calibration enforces hard separation of duties: mine staff verify ports using chipped reference standards, while manual coefficient overrides belong solely to audited vendor engineers.',
            },
          },
          {
            type: 'heading',
            id: 'domain-lifetime',
            text: {
              zh: '寿命口径深挖：为什么用日历天数推算必乱',
              en: 'Why Calendar-Day Estimates Corrupt Safety',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '工人看不懂帕斯卡，系统以通气余量 % 作为唯一绝对物理锚点。但若拿「已消耗余量 ÷ 日历间隔天数」推算剩余天数，一旦工人领盒后请假或井上培训 2 天、实际只下井 1 天，日历分母会把真实积尘速率低估成 1/3，把仅剩 2 个班的滤盒误报成「还能用 7 天」。滤盒积尘的自变量是有效井下暴露班次——因此未接定位时严禁拿日历天当分母，直接用实测余量查本区队堵得较快的四分之一（P25 保守分位）映射表，宁可保守多测一次，绝不乐观误导下井。',
              en: 'Miners cannot act on pascals, so measured Ventilation Margin (%) anchors every display. Yet dividing margin lost by elapsed calendar days breaks down whenever a worker takes leave or surface training—underestimating clogging speed by 3× and promising “7 days left” on a cartridge with two shifts remaining. Because dust loading tracks underground shift exposure, calendar-day division is forbidden: measured margin maps directly onto each crew’s fast-clogging P25 quartile, keeping every estimate strictly conservative.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-lifetime-math',
          },
          {
            type: 'heading',
            id: 'domain-ledger-events',
            text: {
              zh: '双池只追加账本、安全优先例外与 12 步领域事件流',
              en: 'Dual-Pool Append-Only Ledger & One Standard 12-Event Chain',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '额度账本严格只追加流水（禁止改余额），区分永不过期的「挣得额度」（回收换来）与可配置过期的「配给额度」（首发/周期），领用时先扣配给再扣挣得。当防作弊撞上井口安全时，例外统一收口为「先换一对欠一个」（3 天内任意站插回欠盒自动平账）与「超限先发、事后复核」，全矿共用唯一底线：每人同时最多一笔未结清先发或欠交回。一次 45 秒标准判废换新落盘的完整事件链如下：',
              en: 'Credits live in an append-only ledger distinguishing non-expiring Earned credits (from confirmed recycling) from configurable Allowance credits (deducted first). Whenever strict rules risk sending a miner underground unprotected, exceptions converge on one rule: advance-then-review or pair-swap with a 3-day owed return, capped at one open advance per worker. One 45-second exchange records an unbroken 12-event audit chain:',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '阶段', en: 'Stage' },
              detail: {
                zh: '领域事件与状态流转明细',
                en: 'Domain Events & State Mutations',
              },
              meta: { zh: '触发锚点', en: 'Trigger' },
            },
            items: [
              {
                label: { zh: '01–02 入站', en: '01–02 Entry' },
                detail: {
                  zh: 'IdentityRecognized（张三·定位卡·S-01）→ TestSessionStarted（适配器接口 KN100-A）',
                  en: 'IdentityRecognized (Zhang San · RFID card · S-01) → TestSessionStarted (KN100-A adapter)',
                },
                meta: { zh: '无感唤醒', en: 'Walk-Up' },
              },
              {
                label: { zh: '03–05 测判', en: '03–05 Test' },
                detail: {
                  zh: 'FilterTested（#A1093 185Pa 合格 / #A1094 312Pa 判废 · 规则 v3 / 校准 c12）→ FilterCondemned（主判废 + 成对连带）',
                  en: 'FilterTested (#A1093 185 Pa pass / #A1094 312 Pa fail · Rule v3 / Cal c12) → FilterCondemned (paired)',
                },
                meta: { zh: '提交点 ①', en: 'Commit ①' },
              },
              {
                label: { zh: '06–08 落仓', en: '06–08 Drop' },
                detail: {
                  zh: 'FilterRecycled（#A1093 / #A1094 单向仓落料传感器确认）→ CreditGranted +2（挣得池）',
                  en: 'FilterRecycled (#A1093 / #A1094 confirmed in one-way bin) → CreditGranted +2 (Earned pool)',
                },
                meta: { zh: '提交点 ②', en: 'Commit ②' },
              },
              {
                label: { zh: '09–12 取新', en: '09–12 Issue' },
                detail: {
                  zh: 'FilterDispensed（出货口 RFID 复核 #B2201/#B2202）→ 确认取走瞬间 CreditConsumed −2 & FilterIssued 绑定本人 → TestSessionClosed',
                  en: 'FilterDispensed (outlet RFID check #B2201/#B2202) → on pickup: CreditConsumed −2 & FilterIssued → TestSessionClosed',
                },
                meta: { zh: '提交点 ③④', en: 'Commit ③④' },
              },
            ],
          },
        ],
      },

      /* ── 04 · Key Flows & State Machines ──────────────────────────────── */
      {
        id: 'flows-state-machine',
        shortTitle: { zh: '流程状态机', en: 'State Machine' },
        heading: {
          zh: '04 · 关键流程与状态机：物理提交点、例外与降级韧性',
          en: '04 · Flows & State Machines: Commit Points, Exceptions & Resilience',
        },
        blocks: [
          {
            type: 'heading',
            id: 'flow-drop-in',
            text: {
              zh: '正面物理交互面与「检测口即回收口」拍板',
              en: 'Front-Access Hardware & The Drop-In Test Port',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '服务站靠灯房墙面安装，工人侧与管理侧部件（含电子锁模块门、可抽出料盒、货道指示灯、回收仓门与维护门）全部前置。最具决定性的软硬协同决策是「检测口即回收口」：校验 RFID 属于本人后气密锁紧；合格向前松开归还；判废直接向后释放，经单向防回取翻板直落回收仓（气路与落料通道严格隔离）。测的就是收的，既省去 10–20 秒人工投口，又从结构消灭调包。机构采用弹簧保持锁紧、通电才释放，断电不掉盒，来电自动归还，维护门内另设机械应急释放。',
              en: 'Wall-mounted in lamp-room corridors, every miner and maintenance touchpoint sits on the front face behind solenoid locks. The defining mechanical decision is the drop-in test port: once RFID ownership verifies, the port seals airtight; passing units release forward, while failed units drop straight backward through a one-way flap into the recycle bin—isolated from sensor airflow. What gets tested is what gets retired, cutting 10–20 seconds while making swaps impossible. Spring-locked actuators hold cartridges safely on power loss and release forward upon recovery.',
            },
          },
          {
            type: 'heading',
            id: 'flow-session-fsm',
            text: {
              zh: '会话状态机与 4 个物理提交点',
              en: 'Session State Machine & Four Physical Commit Points',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '一次服务站会话遵循严格有限状态机：每个等待都有超时，每个超时都有去处，绝不让机器停在半路等走掉的人。所有账本与归属写入严格晚于传感器确认的物理提交点——出货了但未取走，额度丝毫不扣；每步先落带 CRC 校验的本地日志再驱动硬件，断电重启遵循「宁可少记事后补，绝不多扣一次」。',
              en: 'Every kiosk interaction runs as a deterministic state machine where every wait has a bounded timeout and safe exit. Ledger and ownership writes wait strictly behind sensor-confirmed physical commit points—dispensed units left unclaimed never charge credit. Writing CRC-verified local logs ahead of every actuator guarantees restart recovery never over-deducts a worker.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-commit-chain',
          },
          {
            type: 'heading',
            id: 'flow-exceptions',
            text: {
              zh: '真实矿井高频例外收口矩阵',
              en: 'High-Frequency Field Exception Matrix',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '现场例外', en: 'Exception' },
              detail: {
                zh: '物理机构与状态机处理闭环',
                en: 'Mechanical & State-Machine Resolution',
              },
              meta: { zh: '设计底线', en: 'Principle' },
            },
            items: [
              {
                label: { zh: '只插一只', en: 'One Unit' },
                detail: {
                  zh: '等 10 秒后双键询问「只测这一个 / 另一个丢了」；若判废按「先换一对、欠一个」处理，3 天内任意站插回欠盒直收不测自动平账。',
                  en: 'After 10s, two-key prompt asks test-alone or report-lost; if failed, issues a fresh pair and tracks 1 owed return by UID for 3 days across any station.',
                },
                meta: { zh: '不空手下井', en: 'Safety First' },
              },
              {
                label: { zh: '合格忘取', en: 'Left Behind' },
                detail: {
                  zh: '10 秒未取声光提醒；人走后检测口重新锁紧防误拿；60 秒内刷卡取回，超时或下一位要用时向后释放记「遗留回收」（与出货口 60 秒规则对称）。',
                  en: 'Alerts at 10s; relocks if the miner leaves; 60s window to badge and retrieve before auto-dropping as abandoned recycle (symmetrical with outlet timeout).',
                },
                meta: { zh: '高峰零阻塞', en: 'Zero Jam' },
              },
              {
                label: { zh: '破损漏气', en: 'Damaged' },
                detail: {
                  zh: '连续 2 次无效主动提示疑似破损；按物理事实 MECE 分流为「有实物破损（投口拍照直换）/ 无实物报失（先发后审）/ 特殊作业备用申领」。',
                  en: 'Two invalid reads suggest breakage; MECE routing separates physical damage (chute photo swap), missing unit (advance-then-review), and special spare issue.',
                },
                meta: { zh: 'MECE 分流', en: 'Clean Split' },
              },
              {
                label: { zh: '超时未取', en: 'Unclaimed' },
                detail: {
                  zh: '新滤盒出货 60 秒未取自动收回内部暂存货道，出货口立即恢复；为本人保留 24 小时且不扣额度，下次在本站刷卡优先吐出。',
                  en: 'Unclaimed new filters retract after 60s into an internal hold lane for 24h without charging credit, freeing the outlet without multi-locker complexity.',
                },
                meta: { zh: '保留不扣额', en: 'Zero Charge' },
              },
              {
                label: { zh: '满仓缺货', en: 'Full / Out' },
                detail: {
                  zh: '进入主页即前置预告，绝不插进去才报错；缺货时判废盒仍强制回收（不把废盒还给工人）、照常记额并明示最近有货站点。',
                  en: 'Announced upfront on the home screen; during stockouts, condemned units are still retired with earned credit and clear directions to the nearest stocked kiosk.',
                },
                meta: { zh: '前置不打脸', en: 'Upfront UX' },
              },
            ],
          },
          {
            type: 'heading',
            id: 'flow-degradation',
            text: {
              zh: '设备运行状态机、能力降级矩阵与后台闭环',
              en: 'Device Degradation Matrix & Back-Office Loops',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '服务站独立维护运行状态机（启动自检 ↔ 正常 ↔ 降级运行 ↔ 维护模式 / 停止服务），并与「网络离线」正交——断网靠本地快照照常测换，受每人 2 只离线透支上限约束并在联网后幂等对账。部件故障时仅关闭受影响能力，与三级报警颜色一一绑定：',
              en: 'Independent of user sessions, the station runs a hardware state machine orthogonal to network connectivity—offline swaps run seamlessly under a 2-unit overdraft cap and reconcile idempotently when reconnected. Hardware faults degrade only the affected capability, mapped directly to three alert tiers:',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '异常场景', en: 'Fault' },
              detail: {
                zh: '降级后现场能力与系统处置策略',
                en: 'Degraded Floor Behavior & Recovery Policy',
              },
              meta: { zh: '报警级别', en: 'Alert Tier' },
            },
            items: [
              {
                label: { zh: '单口故障', en: 'One Port' },
                detail: {
                  zh: '自动切换可用检测口依次检测；首只判废时次只直接免测按成对回收，换新不断档。',
                  en: 'Falls back to sequential single-port testing; if the first unit fails, the partner drops directly without re-testing.',
                },
                meta: { zh: '🟡 降级推送', en: 'Amber Push' },
              },
              {
                label: { zh: '单道卡货', en: 'One Slot' },
                detail: {
                  zh: '自动切换同型号备用货道出货，一线矿工完全无感，仅管理员顶栏与移动端提示清卡。',
                  en: 'Reroutes silently to another slot of the same model; workers see zero interruption while staff receive a clear-jam task.',
                },
                meta: { zh: '🟡 降级推送', en: 'Amber Push' },
              },
              {
                label: { zh: '网络离线', en: 'Offline' },
                detail: {
                  zh: '10 分钟观察期防抖；本地缓存照常完成测换（受 2 只透支上限保护），联网后自动对账冲突转裁决。',
                  en: '10-minute debounce window; local cache completes swaps under a 2-unit cap and reconciles automatically upon reconnect.',
                },
                meta: { zh: '🟡 观察后推', en: 'Debounced' },
              },
              {
                label: { zh: '满仓 E31', en: 'Chute E31' },
                detail: {
                  zh: '保留检测（合格取回），判废不释放并暂停换新；远距横幅与主页明示转站，超时 30 分钟短信升级并抄送原厂。',
                  en: 'Testing stays open for passes while replacement pauses; banner directs miners to nearby kiosks, escalating via SMS after 30 minutes.',
                },
                meta: { zh: '🔴 停服升级', en: 'Red 30m SMS' },
              },
              {
                label: { zh: '型号缺货', en: 'Stockout' },
                detail: {
                  zh: '检测与强制回收照常执行并记入挣得额度，屏幕指引前往邻近可用服务站或库房直领。',
                  en: 'Testing and safe retirement continue with earned credit logged, directing miners to the nearest stocked station or warehouse.',
                },
                meta: { zh: '🔴 紧急补货', en: 'Red Urgent' },
              },
              {
                label: { zh: '双口停服', en: 'Full Stop' },
                detail: {
                  zh: '双检测口均故障降级为「仅领取」（凭已有额度）；全部读卡与人脸故障进入停止服务并指明相邻站号。',
                  en: 'Dual-port failure drops to Claim-Only mode; total ID hardware failure pauses service cleanly with neighbor-station guidance.',
                },
                meta: { zh: '🔴 停服升级', en: 'Red 30m SMS' },
              },
            ],
          },
          {
            type: 'points',
            columns: 2,
            items: [
              {
                code: 'LOOP 01',
                title: {
                  zh: 'ATM 整盒换料盒补货（红灯硬锁）',
                  en: 'ATM-Style Cassette Restock (Hard Red Lock)',
                },
                body: {
                  zh: '仓库装盒台按 FEFO 一盒一批预装封签；站端开柜亮灯指引整盒插换，RFID 核对型号或清单不符立刻红灯硬锁禁止入账，旧盒回库完成三方 UID 核对。',
                  en: 'Trays pre-pack one batch per cassette at the warehouse; station slot LEDs guide swaps, hard-locking mismatched trays in red and closing a three-way UID audit on return.',
                },
              },
              {
                code: 'LOOP 02',
                title: {
                  zh: '精确 EPC + 关门红外判空清运',
                  en: 'Exact EPC + Door-Closed IR Clearing',
                },
                body: {
                  zh: '满仓 80% 预警，开仓取袋后以精确落仓 EPC 明细与关门红外判空传感器双重确认，取代易受煤尘漂移的称重，杜绝开一下门没倒袋的假清运。',
                  en: 'At 80% bin load, clearing verifies exact dropped EPC manifests plus a door-closed infrared empty sensor—replacing dusty bin scales and preventing empty-door false clears.',
                },
              },
              {
                code: 'LOOP 03',
                title: {
                  zh: '夜间自检与双轨 90 天校准',
                  en: 'Nightly Self-Check & Dual-Track Calibration',
                },
                body: {
                  zh: '每晚 03:00 自动执行零点与量程自检；90 天到期由矿方持带芯片有效标准件引导核验并复测生效，底层系数覆写严格隔离给原厂强审计。',
                  en: 'Nightly 03:00 zero/span checks catch drift early; 90-day renewals use chipped reference standards for mine staff while reserving raw coefficient overrides for audited vendor engineers.',
                },
              },
              {
                code: 'LOOP 04',
                title: {
                  zh: '判废规则 30 天样本重判发布',
                  en: '30-Day Historical Rule Simulation',
                },
                body: {
                  zh: '调整判废阈值前，系统自动重跑近 30 天真实检测样本并渲染消耗增幅与翻转例数，审批通过后定时推全矿，历史判定永久锁定旧版。',
                  en: 'Before shipping threshold edits, the console replays 30 days of real tests to project consumption surges and verdict flips, leaving prior records locked to their original version.',
                },
              },
            ],
          },
        ],
      },

      /* ── 05 · Information Architecture & Interaction Design ───────────── */
      {
        id: 'ia-interaction',
        shortTitle: { zh: '信息架构', en: 'Architecture' },
        heading: {
          zh: '05 · 信息架构与交互设计：任务撞上物理约束，长出四端',
          en: '05 · Information Architecture: Four Terminals Shaped by Floor Physics',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '四个终端不是预先切好的菜单容器，而是前述闭环撞上煤矿现场五重物理现实后的必然结果：是否必须在机柜前发生物理提交、观看视距与戴手套精度、60 秒交接班 / 10 秒快审 / 长时治理的节奏差异，以及井下禁带非防爆手机的硬约束。底层共享同一套实时领域状态，只在物理边界与交互密度上彻底分流。',
              en: 'The four terminals were not pre-sliced menus—they emerged from pushing those loops against five floor constraints: cabinet-side physical commits, viewing distance and gloved touch, task cadence (60s shift swaps vs. 10s approvals vs. deep ops), and the mining ban on non-explosion-proof phones underground. All four share one live domain engine while diverging cleanly in scope and density.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-four-terminals',
          },
          {
            type: 'heading',
            id: 'ia-station',
            text: {
              zh: '服务站终端：4 条物理闭环与井口交互文法',
              en: 'Station HMI: Four Physical Loops & Pithead Ergonomics',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '因为井下禁带手机，服务站必须是矿工不依赖手机的完整入口；但又严禁沦为桌面后台。整台终端按物理动作 MECE 收口为 4 条业务闭环（外加 1 个不入真实账本的培训演练外框），全程贯彻「没有登录、流程自己往前走、屏/3 秒语音/灯环三通道反馈、两选项实体键、统一三段式例外模板」。',
              en: 'Because phones stay in lockers underground, the kiosk serves as a miner’s complete self-service entry—yet refuses back-office bloat. Screens converge into four MECE physical loops (plus one sandboxed training shell) governed by no-login entry, auto-advancing flow, screen/3s-voice/LED tri-channel feedback, two physical keys, and one three-part exception template.',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '物理闭环', en: 'Loop' },
              detail: {
                zh: '承接页面范围与核心交互原则',
                en: 'Screen Scope & Interaction Principles',
              },
              meta: { zh: '边界约束', en: 'Boundary' },
            },
            items: [
              {
                label: { zh: 'A · 入站', en: 'A · Entry' },
                detail: {
                  zh: '10 米远距站态待机屏保、无感刷脸/刷卡唤醒（原位失败态）、工号 + PIN 应急兜底。',
                  en: '10 m status standby, hands-free face/card wake with inline fallback, and employee-ID + PIN backup.',
                },
                meta: { zh: '无登录态', en: 'No Login' },
              },
              {
                label: { zh: 'B · 测换', en: 'B · Core' },
                detail: {
                  zh: '状态驱动主页（隐藏归零的 0 余额）、实时测阻、合格取回、判废换新过场（停留并解释成对更换）、纯领取。',
                  en: 'State-driven home (hiding confusing 0 balances), live test, pass pickup, timed pair-swap explanation, and direct claim.',
                },
                meta: { zh: '≤ 60 秒', en: '≤ 60s Loop' },
              },
              {
                label: { zh: 'C · 例外', en: 'C · Self' },
                detail: {
                  zh: '统一入口「滤盒坏了/丢了」MECE 三分、统一三段式拦截转站指引、一屏 3 步速览、无卡片个人防护档案。',
                  en: 'Unified MECE damage/loss entry, 3-part reroute templates, single-screen 3-step guide, and cardless personal profile.',
                },
                meta: { zh: '公屏脱敏', en: 'No PII' },
              },
              {
                label: { zh: 'D · 运维', en: 'D · Service' },
                detail: {
                  zh: '二步验证 PIN、机柜物理实况工作台、换料盒补货、红外判空清运、双轨校准、故障清卡与断电日志恢复。',
                  en: '2FA PIN, live cabinet workbench, cassette restock, IR clearing, dual-track calibration, jam clearing, and power recovery.',
                },
                meta: { zh: '原厂隔离', en: 'Role-Gated' },
              },
            ],
          },
          {
            type: 'heading',
            id: 'ia-console',
            text: {
              zh: '管理控制台：从 23 菜单平铺到「白纸开矿 4+3 架构」',
              en: 'Ops Console: From 23 Flat Menus to 4+3 Day-0 Architecture',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '控制台以「对象时间线（人/盒/站）、待办驱动首页、全局编号直达、报表每数可下钻」替代旧版 23 页功能表，并从 60 秒原子事件的四个追问反推出「上半身底座配置（3 块）+ 下半身日常运转（4 块）」七大模块，按 3+1 角色原生裁剪，原厂严格隔离人事隐私：',
              en: 'Replacing 23 flat menus with object-centered timelines (person, unit, station), a to-do workbench, global UID jump, and drill-down reports, the console splits into 3 Day-0 foundation modules plus 4 daily operations modules natively scoped across 3+1 roles:',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '模块', en: 'Module' },
              detail: {
                zh: '核心职责与写入状态机的防错护栏',
                en: 'Core Scope & Enforced Governance Guardrails',
              },
              meta: { zh: '所属层', en: 'Zone' },
            },
            items: [
              {
                label: { zh: '01 工作台', en: '01 Desk' },
                detail: {
                  zh: '角色自适应待办流 + 北极星 KPI + 1 号站实时业务流；白纸开矿未就绪时自动置顶 6 步就绪总控卡。',
                  en: 'Role-adaptive pending queues, North Star KPIs, and Station 1 live feed; surfaces 6-step Day-0 readiness when blank.',
                },
                meta: { zh: '日常运转', en: 'Daily Ops' },
              },
              {
                label: { zh: '02 滤盒审批', en: '02 Ledger' },
                detail: {
                  zh: '滤盒 7 态履历与余量衰减曲线、MECE 例外复核、离线透支对账裁决、全矿只追加账本（原厂脱敏仅查批次）。',
                  en: 'Unit timelines & decay curves, MECE exception reviews, offline conflict resolution, and full ledger (anonymized for vendor).',
                },
                meta: { zh: '日常运转', en: 'Daily Ops' },
              },
              {
                label: { zh: '03 补给运维', en: '03 Supply' },
                detail: {
                  zh: '料盒补货四步流、红外清运单、VMI 交期、三级防抖告警、10 维静默健康矩阵、防假闭环报修与 5 步 OTA 灰度。',
                  en: '4-step cassette restock, IR clearing, VMI orders, 3-tier alerts, 10-dim health matrix, hardware-locked tickets, and 5-step OTA.',
                },
                meta: { zh: '日常运转', en: 'Daily Ops' },
              },
              {
                label: { zh: '04 报表回流', en: '04 Reports' },
                detail: {
                  zh: '防护概况、消耗、寿命与批次相对质量、异常消耗四类下钻报表；短寿批次一键反馈原厂联动底座召回冻结。',
                  en: 'Drill-down compliance, spend, batch-relative lifetime, and anomaly reports; one-click short-life feedback triggers vendor recall freeze.',
                },
                meta: { zh: '日常运转', en: 'Daily Ops' },
              },
              {
                label: { zh: '05 组织人员', en: '05 People' },
                detail: {
                  zh: '二级组织树、花名册批量预校验导入、人员 4 态与离职 4 项清退核对单、轻量化面罩 Kit 发换（原厂完全隐藏）。',
                  en: '2-level org tree, pre-validated roster import, 4-state personnel with 4-step offboarding, and lightweight Kits (hidden from vendor).',
                },
                meta: { zh: '底座配置', en: 'Day-0 Base' },
              },
              {
                label: { zh: '06 设备货源', en: '06 Infra' },
                detail: {
                  zh: '产品目录接口、服务站入网与货道拓扑、RFID 标准件资产、版本化判废规则（+30 天重判）、批次入库与召回硬拦截。',
                  en: 'Catalog interfaces, station onboarding & slot topology, chipped standards, versioned rules (+30d sim), and recall-locked batches.',
                },
                meta: { zh: '底座配置', en: 'Day-0 Base' },
              },
              {
                label: { zh: '07 场地权限', en: '07 Access' },
                detail: {
                  zh: '场地档案、3+1 账号、站端维护卡/PIN 密钥、30 分钟停服值守链与强审计；停用唯一主管理或唯一兜底人直接硬阻断。',
                  en: 'Site profile, 3+1 accounts, kiosk keys, 30m escalation chain, and audit log—hard-blocking removal of the sole admin or fallback.',
                },
                meta: { zh: '底座配置', en: 'Day-0 Base' },
              },
            ],
          },
          {
            type: 'specimen',
            id: 'filtra-console-guardrails',
          },
          {
            type: 'heading',
            id: 'ia-mobile-screen',
            text: {
              zh: '移动端 10 秒决策与调度大屏「防护达标率」扭转',
              en: '10-Second Mobile Actions & The Wallboard Compliance Pivot',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '企微移动端专注碎片 10 秒决策：三级告警并发逐条独立弹出绝不折叠漏报，审批卡直接并排给出「申请人近 90 天换新次数 vs 同区队均值 + 投口带水印实拍证据」，一键通过或驳回。调度室大屏则彻底抛弃无业务价值的合格率排名，用「防护达标率 = 最近一次检测合格或换新且距今 ≤ N 天的在岗人数 ÷ 在岗下井人数」作为唯一北极星指标——工人为了达标更勤快地检测，恰恰是系统最希望发生的安全行为。',
              en: 'The embedded WeCom mobile companion optimizes 10-second floor decisions: concurrent tiered alerts pop independently without folding, while approval cards pair watermarked chute photos with 90-day personal vs. crew swap averages. In the control room, the wallboard drops vanity pass-rate charts in favor of one North Star—Protection Compliance Rate (active underground staff with a valid test or swap within N days ÷ active underground headcount), a metric that becomes safer the more workers engage with it.',
            },
          },
        ],
      },

      /* ── 06 · Design System & Visual Composition ──────────────────────── */
      {
        id: 'design-system',
        shortTitle: { zh: '设计系统', en: 'Design System' },
        heading: {
          zh: '06 · 设计系统与视觉元素的组合：从组件一致到整屏秩序',
          en: '06 · Design System & Visual Composition: Beyond Individual Components',
        },
        blocks: [
          {
            type: 'heading',
            id: 'ds-foundation',
            text: {
              zh: 'Layer 1 & 2：红蓝解耦、90/5/5 色彩预算与四端密度谱',
              en: 'Layers 1 & 2: Red-Blue Decoupling, 90/5/5 Budget & Density Spectrum',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '工业呼吸防护系统的第一条视觉铁律，是先化解「品牌红」与「危险红」的语义冲突——红色必须绝对让渡给阻力判废、停服故障与违规拦截。四端统一基于 shadcn/ui（radix-mira 紧凑几何）与 OKLCH 语义令牌搭建唯一原子底座，锁定 90% Zinc 冷中性灰骨架 + 5% 工程钴蓝焦点（仅限唯一主 CTA、激活焦点与品牌标）+ 5% 工业安全四态，共用 Noto Sans、JetBrains Mono（tabular-nums）与 Remixicon，只按观看视距和戴手套精度派生四端密度谱。',
              en: 'The first visual rule in industrial safety is separating brand decoration from danger semantics—red belongs exclusively to discard verdicts, downtime, and blocks. All four terminals share one shadcn/ui (radix-mira) OKLCH token base governed by a 90/5/5 budget: 90% Zinc neutral structure, 5% engineering cobalt strictly for the single primary CTA and focus states, and 5% four-tier safety semantics, paired with Noto Sans, tabular JetBrains Mono, and Remixicon scaled across four viewing distances.',
            },
          },
          {
            type: 'heading',
            id: 'ds-composition',
            text: {
              zh: 'Layer 3：最易被忽略的「视觉元素的组合」',
              en: 'Layer 3: The Overlooked Grammar of Visual Composition',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '高保真推进中暴露出一个常见误区：所有按钮、徽章与卡片明明来自同一套组件库，拼进同一张屏幕里却依然嘈杂拥挤。因为设计系统只解决了「单个零件像不像一家人」，真正决定整屏是否冷静精密的，是极少被写进规范的 Layer 3——视觉元素的组合语法。项目据此建立通道正交原则（反 Over-Encoding）、四轨垂直扫描线与盒数审计（单屏可见带框容器 ≤ 6 个），并用 1 米眯眼测试逐屏验收：',
              en: 'High-fidelity work surfaced a widespread blind spot: screens assembled entirely from consistent shadcn/ui parts can still feel noisy and chaotic. Component libraries ensure parts look related; screen order comes from Layer 3—composition grammar. Filtra codifies orthogonal channel encoding (capping any single status to 1–2 channels), 4-track vertical scanlines, and a ≤ 6 visible frame budget verified by a 1-meter squint audit:',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-composition-grammar',
          },
          {
            type: 'heading',
            id: 'ds-station-v2',
            text: {
              zh: '服务站 V2.0：在 1 米视距下清扫「后台惯性」',
              en: 'Station HMI V2.0: Removing Back-Office Habits at 1 Meter',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: 'V1.0 完成后站到 1 米外按真实井口节拍逐屏走查，依然发现大量残留的桌面 Web 路径依赖——顶栏飘着状态药丸、维护页堆着后台待办、领用完成页摆着三列账本字段、14px 解释小字无人能读。V2.0 对全部页面实施工控减法手术：38 页精简至 37 页，全局收口 0px 直角几何、24px 面型图标与底部 40px 主按钮基线，低价值说明直接删除，留存辅字一律 ≥ 18px。',
              en: 'Auditing V1.0 from one meter away exposed lingering desktop-web habits: floating status pills, admin to-do lists inside the kiosk workbench, three-column ledger receipts on completion screens, and illegible 14px helper notes. V2.0 performed a floor-first reduction—trimming 38 screens to 37, locking 0px architectural geometry, 24px icons, a 40px bottom action rail, deleting filler text outright, and raising all remaining helper copy to ≥ 18px.',
            },
          },
          {
            type: 'specimen',
            id: 'filtra-v1-v2-surgery',
          },
        ],
      },

      /* ── 07 · Simulation Validation & System Convergence ──────────────── */
      {
        id: 'simulation-convergence',
        shortTitle: { zh: '仿真收敛', en: 'Convergence' },
        heading: {
          zh: '07 · 仿真验证与系统收敛：风洞打脸后再回归问题',
          en: '07 · Simulation & Convergence: Wind-Tunnel Fixes and Two Resets',
        },
        blocks: [
          {
            type: 'heading',
            id: 'sim-wind-tunnel',
            text: {
              zh: '6 个月虚拟矿风洞撞出的 4 次逻辑校正',
              en: 'Four Domain Corrections Caught in the 6-Month Virtual Mine',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '为了不让纸面规则在真正开模开发后才翻车，项目在浏览器内构建了确定性虚拟矿仿真引擎与导演台：固定种子跑出 240 名矿工、6 个粉尘档位区队、3 台服务站与 6 个月约 6,700 个滤盒履历，四端通过 BroadcastChannel 实时联动，并可随时注入单口故障、卡货、满仓、断网与时间快进。真正跑起来后，连续揪出了四批纸面推演看不见的漏洞并逆向回写模型：',
              en: 'To stress-test rules before hardware tooling, a deterministic virtual mine runs right in the browser: 240 miners across 6 dust-tiered crews, 3 stations, and ~6,700 cartridge lifecycles over six simulated months, synced live via BroadcastChannel with injectable faults and fast-forward time. Running the live simulation uncovered four classes of subtle bugs invisible on paper:',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '暴露盲区', en: 'Blind Spot' },
              detail: {
                zh: '仿真跑出的真实打脸与回写修订',
                en: 'Live Failure & Upstream Model Fix',
              },
              meta: { zh: '验证阶段', en: 'Stage' },
            },
            items: [
              {
                label: { zh: '主页 0 余额', en: 'Zero Credit' },
                detail: {
                  zh: '正常换新恒为 +2→−2→0，主页展示大号 0 被读成「禁领」；判废帧仅停 2 秒让工人质疑为何另一只也被收 → 主页隐藏 0 余额，判废停留至落仓完成并解释成对更换。',
                  en: 'Normal swaps always net to 0, making a large “0” read like a ban; a 2-second fail screen hid why the partner cartridge dropped → hid zero balances on home and held the fail frame with a clear paired-swap reason.',
                },
                meta: { zh: '站端 v0.1', en: 'Station v0.1' },
              },
              {
                label: { zh: '规则卡安全', en: 'Rigid Gate' },
                detail: {
                  zh: '单只滤盒交 1 换 1 或超限报损等审批会把矿工空手挡在井口；合格盒忘取会堵死早班高峰 → 确立先换一对欠一个、60 秒对称托管与超限先发后审。',
                  en: 'Strict 1-for-1 or pre-approval blocked workers from entering shifts safely; forgotten passes jammed shift changes → unified into owed-return pair swaps, symmetrical 60s handling, and advance-then-review.',
                },
                meta: { zh: '模型 Q7–10', en: 'Model Q7–10' },
              },
              {
                label: { zh: '截尾与口径', en: 'Censoring' },
                detail: {
                  zh: '新批次刚投用只收集到快坏样本导致寿命排名误报 91%；达标率初版漏算刚判废换新的人 → 补齐批次 ≥70% 完结门禁，并将有效态修正为「合格或换新且 ≤N 天」。',
                  en: 'Right-censoring penalized newer batches where only early failures had occurred; compliance math missed freshly swapped pairs → added a ≥70% batch-completion gate and counted recent swaps as valid.',
                },
                meta: { zh: '后台 v0.1–4', en: 'Console v0.1–4' },
              },
              {
                label: { zh: '多窗与冲正', en: 'Sync Loop' },
                detail: {
                  zh: '四端多窗互写本地快照陷入死循环；冲正流水错把挣得额度记进可过期配给池 → 确立单一权威源不回写与冲正严格沿用原流水类别。',
                  en: 'Multi-window snapshot broadcasts wrote back into an infinite loop; reversals mistakenly credited expiring allowance pools → enforced single-authority writes and category-preserving reversals.',
                },
                meta: { zh: '后台 v0.5–6', en: 'Console v0.5–6' },
              },
            ],
          },
          {
            type: 'heading',
            id: 'sim-convergence',
            text: {
              zh: '两次彻底推翻与 L1 / L2 / L3 系统收敛',
              en: 'Two Ruthless Resets & L1 / L2 / L3 Scope Convergence',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '风洞验证之后，系统回归煤矿现场真实成本完成了两次彻底推翻：先亲手砍掉五项早期过重设想（站内深度相机测面罩与面罩 RFID、站端人脸采集、不稳定回收仓称重、站内多页长图文与重运维页、以及 6–7 套割裂管理角色），并将全部能力锁进 L1 / L2 / L3 三层防膨胀边界；随后果断删除跑完半年预设数据的 v0.6 控制台旧代码，从一张白纸（Day 0 开矿）推翻重写，彻底打通上半身建基与下半身运转。',
              en: 'After live testing, the architecture underwent two full resets against mine economics. First, five heavy early concepts were cut outright—cabinet depth-camera sizing & mask RFID, kiosk face enrollment, dusty bin scales, multi-page kiosk tutorials, and 6–7 fragmented admin roles—locking scope into three tiers (L1 Core, L2 Guardrails, L3 Plugins). Second, the entire v0.6 console built on hardcoded 6-month assumptions was deleted and rebuilt from Day-0 blank onboarding.',
            },
          },
          {
            type: 'points',
            columns: 3,
            items: [
              {
                code: 'L1 · CORE',
                title: { zh: '核心内核', en: 'Product Core' },
                body: {
                  zh: '哪怕只有这一层产品就成立：人/账本、一物一码滤盒、服务站；以检代换+以旧换新主闭环；防护达标率；核心追溯、规则与审批。',
                  en: 'The irreducible product: Person/Ledger, RFID FilterUnits, Station, measure-to-replace exchange, Protection Compliance Rate, and core traceability.',
                },
              },
              {
                code: 'L2 · GUARDRAILS',
                title: { zh: '工业护栏', en: 'Industrial Guardrails' },
                body: {
                  zh: '证明方案经得起矿井拷问：检测口即回收口与物理提交点、离线对账、降级矩阵与三级报警、例外先发后审、标准件与底层校准隔离。',
                  en: 'Field-ready armor: drop-in commit points, offline reconciliation, degradation matrix & 3-tier alerts, advance-then-review, and calibration isolation.',
                },
              },
              {
                code: 'L3 · PLUGINS',
                title: { zh: '可插拔与砍除', en: 'Plugins & Cuts' },
                body: {
                  zh: '站端仅留培训模式；系统级按需挂大屏、迁移期、白标与外部定位/HR/WMS 对接；深度相机测码、面罩 RFID 与称重彻底退出方案。',
                  en: 'Training shell on kiosk; wallboard, migration, white-label, and HR/RTLS/WMS integrations remain modular—depth sizing, mask RFID, and scales cut permanently.',
                },
              },
            ],
          },
        ],
      },

      /* ── Prototype Limitations (Frameless Hairline Ledger) ────────────── */
      {
        id: 'prototype-limits',
        shortTitle: { zh: '原型的局限', en: 'Limits' },
        heading: { zh: '原型的局限', en: 'Prototype Limitations' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '开篇可运行的四端仿真原型已完整验证领域不变量、60 秒测换状态机、Day 0 白纸开矿、治理护栏与多端实时联动；但浏览器不是煤尘井口，以下五类涉及矿工行为权重、煤尘硬件与实测参数的环节，仍须通过原理样机与 1–3 个月矿井试点完成标定：',
              en: 'The live four-terminal prototype validates domain invariants, the 60-second exchange state machine, Day-0 onboarding, governance guardrails, and cross-terminal sync. Yet a browser is not a dusty pithead—five physical, behavioral, and empirical boundaries still require prototype hardware and a 1–3 month mine pilot:',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '验证维度', en: 'Dimension' },
              detail: {
                zh: '须上原理样机与现场试点实测确认的事项',
                en: 'Open Item Requiring Hardware & Field Pilot Calibration',
              },
              meta: { zh: '验证手段', en: 'Method' },
            },
            items: [
              {
                label: { zh: '行为权重', en: 'Behavior' },
                detail: {
                  zh: '吸气阻力升高时矿工拉下面罩的真实频次，以及多领、囤积的实际严重程度（决定防作弊与追溯的资源倾斜）。',
                  en: 'Real frequency of miners pulling masks down under high resistance and actual hoarding rate governing anti-abuse vs. traceability investment.',
                },
                meta: { zh: '试点访谈 1–3 月', en: '1–3m Pilot' },
              },
              {
                label: { zh: 'RFID 隔离', en: 'RFID Gap' },
                detail: {
                  zh: '双检测口相邻布置时的近场防串读隔离度，以及金属机柜与煤尘环境下的射频读取稳定性。',
                  en: 'Near-field RFID isolation between adjacent dual test ports preventing cross-reads inside metal cabinets and coal dust.',
                },
                meta: { zh: '射频样机（备选 HF）', en: 'RF Rig / HF' },
              },
              {
                label: { zh: '测即回收', en: 'Drop Chute' },
                detail: {
                  zh: '煤尘环境下单向直落结构的气密稳定性、重复离散度与数万次机械寿命（不达标退回检测 + 投口两步方案）。',
                  en: 'Airtight repeatability and multi-ten-thousand-cycle mechanical endurance of the drop-in chute in coal dust (fallback: two-step slot).',
                },
                meta: { zh: '原理样机耐久', en: 'Mech Rig' },
              },
              {
                label: { zh: '识别判空', en: 'Face & IR' },
                detail: {
                  zh: '满脸煤灰、安全帽遮挡与灯房强弱光交替下的人脸识别率，以及回收仓关门红外判空误判率。',
                  en: 'Facial recognition accuracy under coal dust, hardhats, and lamp-room glare, plus false-empty rate of the bin infrared sensor.',
                },
                meta: { zh: '灯房真机实测', en: 'Pithead Test' },
              },
              {
                label: { zh: '运营参数', en: 'Thresholds' },
                detail: {
                  zh: '防护达标率周期 N、判废阻力阈值、P25 班次预测误差分布、月报损上限与 60 天迁移期窗口。',
                  en: 'Compliance window N, discard Pa thresholds, P25 underground-shift forecast error, monthly breakage caps, and 60-day migration window.',
                },
                meta: { zh: '矿山实测校准', en: '1–3m Data' },
              },
            ],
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
      zh: '过去面对不同选配的油雾过滤设备，工程师需要分别编写多套程序并到现场调整。新方案将配置直接放进 HMI：按机型在屏幕中开关硬件模块即可完成配置与交付，同时让车间日常操作保持直观的一键启停。',
      en: 'Previously, different oil-mist machine options required maintaining separate programs and on-site tweaks. Moving hardware configuration directly into the HMI lets engineers toggle modules right on the touchscreen for delivery while keeping daily floor operation to one-tap start/stop.',
    },
    editorial: {
      placard: [
        { text: { zh: '仁博环保', en: 'RAINBOW' } },
        { text: { zh: '工业 HMI', en: 'Industrial HMI' } },
        { text: { zh: '产品与交互设计', en: 'Product & Interaction' } },
        { text: { zh: '交互原型', en: 'Interactive Prototype' } },
        { text: { zh: '2026', en: '2026' } },
      ],
      opening: {
        zh: '面向油雾过滤设备的工业触摸屏系统，让一线启停直观省心，也让厂家工程师按不同机型灵活配置与调试。',
        en: 'An industrial HMI for oil-mist filtration units—keeping daily start/stop effortless for operators while letting factory engineers configure and calibrate across machine models.',
      },
    },
    prototype: {
      src: '/prototypes/renbo-oil-mist/index.html',
      width: 800,
      height: 480,
      previewImage: '/media/prototypes/renbo-oil-mist.png',
      ctaLabel: {
        zh: '运行交互原型',
        en: 'Launch Prototype',
      },
      controls: false,
    },
    facts: {
      date: { zh: '2026 年 10 月', en: 'October 2026' },
      type: [
        { zh: '工业 HMI', en: 'Industrial HMI' },
        { zh: '产品与交互设计', en: 'Product & interaction design' },
        { zh: '交互原型', en: 'Interactive prototype' },
      ],
    },
    chapters: [
      {
        id: 'overview',
        shortTitle: { zh: '概述', en: 'Overview' },
        heading: { zh: '概述', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '过去面对不同选配的油雾过滤设备，工程师要为各类机型分别编写多套程序，再到现场逐台调整。新方案把配置直接放进 HMI：不同机型只需在屏幕里按选配开关硬件模块，就能完成配置与交付，同时让车间日常操作保持直观的一键启停。',
              en: 'Previously, supporting different oil-mist machine options meant engineers had to write separate programs for each configuration and adjust them again on site. Moving configuration directly into the HMI lets engineers toggle installed hardware modules right on the touchscreen to finish setup and delivery—while keeping daily floor operation to clear status and one-tap start/stop.',
            },
          },
        ],
      },
      {
        id: 'hardware-sku',
        shortTitle: { zh: '机型配置', en: 'Configuration' },
        heading: {
          zh: '机型配置：为什么原地置灰，而不是动态重排',
          en: 'Machine Setup: Why Cards Dim in Place Instead of Reflowing',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '首页满配时显示 7 个模块（4 路压差、入口压力、运行频率与回液泵），最少配置时仅剩 1 路压差；即便限制压差至少保留 1 路，按各模块开关组合算下来仍有 90 种不同排布。再加上触摸屏选用不支持自动布局的 MCGS TPC7032Ni，若随配置动态重排，既难以实现，又会退回维护几十套画面的老路。',
              en: 'A full-spec unit displays 7 overview modules (four ΔP stages, inlet pressure, motor frequency, and return pump), while a base model shows only 1 ΔP stage—yielding 90 valid module combinations even with at least one ΔP channel locked on. Compounded by the MCGS TPC7032Ni touchscreen’s fixed-coordinate runtime without auto-layout, reflowing screens per configuration would bring back the very multi-screen maintenance problem we set out to eliminate.',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '因此方案采用「原地置灰不重排」：工程师在设置中关闭未装模块后，首页对应卡片原地变灰留位，既贴合固定坐标屏的硬件特性，也保住跨机台查看的位置直觉；停用变频会同步关闭频率与入口压，且 1–4 级压差强制至少保留 1 路。',
              en: 'The solution is to keep every slot fixed and dim disabled modules in place. Turning off an uninstalled module grays out its card without shifting neighbors—fitting the panel’s absolute layout while preserving spatial memory across units. Disabling VFD cascades to frequency and inlet pressure, and an interlock keeps at least one ΔP channel active.',
            },
          },
          {
            type: 'specimen',
            id: 'renbo-sku-config',
          },
        ],
      },
      {
        id: 'status-and-color',
        shortTitle: { zh: '状态与色彩', en: 'States & Color' },
        heading: {
          zh: '状态与色彩：无数据不伪装成 0，报警与卡片各用其色',
          en: 'States & Color: Never Fake Missing Data as Zero, Keep Alert Roles Separate',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '首页卡片既要让工人看清工况，也要帮工程师排障。因此把正常读数、停机时的真实 0 Pa、传感器断线无数据，以及配置里关闭的通道彻底分开呈现，绝不把断线或未安装显示成 0。',
              en: 'Overview cards serve both floor operators and service engineers. Normal readings, static 0 Pa at rest, disconnected sensors, and disabled channels each render distinctly—so a loose wire or uninstalled sensor is never mistaken for zero pressure.',
            },
          },
          {
            type: 'specimen',
            id: 'renbo-reading-honesty',
          },
          {
            type: 'paragraph',
            text: {
              zh: '顶栏报警、压差仪表与底栏启停各用独立配色：高明度安全黄（#FFD633）与停机红（#E02020）只留在顶栏做跨页提醒，卡片改用克制的琥珀与暗红保证数字清晰，常规停止键也与故障红区隔开。',
              en: 'Header alerts, gauge cards, and power controls each keep their own palette: bright safety yellow (#FFD633) and fault red (#E02020) stay in the top banner for cross-screen alerts, cards use muted amber and crimson to keep numbers readable, and the routine Stop key stays visually distinct from fault red.',
            },
          },
          {
            type: 'specimen',
            id: 'renbo-alarm-matrix',
          },
        ],
      },
      {
        id: 'design-reflection',
        shortTitle: { zh: '设计反思', en: 'Reflection' },
        heading: { zh: '设计反思', en: 'Reflection' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '设备的使用从来不止于终端用户，负责配置、调试与维护的工程师同样是系统的使用者。过往标榜的「以人为本」，往往只围绕最末端的商业可见用户展开，却对其他使用者视而不见——这并非真正的人本，只是披着「以人为本」外衣的逐利行为。唯有站在系统全局看待每一个触达设备的人，设计才算真正回到以人为本本身。',
              en: 'A machine is never used by end operators alone—the engineers who configure, commission, and maintain it are real users of the system too. Much of what has been called “human-centered design” focuses exclusively on the most commercially visible end user while ignoring everyone else in the chain. That is not human-centeredness; it is profit-seeking dressed in human-centered clothing. Only by looking at every person who touches the system as a whole does design return to what human-centered truly means.',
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
        zh: '统一施耐德工业触摸屏的底层配置系统，让不同尺寸机台上的现场调试始终清晰可控。',
        en: 'Unifying Schneider Electric’s industrial HMI setup for clear, predictable commissioning across every panel size.',
      },
    },
    prototype: {
      src: '/prototypes/schneider-electric/index.html',
      width: 1920,
      height: 1080,
      defaultLanguage: 'en',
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
        id: 'overview',
        shortTitle: { zh: '概述', en: 'Overview' },
        heading: { zh: '概述', en: 'Overview' },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '施耐德工业触摸屏的底层配置系统——供现场工程师完成网络、IO 驱动、硬件自检与诊断。核心挑战是用同一套交互秩序覆盖 4.3 寸到 21 寸的 6 种工业屏，让跨机台调试始终保持一致直觉。',
              en: 'The system configuration interface for Schneider Electric industrial touch panels—covering networking, IO drivers, hardware self-tests, and diagnostics. Its core challenge is holding one interaction order across six panels from 4.3″ to 21″ so field commissioning stays consistent on every machine.',
            },
          },
        ],
      },
      {
        id: 'two-dead-ends',
        eyebrow: { zh: '01 · 物理边界', en: '01 · PHYSICAL BOUNDARY' },
        shortTitle: { zh: '物理底线', en: 'Scale Floor' },
        heading: {
          zh: '物理底线：不能等比缩放，也不能分屏重做',
          en: 'Physical Floors: Neither Scaling Nor Bespoke Layouts Works',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '面对 16 倍的面积跨度，等比缩放会把 4.3 寸屏按钮压成 15 px，戴防护手套根本点不准；分屏各画一套，则会破坏跨机台的肌肉记忆。',
              en: 'Across a 16× area drop, uniform scaling shrinks 4.3″ buttons to 15 px—impossible to tap with work gloves—while bespoke layouts break spatial memory between machines.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-ergo-touch',
          },
          {
            type: 'paragraph',
            text: {
              zh: '文字同样有物理红线：在 450–500 mm 机柜操作视距下，等比缩出的 5.25 px 正文不到清晰视认底线的一半，必须硬性锁死 11 px。',
              en: 'Typography hits the same wall: at a 450–500 mm cabinet viewing distance, scaled 5.25 px copy falls below half the legibility threshold, forcing a hard 11 px floor.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-ergo-vision',
          },
          {
            type: 'paragraph',
            text: {
              zh: '因此系统将位置与尺寸解耦：三大功能域和入口位置全屏锁死，字号、控件与留白收拢为 5 档密度，触达 28 px / 11 px 物理底线即停。',
              en: 'The system therefore decouples layout position from control density: three primary domains stay locked while five density tiers tighten down to the 28 px and 11 px floors.',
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
          zh: '三次减法：面积只剩 6.3% 时怎么删',
          en: 'Three Cuts: What Steps Back at 6.3% Area',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '控件守住底线后，4.3 寸屏面积只剩 6.3%。系统不删功能、不藏二级抽屉，保住全部 8 张核心入口卡，只让并行列数与辅助文字分三次有序退场。',
              en: 'With controls anchored at their floor, the 4.3″ screen leaves just 6.3% of the area. All eight entry cards stay intact while columns and secondary labels retire in three ordered steps.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-scale-cuts',
          },
        ],
      },
      {
        id: 'field-guardrails',
        eyebrow: { zh: '03 · 现场防错', en: '03 · GUARDRAILS' },
        shortTitle: { zh: '现场防错', en: 'Guardrails' },
        heading: {
          zh: '现场防错：把误操作拦在提交前',
          en: 'Field Guardrails: Stopping Mistakes Before Commit',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '戴手套配网时最怕误触离页：未提交修改会在顶栏亮出 Unsaved 标记，任何跳转先弹出三选一确认，并将危险的 Discard Changes 物理隔离在最左侧。',
              en: 'Accidental exits mid-configuration are costly with work gloves. Uncommitted edits raise an Unsaved badge and a three-way gate isolating destructive Discard Changes on the far left.',
            },
          },
          {
            type: 'image',
            src: '/media/schneider-electric/plate-unsaved-guard.png',
            alt: 'Schneider Electric HMI Unsaved Changes three-way confirmation modal',
            width: 1600,
            height: 900,
            frame: 'mat',
            caption: {
              zh: '未保存离页三选一拦截 · 选择 Save & Leave 后自动保存并续完原跳转',
              en: 'Unsaved Changes three-way gate · Save & Leave commits before completing the jump',
            },
          },
          {
            type: 'paragraph',
            text: {
              zh: '小屏录入 IP 若弹全键盘极易误敲。系统把 IPv4 拆成 4 个独立槽位，点击直出大键位 0–255 专用数字键盘，禁用小数点并实时拦截越界写入。',
              en: 'Typing IPs on a cramped QWERTY keyboard invites typos. Each IPv4 field splits into four octet slots opening a wide-key 0–255 numeric keypad that disables decimals and blocks out-of-range writes.',
            },
          },
          {
            type: 'image',
            src: '/media/schneider-electric/plate-numeric-keypad.png',
            alt: 'Schneider Electric HMI 0 to 255 bounded numeric keypad for IPv4 octet input',
            width: 1600,
            height: 900,
            frame: 'mat',
            caption: {
              zh: 'IPv4 专用数字键盘 · 沿用触控底线并常驻 Min: 0 | Max: 255 实时边界校验',
              en: 'Dedicated IPv4 numeric keypad · touch-floor keys with live Min: 0 | Max: 255 bounds',
            },
          },
        ],
      },
      {
        id: 'day-night-light',
        eyebrow: { zh: '04 · 日夜光线', en: '04 · DAY & NIGHT' },
        shortTitle: { zh: '日夜光线', en: 'Day & Night' },
        heading: {
          zh: '日夜光线：深色不能直接反色',
          en: 'Day & Night: Why Dark Mode Cannot Simply Invert',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '白班高棚灯需要浅底抗反光，夜班暗室需要深底防刺眼。但同一组绿色在浅底和深底的感知对比截然相反，机械套用会导致状态小字发虚或糊进背景。',
              en: 'Daytime high-bay lamps require bright anti-glare surfaces, while night shifts demand dark chrome. Reusing one green across polarities either washes out on white or sinks into dark cards.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-contrast',
          },
          {
            type: 'paragraph',
            text: {
              zh: '因此两套主题刻意对调亮绿（#3DCD58）与深绿（#008029）的角色：夜班压暗大面积品牌条、提亮小字与指示条，让红色断连告警始终稳居第一视觉焦点。',
              en: 'Both themes therefore swap bright green (#3DCD58) and deep green (#008029): night mode dims large header chrome while lifting small statuses, keeping red fault alerts dominant.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-light-polarity',
          },
        ],
      },
      {
        id: 'design-system',
        eyebrow: { zh: '05 · 设计系统', en: '05 · DESIGN SYSTEM' },
        shortTitle: { zh: '设计系统', en: 'Design System' },
        heading: {
          zh: '设计系统：色彩、字阶与工业图标',
          en: 'Design System: Color, Type & Industrial Icons',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '整套色彩围绕白班浅底与夜班深底双极性定义，并按 WCAG 2.1 与 APCA 感知对比度建立 7 档阶梯，保证边框、禁用态、状态色与主文本在不同光照下各司其职。',
              en: 'The palette is built for both daylight and night polarities, anchored to seven WCAG 2.1 and APCA contrast rungs so borders, disabled states, alerts, and primary copy hold clear hierarchy under any shop lighting.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-ds-color',
          },
          {
            type: 'paragraph',
            text: {
              zh: '文字层级收拢为 5 个语义角色并随 5 档密度联动收缩：从 21 寸屏的 32 px 品牌标题一路收紧至 4.3 寸屏，正文在最小屏硬性止步于 11 px 视认底线。',
              en: 'Typography narrows to five semantic roles linked to five density tiers—tightening from a 32 px brand header on 21″ consoles down to an 11 px legibility floor for body copy on 4.3″ doors.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-ds-type',
          },
          {
            type: 'paragraph',
            text: {
              zh: '33 枚定制工业图标覆盖网络、IO、自检、安全连接与触控校准，采用统一几何轮廓与等宽视窗，跨 6 种分辨率在 12–24 px 间按档缩放而不糊边。',
              en: 'Thirty-three custom industrial icons span networking, IO, self-tests, security, and calibration on uniform geometric grids, scaling cleanly from 24 px down to 12 px across all six panels.',
            },
          },
          {
            type: 'specimen',
            id: 'schneider-ds-icons',
          },
        ],
      },
      {
        id: 'verify-and-limits',
        eyebrow: { zh: '06 · 原型的局限', en: '06 · LIMITATIONS' },
        shortTitle: { zh: '原型的局限', en: 'Limitations' },
        heading: {
          zh: '原型的局限',
          en: 'Prototype Limitations',
        },
        blocks: [
          {
            type: 'paragraph',
            text: {
              zh: '开篇原型已能交互验证 6 种屏幕的密度切换、日夜主题与现场防错；但浏览器不是车间现场，涉及真实触感、强光反射与总线通信的环节仍须上真机实测。',
              en: 'The prototype at the top already runs the six-panel density rules, day/night themes, and guardrails live—but a browser is not a factory floor, leaving tactile input, harsh glare, and fieldbus timing to hardware testing.',
            },
          },
          {
            type: 'ledger',
            columns: {
              label: { zh: '维度', en: 'Dimension' },
              detail: { zh: '须上真机实测', en: 'Requires Hardware Test' },
              meta: { zh: '测试环境', en: 'Target Setup' },
            },
            items: [
              {
                label: { zh: '触控误触', en: 'Touch' },
                detail: {
                  zh: '戴厚工业手套点按 28 px 控件的真实误触率',
                  en: 'Real mis-tap rate on 28 px targets with work gloves',
                },
                meta: {
                  zh: '4.3″ 电阻屏 · 厚手套',
                  en: '4.3″ Resistive · Gloves',
                },
              },
              {
                label: { zh: '强光眩光', en: 'Glare' },
                detail: {
                  zh: '浅色界面叠加不同防眩膜面板的实际可读性',
                  en: 'Light-theme legibility across anti-glare panel films',
                },
                meta: {
                  zh: '高棚灯直射 · 防眩膜',
                  en: 'High-Bay · Anti-Glare',
                },
              },
              {
                label: { zh: '总线延迟', en: 'Fieldbus' },
                detail: {
                  zh: '接入真实设备后的轮询延迟与断线重连节拍',
                  en: 'Live polling latency and reconnection cadence',
                },
                meta: {
                  zh: '真实 PLC · Modbus',
                  en: 'Live PLC · Modbus',
                },
              },
            ],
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
