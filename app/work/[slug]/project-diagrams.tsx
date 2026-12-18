'use client';

import type { HomeLanguage } from '@/lib/home-copy';
import type { ShowcaseDiagramId } from '@/lib/writing';

type DensityRow = {
  tier: string;
  resolutions: string;
  naiveBtn: string;
  actualBtn: string;
  actualFont: string;
  structure: Record<HomeLanguage, string>;
  shift?: boolean;
};

const SCHNEIDER_DENSITY_ROWS: DensityRow[] = [
  {
    tier: 'large',
    resolutions: '1920 × 1080',
    naiveBtn: '60 px (1.00×)',
    actualBtn: '60 px',
    actualFont: '21 px',
    structure: {
      zh: '3 列 · 284 px 侧栏 · 文字状态条',
      en: '3 cols · 284 px rail · Labeled status',
    },
  },
  {
    tier: 'medium-lg',
    resolutions: '1366×768 / 1280×800',
    naiveBtn: '43 / 40 px',
    actualBtn: '48 px',
    actualFont: '17 px',
    structure: {
      zh: '3 列 · 216 / 212 px 侧栏 · 文字状态条',
      en: '3 cols · 216 / 212 px rail · Labeled status',
    },
  },
  {
    tier: 'medium',
    resolutions: '1024 × 600',
    naiveBtn: '32 px',
    actualBtn: '44 px',
    actualFont: '15.5 px',
    structure: {
      zh: '2 列收敛 · 188 px 侧栏 · 文字状态条',
      en: '2-col shift · 188 px rail · Labeled status',
    },
    shift: true,
  },
  {
    tier: 'small',
    resolutions: '800 × 480',
    naiveBtn: '25 px',
    actualBtn: '38 px',
    actualFont: '14 px',
    structure: {
      zh: '2 列 · 156 px 侧栏 · 状态条去文字',
      en: '2 cols · 156 px rail · Icon-only status',
    },
    shift: true,
  },
  {
    tier: 'compact',
    resolutions: '480 × 272',
    naiveBtn: '15 px ✕',
    actualBtn: '28 px',
    actualFont: '11 px',
    structure: {
      zh: '2 列 · 48 px 纯图标轨 · 单键日夜',
      en: '2 cols · 48 px icon rail · Single theme key',
    },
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
            ? '边界包络与非线性收敛推演 · 15.88× 像素面积跨度'
            : 'SCALE ENVELOPE & NONLINEAR CONVERGENCE · 15.88× AREA SPAN'}
        </span>
        <span className="narrative-diagram__unit">
          {zh ? '1:4 精确像素比例 · PX' : 'SCALE 1:4 · PIXELS'}
        </span>
      </div>

      {/* Upper zone: Proportional hardware screen envelope + counterexample proof */}
      <div className="narrative-diagram__canvas">
        <svg
          viewBox="0 0 864 330"
          width="864"
          height="330"
          className="narrative-diagram__svg"
        >
          <title>
            {zh
              ? '六档工业屏物理分辨率 1:4 比例叠加图：标示等比缩放失效反例与三级结构减法临界点'
              : '1:4 proportional overlay of six industrial panel resolutions proving naive scaling failure at 480×272 and three structural subtraction thresholds'}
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
            6.3% area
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
            1920 × 1080 · 100%
          </text>

          {/* Architectural leader lines to right-hand derivation thresholds */}
          {/* Threshold 1: 480x272 counterexample & hard floor */}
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
          <text x={noteX} y={y0 + 26} className="narrative-diagram__note-code">
            {zh ? '反例边界 · 480 × 272' : 'BOUNDARY · 480 × 272'}
          </text>
          <text x={noteX} y={y0 + 45} className="narrative-diagram__note-title">
            {zh
              ? '等比缩至 15 px 失效 → 锁定 28 px 保底'
              : '0.25× fails at 15 px → floor locked at 28 px'}
          </text>
          <text x={noteX} y={y0 + 62} className="narrative-diagram__note-desc">
            {zh
              ? '代价：侧栏去文案（48 px 仅占 10% 宽）'
              : 'Trade-off: 48 px icon rail frees 90% width'}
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
          <text x={noteX} y={y0 + 127} className="narrative-diagram__note-code">
            {zh ? '收敛临界 · 1024 / 800 PX' : 'THRESHOLDS · 1024 / 800 PX'}
          </text>
          <text
            x={noteX}
            y={y0 + 146}
            className="narrative-diagram__note-title"
          >
            {zh
              ? '1024 收 2 列 · 800 剥离状态文字'
              : '2 cols at 1024 · icon-only status at 800'}
          </text>
          <text x={noteX} y={y0 + 163} className="narrative-diagram__note-desc">
            {zh
              ? '优先保住卡片可读性与触控热区，舍弃冗余词'
              : 'Preserves card legibility by dropping labels'}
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
          <text x={noteX} y={y0 + 228} className="narrative-diagram__note-code">
            {zh ? '基准空间 · 1280 — 1920 PX' : 'BASELINE · 1280 — 1920 PX'}
          </text>
          <text
            x={noteX}
            y={y0 + 247}
            className="narrative-diagram__note-title"
          >
            {zh
              ? '不变量锁定：三大主域 + 顶栏直达'
              : 'Invariant: 3 domains + direct status bar'}
          </text>
          <text x={noteX} y={y0 + 264} className="narrative-diagram__note-desc">
            {zh
              ? '60 / 48 px 触控控件与 3 列扫描效率'
              : '60 / 48 px controls with 3-column scan grid'}
          </text>
        </svg>
      </div>

      {/* Lower zone: Quantitative comparison — Naive linear scale vs Semantic density */}
      <div className="narrative-diagram__matrix-wrap">
        <table className="narrative-diagram__matrix">
          <thead>
            <tr>
              <th>{zh ? '密度档位' : 'Tier'}</th>
              <th>{zh ? '物理分辨率' : 'Panel'}</th>
              <th>{zh ? '线性等比参考' : 'Naive Linear'}</th>
              <th>{zh ? '实定控件高' : 'Control H'}</th>
              <th>{zh ? '正文字号' : 'Body Type'}</th>
              <th>{zh ? '结构减法与形态' : 'Structural State'}</th>
            </tr>
          </thead>
          <tbody>
            {SCHNEIDER_DENSITY_ROWS.map((row) => (
              <tr key={row.tier} className={row.shift ? 'is-shift' : undefined}>
                <td className="is-mono">{row.tier}</td>
                <td className="is-mono">{row.resolutions}</td>
                <td className="is-mono is-muted">{row.naiveBtn}</td>
                <td className="is-mono is-strong">{row.actualBtn}</td>
                <td className="is-mono">{row.actualFont}</td>
                <td>{row.structure[language]}</td>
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
