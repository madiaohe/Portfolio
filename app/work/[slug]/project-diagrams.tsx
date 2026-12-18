'use client';

import type { HomeLanguage } from '@/lib/home-copy';
import type { ShowcaseDiagramId } from '@/lib/writing';

type DensityRow = {
  tier: string;
  resolutions: string;
  grid: Record<HomeLanguage, string>;
  sidebar: Record<HomeLanguage, string>;
  status: Record<HomeLanguage, string>;
  control: string;
  shift?: boolean;
};

const SCHNEIDER_DENSITY_ROWS: DensityRow[] = [
  {
    tier: 'large',
    resolutions: '1920 × 1080',
    grid: { zh: '3 列', en: '3 cols' },
    sidebar: { zh: '284 px · 图标 + 文字', en: '284 px · Icon + label' },
    status: { zh: '图标 + 文字', en: 'Icon + label' },
    control: '60 px',
  },
  {
    tier: 'medium-lg',
    resolutions: '1366 × 768 / 1280 × 800',
    grid: { zh: '3 列', en: '3 cols' },
    sidebar: {
      zh: '216 / 212 px · 图标 + 文字',
      en: '216 / 212 px · Icon + label',
    },
    status: { zh: '图标 + 文字', en: 'Icon + label' },
    control: '48 px',
  },
  {
    tier: 'medium',
    resolutions: '1024 × 600',
    grid: { zh: '2 列', en: '2 cols' },
    sidebar: { zh: '188 px · 图标 + 文字', en: '188 px · Icon + label' },
    status: { zh: '图标 + 文字', en: 'Icon + label' },
    control: '44 px',
  },
  {
    tier: 'small',
    resolutions: '800 × 480',
    grid: { zh: '2 列', en: '2 cols' },
    sidebar: { zh: '156 px · 图标 + 文字', en: '156 px · Icon + label' },
    status: { zh: '纯图标', en: 'Icon only' },
    control: '38 px',
    shift: true,
  },
  {
    tier: 'compact',
    resolutions: '480 × 272',
    grid: { zh: '2 列', en: '2 cols' },
    sidebar: { zh: '48 px · 纯图标', en: '48 px · Icon only' },
    status: { zh: '纯图标', en: 'Icon only' },
    control: '28 px',
    shift: true,
  },
];

function SchneiderDensityMatrix({ language }: { language: HomeLanguage }) {
  const zh = language === 'zh';

  // Exact 1:4 architectural scale (1920 px -> 480 px, 1080 px -> 270 px)
  const x0 = 48;
  const y0 = 40;
  const s = 0.25;

  const frames = [
    {
      label: '1920 × 1080',
      w: 1920 * s,
      h: 1080 * s,
      stroke: '#111111',
      strokeWidth: 1.25,
      fill: '#ffffff',
      dash: undefined,
    },
    {
      label: '1366 × 768',
      w: 1366 * s,
      h: 768 * s,
      stroke: '#8a8a88',
      strokeWidth: 1,
      fill: 'none',
      dash: undefined,
    },
    {
      label: '1280 × 800',
      w: 1280 * s,
      h: 800 * s,
      stroke: '#a8a8a5',
      strokeWidth: 1,
      fill: 'none',
      dash: '3 3',
    },
    {
      label: '1024 × 600',
      w: 1024 * s,
      h: 600 * s,
      stroke: '#5a5a58',
      strokeWidth: 1,
      fill: 'none',
      dash: undefined,
    },
    {
      label: '800 × 480',
      w: 800 * s,
      h: 480 * s,
      stroke: '#3a3a38',
      strokeWidth: 1,
      fill: 'none',
      dash: undefined,
    },
    {
      label: '480 × 272',
      w: 480 * s,
      h: 272 * s,
      stroke: '#111111',
      strokeWidth: 1.5,
      fill: '#f0f0ee',
      dash: undefined,
    },
  ];

  const xTicks = [0, 480, 800, 1024, 1366, 1920];
  const yTicks = [0, 272, 480, 600, 1080];
  const noteX = 574;
  const leaderEnd = 562;

  return (
    <div className="narrative-diagram">
      <div className="narrative-diagram__header">
        <span className="narrative-diagram__eyebrow">
          {zh
            ? '比例尺度与 5 级密度收敛架构'
            : 'PROPORTIONAL ENVELOPE & 5-TIER DENSITY ARCHITECTURE'}
        </span>
        <span className="narrative-diagram__unit">
          {zh ? '1:4 精确像素比例 · PX' : 'SCALE 1:4 · PIXELS'}
        </span>
      </div>

      {/* Upper zone: Proportional hardware screen envelope */}
      <div className="narrative-diagram__canvas">
        <svg
          viewBox="0 0 864 330"
          width="864"
          height="330"
          className="narrative-diagram__svg"
        >
          <title>
            {zh
              ? '六档工业屏物理分辨率比例图：1920×1080 至 480×272 与三级结构收敛节点'
              : 'Proportional envelope diagram of six industrial panel resolutions from 1920×1080 down to 480×272 and three structural convergence thresholds'}
          </title>
          {/* Top horizontal ruler ticks */}
          <line
            x1={x0}
            y1={24}
            x2={x0 + 480}
            y2={24}
            stroke="#c8c8c5"
            strokeWidth="1"
          />
          {xTicks.map((val) => {
            const tx = x0 + val * s;
            return (
              <g key={`x-${val}`}>
                <line
                  x1={tx}
                  y1={20}
                  x2={tx}
                  y2={28}
                  stroke="#999996"
                  strokeWidth="1"
                />
                <text
                  x={tx}
                  y={14}
                  textAnchor={
                    val === 0 ? 'start' : val === 1920 ? 'end' : 'middle'
                  }
                  className="narrative-diagram__tick"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Left vertical ruler ticks */}
          <line
            x1={36}
            y1={y0}
            x2={36}
            y2={y0 + 270}
            stroke="#c8c8c5"
            strokeWidth="1"
          />
          {yTicks.map((val) => {
            const ty = y0 + val * s;
            return (
              <g key={`y-${val}`}>
                <line
                  x1={32}
                  y1={ty}
                  x2={40}
                  y2={ty}
                  stroke="#999996"
                  strokeWidth="1"
                />
                <text
                  x={28}
                  y={ty + 3.5}
                  textAnchor="end"
                  className="narrative-diagram__tick"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Nested resolution rectangles */}
          {frames.map((frame) => (
            <rect
              key={frame.label}
              x={x0}
              y={y0}
              width={frame.w}
              height={frame.h}
              fill={frame.fill}
              stroke={frame.stroke}
              strokeWidth={frame.strokeWidth}
              strokeDasharray={frame.dash}
            />
          ))}

          {/* Diagonal proportion ray */}
          <line
            x1={x0}
            y1={y0}
            x2={x0 + 480}
            y2={y0 + 270}
            stroke="#d8d8d5"
            strokeWidth="1"
            strokeDasharray="2 4"
          />

          {/* In-frame dimension callouts with subtle white CAD halo */}
          <text
            x={x0 + 10}
            y={y0 + 22}
            className="narrative-diagram__inframe-strong"
          >
            480 × 272
          </text>
          <text
            x={x0 + 10}
            y={y0 + 36}
            className="narrative-diagram__inframe-sub"
          >
            compact
          </text>

          <text
            x={x0 + 200 - 8}
            y={y0 + 120 - 8}
            textAnchor="end"
            className="narrative-diagram__inframe narrative-diagram__halo"
          >
            800 × 480
          </text>
          <text
            x={x0 + 256 - 8}
            y={y0 + 150 - 8}
            textAnchor="end"
            className="narrative-diagram__inframe narrative-diagram__halo"
          >
            1024 × 600
          </text>
          <text
            x={x0 + 341.5 - 8}
            y={y0 + 192 - 8}
            textAnchor="end"
            className="narrative-diagram__inframe narrative-diagram__halo"
          >
            1366 × 768
          </text>
          <text
            x={x0 + 10}
            y={y0 + 200 + 14}
            className="narrative-diagram__inframe narrative-diagram__halo"
          >
            1280 × 800 (16:10)
          </text>
          <text
            x={x0 + 480 - 10}
            y={y0 + 270 - 10}
            textAnchor="end"
            className="narrative-diagram__inframe-strong narrative-diagram__halo"
          >
            1920 × 1080 · large
          </text>

          {/* Architectural leader lines to right-hand structural thresholds */}
          {/* Threshold 1: 480x272 compact */}
          <line
            x1={x0 + 120}
            y1={y0 + 34}
            x2={leaderEnd}
            y2={y0 + 34}
            stroke="#111111"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <circle cx={x0 + 120} cy={y0 + 34} r="2.5" fill="#111111" />
          <text x={noteX} y={y0 + 28} className="narrative-diagram__note-code">
            480 × 272 · COMPACT
          </text>
          <text x={noteX} y={y0 + 46} className="narrative-diagram__note-title">
            {zh
              ? '48 px 纯图标导航 + 单键日夜切换'
              : '48 px icon rail + single theme button'}
          </text>
          <text x={noteX} y={y0 + 63} className="narrative-diagram__note-desc">
            {zh
              ? '零位移悬浮滚动条保住触控区'
              : 'Overlay scrollbars preserve touch space'}
          </text>

          {/* Threshold 2: 1024x600 / 800x480 */}
          <line
            x1={x0 + 256}
            y1={y0 + 135}
            x2={leaderEnd}
            y2={y0 + 135}
            stroke="#5a5a58"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <circle cx={x0 + 256} cy={y0 + 135} r="2.5" fill="#5a5a58" />
          <text x={noteX} y={y0 + 129} className="narrative-diagram__note-code">
            1024 × 600 / 800 × 480
          </text>
          <text
            x={noteX}
            y={y0 + 147}
            className="narrative-diagram__note-title"
          >
            {zh
              ? '卡片收束为 2 列 · 状态条去文字'
              : '2-column grid · icon-only status strip'}
          </text>
          <text x={noteX} y={y0 + 164} className="narrative-diagram__note-desc">
            {zh
              ? '800 px 起仅留硬件图标避免顶栏挤压'
              : 'Drops text labels at 800 px and below'}
          </text>

          {/* Threshold 3: 1280..1920 */}
          <line
            x1={x0 + 480}
            y1={y0 + 236}
            x2={leaderEnd}
            y2={y0 + 236}
            stroke="#111111"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <circle cx={x0 + 480} cy={y0 + 236} r="2.5" fill="#111111" />
          <text x={noteX} y={y0 + 230} className="narrative-diagram__note-code">
            1280 × 800 — 1920 × 1080
          </text>
          <text
            x={noteX}
            y={y0 + 248}
            className="narrative-diagram__note-title"
          >
            {zh
              ? '3 列信息网格 · 语义 Token 联动'
              : '3-column grid driven by semantic tokens'}
          </text>
          <text x={noteX} y={y0 + 265} className="narrative-diagram__note-desc">
            {zh
              ? '顶栏、侧栏与按钮按屏类独立标定'
              : 'Topbar, rail & control height per screen'}
          </text>
        </svg>
      </div>

      {/* Lower zone: Responsive 5-tier density specification matrix */}
      <div className="narrative-diagram__matrix-wrap">
        <table className="narrative-diagram__matrix">
          <thead>
            <tr>
              <th>{zh ? '密度档位' : 'Density'}</th>
              <th>{zh ? '物理分辨率' : 'Resolutions'}</th>
              <th>{zh ? '卡片网格' : 'Grid'}</th>
              <th>{zh ? '侧边导航' : 'Sidebar'}</th>
              <th>{zh ? '硬件状态条' : 'Status Strip'}</th>
              <th>{zh ? '主控件高' : 'Control H'}</th>
            </tr>
          </thead>
          <tbody>
            {SCHNEIDER_DENSITY_ROWS.map((row) => (
              <tr key={row.tier} className={row.shift ? 'is-shift' : undefined}>
                <td className="is-mono">{row.tier}</td>
                <td className="is-mono">{row.resolutions}</td>
                <td>{row.grid[language]}</td>
                <td>{row.sidebar[language]}</td>
                <td>{row.status[language]}</td>
                <td className="is-mono">{row.control}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProjectDiagram({
  id,
  language,
}: {
  id: ShowcaseDiagramId;
  language: HomeLanguage;
}) {
  switch (id) {
    case 'schneider-density-matrix':
      return <SchneiderDensityMatrix language={language} />;
  }
}
