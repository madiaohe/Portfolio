'use client';

import type { HomeLanguage } from '@/lib/home-copy';
import './renbo-specimens.css';

/* =====================================================================
   Shared 20-segment semicircular arc path generator matching Renbo HMI
   ===================================================================== */
function buildArcSegmentPath(index: number, count = 20): string {
  const outer = 108;
  const inner = 96;
  const corner = 1.5;
  const gap = 2 / 102;
  const start = (index * Math.PI) / count + gap / 2;
  const end = ((index + 1) * Math.PI) / count - gap / 2;
  const pt = (r: number, a: number) =>
    `${(116 - r * Math.cos(a)).toFixed(2)} ${(112 - r * Math.sin(a)).toFixed(2)}`;
  return `M${pt(outer, start + corner / outer)} A${outer} ${outer} 0 0 1 ${pt(outer, end - corner / outer)} Q${pt(outer, end)} ${pt(outer - corner, end)} L${pt(inner + corner, end)} Q${pt(inner, end)} ${pt(inner, end - corner / inner)} A${inner} ${inner} 0 0 0 ${pt(inner, start + corner / inner)} Q${pt(inner, start)} ${pt(inner + corner, start)} L${pt(outer - corner, start)} Q${pt(outer, start)} ${pt(outer, start + corner / outer)} Z`;
}

const ARC_SEGMENTS = Array.from({ length: 20 }, (_, i) =>
  buildArcSegmentPath(i, 20),
);

/* =====================================================================
   Specimen 01 · Standalone Math Formula + Minimal 15 × 6 = 90 Matrix
   ===================================================================== */
const DP_COMBINATIONS: readonly [boolean, boolean, boolean, boolean][] = [
  // 1-stage (4)
  [true, false, false, false],
  [false, true, false, false],
  [false, false, true, false],
  [false, false, false, true],
  // 2-stage (6)
  [true, true, false, false],
  [true, false, true, false],
  [true, false, false, true],
  [false, true, true, false],
  [false, true, false, true],
  [false, false, true, true],
  // 3-stage (4)
  [true, true, true, false],
  [true, true, false, true],
  [true, false, true, true],
  [false, true, true, true],
  // 4-stage (1)
  [true, true, true, true],
];

const RIGHT_RAIL_ROWS: readonly {
  vfd: boolean;
  inlet: boolean;
  pump: boolean;
}[] = [
  { vfd: false, inlet: false, pump: false },
  { vfd: false, inlet: false, pump: true },
  { vfd: true, inlet: false, pump: false },
  { vfd: true, inlet: false, pump: true },
  { vfd: true, inlet: true, pump: false },
  { vfd: true, inlet: true, pump: true },
];

function matrixTileX(col: number): number {
  const groupOffset = col >= 14 ? 12 : col >= 10 ? 8 : col >= 4 ? 4 : 0;
  return 2 + col * 41 + groupOffset;
}

function matrixTileY(row: number): number {
  const pairOffset = Math.floor(row / 2) * 4;
  return 2 + row * 28 + pairOffset;
}

export function RenboSkuConfigSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="rb-stack">
      {/* Standalone display equation directly on the white editorial sheet */}
      <div
        className="rb-combo-formula"
        aria-label={
          zh
            ? '排列组合公式：2 的 4 次方减 1，乘以 3，乘以 2，等于 90'
            : 'Combinatorial formula: (2 to the power of 4 minus 1) times 3 times 2 equals 90'
        }
      >
        <span className="rb-combo-formula__math" aria-hidden="true">
          (2<sup>4</sup> − 1) × 3 × 2 = 90
        </span>
      </div>

      {/* Minimal 15 × 6 = 90 miniature 7-slot matrix inside gray slab */}
      <div className="rb-wrap">
        <div className="rb-slab">
          <div className="rb-stage">
            <svg
              viewBox="0 0 626 175"
              className="rb-svg"
              aria-label={
                zh
                  ? '全部 90 种首页模块组合的 15 列乘 6 行微型矩阵：从左上角仅开启 1 个模块到右下角 7 个模块满配，全部共用同一张 7 槽固定底板'
                  : 'Complete 15 by 6 matrix of all 90 valid home-screen combinations, from 1 active module at top-left to all 7 at bottom-right, all sharing one fixed 7-slot template'
              }
            >
              {RIGHT_RAIL_ROWS.map((rail, row) =>
                DP_COMBINATIONS.map((dps, col) => {
                  const idx = row * 15 + col;
                  const x = matrixTileX(col);
                  const y = matrixTileY(row);
                  const isPole = idx === 0 || idx === 89;
                  const activeFill = '#3c77bb';
                  const offFill = '#e2e7ed';

                  return (
                    <g key={idx} transform={`translate(${x} ${y})`}>
                      <rect
                        x="0"
                        y="0"
                        width="36"
                        height="23"
                        rx="2.5"
                        fill="#ffffff"
                        stroke={isPole ? '#171717' : '#dcdcdc'}
                        strokeWidth={isPole ? 1.15 : 0.75}
                      />
                      {/* Left 2x2 ΔP slots */}
                      <rect
                        x="2.2"
                        y="2.2"
                        width="9"
                        height="8.6"
                        rx="1"
                        fill={dps[0] ? activeFill : offFill}
                      />
                      <rect
                        x="12.6"
                        y="2.2"
                        width="9"
                        height="8.6"
                        rx="1"
                        fill={dps[1] ? activeFill : offFill}
                      />
                      <rect
                        x="2.2"
                        y="12.2"
                        width="9"
                        height="8.6"
                        rx="1"
                        fill={dps[2] ? activeFill : offFill}
                      />
                      <rect
                        x="12.6"
                        y="12.2"
                        width="9"
                        height="8.6"
                        rx="1"
                        fill={dps[3] ? activeFill : offFill}
                      />
                      {/* Right 3 stacked slots: Inlet / Frequency / Return Pump */}
                      <rect
                        x="23.4"
                        y="2.2"
                        width="10.4"
                        height="5.2"
                        rx="1"
                        fill={rail.vfd && rail.inlet ? activeFill : offFill}
                      />
                      <rect
                        x="23.4"
                        y="8.9"
                        width="10.4"
                        height="5.2"
                        rx="1"
                        fill={rail.vfd ? activeFill : offFill}
                      />
                      <rect
                        x="23.4"
                        y="15.6"
                        width="10.4"
                        height="5.2"
                        rx="1"
                        fill={rail.pump ? activeFill : offFill}
                      />
                    </g>
                  );
                }),
              )}
            </svg>
          </div>
        </div>

        <p className="rb-caption">
          {zh
            ? '4 路压差（15）× 变频与入口压（3）× 回液泵（2）= 90 种排布 · 全部共用同一张 7 槽固定底板'
            : '4 ΔP stages (15) × VFD & inlet (3) × return pump (2) = 90 layouts · All share one fixed 7-slot template'}
        </p>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 02A · Four Gray-Framed Authentic ΔP Cards (2×2 Grid)
   ===================================================================== */
export function RenboReadingHonestySpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const states = [
    {
      id: 'valid',
      stage: zh ? '一级压差' : 'Stage 1 ΔP',
      val: '760',
      unit: 'Pa',
      filled: 8,
      trackFill: '#e8eef5',
      arcFill: '#3c77bb',
      valFill: '#203d60',
      caption: zh ? '正常读数 · 实时采样有效' : 'Valid · Live sensor reading',
      dot: true,
      tag: null,
      tone: 'is-valid',
    },
    {
      id: 'zero',
      stage: zh ? '二级压差' : 'Stage 2 ΔP',
      val: '0',
      unit: 'Pa',
      filled: 0,
      trackFill: '#e8eef5',
      arcFill: '#3c77bb',
      valFill: '#203d60',
      caption: zh
        ? '真实零值 · 停机静压为 0'
        : 'True zero · Verified 0 at rest',
      dot: true,
      tag: null,
      tone: 'is-valid',
    },
    {
      id: 'missing',
      stage: zh ? '三级压差' : 'Stage 3 ΔP',
      val: '—',
      unit: null,
      filled: 0,
      trackFill: '#e8eef5',
      arcFill: '#3c77bb',
      valFill: '#52677e',
      caption: zh
        ? '信号丢失 · 绝不伪装成 0'
        : 'Unavailable · Never faked as 0',
      dot: false,
      tag: zh ? '无数据' : 'No data',
      tone: 'is-missing',
    },
    {
      id: 'disabled',
      stage: zh ? '四级压差' : 'Stage 4 ΔP',
      val: '—',
      unit: null,
      filled: 0,
      trackFill: '#c8d2dc',
      arcFill: '#c8d2dc',
      valFill: '#546579',
      caption: zh
        ? '通道关闭 · 出厂配置停用'
        : 'Disabled · Turned off in setup',
      dot: false,
      tag: zh ? '未启用' : 'Not enabled',
      tone: 'is-disabled',
    },
  ];

  return (
    <div className="rb-readings-grid">
      {states.map((item) => (
        <div key={item.id} className="rb-read-item">
          <div className="rb-slab rb-read-frame">
            <div className={`rb-dp-card ${item.tone}`}>
              <div className="rb-dp-card__head">
                <span className="rb-dp-card__title">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 17a9 9 0 0 1 18 0M4.5 20h15M12 16l4-5" />
                    <circle
                      cx="12"
                      cy="16"
                      r="1.9"
                      fill="currentColor"
                      stroke="none"
                    />
                  </svg>
                  {item.stage}
                </span>
                {item.dot ? (
                  <span className="rb-dp-card__dot" aria-hidden="true" />
                ) : (
                  <span className="rb-dp-card__tag">{item.tag}</span>
                )}
              </div>

              <div className="rb-dp-card__plot">
                <svg
                  viewBox="0 0 232 128"
                  className="rb-dp-card__svg"
                  aria-hidden="true"
                >
                  {ARC_SEGMENTS.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill={idx < item.filled ? item.arcFill : item.trackFill}
                      opacity={item.id === 'missing' ? 0.72 : 1}
                    />
                  ))}
                  <text
                    x="8"
                    y="126"
                    textAnchor="start"
                    fill={item.id === 'disabled' ? '#7a8a9c' : '#647a92'}
                    fontSize="12"
                  >
                    0
                  </text>
                  <text
                    x="224"
                    y="126"
                    textAnchor="end"
                    fill={item.id === 'disabled' ? '#7a8a9c' : '#647a92'}
                    fontSize="12"
                  >
                    2000
                  </text>
                  <text
                    x="116"
                    y={item.unit ? '90' : '96'}
                    textAnchor="middle"
                    fill={item.valFill}
                    fontSize="38"
                    fontWeight="700"
                  >
                    {item.val}
                  </text>
                  {item.unit ? (
                    <text
                      x="116"
                      y="112"
                      textAnchor="middle"
                      fill="#64758a"
                      fontSize="12"
                    >
                      {item.unit}
                    </text>
                  ) : null}
                </svg>
              </div>
            </div>
          </div>

          <p className="rb-caption">{item.caption}</p>
        </div>
      ))}
    </div>
  );
}

/* =====================================================================
   Specimen 02B · Unified Single-Container HMI State & Color Showcase
   ===================================================================== */
function PressureIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 17a9 9 0 0 1 18 0M4.5 20h15M12 16l4-5" />
      <circle cx="12" cy="16" r="1.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function MotorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7.7" />
      <path d="M1.5 12H4m16 0h2.5" />
      <path d="M8.7 15v-6l3.3 3.2L15.3 9v6" strokeWidth="2" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.3 4.3a2 2 0 0 1 3.4 0l7.6 13.1A2 2 0 0 1 19.6 20H4.4a2 2 0 0 1-1.7-2.6z" />
      <path d="M12 9.5v4.5" />
      <circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function RenboAlarmMatrixSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const dpCards = [
    {
      id: 'normal',
      stage: zh ? '一级压差' : 'Stage 1 ΔP',
      val: '760',
      filled: 8,
      bg: '#ffffff',
      border: '#dbe4ed',
      arc: '#3c77bb',
      dot: '#18845e',
      faultIcon: false,
    },
    {
      id: 'warning',
      stage: zh ? '三级压差' : 'Stage 3 ΔP',
      val: '1,280',
      filled: 13,
      bg: '#fffdf8',
      border: '#e7c68e',
      arc: '#c18d37',
      dot: '#82571f',
      faultIcon: false,
    },
    {
      id: 'maintenance',
      stage: zh ? '三级压差' : 'Stage 3 ΔP',
      val: '1,860',
      filled: 19,
      bg: '#fff9fa',
      border: '#e5a5aa',
      arc: '#ca414b',
      dot: '#b33b49',
      faultIcon: true,
    },
  ];

  return (
    <div className="rb-wrap">
      <div className="rb-slab">
        <div className="rb-stage rb-kit-stage">
          {/* 1. Alarm Banners */}
          <div className="rb-kit-banners">
            <div className="rb-kit-banner is-warning">
              <span className="rb-kit-banner__icon">
                <WarningIcon />
              </span>
              <span className="rb-kit-banner__msg">
                {zh
                  ? '三级压差 · 压差偏高 · 可继续运行'
                  : 'Stage 3 ΔP · High pressure · Operation permitted'}
              </span>
              <span className="rb-kit-banner__arrow">
                <ChevronIcon />
              </span>
            </div>

            <div className="rb-kit-banner is-fault">
              <span className="rb-kit-banner__icon">
                <WarningIcon />
              </span>
              <span className="rb-kit-banner__msg">
                {zh ? '风机故障 · 设备已停机' : 'Fan fault · System stopped'}
              </span>
              <span className="rb-kit-banner__arrow">
                <ChevronIcon />
              </span>
            </div>
          </div>

          {/* 2. Differential Pressure Cards (Normal / Warning / Replace·Fault) */}
          <div className="rb-kit-dp-row">
            {dpCards.map((card) => (
              <div
                key={card.id}
                className="rb-dp-card rb-dp-card--compact"
                style={{
                  background: card.bg,
                  borderColor: card.border,
                }}
              >
                <div className="rb-dp-card__head">
                  <span className="rb-dp-card__title">
                    <PressureIcon />
                    {card.stage}
                  </span>
                  {card.faultIcon ? (
                    <span className="rb-dp-card__warn" aria-hidden="true">
                      <WarningIcon />
                    </span>
                  ) : (
                    <span
                      className="rb-dp-card__dot"
                      style={{ background: card.dot }}
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="rb-dp-card__plot">
                  <svg
                    viewBox="0 0 232 128"
                    className="rb-dp-card__svg"
                    aria-hidden="true"
                  >
                    {ARC_SEGMENTS.map((d, idx) => (
                      <path
                        key={idx}
                        d={d}
                        fill={idx < card.filled ? card.arc : '#e8eef5'}
                      />
                    ))}
                    <text
                      x="8"
                      y="126"
                      textAnchor="start"
                      fill="#647a92"
                      fontSize="14"
                    >
                      0
                    </text>
                    <text
                      x="224"
                      y="126"
                      textAnchor="end"
                      fill="#647a92"
                      fontSize="14"
                    >
                      2000
                    </text>
                    <text
                      x="116"
                      y="90"
                      textAnchor="middle"
                      fill="#203d60"
                      fontSize="38"
                      fontWeight="700"
                    >
                      {card.val}
                    </text>
                    <text
                      x="116"
                      y="112"
                      textAnchor="middle"
                      fill="#64758a"
                      fontSize="14"
                    >
                      Pa
                    </text>
                  </svg>
                </div>
              </div>
            ))}
          </div>

          {/* 3. Inlet Pressure & Running Frequency (Active vs Disabled) */}
          <div className="rb-kit-bars-grid">
            {/* Inlet Pressure · Active */}
            <div className="rb-bar-card">
              <div className="rb-bar-card__head">
                <span className="rb-bar-card__title">
                  <PressureIcon />
                  {zh ? '入口压力' : 'Inlet pressure'}
                </span>
              </div>
              <div className="rb-bar-card__val">
                −800 <small>Pa</small>
              </div>
              <svg
                viewBox="0 0 240 32"
                className="rb-bar-card__svg"
                aria-hidden="true"
              >
                {Array.from({ length: 6 }, (_, i) => {
                  const x = 97 - i * 19;
                  const cov = Math.min(1, Math.max(0, 2.4 - i));
                  return (
                    <g key={`neg-${i}`}>
                      <rect
                        x={x}
                        y="2"
                        width="17"
                        height="12"
                        rx="2"
                        fill="#e8eef5"
                      />
                      {cov > 0 ? (
                        <rect
                          x={x}
                          y="2"
                          width="17"
                          height="12"
                          rx="2"
                          fill="#3c77bb"
                          opacity={cov}
                        />
                      ) : null}
                    </g>
                  );
                })}
                <line
                  x1="120"
                  y1="0"
                  x2="120"
                  y2="16"
                  stroke="#59738f"
                  strokeWidth="2"
                />
                {Array.from({ length: 6 }, (_, i) => (
                  <rect
                    key={`pos-${i}`}
                    x={126 + i * 19}
                    y="2"
                    width="17"
                    height="12"
                    rx="2"
                    fill="#e8eef5"
                  />
                ))}
                <text x="2" y="30" fill="#75869b" fontSize="10.5">
                  −2000
                </text>
                <text
                  x="120"
                  y="30"
                  textAnchor="middle"
                  fill="#59738f"
                  fontSize="10.5"
                >
                  0
                </text>
                <text
                  x="238"
                  y="30"
                  textAnchor="end"
                  fill="#75869b"
                  fontSize="10.5"
                >
                  +2000
                </text>
              </svg>
            </div>

            {/* Inlet Pressure · Disabled */}
            <div className="rb-bar-card is-disabled">
              <div className="rb-bar-card__head">
                <span className="rb-bar-card__title">
                  <PressureIcon />
                  {zh ? '入口压力' : 'Inlet pressure'}
                </span>
                <span className="rb-dp-card__tag">
                  {zh ? '未启用' : 'Not enabled'}
                </span>
              </div>
              <div className="rb-bar-card__val">
                — <small>Pa</small>
              </div>
              <svg
                viewBox="0 0 240 32"
                className="rb-bar-card__svg"
                aria-hidden="true"
              >
                {Array.from({ length: 6 }, (_, i) => (
                  <rect
                    key={`neg-d-${i}`}
                    x={97 - i * 19}
                    y="2"
                    width="17"
                    height="12"
                    rx="2"
                    fill="#c8d2dc"
                  />
                ))}
                <line
                  x1="120"
                  y1="0"
                  x2="120"
                  y2="16"
                  stroke="#96a5b5"
                  strokeWidth="2"
                />
                {Array.from({ length: 6 }, (_, i) => (
                  <rect
                    key={`pos-d-${i}`}
                    x={126 + i * 19}
                    y="2"
                    width="17"
                    height="12"
                    rx="2"
                    fill="#c8d2dc"
                  />
                ))}
                <text x="2" y="30" fill="#7a8a9c" fontSize="10.5">
                  −2000
                </text>
                <text
                  x="120"
                  y="30"
                  textAnchor="middle"
                  fill="#7a8a9c"
                  fontSize="10.5"
                >
                  0
                </text>
                <text
                  x="238"
                  y="30"
                  textAnchor="end"
                  fill="#7a8a9c"
                  fontSize="10.5"
                >
                  +2000
                </text>
              </svg>
            </div>

            {/* Running Frequency · Active */}
            <div className="rb-bar-card">
              <div className="rb-bar-card__head">
                <span className="rb-bar-card__title">
                  <MotorIcon />
                  {zh ? '运行频率' : 'Frequency'}
                </span>
              </div>
              <div className="rb-bar-card__val">
                42.5 <small>Hz</small>
              </div>
              <svg
                viewBox="0 0 240 32"
                className="rb-bar-card__svg"
                aria-hidden="true"
              >
                {Array.from({ length: 12 }, (_, i) => {
                  const x = 1 + i * 20;
                  const cov = Math.min(1, Math.max(0, 8.5 - i));
                  return (
                    <g key={`frq-${i}`}>
                      <rect
                        x={x}
                        y="2"
                        width="18"
                        height="12"
                        rx="2"
                        fill="#e8eef5"
                      />
                      {cov > 0 ? (
                        <rect
                          x={x}
                          y="2"
                          width="18"
                          height="12"
                          rx="2"
                          fill="#3c77bb"
                          opacity={cov}
                        />
                      ) : null}
                    </g>
                  );
                })}
                <text x="2" y="30" fill="#75869b" fontSize="10.5">
                  0
                </text>
                <text
                  x="60"
                  y="30"
                  textAnchor="middle"
                  fill="#75869b"
                  fontSize="10.5"
                >
                  15
                </text>
                <text
                  x="120"
                  y="30"
                  textAnchor="middle"
                  fill="#75869b"
                  fontSize="10.5"
                >
                  30
                </text>
                <text
                  x="180"
                  y="30"
                  textAnchor="middle"
                  fill="#75869b"
                  fontSize="10.5"
                >
                  45
                </text>
                <text
                  x="238"
                  y="30"
                  textAnchor="end"
                  fill="#75869b"
                  fontSize="10.5"
                >
                  60
                </text>
              </svg>
            </div>

            {/* Running Frequency · Disabled */}
            <div className="rb-bar-card is-disabled">
              <div className="rb-bar-card__head">
                <span className="rb-bar-card__title">
                  <MotorIcon />
                  {zh ? '运行频率' : 'Frequency'}
                </span>
                <span className="rb-dp-card__tag">
                  {zh ? '未启用' : 'Not enabled'}
                </span>
              </div>
              <div className="rb-bar-card__val">
                — <small>Hz</small>
              </div>
              <svg
                viewBox="0 0 240 32"
                className="rb-bar-card__svg"
                aria-hidden="true"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <rect
                    key={`frq-d-${i}`}
                    x={1 + i * 20}
                    y="2"
                    width="18"
                    height="12"
                    rx="2"
                    fill="#c8d2dc"
                  />
                ))}
                <text x="2" y="30" fill="#7a8a9c" fontSize="10.5">
                  0
                </text>
                <text
                  x="60"
                  y="30"
                  textAnchor="middle"
                  fill="#7a8a9c"
                  fontSize="10.5"
                >
                  15
                </text>
                <text
                  x="120"
                  y="30"
                  textAnchor="middle"
                  fill="#7a8a9c"
                  fontSize="10.5"
                >
                  30
                </text>
                <text
                  x="180"
                  y="30"
                  textAnchor="middle"
                  fill="#7a8a9c"
                  fontSize="10.5"
                >
                  45
                </text>
                <text
                  x="238"
                  y="30"
                  textAnchor="end"
                  fill="#7a8a9c"
                  fontSize="10.5"
                >
                  60
                </text>
              </svg>
            </div>
          </div>

          {/* 4. Power Command Buttons on Authentic Navy Nav Surface */}
          <div className="rb-kit-cmd-bar">
            <div className="rb-kit-cmd-item">
              <span className="rb-kit-cmd-btn is-start" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path fill="currentColor" d="M7 4.5v15l13-7.5z" />
                </svg>
              </span>
              <span className="rb-kit-cmd-lbl">{zh ? '启动' : 'Start'}</span>
            </div>

            <div className="rb-kit-cmd-item">
              <span className="rb-kit-cmd-btn is-stop" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <rect
                    x="5"
                    y="5"
                    width="14"
                    height="14"
                    rx="1"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span className="rb-kit-cmd-lbl">{zh ? '停止' : 'Stop'}</span>
            </div>

            <div className="rb-kit-cmd-item">
              <span className="rb-kit-cmd-btn is-locked" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path fill="currentColor" d="M7 4.5v15l13-7.5z" />
                </svg>
              </span>
              <span className="rb-kit-cmd-lbl is-muted">
                {zh ? '故障 / 远程锁止' : 'Fault / Remote locked'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="rb-caption">
        {zh
          ? '顶栏报警、压差卡片、入口压力、运行频率与底栏启停各司其色，不同状态互不混用'
          : 'Alarm banners, ΔP cards, inlet & frequency gauges, and power buttons keep distinct visual states'}
      </p>
    </div>
  );
}
