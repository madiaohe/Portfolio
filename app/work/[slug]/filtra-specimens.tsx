'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { HomeLanguage } from '@/lib/home-copy';
import './filtra-specimens.css';

/* =====================================================================
   Specimen 01 · Physical Resistance Threshold (300 Pa / 100 Pa / 85 L/min)
   ===================================================================== */
export function FiltraResistanceLoopSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-wrap">
      <div className="fl-tile">
        <div className="fl-tile__stage">
          <svg
            viewBox="0 0 640 248"
            className="fl-svg"
            aria-label={
              zh
                ? '85 L/min 标定流量吸气阻力曲线对比：固定周期发盒在高尘队换晚致憋气风险，在低尘队换早致余量浪费；以检代换在 300 Pa 判废线精准触发'
                : '85 L/min breathing resistance curve comparing fixed-cycle replacement against measured 300 Pa threshold exchange across high-dust and low-dust crews'
            }
          >
            {/* Danger band above 300 Pa threshold */}
            <rect
              x="76"
              y="26"
              width="532"
              height="52"
              fill="#b91c1c"
              fillOpacity="0.06"
            />
            <text x="86" y="45" className="fl-svg__fail">
              {zh
                ? '高阻憋气区 · 拉下面罩防护归零'
                : 'High-resistance zone · Mask off = 0%'}
            </text>

            {/* Axes */}
            <line
              x1="76"
              y1="26"
              x2="76"
              y2="204"
              stroke="#c6c6c2"
              strokeWidth="1"
            />
            <line
              x1="76"
              y1="204"
              x2="608"
              y2="204"
              stroke="#c6c6c2"
              strokeWidth="1"
            />

            {/* Y-axis labels */}
            <text x="68" y="82" textAnchor="end" className="fl-svg__accent">
              300 Pa
            </text>
            <text x="68" y="194" textAnchor="end" className="fl-svg__note">
              100 Pa
            </text>
            <line
              x1="76"
              y1="190"
              x2="608"
              y2="190"
              stroke="#d4d4d4"
              strokeWidth="0.8"
              strokeDasharray="2 3"
            />

            {/* 300 Pa discard line */}
            <line
              x1="76"
              y1="78"
              x2="608"
              y2="78"
              stroke="#ff670d"
              strokeWidth="1.25"
              strokeDasharray="4 3"
            />
            <text x="604" y="68" textAnchor="end" className="fl-svg__accent">
              {zh ? '300 Pa 判废线' : '300 Pa Discard Line'}
            </text>

            {/* Fixed-cycle vertical line */}
            <line
              x1="344"
              y1="26"
              x2="344"
              y2="204"
              stroke="#8a8a8a"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text x="344" y="226" textAnchor="middle" className="fl-svg__dist">
              {zh ? '固定周期发盒（如 7 天）' : 'Fixed cycle (e.g. 7 days)'}
            </text>
            <text x="608" y="226" textAnchor="end" className="fl-svg__subtle">
              {zh ? '井下暴露 →' : 'Exposure →'}
            </text>

            {/* High-dust curve hits 300 Pa early at x=220 */}
            <path
              d="M 76 190 C 138 170, 184 128, 220 78"
              fill="none"
              stroke="#171717"
              strokeWidth="2"
            />
            <path
              d="M 220 78 C 258 54, 298 42, 344 35"
              fill="none"
              stroke="#b91c1c"
              strokeWidth="1.75"
              strokeDasharray="4 3"
            />
            <text x="166" y="130" textAnchor="end" className="fl-svg__dist">
              {zh ? '高尘采煤队' : 'High-dust crew'}
            </text>

            {/* Low-dust curve hits 300 Pa late at x=546 */}
            <path
              d="M 76 190 C 194 180, 278 164, 344 148 C 424 128, 492 102, 546 78"
              fill="none"
              stroke="#666666"
              strokeWidth="1.75"
            />
            <text x="438" y="96" textAnchor="middle" className="fl-svg__note">
              {zh ? '低尘机电队' : 'Low-dust crew'}
            </text>

            {/* Caliper 1: Too-late danger gap */}
            <line
              x1="220"
              y1="84"
              x2="220"
              y2="104"
              stroke="#b91c1c"
              strokeWidth="0.9"
            />
            <line
              x1="220"
              y1="96"
              x2="344"
              y2="96"
              stroke="#b91c1c"
              strokeWidth="1"
            />
            <polygon points="220,96 227,93 227,99" fill="#b91c1c" />
            <polygon points="344,96 337,93 337,99" fill="#b91c1c" />
            <text x="282" y="116" textAnchor="middle" className="fl-svg__fail">
              {zh ? '换晚 · 憋气风险' : 'Too late · Hazard'}
            </text>

            {/* Caliper 2: Too-early waste gap */}
            <line
              x1="546"
              y1="84"
              x2="546"
              y2="174"
              stroke="#8a8a8a"
              strokeWidth="0.9"
              strokeDasharray="2 2"
            />
            <line
              x1="344"
              y1="166"
              x2="546"
              y2="166"
              stroke="#666666"
              strokeWidth="1"
            />
            <polygon points="344,166 351,163 351,169" fill="#666666" />
            <polygon points="546,166 539,163 539,169" fill="#666666" />
            <text x="445" y="186" textAnchor="middle" className="fl-svg__note">
              {zh ? '换早 · 余量浪费' : 'Too early · Waste'}
            </text>

            {/* Threshold trigger points */}
            <circle
              cx="220"
              cy="78"
              r="5.5"
              fill="#f7f7f7"
              stroke="#ff670d"
              strokeWidth="2"
            />
            <circle cx="220" cy="78" r="2" fill="#ff670d" />

            <circle
              cx="546"
              cy="78"
              r="5.5"
              fill="#f7f7f7"
              stroke="#ff670d"
              strokeWidth="2"
            />
            <circle cx="546" cy="78" r="2" fill="#ff670d" />

            <circle cx="344" cy="148" r="3.5" fill="#666666" />
          </svg>
        </div>
      </div>
      <p className="fl-caption">
        {zh
          ? '物理判据 · 85 L/min 吸气阻力曲线对比：按 300 Pa 实测阈值精准触发以检代换'
          : 'Physical Criterion · 85 L/min breathing resistance curves triggering measure-to-replace at 300 Pa'}
      </p>
    </div>
  );
}

/* =====================================================================
   Specimen 02 · Five-Layer Hardware-Software Architecture & Data Loop
   ===================================================================== */
export function FiltraFiveLayerArchSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const layers = zh
    ? [
        {
          n: '⑤',
          name: '运营层',
          desc: '白纸开矿建基 · 料盒补给清运 · 多租户白标 · 计量预留',
          core: false,
        },
        {
          n: '④',
          name: '应用层',
          desc: '服务站终端 · 管理控制台 · 企微移动端 · 调度监控大屏',
          core: false,
        },
        {
          n: '③',
          name: '平台层',
          desc: '人账分离 · 滤盒履历 · 版本规则 · 只追加账本 · 共享领域核心',
          core: true,
        },
        {
          n: '②',
          name: '设备层',
          desc: '一体化服务站 · 双检测口直落回收 · MCU 硬实时 / Android 解耦',
          core: true,
        },
        {
          n: '①',
          name: '物品层',
          desc: '模内 RFID 滤盒（第三方贴码）· 轻量化 Kit · 带芯片适配器',
          core: false,
        },
      ]
    : [
        {
          n: '⑤',
          name: 'Operations',
          desc: 'Day-0 setup · Cassette supply · Multi-tenant · Metering',
          core: false,
        },
        {
          n: '④',
          name: 'Apps',
          desc: 'Station HMI · Ops Console · WeCom Mobile · Wallboard',
          core: false,
        },
        {
          n: '③',
          name: 'Platform',
          desc: 'Person/Account · Unit log · Versioned rules · Shared core',
          core: true,
        },
        {
          n: '②',
          name: 'Hardware',
          desc: 'Integrated kiosk · Drop-in ports · MCU / Android split',
          core: true,
        },
        {
          n: '①',
          name: 'Physical',
          desc: 'In-mold RFID units · Lightweight Kit · Chipped adapters',
          core: false,
        },
      ];

  return (
    <div className="fl-wrap">
      <div className="fl-tile">
        <div className="fl-tile__stage">
          <svg
            viewBox="0 0 640 316"
            className="fl-svg"
            aria-label={
              zh
                ? '滤盾五层软硬协同全景架构：物品层、设备层、平台层、应用层、运营层及右侧贯穿全局的双向数据回路'
                : 'Filtra five-layer hardware-software architecture from physical RFID units to operations, linked by a continuous bidirectional data loop'
            }
          >
            {/* Five horizontal architecture layers */}
            {layers.map((layer, i) => {
              const y = 14 + i * 58;
              return (
                <g key={layer.n}>
                  <rect
                    x="12"
                    y={y}
                    width="460"
                    height="46"
                    rx="4"
                    fill={layer.core ? '#ededed' : 'transparent'}
                    stroke={layer.core ? '#171717' : '#d4d4d4'}
                    strokeWidth={layer.core ? '1.15' : '1'}
                  />
                  {layer.core ? (
                    <rect
                      x="12"
                      y={y}
                      width="3.5"
                      height="46"
                      rx="1"
                      fill="#171717"
                    />
                  ) : null}
                  <text
                    x="26"
                    y={y + 28}
                    className={layer.core ? 'fl-svg__title' : 'fl-svg__dist'}
                  >
                    {layer.n} {layer.name}
                  </text>
                  <text x={zh ? 102 : 112} y={y + 28} className="fl-svg__note">
                    {layer.desc}
                  </text>
                </g>
              );
            })}

            {/* Right-side vertical Data Loop rail */}
            <rect
              x="492"
              y="14"
              width="136"
              height="278"
              rx="4"
              fill="transparent"
              stroke="#ff670d"
              strokeWidth="1.15"
              strokeDasharray="4 3"
            />
            <text x="560" y="42" textAnchor="middle" className="fl-svg__accent">
              {zh ? '双向数据回路' : 'Data Feedback Loop'}
            </text>
            <line
              x1="510"
              y1="54"
              x2="610"
              y2="54"
              stroke="#e5e5e5"
              strokeWidth="1"
            />

            {(zh
              ? [
                  '实测阻力曲线',
                  'P25 班次预测',
                  '防护达标率',
                  '异常消耗告警',
                  'VMI 补货预测',
                  '批次寿命回流',
                ]
              : [
                  'Resistance curve',
                  'P25 shift life',
                  'Compliance rate',
                  'Anomaly alerts',
                  'VMI restock',
                  'Batch quality',
                ]
            ).map((item, idx) => (
              <g key={item}>
                <circle
                  cx="514"
                  cy={80 + idx * 34}
                  r="2.5"
                  fill={idx === 0 || idx === 2 ? '#ff670d' : '#8a8a8a'}
                />
                <text x="526" y={84 + idx * 34} className="fl-svg__dist">
                  {item}
                </text>
              </g>
            ))}

            {/* Bidirectional connectors between tiers and Data Loop */}
            <line
              x1="472"
              y1="269"
              x2="490"
              y2="269"
              stroke="#ff670d"
              strokeWidth="1.2"
            />
            <polygon points="492,269 485,265.5 485,272.5" fill="#ff670d" />

            <line
              x1="472"
              y1="211"
              x2="490"
              y2="211"
              stroke="#ff670d"
              strokeWidth="1.2"
            />
            <polygon points="492,211 485,207.5 485,214.5" fill="#ff670d" />

            <line
              x1="492"
              y1="95"
              x2="474"
              y2="95"
              stroke="#171717"
              strokeWidth="1.2"
            />
            <polygon points="472,95 479,91.5 479,98.5" fill="#171717" />

            <line
              x1="492"
              y1="37"
              x2="474"
              y2="37"
              stroke="#171717"
              strokeWidth="1.2"
            />
            <polygon points="472,37 479,33.5 479,40.5" fill="#171717" />
          </svg>
        </div>
      </div>
      <p className="fl-caption">
        {zh
          ? '全局全景 · 五层软硬协同架构、MCU/共享核心解耦边界与贯穿全周期的数据回路'
          : 'System Panorama · Five-layer architecture, MCU & shared-core decoupling, and continuous feedback loop'}
      </p>
    </div>
  );
}

/* =====================================================================
   Specimen 03 · Bounded Contexts & Core Domain Triad
   ===================================================================== */
export function FiltraDomainContextSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const leftContexts = zh
    ? [
        { t: '租户与二级组织', s: '区队粉尘 → 班组' },
        { t: '人员与凭证', s: 'Person ≠ Account' },
        { t: '产品目录与接口', s: 'Adapter · 轻量化 Kit' },
        { t: '服务站与料盒', s: 'Cassette · 货道拓扑' },
      ]
    : [
        { t: 'Tenant & Org', s: 'Crew dust → Shift' },
        { t: 'Person & ID', s: 'Person ≠ Account' },
        { t: 'Catalog & Port', s: 'Adapter · Light Kit' },
        { t: 'Kiosk & Tray', s: 'Cassette · Slots' },
      ];

  const rightContexts = zh
    ? [
        { t: '账号与权限', s: '矿方 3 档 + 原厂 1 档' },
        { t: '审批与三级告警', s: '先发后审 · 30m 升级' },
        { t: '强审计日志', s: '底层校准 100% 留痕' },
        { t: '分析与质量回流', s: '达标率 · 批次召回' },
      ]
    : [
        { t: 'IAM & Roles', s: '3 mine + 1 vendor' },
        { t: 'Flow & Alerts', s: 'Advance · 30m SMS' },
        { t: 'Hard Audit', s: '100% override log' },
        { t: 'Analytics', s: 'Compliance · Recall' },
      ];

  const coreContexts = zh
    ? [
        { t: '检测与判定 Testing', s: '85 L/min · 版本规则 · 校准' },
        { t: '滤盒履历 FilterUnit', s: '一物一码 RFID · 8 态事件' },
        { t: '额度账本 Entitlement', s: '只追加 · 挣得/配给双池' },
      ]
    : [
        { t: 'Testing & Verdict', s: '85 L/min · Versioned rules' },
        { t: 'FilterUnit Log', s: 'Per-unit RFID · 8 states' },
        { t: 'Credit Ledger', s: 'Append-only · Dual pool' },
      ];

  return (
    <div className="fl-wrap">
      <div className="fl-tile">
        <div className="fl-tile__stage">
          <svg
            viewBox="0 0 640 296"
            className="fl-svg"
            aria-label={
              zh
                ? '领域限界上下文图：支撑域与通用域围绕核心域三联体（检测判定、滤盒履历、额度账本）通过领域事件协作'
                : 'Domain bounded-context map placing Testing, FilterUnit lifecycle, and Credit Ledger as the core triad surrounded by supporting and generic domains'
            }
          >
            {/* Column headings */}
            <text x="98" y="20" textAnchor="middle" className="fl-svg__subtle">
              {zh ? '支撑域 · Supporting' : 'Supporting Domains'}
            </text>
            <text x="320" y="20" textAnchor="middle" className="fl-svg__accent">
              {zh ? '核心域 · Core Domain' : 'Core Domain Triad'}
            </text>
            <text x="542" y="20" textAnchor="middle" className="fl-svg__subtle">
              {zh ? '通用域 · Generic' : 'Generic Domains'}
            </text>

            {/* Left: Supporting contexts */}
            {leftContexts.map((c, idx) => {
              const y = 36 + idx * 62;
              return (
                <g key={c.t}>
                  <rect
                    x="12"
                    y={y}
                    width="172"
                    height="50"
                    rx="4"
                    fill="transparent"
                    stroke="#d4d4d4"
                    strokeWidth="1"
                  />
                  <text x="24" y={y + 21} className="fl-svg__dist">
                    {c.t}
                  </text>
                  <text x="24" y={y + 39} className="fl-svg__subtle">
                    {c.s}
                  </text>
                </g>
              );
            })}

            {/* Center: Core domain frame */}
            <rect
              x="212"
              y="32"
              width="216"
              height="248"
              rx="4"
              fill="transparent"
              stroke="#171717"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            {coreContexts.map((c, idx) => {
              const y = 44 + idx * 78;
              return (
                <g key={c.t}>
                  <rect
                    x="224"
                    y={y}
                    width="192"
                    height="60"
                    rx="4"
                    fill="#ededed"
                    stroke="#171717"
                    strokeWidth="1.2"
                  />
                  <text
                    x="320"
                    y={y + 25}
                    textAnchor="middle"
                    className="fl-svg__title"
                  >
                    {c.t}
                  </text>
                  <text
                    x="320"
                    y={y + 45}
                    textAnchor="middle"
                    className="fl-svg__note"
                  >
                    {c.s}
                  </text>
                  {idx < 2 ? (
                    <>
                      <line
                        x1="320"
                        y1={y + 60}
                        x2="320"
                        y2={y + 76}
                        stroke="#ff670d"
                        strokeWidth="1.4"
                      />
                      <polygon
                        points={`320,${y + 78} 316.5,${y + 71} 323.5,${y + 71}`}
                        fill="#ff670d"
                      />
                    </>
                  ) : null}
                </g>
              );
            })}

            {/* Right: Generic contexts */}
            {rightContexts.map((c, idx) => {
              const y = 36 + idx * 62;
              return (
                <g key={c.t}>
                  <rect
                    x="456"
                    y={y}
                    width="172"
                    height="50"
                    rx="4"
                    fill="transparent"
                    stroke="#d4d4d4"
                    strokeWidth="1"
                  />
                  <text x="468" y={y + 21} className="fl-svg__dist">
                    {c.t}
                  </text>
                  <text x="468" y={y + 39} className="fl-svg__subtle">
                    {c.s}
                  </text>
                </g>
              );
            })}

            {/* Event arrows Left -> Core & Core -> Right */}
            {[74, 152, 230].map((y) => (
              <g key={`l-${y}`}>
                <line
                  x1="184"
                  y1={y}
                  x2="210"
                  y2={y}
                  stroke="#8a8a8a"
                  strokeWidth="1.1"
                />
                <polygon
                  points={`212,${y} 206,${y - 3.5} 206,${y + 3.5}`}
                  fill="#8a8a8a"
                />
              </g>
            ))}
            {[74, 152, 230].map((y) => (
              <g key={`r-${y}`}>
                <line
                  x1="428"
                  y1={y}
                  x2="454"
                  y2={y}
                  stroke="#8a8a8a"
                  strokeWidth="1.1"
                />
                <polygon
                  points={`456,${y} 450,${y - 3.5} 450,${y + 3.5}`}
                  fill="#8a8a8a"
                />
              </g>
            ))}
          </svg>
        </div>
      </div>
      <p className="fl-caption">
        {zh
          ? '限界上下文 · 检测判定、滤盒履历与额度账本构成区别于传统售货机的唯一核心域'
          : 'Bounded Contexts · Testing, FilterUnit lifecycle, and Credit Ledger form the system’s core domain'}
      </p>
    </div>
  );
}

/* =====================================================================
   Specimen 04 · FilterUnit 8-State Lifecycle & 4 Absolute Invariants
   ===================================================================== */
export function FiltraUnitLifecycleSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const row1 = zh
    ? [
        { k: '01', name: '已登记', sub: '出厂 / 贴码' },
        { k: '02', name: '在库', sub: '批次入库' },
        { k: '03', name: '在途', sub: '装入料盒' },
        { k: '04', name: '在柜', sub: '货道核对' },
      ]
    : [
        { k: '01', name: 'Registered', sub: 'Factory / tag' },
        { k: '02', name: 'In Stock', sub: 'Batch intake' },
        { k: '03', name: 'In Transit', sub: 'In cassette' },
        { k: '04', name: 'In Cabinet', sub: 'Slot verified' },
      ];

  const row2 = zh
    ? [
        { k: '05', name: '使用中', sub: '绑定持有人', accent: false },
        { k: '06', name: '已判废', sub: '超限 / 报损', accent: true },
        { k: '07', name: '已回收', sub: '落仓确认 +1', accent: true },
        { k: '08', name: '已清运', sub: '红外判空出场', accent: false },
      ]
    : [
        { k: '05', name: 'In Use', sub: 'Bound holder', accent: false },
        { k: '06', name: 'Condemned', sub: 'Fail / damage', accent: true },
        { k: '07', name: 'Recycled', sub: 'Drop +1 credit', accent: true },
        { k: '08', name: 'Cleared', sub: 'IR verified', accent: false },
      ];

  const invariants = zh
    ? [
        '一个滤盒同一时刻最多只有一个持有人',
        '仅「已判废」滤盒在确认落仓时生额，每盒最多一次',
        '回收读到的 RFID 须属本人名下，否则拦截记异常',
        '状态跃迁只认带幂等键的领域事件，禁手工改状态',
      ]
    : [
        'One unit has at most one active holder at any moment.',
        'Only condemned units grant credit on confirmed bin drop—once per UID.',
        'Recycled RFID must belong to the current worker; mismatches block.',
        'Every transition requires an idempotent event; manual edits are forbidden.',
      ];

  const xs = [16, 178, 340, 502];

  return (
    <div className="fl-wrap">
      <div className="fl-tile">
        <div className="fl-tile__stage fl-tile__stage--tight">
          <svg
            viewBox="0 0 640 226"
            className="fl-svg"
            aria-label={
              zh
                ? '滤盒实体 8 态生命周期状态机：已登记、在库、在途、在柜、使用中、已判废、已回收、已清运，含合格自循环及退柜、过期、遗失出口'
                : 'FilterUnit 8-state lifecycle state machine from Registered through In Use, Condemned, Recycled, and Cleared with pass loop and exit branches'
            }
          >
            {/* Row 1: Warehouse & Supply */}
            {row1.map((st, idx) => {
              const x = xs[idx];
              return (
                <g key={st.k}>
                  <rect
                    x={x}
                    y="14"
                    width="124"
                    height="52"
                    rx="4"
                    fill="transparent"
                    stroke="#c8c8c4"
                    strokeWidth="1"
                  />
                  <text x={x + 12} y="34" className="fl-svg__dist">
                    {st.name}
                  </text>
                  <text x={x + 12} y="54" className="fl-svg__subtle">
                    {st.sub}
                  </text>
                  {idx < 3 ? (
                    <>
                      <line
                        x1={x + 124}
                        y1="40"
                        x2={xs[idx + 1] - 4}
                        y2="40"
                        stroke="#8a8a8a"
                        strokeWidth="1.15"
                      />
                      <polygon
                        points={`${xs[idx + 1]},40 ${xs[idx + 1] - 6},36.5 ${xs[idx + 1] - 6},43.5`}
                        fill="#8a8a8a"
                      />
                    </>
                  ) : null}
                </g>
              );
            })}

            {/* Stepped bridge from In Cabinet (04) to In Use (05) */}
            <path
              d="M 564 66 L 564 88 L 78 88 L 78 108"
              fill="none"
              stroke="#171717"
              strokeWidth="1.2"
            />
            <polygon points="78,112 74.5,105 81.5,105" fill="#171717" />
            <text x="320" y="83" textAnchor="middle" className="fl-svg__note">
              {zh
                ? '发放取走 · 绑定持有人'
                : 'Dispensed & picked up · Bind holder'}
            </text>

            {/* Row 2: Active Field Lifecycle */}
            {row2.map((st, idx) => {
              const x = xs[idx];
              return (
                <g key={st.k}>
                  <rect
                    x={x}
                    y="112"
                    width="124"
                    height="52"
                    rx="4"
                    fill={st.accent ? '#ededed' : 'transparent'}
                    stroke={st.accent ? '#ff670d' : '#171717'}
                    strokeWidth={st.accent ? '1.3' : '1.1'}
                  />
                  <text
                    x={x + 12}
                    y="132"
                    className={st.accent ? 'fl-svg__accent' : 'fl-svg__title'}
                  >
                    {st.name}
                  </text>
                  <text x={x + 12} y="152" className="fl-svg__note">
                    {st.sub}
                  </text>
                  {idx < 3 ? (
                    <>
                      <line
                        x1={x + 124}
                        y1="138"
                        x2={xs[idx + 1] - 4}
                        y2="138"
                        stroke={idx === 1 ? '#ff670d' : '#171717'}
                        strokeWidth="1.25"
                      />
                      <polygon
                        points={`${xs[idx + 1]},138 ${xs[idx + 1] - 6},134.5 ${xs[idx + 1] - 6},141.5`}
                        fill={idx === 1 ? '#ff670d' : '#171717'}
                      />
                    </>
                  ) : null}
                </g>
              );
            })}

            {/* Secondary branches strip at bottom */}
            <line
              x1="16"
              y1="186"
              x2="626"
              y2="186"
              stroke="#e5e5e5"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text x="16" y="210" className="fl-svg__note">
              {zh
                ? '↺ 检测合格不改状态（仅追加记录）  ·  其他出口：在库 → 过期报废  /  使用中 → 遗失  /  在途·在柜 → 退柜回库'
                : '↺ Passing tests append logs only   ·   Exits: In Stock → Expired  /  In Use → Lost  /  Cabinet → Returned'}
            </text>
          </svg>
        </div>

        <div className="fl-invariants">
          {invariants.map((rule, idx) => (
            <div key={idx} className="fl-invariant">
              <span className="fl-invariant__num">0{idx + 1}</span>
              <span>{rule}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="fl-caption">
        {zh
          ? '滤盒履历状态机与 4 条绝对不变量 · 判废与回收严格分离，仅确认落仓时发放额度'
          : 'FilterUnit Lifecycle & Four Invariants · Condemnation and confirmed drop stay strictly separated'}
      </p>
    </div>
  );
}

/* =====================================================================
   Specimen 05 · Ventilation Margin Formula & P25 Shift Anti-Corruption
   (Stacked vertically per showcase-template.md §3 for full-width clarity)
   ===================================================================== */
export function FiltraLifetimeMathSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-wrap">
      <div className="fl-tile">
        <div className="fl-formula-bar">
          <span className="fl-formula-bar__label">
            {zh ? '物理锚点公式' : 'Physical Anchor Formula'}
          </span>
          <span className="fl-formula-bar__expr">
            {zh
              ? '通气余量 = (300 Pa − 实测阻力) ÷ (300 Pa − 100 Pa) × 100%'
              : 'Ventilation Margin = (300 Pa − Measured) ÷ (300 Pa − 100 Pa) × 100%'}
          </span>
        </div>

        <div className="fl-tile__stage">
          <svg
            viewBox="0 0 640 306"
            className="fl-svg"
            aria-label={
              zh
                ? '寿命防污染对照：日历天数分母把请假与井上培训算进时间，将堵塞速度低估为 1/3 并误报还能用 7 天；改用实测通气余量查本区队 P25 保守分位，保守输出约 2 个班'
                : 'Anti-corruption lifetime comparison: calendar-day division underestimates clogging 3x across off-shift days (falsely promising 7 days), whereas measured margin mapped to crew P25 outputs a safe ~2 shifts'
            }
          >
            {/* ── Upper Band: Anti-pattern (Calendar Days) ── */}
            <text x="12" y="18" className="fl-svg__fail">
              {zh
                ? '✕ 反例 · 日历天数分母（休班与井上培训污染速率）'
                : '✕ Anti-Pattern · Calendar-Day Denominator (Corrupted by Off-Days)'}
            </text>

            {/* 3 calendar days */}
            <rect x="12" y="34" width="106" height="44" rx="4" fill="#171717" />
            <text x="65" y="61" textAnchor="middle" className="fl-svg__inv">
              {zh ? 'D1 · 井下班次' : 'D1 · Shift'}
            </text>

            <rect
              x="128"
              y="34"
              width="106"
              height="44"
              rx="4"
              fill="transparent"
              stroke="#b8b8b4"
              strokeWidth="1"
              strokeDasharray="3 2.5"
            />
            <text x="181" y="61" textAnchor="middle" className="fl-svg__subtle">
              {zh ? 'D2 · 请假休班' : 'D2 · Leave'}
            </text>

            <rect
              x="244"
              y="34"
              width="106"
              height="44"
              rx="4"
              fill="transparent"
              stroke="#b8b8b4"
              strokeWidth="1"
              strokeDasharray="3 2.5"
            />
            <text x="297" y="61" textAnchor="middle" className="fl-svg__subtle">
              {zh ? 'D3 · 井上培训' : 'D3 · Surface'}
            </text>

            {/* Connector */}
            <line
              x1="362"
              y1="56"
              x2="390"
              y2="56"
              stroke="#b91c1c"
              strokeWidth="1.2"
            />
            <polygon points="394,56 387,52.5 387,59.5" fill="#b91c1c" />

            {/* Red bordered flat callout */}
            <rect
              x="398"
              y="30"
              width="230"
              height="68"
              rx="4"
              fill="transparent"
              stroke="#b91c1c"
              strokeWidth="1.2"
            />
            <text x="412" y="55" className="fl-svg__fail">
              {zh ? '系统误报：还能用 7 天' : 'False Output: 7 days left'}
            </text>
            <text x="412" y="79" className="fl-svg__note">
              {zh
                ? '实际下井仅剩约 2 个班即憋气'
                : 'Actual remaining: ~2 shifts'}
            </text>

            {/* Full-width caption cleanly below boxes */}
            <text x="12" y="122" className="fl-svg__note">
              {zh
                ? '错误算法：消耗 30% ÷ 3 天 = 10%/天（堵塞速度被低估成真实的 1/3）'
                : 'Flawed math: 30% lost ÷ 3 days = 10%/day (clogging speed underestimated 3×)'}
            </text>

            {/* Hairline Divider */}
            <line
              x1="12"
              y1="144"
              x2="628"
              y2="144"
              stroke="#e5e5e5"
              strokeWidth="1"
            />

            {/* ── Lower Band: Solution (Measured Margin + P25 Shifts) ── */}
            <text x="12" y="170" className="fl-svg__pass">
              {zh
                ? '✓ 正解 · 实测余量锚点 + 区队 P25 保守班次（禁用日历分母）'
                : '✓ Solution · Measured Margin + Crew P25 Conservative Shifts'}
            </text>

            {/* Physical margin bar */}
            <rect
              x="12"
              y="188"
              width="338"
              height="44"
              rx="4"
              fill="transparent"
              stroke="#c6c6c2"
              strokeWidth="1"
            />
            <rect
              x="12"
              y="188"
              width="236"
              height="44"
              rx="4"
              fill="#171717"
            />
            <text x="26" y="215" className="fl-svg__inv">
              {zh
                ? '实测通气余量 70%（160 Pa）'
                : 'Measured Margin 70% (160 Pa)'}
            </text>
            <text x="338" y="215" textAnchor="end" className="fl-svg__subtle">
              300 Pa
            </text>

            {/* Connector */}
            <line
              x1="362"
              y1="210"
              x2="390"
              y2="210"
              stroke="#008029"
              strokeWidth="1.2"
            />
            <polygon points="394,210 387,206.5 387,213.5" fill="#008029" />

            {/* Green bordered flat callout */}
            <rect
              x="398"
              y="184"
              width="230"
              height="68"
              rx="4"
              fill="transparent"
              stroke="#008029"
              strokeWidth="1.2"
            />
            <text x="412" y="209" className="fl-svg__pass">
              {zh ? '保守输出：约 2 个班' : 'Safe Output: ~2 shifts left'}
            </text>
            <text x="412" y="233" className="fl-svg__note">
              {zh
                ? '接入定位后按真实井下班次校准'
                : 'Calibrated by real shifts'}
            </text>

            {/* Full-width caption cleanly below boxes */}
            <text x="12" y="278" className="fl-svg__note">
              {zh
                ? '查本区队较快堵塞四分位（P25）；全新 ≥95% 诚实不估；超 7 天封顶显示「一周以上」'
                : 'Map via crew P25 fast-clogging quartile; fresh ≥95% stays New; capped at 7d+'}
            </text>
          </svg>
        </div>
      </div>
      <p className="fl-caption">
        {zh
          ? '寿命防污染 · 剔除日历天数分母，守住宁可保守多测一次、绝不乐观误导下井的底线'
          : 'Lifetime Anti-Corruption · Removing wall-clock days to keep estimates strictly conservative'}
      </p>
    </div>
  );
}

/* =====================================================================
   Specimen 06 · Station Session State Machine & 4 Physical Commit Points
   ===================================================================== */
export function FiltraCommitChainSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const commitSteps = zh
    ? [
        { k: '① 检测完成', t: '判废落盘', s: 'RFID + 采样有效' },
        { k: '② 落仓确认', t: '额度 +2', s: '直落单向回收仓' },
        { k: '③ 出货复核', t: '出货口确认', s: '出口 RFID 核对' },
        { k: '④ 确认取走', t: '扣 −2 绑定', s: '未取 60s 进暂存' },
      ]
    : [
        { k: '① Tested', t: 'Condemn', s: 'RFID + valid flow' },
        { k: '② Dropped', t: 'Credit +2', s: 'One-way bin check' },
        { k: '③ Dispensed', t: 'Outlet RFID', s: 'UID verified' },
        { k: '④ Picked Up', t: '−2 & Bind', s: '60s → 24h hold' },
      ];

  const xs = [16, 174, 332, 490];

  return (
    <div className="fl-wrap">
      <div className="fl-tile">
        <div className="fl-tile__stage">
          <svg
            viewBox="0 0 640 264"
            className="fl-svg"
            aria-label={
              zh
                ? '服务站会话状态机与 4 个物理提交点：待机到检测，合格向前松开取回，无效提示重插或转报损，判废依次经由 4 个传感器物理提交点完成回收与扣额绑定'
                : 'Station session state machine and four sensor-verified physical commit points governing ledger writes and power-loss recovery'
            }
          >
            {/* Top row: Session Entry -> Testing */}
            {(zh
              ? [
                  { x: 16, w: 86, t: '待机' },
                  { x: 122, w: 108, t: '唤醒 · 20s' },
                  { x: 250, w: 122, t: '个人主页 · 30s' },
                  { x: 392, w: 126, t: '检测中 · 可取消' },
                ]
              : [
                  { x: 16, w: 86, t: 'Idle' },
                  { x: 122, w: 108, t: 'Wake · 20s' },
                  { x: 250, w: 122, t: 'Home · 30s' },
                  { x: 392, w: 126, t: 'Testing' },
                ]
            ).map((s, idx, arr) => (
              <g key={s.t}>
                <rect
                  x={s.x}
                  y="14"
                  width={s.w}
                  height="38"
                  rx="4"
                  fill={idx === 3 ? '#ededed' : 'transparent'}
                  stroke={idx === 3 ? '#171717' : '#c8c8c4'}
                  strokeWidth={idx === 3 ? '1.2' : '1'}
                />
                <text
                  x={s.x + s.w / 2}
                  y="38"
                  textAnchor="middle"
                  className={idx === 3 ? 'fl-svg__title' : 'fl-svg__dist'}
                >
                  {s.t}
                </text>
                {idx < arr.length - 1 ? (
                  <>
                    <line
                      x1={s.x + s.w}
                      y1="33"
                      x2={arr[idx + 1].x - 4}
                      y2="33"
                      stroke="#8a8a8a"
                      strokeWidth="1.1"
                    />
                    <polygon
                      points={`${arr[idx + 1].x},33 ${arr[idx + 1].x - 6},29.5 ${arr[idx + 1].x - 6},36.5`}
                      fill="#8a8a8a"
                    />
                  </>
                ) : null}
              </g>
            ))}

            {/* Side branches from Testing: Pass & Invalid */}
            <path
              d="M 518 24 L 540 24"
              fill="none"
              stroke="#008029"
              strokeWidth="1.15"
            />
            <polygon points="544,24 538,20.5 538,27.5" fill="#008029" />
            <text x="548" y="28" className="fl-svg__pass">
              {zh ? '合格 · 取回' : 'Pass · Take'}
            </text>

            <path
              d="M 518 44 L 540 44"
              fill="none"
              stroke="#8a8a8a"
              strokeWidth="1.15"
            />
            <polygon points="544,44 538,40.5 538,47.5" fill="#8a8a8a" />
            <text x="548" y="48" className="fl-svg__note">
              {zh ? '无效 → 报损' : 'Invalid → Log'}
            </text>

            {/* Connector from Testing down to Commit Chain */}
            <path
              d="M 455 52 L 455 76 L 84 76 L 84 106"
              fill="none"
              stroke="#ff670d"
              strokeWidth="1.25"
            />
            <polygon points="84,110 80.5,103 87.5,103" fill="#ff670d" />
            <text x="270" y="71" textAnchor="middle" className="fl-svg__accent">
              {zh
                ? '任一判废 · 进入 4 个物理提交点闭环（传感确认才写账）'
                : 'Any unit condemned · Enter 4 sensor-verified physical commit points'}
            </text>

            {/* Horizontal commit rail line */}
            <line
              x1="16"
              y1="96"
              x2="626"
              y2="96"
              stroke="#ff670d"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* 4 Physical Commit Point Cards (flat single-layer) */}
            {commitSteps.map((step, idx) => {
              const x = xs[idx];
              const isFinal = idx === 3;
              return (
                <g key={step.k}>
                  <circle cx={x + 68} cy="96" r="3.5" fill="#ff670d" />
                  <rect
                    x={x}
                    y="112"
                    width="136"
                    height="84"
                    rx="4"
                    fill={isFinal ? '#ededed' : 'transparent'}
                    stroke={isFinal ? '#ff670d' : '#171717'}
                    strokeWidth={isFinal ? '1.35' : '1.05'}
                  />
                  <text x={x + 12} y="134" className="fl-svg__accent">
                    {step.k}
                  </text>
                  <text x={x + 12} y="158" className="fl-svg__title">
                    {step.t}
                  </text>
                  <text x={x + 12} y="180" className="fl-svg__note">
                    {step.s}
                  </text>
                  {idx < 3 ? (
                    <>
                      <line
                        x1={x + 136}
                        y1="154"
                        x2={xs[idx + 1] - 4}
                        y2="154"
                        stroke="#ff670d"
                        strokeWidth="1.2"
                      />
                      <polygon
                        points={`${xs[idx + 1]},154 ${xs[idx + 1] - 6},150.5 ${xs[idx + 1] - 6},157.5`}
                        fill="#ff670d"
                      />
                    </>
                  ) : null}
                </g>
              );
            })}

            {/* Power-loss & CRC Recovery footer strip inside canvas */}
            <line
              x1="16"
              y1="220"
              x2="626"
              y2="220"
              stroke="#e5e5e5"
              strokeWidth="1"
            />
            <text x="16" y="244" className="fl-svg__dist">
              {zh
                ? '断电护栏：检测口弹簧保持锁紧（防掉盒）· 每步先写 CRC 本地日志再执行 · 宁可少记事后补，绝不多扣额度'
                : 'Power fail-safe: spring-locked ports · CRC log before actuators · Never over-deduct credit'}
            </text>
          </svg>
        </div>
      </div>
      <p className="fl-caption">
        {zh
          ? '会话状态机与 4 个物理提交点 · 出货未取走 60 秒收回暂存货道且不扣额度'
          : 'Session State Machine & Four Commit Points · Unclaimed units retract into 24h hold with zero credit charge'}
      </p>
    </div>
  );
}

/* =====================================================================
   Specimen 07 · Four-Terminal Live Interface Tabs (Edge-to-Edge Flat)
   ===================================================================== */
type TerminalTab = {
  id: 'station' | 'console' | 'mobile' | 'screen';
  label: Record<HomeLanguage, string>;
  image: string;
  alt: Record<HomeLanguage, string>;
  fit: 'cover' | 'contain';
  backdrop: string;
  caption: Record<HomeLanguage, string>;
};

const TERMINAL_TABS: readonly TerminalTab[] = [
  {
    id: 'station',
    label: { zh: '服务站终端', en: 'Station HMI' },
    image: '/media/filtra/plate-station-active.png',
    alt: {
      zh: '滤盾 V2.0 服务站终端 85 L/min 实时阻力检测界面：中央 3D 双滤盒标定台配左右游标刻度翼，显示 56% 通气余量与 187/189 Pa 实时阻力',
      en: 'Filtra V2.0 Station HMI live 85 L/min resistance test showing 3D twin-cartridge bench with left/right vernier wings at 56% margin and 187/189 Pa',
    },
    fit: 'cover',
    backdrop: '#12151c',
    caption: {
      zh: '1920 × 1080 站姿戴手套 ≤60 秒 · 承接机柜前全部物理闭环（矿工无手机完整入口），拒绝建档与长报表',
      en: '1920 × 1080 gloved standing ≤60s · Handles all physical cabinet loops (full miner entry); rejects back-office admin',
    },
  },
  {
    id: 'console',
    label: { zh: '管理控制台', en: 'Ops Console' },
    image: '/media/filtra/plate-console-overview.png',
    alt: {
      zh: '滤盾管理控制台运营工作台：顶部一体化指标带展示防护达标率，下方集中呈现紧急告警、待审批闭环与 3 台服务站实时货道水位',
      en: 'Filtra Operations Console workbench showing unified compliance KPI strip, urgent alert queue, pending approvals, and 3-station slot inventory',
    },
    fit: 'cover',
    backdrop: '#f5f5f5',
    caption: {
      zh: 'Web 桌面 4+3 模块 · 矿方与原厂的建基、追溯、规则与治理大脑；严禁远程开门或远程出货破坏物理提交点',
      en: 'Web desktop 4+3 modules · Onboarding, traceability, and rule governance hub; forbids remote door/dispense overrides',
    },
  },
  {
    id: 'mobile',
    label: { zh: '企微移动端', en: 'WeCom Mobile' },
    image: '/media/filtra/plate-mobile-admin.png',
    alt: {
      zh: '滤盾企微移动端模拟器：393 × 852 暗色待办清单展示停服告警、审批对账、货道补货与角色视角切换',
      en: 'Filtra WeCom Mobile simulator (393 × 852) showing urgent downtime alert, approvals & reconciliations, restock tasks, and role switcher',
    },
    fit: 'contain',
    backdrop: '#090b10',
    caption: {
      zh: '企微/钉钉内嵌 ~10 秒快操作 · 控制台待办的随身快捷投影（独立三级报警 + 90 天对比审批），对井下矿工非必需',
      en: 'Embedded WeCom ~10s quick actions · Mobile projection of alerts and 90-day context approvals; optional for miners',
    },
  },
  {
    id: 'screen',
    label: { zh: '监控大屏', en: 'Wallboard' },
    image: '/media/filtra/plate-screen-wallboard.png',
    alt: {
      zh: '滤盾 1080p 呼吸防护调度大屏：顶部北极星指标与下方服务站实时水位、近 6 个月消耗趋势、各区队达标率、寿命实测与井口动态',
      en: 'Filtra 1080p monitoring wallboard displaying compliance KPI strip, station levels, 6-month consumption forecast, crew compliance, and live feed',
    },
    fit: 'cover',
    backdrop: '#0d0f14',
    caption: {
      zh: '1920 × 1080 调度室远距只读 · 零交互按钮，将管理共识从「花了多少钱」扭转为北极星指标「防护达标率」',
      en: '1920 × 1080 read-only control room · Zero controls, pivoting leadership focus from spend to Protection Compliance Rate',
    },
  },
];

export function FiltraFourTerminalsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const [activeId, setActiveId] = useState<TerminalTab['id']>('station');
  const active =
    TERMINAL_TABS.find((tab) => tab.id === activeId) ?? TERMINAL_TABS[0];

  return (
    <div className="fl-wrap">
      <div className="fl-slab">
        <div
          className="fl-tabs fl-tabs--4"
          role="tablist"
          aria-label={
            language === 'zh' ? '四端界面切换' : 'Four-terminal views'
          }
        >
          {TERMINAL_TABS.map((tab) => {
            const isActive = tab.id === active.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`fl-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveId(tab.id)}
              >
                {tab.label[language]}
              </button>
            );
          })}
        </div>

        <div
          className="fl-viewport fl-viewport--16x9"
          style={{ background: active.backdrop }}
        >
          {TERMINAL_TABS.map((tab) => {
            const isActive = tab.id === active.id;
            return (
              <Image
                key={tab.id}
                src={tab.image}
                alt={tab.alt[language]}
                width={1024}
                height={576}
                sizes="(max-width: 960px) 100vw, 680px"
                unoptimized
                className={`fl-viewport__img ${tab.fit === 'contain' ? 'is-contain' : ''} ${isActive ? 'is-visible' : ''}`}
              />
            );
          })}
        </div>
      </div>
      <p className="fl-caption">{active.caption[language]}</p>
    </div>
  );
}

/* =====================================================================
   Specimen 08 · Console Onboarding & Governance Guardrails (4-Tab Flat)
   ===================================================================== */
type GuardrailTab = {
  id: 'day0' | 'histogram' | 'health' | 'guardrail';
  label: Record<HomeLanguage, string>;
  image: string;
  alt: Record<HomeLanguage, string>;
  fit: 'cover' | 'contain';
  backdrop: string;
  caption: Record<HomeLanguage, string>;
};

const GUARDRAIL_TABS: readonly GuardrailTab[] = [
  {
    id: 'day0',
    label: { zh: 'Day 0 白纸开矿', en: 'Day-0 Onboarding' },
    image: '/media/filtra/plate-console-day0.png',
    alt: {
      zh: '滤盾管理控制台白纸开矿投运引导向导：原厂交钥匙建档与主管理员、硬件交付包，交棒给矿方站端密钥与值守、判废规则上柜与首批区队员工，就绪度 0/6',
      en: 'Filtra Day-0 blank onboarding wizard guiding handoff from vendor turnkey setup to mine site keys, discard rule v1, cassettes, and initial roster',
    },
    fit: 'contain',
    backdrop: '#ffffff',
    caption: {
      zh: '白纸开矿两棒线性交接 · 原厂交钥匙交付 → 矿方验收开矿，消除早期预设半年假数据的悬空感',
      en: 'Day-0 two-baton handoff · Vendor turnkey setup to mine launch, eliminating hardcoded 6-month assumptions',
    },
  },
  {
    id: 'histogram',
    label: { zh: '30 天规则重判', en: '30-Day Rule Impact' },
    image: '/media/filtra/plate-console-rule-histogram.png',
    alt: {
      zh: '判废规则草稿重判预估弹窗：调整 KN100-A 判废阈值前，系统自动用近 30 天 91 例真实检测样本重算月消耗增量与受影响人数',
      en: 'Discard rule draft preview re-evaluating 91 real 30-day samples to project monthly cartridge surge and flipped verdicts before publish',
    },
    fit: 'contain',
    backdrop: '#2c2d30',
    caption: {
      zh: '已发布规则永久只读 · 调参前自动重判近 30 天真实检测样本，提前暴露 +66.7% 月消耗冲击防击穿库存',
      en: 'Immutable published rules · Re-simulating 30 days of real samples exposes a +66.7% stock surge before publish',
    },
  },
  {
    id: 'health',
    label: { zh: '10 维部件健康', en: '10-Dim Health Matrix' },
    image: '/media/filtra/plate-console-health-matrix.png',
    alt: {
      zh: '设备健康与校准页 10 维部件健康矩阵：按静默优先原则呈现，正常部件为安静灰字，仅 2 号站红外故障与 3 号站预警高亮',
      en: '10-dimension hardware health matrix applying Silence-First styling so healthy parts recede while Station 2 fault and Station 3 warnings stand out',
    },
    fit: 'contain',
    backdrop: '#f5f5f5',
    caption: {
      zh: '静默优先 10 维健康矩阵 · 正常部件回归安静灰字，让 2 号站回收通道故障与 3 号站校准预警一秒显露',
      en: 'Silence-First 10-dim health matrix · Healthy cells stay quiet gray so Station 2 chute fault and Station 3 warnings pop immediately',
    },
  },
  {
    id: 'guardrail',
    label: { zh: '唯一兜底人护栏', en: 'Fallback Guardrail' },
    image: '/media/filtra/plate-console-guardrail.png',
    alt: {
      zh: '账号与站端权限安全护栏弹窗：尝试停用「林工」时系统实时阻断，提示同时触碰唯一矿方主管理员与 30 分钟超时升级唯一兜底人双护栏',
      en: 'Hard guardrail modal blocking deactivation of Lin Gong because he is both the last active Primary Admin and sole 30-minute outage fallback',
    },
    fit: 'contain',
    backdrop: '#24262b',
    caption: {
      zh: '状态机硬阻断 · 停用全矿最后一位主管理员或 30 分钟停服唯一兜底人时强制拦截，先完成责任交接才放行',
      en: 'Hard state-machine block · Disabling the sole Primary Admin or 30-min outage fallback requires appointing a successor first',
    },
  },
];

export function FiltraConsoleGuardrailsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const [activeId, setActiveId] = useState<GuardrailTab['id']>('day0');
  const active =
    GUARDRAIL_TABS.find((tab) => tab.id === activeId) ?? GUARDRAIL_TABS[0];

  return (
    <div className="fl-wrap">
      <div className="fl-slab">
        <div
          className="fl-tabs fl-tabs--4"
          role="tablist"
          aria-label={
            language === 'zh'
              ? '控制台治理工具与护栏切换'
              : 'Console governance tools and guardrails'
          }
        >
          {GUARDRAIL_TABS.map((tab) => {
            const isActive = tab.id === active.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`fl-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveId(tab.id)}
              >
                {tab.label[language]}
              </button>
            );
          })}
        </div>

        <div
          className="fl-viewport fl-viewport--console"
          style={{ background: active.backdrop }}
        >
          {GUARDRAIL_TABS.map((tab) => {
            const isActive = tab.id === active.id;
            return (
              <Image
                key={tab.id}
                src={tab.image}
                alt={tab.alt[language]}
                width={1024}
                height={768}
                sizes="(max-width: 960px) 100vw, 680px"
                unoptimized
                className={`fl-viewport__img ${tab.fit === 'contain' ? 'is-contain' : ''} ${isActive ? 'is-visible' : ''}`}
              />
            );
          })}
        </div>
      </div>
      <p className="fl-caption">{active.caption[language]}</p>
    </div>
  );
}

/* =====================================================================
   Specimen 09 · Visual Composition Grammar (Layer 3 · 2-Tab Flat SVG)
   ===================================================================== */
export function FiltraCompositionGrammarSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [tab, setTab] = useState<'orthogonal' | 'scanline'>('orthogonal');

  return (
    <div className="fl-wrap">
      <div className="fl-slab">
        <div
          className="fl-tabs fl-tabs--2"
          role="tablist"
          aria-label={
            zh ? '视觉元素组合法则对比' : 'Visual composition grammar rules'
          }
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orthogonal'}
            className={`fl-tab ${tab === 'orthogonal' ? 'is-active' : ''}`}
            onClick={() => setTab('orthogonal')}
          >
            {zh ? '通道正交 · 反 Over-Encoding' : 'Orthogonal Channels'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'scanline'}
            className={`fl-tab ${tab === 'scanline' ? 'is-active' : ''}`}
            onClick={() => setTab('scanline')}
          >
            {zh ? '四轨扫描线与盒数收敛' : 'Scanlines & Box Budget'}
          </button>
        </div>

        <div className="fl-slab__stage">
          {tab === 'orthogonal' ? (
            <svg
              viewBox="0 0 640 242"
              className="fl-svg"
              aria-label={
                zh
                  ? '视觉通道正交对比：左侧反例同时开启红框、红底、红胶囊、红字、红大数 5 条通道造成视觉尖叫；右侧正例 KPI 大数回归中性，仅用单颗 6px 红点传达异常态势'
                  : 'Visual channel orthogonality comparison: over-encoded 5-channel red alarm card vs calm-precision neutral KPI paired with a single 6px status dot'
              }
            >
              {/* Left: Over-Encoding Anti-Pattern */}
              <text x="12" y="18" className="fl-svg__fail">
                {zh
                  ? '✕ 反例 · 5 通道齐发（视觉尖叫）'
                  : '✕ Anti-Pattern · 5 Channels Fired'}
              </text>
              <rect
                x="12"
                y="34"
                width="290"
                height="148"
                rx="4"
                fill="#b91c1c"
                fillOpacity="0.06"
                stroke="#b91c1c"
                strokeWidth="1.25"
              />
              <text x="28" y="60" className="fl-svg__fail">
                {zh ? '我的待办闭环' : 'Pending Queue'}
              </text>
              {/* Noisy red badge */}
              <rect
                x="194"
                y="44"
                width="94"
                height="24"
                rx="12"
                fill="#b91c1c"
                fillOpacity="0.14"
                stroke="#b91c1c"
                strokeWidth="1"
              />
              <text x="241" y="60" textAnchor="middle" className="fl-svg__fail">
                {zh ? '● 3 项紧急' : '● 3 Urgent'}
              </text>
              {/* Huge red KPI */}
              <text x="28" y="106" className="fl-svg__kpi-fail">
                10
              </text>
              <text x="28" y="136" className="fl-svg__fail">
                {zh
                  ? '故障 3 · 审批/对账 5 · 补给 2'
                  : 'Faults 3 · Approvals 5 · Supply 2'}
              </text>
              <text x="28" y="160" className="fl-svg__note">
                {zh
                  ? 'VMI 采购推进中 1 笔（4 行塞满）'
                  : '1 VMI order pending (crowded)'}
              </text>
              <text x="12" y="210" className="fl-svg__note">
                {zh
                  ? '红框 + 红底 + 红胶囊 + 红字 + 红大数'
                  : 'Red border + tint + pill + text + KPI'}
              </text>
              <text x="12" y="230" className="fl-svg__subtle">
                {zh
                  ? '同语义叠加过多通道，挤占认知带宽'
                  : 'Redundant channels burn visual bandwidth'}
              </text>

              {/* Center divider */}
              <line
                x1="320"
                y1="14"
                x2="320"
                y2="232"
                stroke="#e5e5e5"
                strokeWidth="1"
              />

              {/* Right: Calm Precision Solution */}
              <text x="338" y="18" className="fl-svg__pass">
                {zh
                  ? '✓ 正例 · 1–2 通道冷静精密'
                  : '✓ Calm Precision · 1–2 Channels Max'}
              </text>
              <line
                x1="338"
                y1="34"
                x2="628"
                y2="34"
                stroke="#d4d4d4"
                strokeWidth="1"
              />
              <text x="338" y="62" className="fl-svg__note">
                {zh ? '待处理闭环' : 'Open Loops'}
              </text>
              <text x="628" y="62" textAnchor="end" className="fl-svg__subtle">
                ↗
              </text>
              {/* Neutral authoritative KPI */}
              <text x="338" y="110" className="fl-svg__kpi">
                10
              </text>
              {/* Single 6px status dot + concise line */}
              <circle cx="342" cy="140" r="3.5" fill="#b91c1c" />
              <text x="354" y="144" className="fl-svg__dist">
                {zh
                  ? '含 3 项紧急  ·  故障 3 / 审批 5 / 补给 2'
                  : '3 urgent  ·  Faults 3 / Approvals 5 / Supply 2'}
              </text>
              <line
                x1="338"
                y1="182"
                x2="628"
                y2="182"
                stroke="#d4d4d4"
                strokeWidth="1"
              />
              <text x="338" y="210" className="fl-svg__dist">
                {zh
                  ? '大数字回归中性权威色 · 仅 1 颗 6px 红点报险'
                  : 'Neutral KPI · Single 6px dot signals urgency'}
              </text>
              <text x="338" y="230" className="fl-svg__subtle">
                {zh
                  ? '90% 中性灰 + 5% 安全四态 + 5% 工程钴蓝'
                  : '90% Zinc neutral + 5% safety + 5% cobalt'}
              </text>
            </svg>
          ) : (
            <svg
              viewBox="0 0 640 256"
              className="fl-svg"
              aria-label={
                zh
                  ? '垂直扫描线与盒数收敛对比：上方反例变宽彩色徽章放在标题前把左缘撞成锯齿；下方正例严格四轨垂直对齐，单屏可见边框容器控制在 6 个以内'
                  : 'Vertical scanline alignment comparison: variable-width leading badges creating a jagged title edge vs a strict 4-track aligned action list under 6 visible frames per screen'
              }
            >
              {/* Top: Jagged Anti-pattern */}
              <text x="12" y="18" className="fl-svg__fail">
                {zh
                  ? '✕ 反例 · 变宽胶囊置前撞歪扫描线 + 满屏边框盒'
                  : '✕ Anti-Pattern · Variable Badges Break Title Scanline'}
              </text>

              {/* Row 1 jagged */}
              <rect
                x="12"
                y="30"
                width="68"
                height="24"
                rx="4"
                fill="transparent"
                stroke="#b91c1c"
                strokeWidth="1"
              />
              <text x="46" y="46" textAnchor="middle" className="fl-svg__fail">
                {zh ? '紧急告警' : 'Urgent'}
              </text>
              <text x="90" y="46" className="fl-svg__dist">
                {zh ? 'E31 · 2号站回收通道阻塞' : 'E31 · Station 2 chute block'}
              </text>

              {/* Row 2 jagged (wider badge) */}
              <rect
                x="12"
                y="62"
                width="136"
                height="24"
                rx="4"
                fill="transparent"
                stroke="#d44d00"
                strokeWidth="1"
              />
              <text
                x="80"
                y="78"
                textAnchor="middle"
                className="fl-svg__accent"
              >
                {zh ? '实物破损报损 · 待审' : 'Damaged · Pending'}
              </text>
              <text x="158" y="78" className="fl-svg__dist">
                {zh ? '张三 — 壳体裂纹补发' : 'Zhang San — Cracked shell'}
              </text>

              {/* Jagged zigzag indicator */}
              <polyline
                points="86,32 86,52 154,64 154,84"
                fill="none"
                stroke="#b91c1c"
                strokeWidth="1.25"
                strokeDasharray="3 2"
              />
              <text x="628" y="62" textAnchor="end" className="fl-svg__fail">
                {zh ? '左缘锯齿折返寻址' : 'Jagged eye path'}
              </text>

              {/* Divider */}
              <line
                x1="12"
                y1="106"
                x2="628"
                y2="106"
                stroke="#e5e5e5"
                strokeWidth="1"
              />

              {/* Bottom: 4-Track Aligned Scanline Solution */}
              <text x="12" y="130" className="fl-svg__pass">
                {zh
                  ? '✓ 正例 · 四轨垂直扫描线（主标题像素级对齐 · 单屏 ≤ 6 框）'
                  : '✓ Solution · 4-Track Vertical Scanline (≤ 6 Frames per Screen)'}
              </text>

              {/* Vertical laser scanline at x=36 */}
              <line
                x1="36"
                y1="142"
                x2="36"
                y2="244"
                stroke="#ff670d"
                strokeWidth="1.15"
                strokeDasharray="3 2.5"
              />

              {(zh
                ? [
                    {
                      dot: '#b91c1c',
                      title: 'E31 · 2号站回收通道落料确认超时',
                      meta: '紧急告警 · 08:25',
                    },
                    {
                      dot: '#d44d00',
                      title: '张三（采煤一队）— 壳体裂纹补发申请',
                      meta: '破损报损 · 待复核',
                    },
                    {
                      dot: '#2563eb',
                      title: '1号站 L2 / L3 货道跌破 30% 低水位',
                      meta: '补货任务 · 待装盒',
                    },
                  ]
                : [
                    {
                      dot: '#b91c1c',
                      title: 'E31 · Station 2 recycle chute drop timeout',
                      meta: 'Urgent · 08:25',
                    },
                    {
                      dot: '#d44d00',
                      title: 'Zhang San (Crew 1) — Cracked shell report',
                      meta: 'Damage · Review',
                    },
                    {
                      dot: '#2563eb',
                      title: 'Station 1 L2 / L3 slots below 30% floor',
                      meta: 'Restock · Pack',
                    },
                  ]
              ).map((row, idx) => {
                const y = 160 + idx * 32;
                return (
                  <g key={row.title}>
                    <circle cx="20" cy={y - 4} r="3.5" fill={row.dot} />
                    <text x="44" y={y} className="fl-svg__title">
                      {row.title}
                    </text>
                    <text
                      x="606"
                      y={y}
                      textAnchor="end"
                      className="fl-svg__subtle"
                    >
                      {row.meta}
                    </text>
                    <text
                      x="626"
                      y={y}
                      textAnchor="end"
                      className="fl-svg__subtle"
                    >
                      ›
                    </text>
                    <line
                      x1="12"
                      y1={y + 12}
                      x2="628"
                      y2={y + 12}
                      stroke="#e5e5e5"
                      strokeWidth="1"
                    />
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>
      <p className="fl-caption">
        {tab === 'orthogonal'
          ? zh
            ? '法则一 · 同一业务语义最多动用 1–2 条视觉通道，KPI 大数回归中性，异常一击命中'
            : 'Rule 1 · Cap any single status to 1–2 visual channels so KPI numbers stay calm and anomalies cut through'
          : zh
            ? '法则二与盒数审计 · 主标题像素级笔直对齐，用留白与细线取代卡套卡与行尾按钮栅栏'
            : 'Rule 2 & Box Audit · Pixel-aligned titles with hairline rows replace nested cards and button fences'}
      </p>
    </div>
  );
}

/* =====================================================================
   Specimen 10 · Station HMI V2.0 Minimalist Overhaul (3-Tab Real Plates)
   ===================================================================== */
type SurgeryTab = {
  id: 'standby' | 'workbench' | 'mine';
  label: Record<HomeLanguage, string>;
  image: string;
  alt: Record<HomeLanguage, string>;
  caption: Record<HomeLanguage, string>;
};

const SURGERY_TABS: readonly SurgeryTab[] = [
  {
    id: 'standby',
    label: { zh: '顶边刘海待机', en: 'Flush Status Notch' },
    image: '/media/prototypes/filtra.png',
    alt: {
      zh: '滤盾 V2.0 服务站待机画面：取消飘浮状态胶囊，改为 0px 直角顶边绿色刘海「正常可用」，居中呈现超大时钟与焦外双滤盒',
      en: 'Filtra V2.0 Station standby screen replacing floating pills with a 0px flush top green notch above the clock and twin cartridges',
    },
    caption: {
      zh: '顶边 0px 直角刘海「正常可用」仅在待机页出现 · 承担 10 米远距站态告知，彻底告别飘浮药丸胶囊',
      en: '0px flush top notch appears solely on standby · Conveys station readiness from 10 m without floating pill noise',
    },
  },
  {
    id: 'workbench',
    label: { zh: '全景物理工作台', en: 'Physical Workbench' },
    image: '/media/filtra/plate-station-workbench-v2.png',
    alt: {
      zh: '滤盾 V2.0 服务站维护工作台：彻底删除冗余待办列表，重构为机柜物理实况（L1–L4 货道直觉水位、双检测口复校倒计时、回收仓预警）与底部三项现场运维工具',
      en: 'Filtra V2.0 Maintenance Workbench removing redundant to-do lists in favor of live cabinet telemetry (L1–L4 slots, dual ports, bin gauge) and 3 floor tools',
    },
    caption: {
      zh: '删除后台式待办列表 · 重构为「机柜物理实况 + 现场运维工具」两层极简入口，点检测口直入校准（砍掉 31 号选口页）',
      en: 'Removed back-office to-do lists · Two-band cabinet telemetry + floor tools; tapping either port enters calibration directly',
    },
  },
  {
    id: 'mine',
    label: { zh: '无卡片单列档案', en: 'Cardless Profile' },
    image: '/media/filtra/plate-station-mine-v2.png',
    alt: {
      zh: '滤盾 V2.0 我的防护档案：完全去除卡片套娃，定宽单列呈现面罩与左右滤盒 62%/58% 主值（24px）配直角编号徽章，底部唯一工程钴蓝异常报损入口',
      en: 'Filtra V2.0 cardless single-column miner profile displaying 24px 62%/58% ventilation margins with square RFID code badges and one primary report CTA',
    },
    caption: {
      zh: '彻底去卡片定宽单列 · 左右通气余量升为 24px 主值（编号退为直角徽章），删掉无用小字，留存辅字 ≥ 18px',
      en: 'Cardless single-column profile · Margins elevated to 24px primary values with square RFID badges and ≥ 18px helper floor',
    },
  },
];

export function FiltraV1V2SurgerySpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const [activeId, setActiveId] = useState<SurgeryTab['id']>('standby');
  const active =
    SURGERY_TABS.find((tab) => tab.id === activeId) ?? SURGERY_TABS[0];

  return (
    <div className="fl-wrap">
      <div className="fl-slab">
        <div
          className="fl-tabs fl-tabs--3"
          role="tablist"
          aria-label={
            language === 'zh'
              ? '服务站 V2.0 极简重构实机图版'
              : 'Station HMI V2.0 overhaul plates'
          }
        >
          {SURGERY_TABS.map((tab) => {
            const isActive = tab.id === active.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`fl-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveId(tab.id)}
              >
                {tab.label[language]}
              </button>
            );
          })}
        </div>

        <div
          className="fl-viewport fl-viewport--16x9"
          style={{ background: '#14171f' }}
        >
          {SURGERY_TABS.map((tab) => {
            const isActive = tab.id === active.id;
            return (
              <Image
                key={tab.id}
                src={tab.image}
                alt={tab.alt[language]}
                width={1280}
                height={720}
                sizes="(max-width: 960px) 100vw, 680px"
                unoptimized
                className={`fl-viewport__img ${isActive ? 'is-visible' : ''}`}
              />
            );
          })}
        </div>
      </div>
      <p className="fl-caption">{active.caption[language]}</p>
    </div>
  );
}
