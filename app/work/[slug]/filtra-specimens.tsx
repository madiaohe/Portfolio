'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { HomeLanguage } from '@/lib/home-copy';
import './filtra-specimens.css';

/* =====================================================================
   Specimen 01 · Physical Resistance Threshold vs Fixed-Cycle Failure
   ===================================================================== */
export function FiltraResistanceLoopSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-wrap">
      <div className="fl-tile fl-tile--wide">
        <div className="fl-tile__stage">
          <svg
            viewBox="0 0 640 232"
            className="fl-svg"
            aria-label={
              zh
                ? '85 L/min 标定流量吸气阻力曲线对比：固定周期发盒在高尘队换晚致憋气风险，在低尘队换早致余量浪费；以检代换在 295 Pa 判废线精准触发'
                : '85 L/min breathing resistance curve comparing fixed-cycle replacement against measured 295 Pa threshold exchange across high-dust and low-dust teams'
            }
          >
            {/* Danger band above 295 Pa threshold */}
            <rect
              x="68"
              y="26"
              width="528"
              height="48"
              fill="#c81e11"
              fillOpacity="0.06"
            />
            <text x="80" y="45" className="fl-svg__fail">
              {zh
                ? '高阻憋气区 · 拉下面罩防护归零'
                : 'High-resistance zone · Mask pulled down = 0% protection'}
            </text>

            {/* Axes */}
            <line
              x1="68"
              y1="26"
              x2="68"
              y2="194"
              stroke="#c6c6c2"
              strokeWidth="1"
            />
            <line
              x1="68"
              y1="194"
              x2="596"
              y2="194"
              stroke="#c6c6c2"
              strokeWidth="1"
            />

            {/* Y-axis reference labels */}
            <text x="60" y="77" textAnchor="end" className="fl-svg__accent">
              295 Pa
            </text>
            <text x="60" y="185" textAnchor="end" className="fl-svg__note">
              110 Pa
            </text>
            <line
              x1="68"
              y1="182"
              x2="596"
              y2="182"
              stroke="#e0e0dc"
              strokeWidth="0.75"
              strokeDasharray="2 3"
            />

            {/* 295 Pa threshold line */}
            <line
              x1="68"
              y1="74"
              x2="596"
              y2="74"
              stroke="#ff670d"
              strokeWidth="1.15"
              strokeDasharray="4 3"
            />
            <text x="592" y="65" textAnchor="end" className="fl-svg__accent">
              {zh ? '295 Pa 判废线' : '295 Pa Discard Threshold'}
            </text>

            {/* Fixed-cycle vertical line */}
            <line
              x1="348"
              y1="26"
              x2="348"
              y2="194"
              stroke="#9a9a96"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text x="348" y="212" textAnchor="middle" className="fl-svg__dist">
              {zh ? '固定周期发盒（如 7 天）' : 'Fixed cycle (e.g. 7 days)'}
            </text>
            <text x="596" y="212" textAnchor="end" className="fl-svg__note">
              {zh ? '井下暴露时间 →' : 'Underground exposure →'}
            </text>

            {/* High-dust team curve: hits 295 Pa early at x=230 */}
            <path
              d="M 68 182 C 138 164, 190 124, 230 74"
              fill="none"
              stroke="#171717"
              strokeWidth="1.9"
            />
            <path
              d="M 230 74 C 266 52, 304 40, 348 34"
              fill="none"
              stroke="#c81e11"
              strokeWidth="1.6"
              strokeDasharray="3 2.5"
            />
            <text x="150" y="114" textAnchor="end" className="fl-svg__dist">
              {zh ? '高尘采煤队' : 'High-dust crew'}
            </text>

            {/* Low-dust team curve: reaches 295 Pa late at x=536 */}
            <path
              d="M 68 182 C 190 172, 280 156, 348 140 C 424 122, 488 98, 536 74"
              fill="none"
              stroke="#767672"
              strokeWidth="1.65"
            />
            <text x="432" y="98" textAnchor="middle" className="fl-svg__note">
              {zh ? '低尘机电队' : 'Low-dust crew'}
            </text>

            {/* Caliper 1: Too-late danger gap (230 -> 348) */}
            <line
              x1="230"
              y1="79"
              x2="230"
              y2="98"
              stroke="#c81e11"
              strokeWidth="0.8"
            />
            <line
              x1="230"
              y1="92"
              x2="348"
              y2="92"
              stroke="#c81e11"
              strokeWidth="0.95"
            />
            <polygon points="230,92 236,89.5 236,94.5" fill="#c81e11" />
            <polygon points="348,92 342,89.5 342,94.5" fill="#c81e11" />
            <text x="289" y="109" textAnchor="middle" className="fl-svg__fail">
              {zh ? '换晚 · 憋气风险' : 'Too late · Hazard'}
            </text>

            {/* Caliper 2: Too-early waste gap (348 -> 536) */}
            <line
              x1="536"
              y1="79"
              x2="536"
              y2="164"
              stroke="#9a9a96"
              strokeWidth="0.8"
              strokeDasharray="2 2"
            />
            <line
              x1="348"
              y1="158"
              x2="536"
              y2="158"
              stroke="#6f6f6f"
              strokeWidth="0.95"
            />
            <polygon points="348,158 354,155.5 354,160.5" fill="#6f6f6f" />
            <polygon points="536,158 530,155.5 530,160.5" fill="#6f6f6f" />
            <text x="442" y="174" textAnchor="middle" className="fl-svg__note">
              {zh ? '换早 · 余量浪费' : 'Too early · Waste'}
            </text>

            {/* Measured exchange trigger nodes */}
            <circle
              cx="230"
              cy="74"
              r="5"
              fill="#f7f7f7"
              stroke="#ff670d"
              strokeWidth="2"
            />
            <circle cx="230" cy="74" r="1.8" fill="#ff670d" />

            <circle
              cx="536"
              cy="74"
              r="5"
              fill="#f7f7f7"
              stroke="#ff670d"
              strokeWidth="2"
            />
            <circle cx="536" cy="74" r="1.8" fill="#ff670d" />

            <circle cx="348" cy="140" r="3" fill="#767672" />
          </svg>
        </div>
      </div>

      <div className="fl-note">
        <span>
          {zh
            ? '物理判据 · 85 L/min 标定流量吸气阻力'
            : 'Physical Criterion · Breathing resistance at 85 L/min'}
        </span>
        <span className="fl-mono">
          {zh
            ? '以检代换 · 按实测阈值触发'
            : 'Measure-to-Replace · Threshold Triggered'}
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 02A · Why Calendar Days Corrupt Remaining-Life Estimation
   ===================================================================== */
export function FiltraLifetimeMathSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-wrap">
      <div className="fl-pair">
        {/* Left: Failure — Calendar Days Denominator */}
        <div className="fl-col">
          <div className="fl-tile">
            <div className="fl-tile__head">
              <span className="fl-mono fl-tile__tag">
                {zh ? '日历天数分母' : 'Calendar-Day Denominator'}
              </span>
              <span
                className="fl-mark is-fail"
                aria-label={zh ? '失真' : 'Invalid'}
              >
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none">
                  <path
                    d="M3 3 L11 11 M11 3 L3 11"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="square"
                  />
                </svg>
              </span>
            </div>

            <div className="fl-tile__stage">
              <svg
                viewBox="0 0 300 164"
                className="fl-svg"
                aria-label={
                  zh
                    ? '反例：3 个日历天中仅 1 天下井、2 天请假培训，按日历天分母会把堵塞速度低估为 1/3，误报还能用 7 天'
                    : 'Anti-pattern: 1 underground shift plus 2 off-shift days in 3 calendar days underestimates clogging rate by 3x and over-promises 7 days left'
                }
              >
                {/* 3 calendar day boxes */}
                <rect
                  x="16"
                  y="14"
                  width="82"
                  height="30"
                  fill="#171717"
                  rx="0"
                />
                <text x="57" y="33" textAnchor="middle" className="fl-svg__inv">
                  {zh ? 'D1 · 下井' : 'D1 · Shift'}
                </text>

                <rect
                  x="109"
                  y="14"
                  width="82"
                  height="30"
                  fill="#ffffff"
                  stroke="#c6c6c2"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
                <text
                  x="150"
                  y="33"
                  textAnchor="middle"
                  className="fl-svg__note"
                >
                  {zh ? 'D2 · 请假' : 'D2 · Leave'}
                </text>

                <rect
                  x="202"
                  y="14"
                  width="82"
                  height="30"
                  fill="#ffffff"
                  stroke="#c6c6c2"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
                <text
                  x="243"
                  y="33"
                  textAnchor="middle"
                  className="fl-svg__note"
                >
                  {zh ? 'D3 · 井上培训' : 'D3 · Surface'}
                </text>

                {/* Formula */}
                <text
                  x="150"
                  y="72"
                  textAnchor="middle"
                  className="fl-svg__note"
                >
                  {zh
                    ? '消耗 30% ÷ 3 天 = 10% / 天（低估为 1/3）'
                    : '30% ÷ 3 days = 10%/day (3× too slow)'}
                </text>

                {/* Result box */}
                <rect
                  x="16"
                  y="92"
                  width="268"
                  height="52"
                  fill="#ffffff"
                  stroke="#c81e11"
                  strokeWidth="1"
                />
                <text x="30" y="114" className="fl-svg__fail">
                  {zh ? '系统误报：还能用 7 天' : 'False output: 7 days left'}
                </text>
                <text x="30" y="133" className="fl-svg__note">
                  {zh
                    ? '真实暴露仅剩约 2 个下井班次'
                    : 'Actual remaining capacity: ~2 shifts'}
                </text>
              </svg>
            </div>
          </div>
          <p className="fl-col__caption">
            {zh
              ? '休班污染分母 · 给出危险的乐观预估'
              : 'Off-days corrupt the denominator with unsafe optimism'}
          </p>
        </div>

        {/* Right: Solution — Physical Margin + P25 Shift Curve */}
        <div className="fl-col">
          <div className="fl-tile">
            <div className="fl-tile__head">
              <span className="fl-mono fl-tile__tag">
                {zh ? '实测余量 + P25 班次' : 'Measured Margin + P25 Shifts'}
              </span>
              <span
                className="fl-mark is-pass"
                aria-label={zh ? '可靠' : 'Valid'}
              >
                <svg viewBox="0 0 14 14" width="13" height="13" fill="none">
                  <path
                    d="M2.5 7.4 L5.7 10.6 L11.5 3.6"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </svg>
              </span>
            </div>

            <div className="fl-tile__stage">
              <svg
                viewBox="0 0 300 164"
                className="fl-svg"
                aria-label={
                  zh
                    ? '正例：以实测通气余量 70% 为物理锚点，查询本区队较快堵塞四分之一（P25 保守分位），保守输出约 2 个班'
                    : 'Correct model: anchor on measured 70% ventilation margin and map via crew P25 fast-clogging quartile to conservatively report ~2 shifts left'
                }
              >
                {/* Measured physical margin bar */}
                <rect
                  x="16"
                  y="14"
                  width="268"
                  height="30"
                  fill="#ffffff"
                  stroke="#d4d4d0"
                  strokeWidth="1"
                />
                <rect x="16" y="14" width="188" height="30" fill="#171717" />
                <text x="28" y="33" className="fl-svg__inv">
                  {zh ? '实测通气余量 70%' : 'Measured Margin 70%'}
                </text>
                <text x="274" y="33" textAnchor="end" className="fl-svg__note">
                  165 Pa
                </text>

                {/* Mapping rule */}
                <text
                  x="150"
                  y="72"
                  textAnchor="middle"
                  className="fl-svg__note"
                >
                  {zh
                    ? '不拿日历天当分母 · 查本区队 P25 保守分位'
                    : 'Zero calendar denominator · Crew P25 quartile'}
                </text>

                {/* Result box */}
                <rect
                  x="16"
                  y="92"
                  width="268"
                  height="52"
                  fill="#ffffff"
                  stroke="#008029"
                  strokeWidth="1"
                />
                <text x="30" y="114" className="fl-svg__pass">
                  {zh
                    ? '保守输出：预计还能用约 2 个班'
                    : 'Conservative output: ~2 shifts left'}
                </text>
                <text x="30" y="133" className="fl-svg__note">
                  {zh
                    ? '全新品不瞎猜 · 接定位后按真班次校准'
                    : 'Fresh = New · Calibrated by shifts'}
                </text>
              </svg>
            </div>
          </div>
          <p className="fl-col__caption">
            {zh
              ? '剥离休班干扰 · 宁可保守绝不乐观'
              : 'Immune to off-days · Conservative over optimistic'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 02B · Physical Commit Chain & Append-Only Ledger Locks
   ===================================================================== */
export function FiltraCommitChainSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const nodes = zh
    ? [
        { k: '01', title: '一物一码', sub: '模内 RFID 独立履历' },
        { k: '02', title: '测即回收', sub: '判废直落单向回收仓' },
        { k: '03', title: '只追加账本', sub: '落仓 +1 · 取走 −1' },
        { k: '04', title: '型号解耦', sub: '额度归人 · 换牌不断档' },
      ]
    : [
        { k: '01', title: 'Unit RFID', sub: 'Per-unit lifecycle' },
        { k: '02', title: 'Drop-In Port', sub: 'Auto-drop, no swap' },
        { k: '03', title: 'Append Ledger', sub: 'Drop +1 · Take −1' },
        { k: '04', title: 'Model-Free', sub: 'Personal credit' },
      ];

  return (
    <div className="fl-wrap">
      <div className="fl-tile fl-tile--wide">
        <div className="fl-tile__stage fl-tile__stage--chain">
          <svg
            viewBox="0 0 640 148"
            className="fl-svg"
            aria-label={
              zh
                ? '物理与数字锁死链路：一物一码 RFID → 检测口即回收口 → 传感器确认物理提交点 → 只追加账本 → 型号解耦额度'
                : 'Physical-to-digital commit chain: Unit RFID to Drop-in Port across Sensor Commit Point to Append-Only Ledger and Model-Free Credit'
            }
          >
            {/* Step 1 */}
            <rect
              x="12"
              y="38"
              width="132"
              height="74"
              fill="#ffffff"
              stroke="#dcdcd8"
              strokeWidth="1"
            />
            <text x="24" y="58" className="fl-svg__note">
              {nodes[0].k}
            </text>
            <text x="24" y="79" className="fl-svg__node-title">
              {nodes[0].title}
            </text>
            <text x="24" y="98" className="fl-svg__note">
              {nodes[0].sub}
            </text>

            {/* Arrow 1 -> 2 */}
            <line
              x1="144"
              y1="75"
              x2="162"
              y2="75"
              stroke="#9a9a96"
              strokeWidth="1"
            />
            <polygon points="164,75 158,72 158,78" fill="#9a9a96" />

            {/* Step 2 */}
            <rect
              x="164"
              y="38"
              width="132"
              height="74"
              fill="#ffffff"
              stroke="#dcdcd8"
              strokeWidth="1"
            />
            <text x="176" y="58" className="fl-svg__note">
              {nodes[1].k}
            </text>
            <text x="176" y="79" className="fl-svg__node-title">
              {nodes[1].title}
            </text>
            <text x="176" y="98" className="fl-svg__note">
              {nodes[1].sub}
            </text>

            {/* Physical Commit Point Gate */}
            <line
              x1="320"
              y1="14"
              x2="320"
              y2="134"
              stroke="#ff670d"
              strokeWidth="1.25"
              strokeDasharray="3 2.5"
            />
            <circle cx="320" cy="75" r="3.5" fill="#ff670d" />
            <text x="320" y="10" textAnchor="middle" className="fl-svg__accent">
              {zh ? '物理提交点' : 'Commit Point'}
            </text>
            <text x="320" y="145" textAnchor="middle" className="fl-svg__note">
              {zh
                ? '传感器确认落仓 / 取走后才记账'
                : 'Sensor confirms drop / pickup before write'}
            </text>

            {/* Connector across commit gate */}
            <line
              x1="296"
              y1="75"
              x2="342"
              y2="75"
              stroke="#ff670d"
              strokeWidth="1.15"
            />
            <polygon points="344,75 338,72 338,78" fill="#ff670d" />

            {/* Step 3 */}
            <rect
              x="344"
              y="38"
              width="132"
              height="74"
              fill="#ffffff"
              stroke="#dcdcd8"
              strokeWidth="1"
            />
            <text x="356" y="58" className="fl-svg__note">
              {nodes[2].k}
            </text>
            <text x="356" y="79" className="fl-svg__node-title">
              {nodes[2].title}
            </text>
            <text x="356" y="98" className="fl-svg__note">
              {nodes[2].sub}
            </text>

            {/* Arrow 3 -> 4 */}
            <line
              x1="476"
              y1="75"
              x2="494"
              y2="75"
              stroke="#9a9a96"
              strokeWidth="1"
            />
            <polygon points="496,75 490,72 490,78" fill="#9a9a96" />

            {/* Step 4 */}
            <rect
              x="496"
              y="38"
              width="132"
              height="74"
              fill="#ffffff"
              stroke="#dcdcd8"
              strokeWidth="1"
            />
            <text x="508" y="58" className="fl-svg__note">
              {nodes[3].k}
            </text>
            <text x="508" y="79" className="fl-svg__node-title">
              {nodes[3].title}
            </text>
            <text x="508" y="98" className="fl-svg__note">
              {nodes[3].sub}
            </text>
          </svg>
        </div>
      </div>

      <div className="fl-note">
        <span>
          {zh
            ? '断电瞬间检测口保持锁紧，重启按 CRC 日志恢复'
            : 'Ports stay locked on power loss; recovery replays CRC logs'}
        </span>
        <span className="fl-mono">
          {zh
            ? '宁少记事后补 · 绝不多扣额度'
            : 'Never over-deduct worker credit'}
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 03 · Four-Terminal Live Interface Tabs (V2.0)
   ===================================================================== */
type TerminalTab = {
  id: 'station' | 'console' | 'mobile' | 'screen';
  label: Record<HomeLanguage, string>;
  image: string;
  alt: Record<HomeLanguage, string>;
  fit: 'cover' | 'contain';
  backdrop: string;
  spec: Record<HomeLanguage, string>;
  boundary: Record<HomeLanguage, string>;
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
    spec: {
      zh: '1920 × 1080 · 站姿 0.6–1m 戴手套 · ≤ 60s · 37 页 V2.0',
      en: '1920 × 1080 · 0.6–1m gloved standing · ≤ 60s · 37 V2.0 views',
    },
    boundary: {
      zh: '边界：只做机柜前物理动作，不做建档与审批',
      en: 'Boundary: cabinet-side physical loops only; no onboarding or approvals',
    },
  },
  {
    id: 'console',
    label: { zh: '管理控制台', en: 'Ops Console' },
    image: '/media/filtra/plate-console-overview.png',
    alt: {
      zh: '滤盾管理控制台运营工作台：顶部一体化指标带展示 63% 防护达标率，下方集中呈现紧急告警、待审批闭环与 3 台服务站实时货道水位',
      en: 'Filtra Operations Console workbench showing unified 63% compliance KPI strip, urgent alert queue, pending approvals, and 3-station slot inventory',
    },
    fit: 'cover',
    backdrop: '#f5f5f5',
    spec: {
      zh: 'Web 桌面 · 0.5m 键鼠 · 4+3 模块 · Day 0 白纸开矿',
      en: 'Web desktop · 0.5m keyboard/mouse · 4+3 modules · Day-0 onboarding',
    },
    boundary: {
      zh: '边界：真理源与建档中枢，不替代井口物理提交点',
      en: 'Boundary: system of record; never overrides station sensor commits',
    },
  },
  {
    id: 'mobile',
    label: { zh: '企微移动端', en: 'WeCom Mobile' },
    image: '/media/filtra/plate-mobile-admin.png',
    alt: {
      zh: '滤盾企微移动端模拟器：393 × 852 暗色待办清单展示停服告警、5 项审批与对账、2 笔货道补货，右侧支持 5 角色视角切换与推送演练',
      en: 'Filtra WeCom Mobile simulator (393 × 852) showing urgent downtime alert, 5 approvals & reconciliations, restock tasks, and 5-role switcher',
    },
    fit: 'contain',
    backdrop: '#090b10',
    spec: {
      zh: '393 × 852 · 企微内嵌 · ~10s 快操作 · 5 角色视角',
      en: '393 × 852 · WeCom embedded · ~10s actions · 5 role perspectives',
    },
    boundary: {
      zh: '边界：待办随身投影，对井下矿工绝非必需前提',
      en: 'Boundary: mobile task projection; never mandatory for underground miners',
    },
  },
  {
    id: 'screen',
    label: { zh: '监控大屏', en: 'Wallboard' },
    image: '/media/filtra/plate-screen-wallboard.png',
    alt: {
      zh: '滤盾 1080p 呼吸防护调度大屏：顶部 5 项北极星指标与下方服务站实时水位、近 6 个月消耗趋势、各区队达标率、寿命实测与井口动态',
      en: 'Filtra 1080p monitoring wallboard displaying compliance KPI strip, station levels, 6-month consumption forecast, crew compliance rings, and live feed',
    },
    fit: 'cover',
    backdrop: '#0d0f14',
    spec: {
      zh: '1920 × 1080 · 调度室 3–10m · 7×24 只读态势',
      en: '1920 × 1080 · 3–10m control room · 24/7 read-only telemetry',
    },
    boundary: {
      zh: '边界：零操作锁定全矿视角，扭转注意力向「防护达标率」',
      en: 'Boundary: zero-input mine-wide view anchored on Protection Compliance Rate',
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
    <div className="fl-slab">
      <div
        className="fl-tabs fl-tabs--4"
        role="tablist"
        aria-label={language === 'zh' ? '四端界面切换' : 'Four-terminal views'}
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

      <div className="fl-slab__meta">
        <span className="fl-mono">{active.spec[language]}</span>
        <span>{active.boundary[language]}</span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 04 · Console Decision Tools & Real Guardrail Interceptions
   ===================================================================== */
type GuardrailTab = {
  id: 'histogram' | 'health' | 'guardrail';
  label: Record<HomeLanguage, string>;
  image: string;
  alt: Record<HomeLanguage, string>;
  note: Record<HomeLanguage, string>;
};

const GUARDRAIL_TABS: readonly GuardrailTab[] = [
  {
    id: 'histogram',
    label: { zh: '30 天规则重判', en: '30-Day Rule Impact' },
    image: '/media/filtra/plate-console-rule-histogram.png',
    alt: {
      zh: '判废规则草稿 v4 重判预估弹窗：将 KN100-A 判废阈值从 295 Pa 调至 280 Pa，用近 30 天 91 次真实样本重算出月消耗 +20 只（+66.7%）、7 人受影响、10 例判定翻转',
      en: 'Discard rule draft v4 preview lowering threshold from 295 Pa to 280 Pa across 91 real 30-day samples, projecting +20 cartridges/month (+66.7%) and 10 flipped verdicts',
    },
    note: {
      zh: '已发布规则永久只读；295 Pa → 280 Pa 调参前先用 91 例真实样本重算，提前暴露 +66.7% 月消耗冲击',
      en: 'Published rules stay immutable; simulating 295 → 280 Pa against 91 real samples exposes a +66.7% monthly stock surge before publish',
    },
  },
  {
    id: 'health',
    label: { zh: '10 维部件健康', en: '10-Dim Health Matrix' },
    image: '/media/filtra/plate-console-health-matrix.png',
    alt: {
      zh: '设备健康与校准页 10 维部件健康矩阵：1–3 号站按静默优先原则呈现，正常部件为安静灰字，仅 2 号站红外回收通道故障与 3 号站两处预警高亮',
      en: '10-dimension hardware health matrix applying Silence-First styling: normal parts stay quiet gray while Station 2 fault and Station 3 warnings stand out immediately',
    },
    note: {
      zh: 'Silence-First 静默优先：10 列部件正常项全部保持静默灰字，仅 2 号站红外故障与 3 号站预警高亮',
      en: 'Silence-First density: healthy cells remain quiet gray so the Station 2 chute fault and Station 3 warnings command instant attention',
    },
  },
  {
    id: 'guardrail',
    label: { zh: '唯一兜底人护栏', en: 'Fallback Guardrail' },
    image: '/media/filtra/plate-console-guardrail.png',
    alt: {
      zh: '账号与站端权限安全护栏弹窗：尝试停用「林工」时系统实时阻断，提示同时触碰护栏 1（唯一矿方主管理员）与护栏 2（30 分钟超时升级唯一兜底人）',
      en: 'Hard guardrail modal blocking deactivation of Lin Gong because he is both the last active Primary Admin and the sole 30-minute outage escalation fallback',
    },
    note: {
      zh: '原型真实拦截：停用最后一位主管理员或 30 分钟停服唯一兜底人时强制阻断，先完成交接才放行',
      en: 'Live interception: disabling the last Primary Admin or sole 30-min outage fallback is blocked until a replacement is assigned',
    },
  },
];

export function FiltraConsoleGuardrailsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const [activeId, setActiveId] = useState<GuardrailTab['id']>('histogram');
  const active =
    GUARDRAIL_TABS.find((tab) => tab.id === activeId) ?? GUARDRAIL_TABS[0];

  return (
    <div className="fl-slab">
      <div
        className="fl-tabs fl-tabs--3"
        role="tablist"
        aria-label={
          language === 'zh'
            ? '控制台决策工具与护栏切换'
            : 'Console decision tools and guardrails'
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

      <div className="fl-viewport fl-viewport--console">
        {GUARDRAIL_TABS.map((tab) => {
          const isActive = tab.id === active.id;
          return (
            <Image
              key={tab.id}
              src={tab.image}
              alt={tab.alt[language]}
              width={1024}
              height={732}
              sizes="(max-width: 960px) 100vw, 680px"
              unoptimized
              className={`fl-viewport__img ${isActive ? 'is-visible' : ''}`}
            />
          );
        })}
      </div>

      <div className="fl-slab__note">{active.note[language]}</div>
    </div>
  );
}
