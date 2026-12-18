'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { RadialDial, type RadialDialItem } from '@/components/ui/radial-dial';
import type { HomeLanguage } from '@/lib/home-copy';
import './schneider-specimens.css';

/* =====================================================================
   Shared Schneider 6-Panel / 5-Tier Ground Truth Data
   ===================================================================== */
type PanelSpec = {
  id: string;
  label: string;
  width: number;
  height: number;
  areaPct: string;
  tier: string;
  naiveBtnPx: number;
  actualBtnPx: number;
  naiveFontPx: number;
  actualFontPx: number;
  relWidthPct: number;
  image: string;
  dialSub: Record<HomeLanguage, string>;
  headline: Record<HomeLanguage, string>;
  locked: Record<HomeLanguage, string>;
  dropped: Record<HomeLanguage, string>;
  detail: Record<HomeLanguage, string>;
  isCut?: boolean;
};

const SCHNEIDER_PANELS: readonly PanelSpec[] = [
  {
    id: '1920x1080',
    label: '1920 × 1080',
    width: 1920,
    height: 1080,
    areaPct: '100%',
    tier: 'large',
    naiveBtnPx: 60,
    actualBtnPx: 60,
    naiveFontPx: 21,
    actualFontPx: 21,
    relWidthPct: 100,
    image: '/media/schneider-electric/plate-1920x1080-light.png',
    dialSub: { zh: '100% · 基准', en: '100% · Baseline' },
    headline: {
      zh: '基准空间：三列卡片、完整标签与宽裕触控',
      en: 'Baseline canvas: three columns, full labels, generous targets',
    },
    locked: {
      zh: '三大主域侧栏 · 顶栏四态 · 红色故障第一权重',
      en: '3-domain rail · 4 top statuses · red alert priority',
    },
    dropped: {
      zh: '无舍弃（全信息展开）',
      en: 'Nothing cut (full detail)',
    },
    detail: {
      zh: '21 寸中控台拥有最充裕的横向空间：284 px 侧栏展示完整文字导航，顶栏四组硬件状态全部带英文标签，工作区以 3 列卡片铺开，操作者一瞥就能扫描全机状态。',
      en: 'The 21-inch console has room to spare: a 284 px labeled sidebar, text-tagged hardware status chips in the header, and a 3-column card grid built for single-glance scanning.',
    },
  },
  {
    id: '1366x768',
    label: '1366 × 768',
    width: 1366,
    height: 768,
    areaPct: '50.6%',
    tier: 'medium-lg',
    naiveBtnPx: 43,
    actualBtnPx: 48,
    naiveFontPx: 14.9,
    actualFontPx: 17,
    relWidthPct: 78,
    image: '/media/schneider-electric/plate-1366x768-light.png',
    dialSub: { zh: '50.6% · 密度收紧', en: '50.6% · Tightened' },
    headline: {
      zh: '面积减半，先收密度、不动结构',
      en: 'Half the pixels—tighten density, keep the structure intact',
    },
    locked: {
      zh: '3 列网格 · 文字侧栏（216 px）· 文字状态条',
      en: '3-col grid · labeled rail (216 px) · text status chips',
    },
    dropped: {
      zh: '只收紧内边距与控件高度（60 → 48 px）',
      en: 'Padding and control height tightened (60 → 48 px)',
    },
    detail: {
      zh: '像素面积一下子掉了一半，但宽度依然撑得住 3 列卡片。此时不做结构裁剪，仅把控件收紧到 48 px、字号收至 17 px，比线性等比高出 5 px，留足戴手套容错。',
      en: 'Pixel area drops by half, yet width still supports three columns. Rather than cutting structure, density steps down to 48 px controls and 17 px type—5 px taller than naive scaling.',
    },
  },
  {
    id: '1280x800',
    label: '1280 × 800',
    width: 1280,
    height: 800,
    areaPct: '49.4%',
    tier: 'medium-lg',
    naiveBtnPx: 40,
    actualBtnPx: 48,
    naiveFontPx: 14,
    actualFontPx: 17,
    relWidthPct: 74,
    image: '/media/schneider-electric/plate-1280x800-light.png',
    dialSub: { zh: '49.4% · 16:10', en: '49.4% · 16:10' },
    headline: {
      zh: '16:10 比例变化：共用同一档密度，纵向呼吸更松',
      en: '16:10 aspect shift: same density tier, extra vertical room',
    },
    locked: {
      zh: '与 1366 共享 medium-lg 档位（48 px / 17 px）',
      en: 'Shares medium-lg tier with 1366 (48 px / 17 px)',
    },
    dropped: {
      zh: '不再为单一分辨率另建特例档位',
      en: 'No bespoke tier needed for one aspect ratio',
    },
    detail: {
      zh: '这也是 6 种屏幕收敛为 5 档密度的原因：1280 × 800 虽比 1366 略窄但纵向多出 32 px，复用同一套 token 即可稳住 3 列布局，避免维护维度爆炸。',
      en: 'This is why six panels converge into five tiers: 1280 × 800 is slightly narrower than 1366 yet taller by 32 px, so sharing one density tier avoids unnecessary token sprawl.',
    },
  },
  {
    id: '1024x600',
    label: '1024 × 600',
    width: 1024,
    height: 600,
    areaPct: '29.6%',
    tier: 'medium',
    naiveBtnPx: 32,
    actualBtnPx: 44,
    naiveFontPx: 11.2,
    actualFontPx: 15.5,
    relWidthPct: 64,
    image: '/media/schneider-electric/plate-1024x600-light.png',
    dialSub: { zh: '29.6% · 第 1 次舍弃', en: '29.6% · Cut 01' },
    headline: {
      zh: '第 1 次舍弃：三列收成两列，绝不截断卡片文字',
      en: 'Cut 01: three columns fold into two—zero truncated labels',
    },
    locked: {
      zh: '完整英文标签 · 188 px 侧栏 · 44 px 触控高',
      en: 'Full card labels · 188 px rail · 44 px targets',
    },
    dropped: {
      zh: '舍弃第 3 列并行密度（3 列 → 2 列）',
      en: 'Third column removed (3 cols → 2 cols)',
    },
    detail: {
      zh: '屏幕面积只剩三成。硬塞 3 列会让英文状态摘要折行或出现省略号，工业现场绝不能靠猜。果断收成 2 列，换来每张卡片的 IP、自检和断连信息完整可读。',
      en: 'Only 30% of pixel area remains. Forcing three columns would wrap or truncate status copy—unacceptable on the floor. Folding to two columns keeps every IP and fault string intact.',
    },
    isCut: true,
  },
  {
    id: '800x480',
    label: '800 × 480',
    width: 800,
    height: 480,
    areaPct: '18.5%',
    tier: 'small',
    naiveBtnPx: 25,
    actualBtnPx: 38,
    naiveFontPx: 8.8,
    actualFontPx: 14,
    relWidthPct: 54,
    image: '/media/schneider-electric/plate-800x480-light.png',
    dialSub: { zh: '18.5% · 第 2 次舍弃', en: '18.5% · Cut 02' },
    headline: {
      zh: '第 2 次舍弃：顶栏先去掉文字，保住侧栏和主区',
      en: 'Cut 02: top status drops words first to keep header calm',
    },
    locked: {
      zh: '156 px 文字侧栏 · 38 px 控件 · 4 个硬件状态入口',
      en: '156 px labeled rail · 38 px targets · all 4 status icons',
    },
    dropped: {
      zh: '顶栏 ETH / Wi-Fi / 4G / VPN 剥离文字，只留图标',
      en: 'Header chips drop text labels, keeping 4 icons',
    },
    detail: {
      zh: '到 800 px 宽，侧栏已逼近屏宽 20%。如果顶栏继续带着文字胶囊，时钟和状态条会挤成一团。于是让辅助性的顶栏文字先退场，图标加颜色依然一眼可辨。',
      en: 'At 800 px wide, the sidebar nears 20% of width. Keeping text chips in the header crowds the clock. Dropping header words first preserves readability without moving any icon.',
    },
    isCut: true,
  },
  {
    id: '480x272',
    label: '480 × 272',
    width: 480,
    height: 272,
    areaPct: '6.3%',
    tier: 'compact',
    naiveBtnPx: 15,
    actualBtnPx: 28,
    naiveFontPx: 5.25,
    actualFontPx: 11,
    relWidthPct: 44,
    image: '/media/schneider-electric/plate-480x272-light.png',
    dialSub: { zh: '6.3% · 第 3 次舍弃', en: '6.3% · Cut 03' },
    headline: {
      zh: '第 3 次舍弃：侧栏收成 48 px 纯图标轨，90% 留给工作区',
      en: 'Cut 03: 48 px icon rail frees 90% of the screen for work',
    },
    locked: {
      zh: '28 px 物理底线 · 三大主域原位 · 8 张卡片零缺失',
      en: '28 px touch floor · 3 domains locked · zero missing cards',
    },
    dropped: {
      zh: '侧栏去文字 · 日夜双滑块合并为单键 · 滚动条改为悬浮',
      en: 'Rail labels cut · single theme key · floating scrollbar',
    },
    detail: {
      zh: '在 4.3 寸机柜门小屏上，像素比大屏少了 94%。带文字的侧栏会吃掉四分之一屏幕，必须退成 48 px 纯图标轨（占 10% 宽）；其余全部让给工作区，入口位置与大屏完全一致。',
      en: 'On a 4.3-inch cabinet panel, 94% of pixels are gone. A labeled rail would devour a quarter of the width, so it collapses into a 48 px icon strip (10% width)—leaving 90% for the exact same entry grid.',
    },
    isCut: true,
  },
];

/* =====================================================================
   Specimen 01 — 15 px Collapse vs 28 px Physical Floor Comparator
   ===================================================================== */
export function SchneiderScaleFloorSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  // Open on the sharpest counterexample boundary (480 × 272) so the contrast hits immediately.
  const [selectedIdx, setSelectedIdx] = useState(5);
  const current = SCHNEIDER_PANELS[selectedIdx];
  const naiveFails = current.naiveBtnPx < 28;

  // 1:4 proportional SVG envelope (1920 -> 480, 1080 -> 270)
  const s = 0.22;
  const x0 = 40;
  const y0 = 32;

  return (
    <div className="sp-floor">
      {/* Top 6-panel tactile selector strip */}
      <div
        className="sp-floor__tabs"
        role="tablist"
        aria-label={
          zh ? '选择工业屏分辨率' : 'Select industrial panel resolution'
        }
      >
        {SCHNEIDER_PANELS.map((panel, index) => {
          const active = index === selectedIdx;
          return (
            <button
              key={panel.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`sp-floor__tab ${active ? 'is-active' : ''}`}
              onClick={() => setSelectedIdx(index)}
            >
              <span className="sp-floor__tab-res">{panel.label}</span>
              <span className="sp-floor__tab-area">{panel.areaPct}</span>
            </button>
          );
        })}
      </div>

      {/* Main split: Left proportional envelope | Right 1:1 true pixel button height comparator */}
      <div className="sp-floor__grid">
        <div className="sp-floor__envelope">
          <div className="sp-floor__subhead">
            <span>
              {zh
                ? '物理分辨率嵌套 · 1:4.5 比例'
                : 'PANEL ENVELOPE · 1:4.5 SCALE'}
            </span>
            <span className="sp-mono">
              {current.label} · {current.areaPct}
            </span>
          </div>
          <svg
            viewBox="0 0 490 296"
            width="490"
            height="296"
            className="sp-floor__svg"
          >
            <title>
              {zh
                ? '六种工业屏物理分辨率等比嵌套图'
                : 'Proportional overlay of six industrial panel resolutions'}
            </title>

            {/* Horizontal & vertical hairline rulers */}
            <line
              x1={x0}
              y1={18}
              x2={x0 + 1920 * s}
              y2={18}
              stroke="#d5d5d2"
              strokeWidth="1"
            />
            <line
              x1={26}
              y1={y0}
              x2={26}
              y2={y0 + 1080 * s}
              stroke="#d5d5d2"
              strokeWidth="1"
            />
            <text x={x0} y={12} className="sp-floor__tick">
              0
            </text>
            <text
              x={x0 + current.width * s}
              y={12}
              textAnchor={current.width === 1920 ? 'end' : 'middle'}
              className="sp-floor__tick is-accent"
            >
              {current.width}
            </text>
            {current.width !== 1920 ? (
              <text
                x={x0 + 1920 * s}
                y={12}
                textAnchor="end"
                className="sp-floor__tick"
              >
                1920
              </text>
            ) : null}

            <text
              x={21}
              y={y0 + current.height * s + 3}
              textAnchor="end"
              className="sp-floor__tick is-accent"
            >
              {current.height}
            </text>

            {/* Diagonal aspect ray */}
            <line
              x1={x0}
              y1={y0}
              x2={x0 + 1920 * s}
              y2={y0 + 1080 * s}
              stroke="#e5e5e2"
              strokeWidth="1"
              strokeDasharray="2 4"
            />

            {/* Nested screen rectangles (clickable directly) */}
            {SCHNEIDER_PANELS.map((panel, index) => {
              const isSelected = index === selectedIdx;
              return (
                <rect
                  key={panel.id}
                  x={x0}
                  y={y0}
                  width={panel.width * s}
                  height={panel.height * s}
                  fill={isSelected ? 'rgba(255, 103, 13, 0.08)' : '#ffffff'}
                  fillOpacity={isSelected ? 1 : index === 0 ? 1 : 0}
                  stroke={isSelected ? '#ff670d' : '#c6c6c2'}
                  strokeWidth={isSelected ? 1.75 : 1}
                  strokeDasharray={
                    panel.id === '1280x800' && !isSelected ? '3 3' : undefined
                  }
                  className="sp-floor__rect"
                  onClick={() => setSelectedIdx(index)}
                />
              );
            })}

            {/* Active corner dot */}
            <circle
              cx={x0 + current.width * s}
              cy={y0 + current.height * s}
              r="3.2"
              fill="#ff670d"
            />
          </svg>
        </div>

        {/* 1:1 True CSS Pixel Height Comparator */}
        <div className="sp-floor__compare">
          <div className="sp-floor__subhead">
            <span>
              {zh ? '1:1 真实像素高度对照' : '1:1 ACTUAL CSS PIXEL HEIGHT'}
            </span>
            <span className="sp-mono">
              {zh ? '下限 ≥ 28 px' : 'FLOOR ≥ 28 PX'}
            </span>
          </div>

          <div className="sp-floor__stage-pair">
            {/* Naive proportional scaling card */}
            <div className={`sp-floor__sample ${naiveFails ? 'is-fail' : ''}`}>
              <div className="sp-floor__sample-head">
                <span className="sp-floor__sample-tag">
                  {zh ? '等比缩放（死路）' : 'Naive Linear'}
                </span>
                <span className="sp-floor__sample-num">
                  {current.naiveBtnPx} px
                </span>
              </div>

              <div className="sp-floor__btn-well">
                <div
                  className="sp-floor__mock-btn is-naive"
                  style={{
                    height: `${current.naiveBtnPx}px`,
                    fontSize: `${Math.max(5.25, current.naiveFontPx)}px`,
                  }}
                >
                  To Run Mode
                </div>
                <span className="sp-floor__caliper" aria-hidden="true">
                  {current.naiveBtnPx}px
                </span>
              </div>

              <p className="sp-floor__verdict">
                {naiveFails
                  ? zh
                    ? `缩至 ${current.naiveBtnPx} px · 戴手套误触，字号 ${current.naiveFontPx} px 无法辨认`
                    : `Shrinks to ${current.naiveBtnPx} px—unusable with gloves, ${current.naiveFontPx} px type unreadable`
                  : zh
                    ? `大屏尚可（正文 ${current.naiveFontPx} px），继续缩小将线性崩塌`
                    : `Viable here (${current.naiveFontPx} px text), collapses linearly below 1024`}
              </p>
            </div>

            {/* Semantic density tier card */}
            <div className="sp-floor__sample is-pass">
              <div className="sp-floor__sample-head">
                <span className="sp-floor__sample-tag">
                  {zh ? `密度档 · ${current.tier}` : `Tier · ${current.tier}`}
                </span>
                <span className="sp-floor__sample-num is-accent">
                  {current.actualBtnPx} px
                </span>
              </div>

              <div className="sp-floor__btn-well">
                <div
                  className="sp-floor__mock-btn is-actual"
                  style={{
                    height: `${current.actualBtnPx}px`,
                    fontSize: `${current.actualFontPx}px`,
                  }}
                >
                  To Run Mode
                </div>
                <span
                  className="sp-floor__caliper is-accent"
                  aria-hidden="true"
                >
                  {current.actualBtnPx}px
                </span>
              </div>

              <p className="sp-floor__verdict">
                {current.id === '480x272'
                  ? zh
                    ? `比等比高出 87% · 守住 28 px 控件与 11 px 清晰下限`
                    : `87% taller than linear—holds 28 px control & 11 px type floor`
                  : zh
                    ? `正文 ${current.actualFontPx} px · 按视距与触控收紧，绝不跌破下限`
                    : `${current.actualFontPx} px type—tightens by distance while holding the touch floor`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet bottom telemetry bar */}
      <div className="sp-floor__footer">
        <span className="sp-signature">PHYSICAL FLOOR SPECIMEN</span>
        <span className="sp-mono">
          {zh
            ? `档位 ${current.tier} · 控件 ${current.actualBtnPx} px · 正文 ${current.actualFontPx} px`
            : `TIER ${current.tier.toUpperCase()} · CONTROL ${current.actualBtnPx} PX · BODY ${current.actualFontPx} PX`}
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   Principles 2×2 Grid — Devouring Details Monochrome + Braun Orange Cards
   ===================================================================== */
export function SchneiderPrinciplesSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const cards = [
    {
      code: '01 · PHYSICAL FLOOR',
      title: zh
        ? '控件停在 28 px，手指不会变细'
        : 'Controls stop at 28 px—fingers do not shrink',
      svg: (
        <svg viewBox="0 0 240 130" width="240" height="130" aria-hidden="true">
          {/* Touch fingertip envelope */}
          <circle
            cx="120"
            cy="65"
            r="34"
            fill="none"
            stroke="#171717"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          {/* Caliper floor rails */}
          <line
            x1="44"
            y1="49"
            x2="196"
            y2="49"
            stroke="#171717"
            strokeWidth="1"
          />
          <line
            x1="44"
            y1="81"
            x2="196"
            y2="81"
            stroke="#171717"
            strokeWidth="1"
          />
          {/* Locked minimum hit target in Braun orange */}
          <rect x="86" y="49" width="68" height="32" rx="4" fill="#ff670d" />
          <line
            x1="56"
            y1="49"
            x2="56"
            y2="81"
            stroke="#171717"
            strokeWidth="1.2"
          />
          <circle cx="56" cy="49" r="2.2" fill="#171717" />
          <circle cx="56" cy="81" r="2.2" fill="#171717" />
        </svg>
      ),
    },
    {
      code: '02 · SPATIAL INVARIANT',
      title: zh
        ? '6 块屏缩放，三大主域坐标永不挪位'
        : 'Across 6 screens, the 3 domain coordinates never move',
      svg: (
        <svg viewBox="0 0 240 130" width="240" height="130" aria-hidden="true">
          {/* Outer nested frames */}
          <rect
            x="52"
            y="24"
            width="136"
            height="82"
            fill="none"
            stroke="#171717"
            strokeWidth="1.2"
          />
          <rect
            x="52"
            y="24"
            width="96"
            height="58"
            fill="none"
            stroke="#171717"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <rect
            x="52"
            y="24"
            width="60"
            height="38"
            fill="none"
            stroke="#171717"
            strokeWidth="1.1"
          />
          {/* Locked left rail & top bar coordinate */}
          <rect
            x="52"
            y="24"
            width="14"
            height="82"
            fill="#ff670d"
            fillOpacity="0.18"
            stroke="#ff670d"
            strokeWidth="1.4"
          />
          <line
            x1="66"
            y1="36"
            x2="188"
            y2="36"
            stroke="#ff670d"
            strokeWidth="1.4"
          />
          <circle cx="59" cy="46" r="2.5" fill="#ff670d" />
          <circle cx="59" cy="58" r="2.5" fill="#171717" />
          <circle cx="59" cy="70" r="2.5" fill="#171717" />
        </svg>
      ),
    },
    {
      code: '03 · POLARITY SWAP',
      title: zh
        ? '日夜对调品牌绿，只为把第一焦点留给红警'
        : 'Swap green day/night so red fault alerts always win',
      svg: (
        <svg viewBox="0 0 240 130" width="240" height="130" aria-hidden="true">
          {/* Left light panel vs Right dark panel */}
          <rect
            x="46"
            y="30"
            width="66"
            height="70"
            rx="4"
            fill="#ffffff"
            stroke="#171717"
            strokeWidth="1.2"
          />
          <rect
            x="128"
            y="30"
            width="66"
            height="70"
            rx="4"
            fill="#171717"
            stroke="#171717"
            strokeWidth="1.2"
          />
          {/* Inverted horizontal bars */}
          <rect
            x="56"
            y="42"
            width="46"
            height="8"
            rx="1.5"
            fill="#171717"
            fillOpacity="0.16"
          />
          <rect
            x="138"
            y="42"
            width="46"
            height="8"
            rx="1.5"
            fill="#ffffff"
            fillOpacity="0.22"
          />
          {/* Swap arrows */}
          <path
            d="M115 58 L125 58 M125 72 L115 72"
            stroke="#171717"
            strokeWidth="1.2"
          />
          {/* Alert dot stays highest priority on both sides */}
          <circle cx="94" cy="80" r="7" fill="#ff670d" />
          <circle cx="176" cy="80" r="7" fill="#ff670d" />
        </svg>
      ),
    },
    {
      code: '04 · HARD GUARDRAILS',
      title: zh
        ? '不靠工程师小心，用物理闸门挡住最贵的错'
        : 'Block costly mistakes at the boundary, not by memory',
      svg: (
        <svg viewBox="0 0 240 130" width="240" height="130" aria-hidden="true">
          {/* Input stream approaching guardrail */}
          <line
            x1="46"
            y1="65"
            x2="132"
            y2="65"
            stroke="#171717"
            strokeWidth="1.4"
          />
          <circle cx="64" cy="65" r="3" fill="#171717" />
          <circle cx="92" cy="65" r="3" fill="#171717" />
          <circle cx="120" cy="65" r="4" fill="#ff670d" />
          {/* Hard vertical stop gate */}
          <line
            x1="136"
            y1="30"
            x2="136"
            y2="100"
            stroke="#ff670d"
            strokeWidth="2.4"
          />
          {/* Blocked / deflected trajectory */}
          <path
            d="M136 65 L164 40"
            stroke="#171717"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />
          <path
            d="M136 65 L188 65"
            stroke="#171717"
            strokeWidth="1"
            strokeOpacity="0.2"
            strokeDasharray="2 4"
          />
          <rect
            x="156"
            y="74"
            width="38"
            height="20"
            rx="3"
            fill="none"
            stroke="#171717"
            strokeWidth="1.1"
          />
          <text
            x="175"
            y="88"
            textAnchor="middle"
            fill="#171717"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
          >
            0–255
          </text>
        </svg>
      ),
    },
  ];

  return (
    <div className="sp-principles">
      {cards.map((card) => (
        <article key={card.code} className="sp-principles__card">
          <div className="sp-principles__graphic">{card.svg}</div>
          <div className="sp-principles__meta">
            <span className="sp-principles__code">{card.code}</span>
            <p className="sp-principles__title">{card.title}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

/* =====================================================================
   Specimen 02 — Radial Scale Timeline (6-Panel Structural Subtraction)
   ===================================================================== */
export function SchneiderRadialScaleSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [activeIdx, setActiveIdx] = useState(0);
  const [inspectFull, setInspectFull] = useState(false);

  const dialItems: RadialDialItem[] = SCHNEIDER_PANELS.map((panel) => ({
    id: panel.id,
    title: panel.label,
    subtitle: panel.dialSub[language],
  }));

  const current = SCHNEIDER_PANELS[activeIdx];

  return (
    <RadialDial
      items={dialItems}
      activeIndex={activeIdx}
      onChange={setActiveIdx}
      specimenLabel="SCALE TIMELINE"
      ariaLabel={zh ? '六档分辨率弧形刻度盘' : 'Six-resolution radial dial'}
      prevLabel={zh ? '上一档更大屏幕' : 'Previous larger panel'}
      nextLabel={zh ? '下一档更小屏幕' : 'Next smaller panel'}
    >
      <div className="sp-radial-body">
        {/* Relative scale frame vs 100% inspect toggle */}
        <div className="sp-radial__toolbar">
          <span className="sp-radial__drag-hint">
            {zh
              ? '拖动弧形刻度或点选分辨率，观察结构如何收敛'
              : 'Drag the arc or click any panel to inspect convergence'}
          </span>
          <fieldset
            className="sp-segmented"
            aria-label={zh ? '视图比例切换' : 'Scale mode'}
          >
            <button
              type="button"
              className={`sp-segmented__btn ${!inspectFull ? 'is-active' : ''}`}
              aria-pressed={!inspectFull}
              onClick={() => setInspectFull(false)}
            >
              {zh ? '相对尺度' : 'Relative scale'}
            </button>
            <button
              type="button"
              className={`sp-segmented__btn ${inspectFull ? 'is-active' : ''}`}
              aria-pressed={inspectFull}
              onClick={() => setInspectFull(true)}
            >
              {zh ? '放大检视' : 'Inspect 100%'}
            </button>
          </fieldset>
        </div>

        {/* Visual screen stage with dashed 1920×1080 ghost envelope behind */}
        <div className="sp-radial__viewport">
          {!inspectFull && current.id !== '1920x1080' ? (
            <div className="sp-radial__ghost" aria-hidden="true">
              <span>1920 × 1080 · 100%</span>
            </div>
          ) : null}

          <div
            className="sp-radial__bezel"
            style={{
              width: inspectFull ? '100%' : `${current.relWidthPct}%`,
            }}
          >
            <Image
              key={current.image}
              src={current.image}
              alt={`Schneider Electric HMI at ${current.label}`}
              width={current.width}
              height={current.height}
              sizes="(max-width: 960px) 100vw, 820px"
              className="sp-radial__img"
              unoptimized
            />
          </div>
        </div>

        {/* Editorial notes directly beneath the screen (Devouring Details style) */}
        <div className="sp-radial__notes">
          <h3 className="sp-radial__headline">{current.headline[language]}</h3>

          <div className="sp-radial__ledger">
            <div className="sp-radial__ledger-item">
              <span className="sp-radial__ledger-key">
                {zh ? '锁死不动' : 'LOCKED'}
              </span>
              <span className="sp-radial__ledger-val">
                {current.locked[language]}
              </span>
            </div>
            <div className="sp-radial__ledger-item">
              <span className="sp-radial__ledger-key is-accent">
                {zh ? '本档舍弃' : 'LET GO'}
              </span>
              <span className="sp-radial__ledger-val">
                {current.dropped[language]}
              </span>
            </div>
          </div>

          <p className="sp-radial__detail">{current.detail[language]}</p>
        </div>
      </div>
    </RadialDial>
  );
}

/* =====================================================================
   Specimen 03 — Day / Night Green Polarity Inversion Interactive Plate
   ===================================================================== */
export function SchneiderLightPolaritySpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const isDark = mode === 'dark';

  return (
    <div className="sp-light">
      <div className="sp-light__bar">
        <div className="sp-light__context">
          <span className="sp-mono">
            {isDark
              ? zh
                ? '夜班暗室 · 低眩光深色主题'
                : 'NIGHT SHIFT · LOW-GLARE DARK'
              : zh
                ? '白班强光 · 高对比浅色主题'
                : 'DAY SHIFT · HIGH-CONTRAST LIGHT'}
          </span>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          className={`sp-theme-toggle ${isDark ? 'is-dark' : ''}`}
          onClick={() =>
            setMode((prev) => (prev === 'light' ? 'dark' : 'light'))
          }
        >
          <span className="sp-theme-toggle__opt">
            <Sun size={13} strokeWidth={1.7} aria-hidden="true" />
            <span>{zh ? '白班' : 'Day'}</span>
          </span>
          <span className="sp-theme-toggle__opt">
            <Moon size={13} strokeWidth={1.7} aria-hidden="true" />
            <span>{zh ? '夜班' : 'Night'}</span>
          </span>
          <span className="sp-theme-toggle__thumb" aria-hidden="true" />
        </button>
      </div>

      {/* Live interactive cross-fade bezel */}
      <div className={`sp-light__bezel ${isDark ? 'is-dark' : ''}`}>
        <Image
          src="/media/schneider-electric/plate-1920x1080-light.png"
          alt="Schneider Electric HMI in high-contrast light mode"
          width={1920}
          height={1080}
          sizes="(max-width: 960px) 100vw, 820px"
          className={`sp-light__img ${!isDark ? 'is-visible' : ''}`}
          unoptimized
        />
        <Image
          src="/media/schneider-electric/plate-1920x1080-dark.png"
          alt="Schneider Electric HMI in low-glare dark mode"
          width={1920}
          height={1080}
          sizes="(max-width: 960px) 100vw, 820px"
          className={`sp-light__img sp-light__img--overlay ${isDark ? 'is-visible' : ''}`}
          unoptimized
        />
      </div>

      {/* Color polarity inversion strip proving how red alert always wins */}
      <div className="sp-light__tokens">
        <div className="sp-light__token">
          <span
            className="sp-light__swatch"
            style={{ background: isDark ? '#008029' : '#3DCD58' }}
          />
          <div>
            <span className="sp-light__token-role">
              {zh ? '大面积标识条' : 'LARGE BRAND CHROME'}
            </span>
            <span className="sp-light__token-val">
              {isDark
                ? zh
                  ? '#008029 压暗防眩光'
                  : '#008029 dimmed against glare'
                : zh
                  ? '#3DCD58 强光保持辨识'
                  : '#3DCD58 visible in overhead light'}
            </span>
          </div>
        </div>

        <div className="sp-light__token">
          <span
            className="sp-light__swatch"
            style={{ background: isDark ? '#3DCD58' : '#008029' }}
          />
          <div>
            <span className="sp-light__token-role">
              {zh ? '小字与指示灯' : 'TEXT & INDICATORS'}
            </span>
            <span className="sp-light__token-val">
              {isDark
                ? zh
                  ? '#3DCD58 提亮确保易读'
                  : '#3DCD58 lifted for legibility'
                : zh
                  ? '#008029 加深确保对比'
                  : '#008029 deepened for contrast'}
            </span>
          </div>
        </div>

        <div className="sp-light__token is-priority">
          <span
            className="sp-light__swatch"
            style={{ background: isDark ? '#F05252' : '#C81E1E' }}
          />
          <div>
            <span className="sp-light__token-role">
              {zh ? '故障告警卡 · 第一权重' : 'FAULT ALERT · TOP PRIORITY'}
            </span>
            <span className="sp-light__token-val">
              {zh
                ? '日夜锁定最高视觉优先级'
                : 'Always the first element you see'}
            </span>
          </div>
        </div>
      </div>

      <div className="sp-floor__footer">
        <span className="sp-signature">POLARITY SPECIMEN</span>
        <span className="sp-mono">
          {isDark ? 'NIGHT · #090B0C' : 'DAY · #EEF0F2'}
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 04 — Hands-On Field Guardrails (2-Up Live Micro-Specimens)
   ===================================================================== */
export function SchneiderGuardrailsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  // Guard 1: Unsaved Navigation Interception live simulation
  const [guardDirty, setGuardDirty] = useState(true);
  const [activeNav, setActiveNav] = useState<
    'Offline' | 'System' | 'Diagnostics'
  >('Offline');
  const [pendingNav, setPendingNav] = useState<'System' | 'Diagnostics' | null>(
    null,
  );
  const [guardNote, setGuardNote] = useState<
    'idle' | 'blocked' | 'saved' | 'discarded'
  >('idle');

  const handleNavClick = (target: 'Offline' | 'System' | 'Diagnostics') => {
    if (target === activeNav) return;
    if (guardDirty) {
      setPendingNav(target === 'Offline' ? null : target);
      setGuardNote('blocked');
      return;
    }
    setActiveNav(target);
  };

  const resetGuard1 = () => {
    setGuardDirty(true);
    setActiveNav('Offline');
    setPendingNav(null);
    setGuardNote('idle');
  };

  // Guard 2: 0–255 Bounded Numeric Keypad live simulation
  const [octet, setOctet] = useState('192');
  const [rejectedVal, setRejectedVal] = useState<string | null>(null);
  const [committed, setCommitted] = useState(false);
  const rejectTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (rejectTimerRef.current !== null) {
        window.clearTimeout(rejectTimerRef.current);
      }
    },
    [],
  );

  const flashReject = (attempted: string) => {
    setRejectedVal(attempted);
    if (rejectTimerRef.current !== null) {
      window.clearTimeout(rejectTimerRef.current);
    }
    rejectTimerRef.current = window.setTimeout(() => {
      setRejectedVal(null);
      rejectTimerRef.current = null;
    }, 1500);
  };

  const handleKeyPress = (digit: string) => {
    setCommitted(false);
    const candidate = octet === '0' ? digit : `${octet}${digit}`;
    const num = Number(candidate);
    if (candidate.length > 3 || !Number.isFinite(num) || num > 255) {
      flashReject(candidate);
      return;
    }
    setRejectedVal(null);
    setOctet(candidate);
  };

  const handleBackspace = () => {
    setCommitted(false);
    setRejectedVal(null);
    setOctet((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  };

  const handleClear = () => {
    setCommitted(false);
    setRejectedVal(null);
    setOctet('0');
  };

  return (
    <div className="sp-guards">
      {/* Left micro-specimen: Unsaved Changes Guard */}
      <div className="sp-guard-card">
        <div className="sp-guard-card__head">
          <span className="sp-guard-card__code">
            GUARD 01 · UNSAVED INTERCEPT
          </span>
          <button
            type="button"
            className="sp-guard-card__reset"
            onClick={resetGuard1}
            aria-label={zh ? '重置未保存拦截演示' : 'Reset unsaved guard demo'}
          >
            <RotateCcw size={12} strokeWidth={1.7} aria-hidden="true" />
            <span>{zh ? '重置' : 'Reset'}</span>
          </button>
        </div>

        <p className="sp-guard-card__prompt">
          {guardNote === 'blocked'
            ? zh
              ? '误触已被拦截：必须明确选择放弃、取消或保存。'
              : 'Slip intercepted—must explicitly discard, cancel, or save.'
            : guardNote === 'saved'
              ? zh
                ? '已保存并安全切换。点右上角「重置」可再试。'
                : 'Saved and switched safely. Hit Reset to try again.'
              : guardNote === 'discarded'
                ? zh
                  ? '已放弃修改并切换。点右上角「重置」可再试。'
                  : 'Changes discarded. Hit Reset to try again.'
                : zh
                  ? '试着点击左侧 System，模拟改完 IP 后手滑误触侧栏。'
                  : 'Click System on the left to simulate a gloved slip after editing IP.'}
        </p>

        {/* Mini live HMI screen */}
        <div className="sp-mini-hmi">
          <aside className="sp-mini-hmi__rail">
            <div className="sp-mini-hmi__brand">Config</div>
            {(['Offline', 'System', 'Diagnostics'] as const).map((item) => (
              <button
                key={item}
                type="button"
                className={`sp-mini-hmi__nav ${activeNav === item ? 'is-active' : ''} ${item === 'System' && guardDirty && !pendingNav ? 'is-cue' : ''}`}
                onClick={() => handleNavClick(item)}
              >
                {item}
              </button>
            ))}
          </aside>

          <div className="sp-mini-hmi__canvas">
            <div className="sp-mini-hmi__topbar">
              <span className="sp-mini-hmi__crumb">
                {activeNav} / {activeNav === 'Offline' ? 'Network' : 'Overview'}
              </span>
              <span
                className={`sp-mini-hmi__pill ${guardDirty ? 'is-dirty' : 'is-clean'}`}
              >
                {guardDirty ? '• Unsaved' : '✓ Saved'}
              </span>
            </div>

            <div className="sp-mini-hmi__field-row">
              <span className="sp-mini-hmi__field-label">IP Address</span>
              <div className="sp-mini-hmi__ip-boxes">
                <span>192</span>
                <span>168</span>
                <span>1</span>
                <span className={guardDirty ? 'is-edited' : ''}>108</span>
              </div>
            </div>

            {pendingNav ? (
              <dialog
                open
                className="sp-mini-modal__backdrop"
                aria-label="Unsaved Changes"
              >
                <div className="sp-mini-modal">
                  <p className="sp-mini-modal__title">⚠ Unsaved Changes</p>
                  <p className="sp-mini-modal__desc">
                    {zh
                      ? `离开前是否保存对 Network 的修改？`
                      : `Save changes to Network before switching to ${pendingNav}?`}
                  </p>
                  <div className="sp-mini-modal__actions">
                    <button
                      type="button"
                      className="sp-mini-btn is-danger"
                      onClick={() => {
                        setGuardDirty(false);
                        setActiveNav(pendingNav);
                        setPendingNav(null);
                        setGuardNote('discarded');
                      }}
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      className="sp-mini-btn"
                      onClick={() => {
                        setPendingNav(null);
                        setGuardNote('idle');
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="sp-mini-btn is-primary"
                      onClick={() => {
                        setGuardDirty(false);
                        setActiveNav(pendingNav);
                        setPendingNav(null);
                        setGuardNote('saved');
                      }}
                    >
                      Save &amp; Leave
                    </button>
                  </div>
                </div>
              </dialog>
            ) : null}
          </div>
        </div>
      </div>

      {/* Right micro-specimen: 0–255 Bounded Numeric Keypad */}
      <div className="sp-guard-card">
        <div className="sp-guard-card__head">
          <span className="sp-guard-card__code">GUARD 02 · 0–255 KEYPAD</span>
          <button
            type="button"
            className="sp-guard-card__reset"
            onClick={() => {
              setOctet('192');
              setRejectedVal(null);
              setCommitted(false);
            }}
            aria-label={zh ? '重置数字键盘演示' : 'Reset keypad demo'}
          >
            <RotateCcw size={12} strokeWidth={1.7} aria-hidden="true" />
            <span>{zh ? '重置' : 'Reset'}</span>
          </button>
        </div>

        <p className="sp-guard-card__prompt">
          {rejectedVal
            ? zh
              ? `已拦截「${rejectedVal}」：IP 段硬锁定 0–255，超限数字根本输不进去。`
              : `Blocked “${rejectedVal}”: octets lock to 0–255 so invalid IPs cannot be entered.`
            : committed
              ? zh
                ? `已确认写入有效值 ${octet}。点 Clr 再试试输入 300。`
                : `Committed valid octet ${octet}. Press Clr and try entering 300.`
              : zh
                ? '直接在下方按键：试着点 Clr 后输入 3 0 0，感受物理范围硬限制。'
                : 'Press Clr and try typing 3 0 0 below—invalid numbers are blocked at input.'}
        </p>

        <div className={`sp-keypad ${rejectedVal ? 'is-rejected' : ''}`}>
          <div className="sp-keypad__head">
            <span>IP Address — Octet 1</span>
            <span
              className={`sp-keypad__range ${rejectedVal ? 'is-alert' : ''}`}
            >
              Min: 0 | Max: 255
            </span>
          </div>

          <div className="sp-keypad__display" aria-live="polite">
            <span className="sp-keypad__val">{octet}</span>
            {rejectedVal ? (
              <span className="sp-keypad__reject-tag">
                {zh ? `✕ ${rejectedVal} > 255` : `✕ ${rejectedVal} > 255`}
              </span>
            ) : committed ? (
              <span className="sp-keypad__ok-tag">✓ OK</span>
            ) : null}
          </div>

          <div className="sp-keypad__grid">
            {['7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                className="sp-keypad__key"
                onClick={() => handleKeyPress(d)}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              className="sp-keypad__key is-fn"
              onClick={handleBackspace}
            >
              BS
            </button>

            {['4', '5', '6'].map((d) => (
              <button
                key={d}
                type="button"
                className="sp-keypad__key"
                onClick={() => handleKeyPress(d)}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              className="sp-keypad__key is-fn"
              onClick={handleClear}
            >
              Clr
            </button>

            {['1', '2', '3'].map((d) => (
              <button
                key={d}
                type="button"
                className="sp-keypad__key"
                onClick={() => handleKeyPress(d)}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              className="sp-keypad__key is-enter"
              onClick={() => {
                setRejectedVal(null);
                setCommitted(true);
              }}
            >
              Enter
            </button>

            <button
              type="button"
              className="sp-keypad__key is-zero"
              onClick={() => handleKeyPress('0')}
            >
              0
            </button>
            <button
              type="button"
              className="sp-keypad__key is-disabled"
              disabled
              aria-hidden="true"
            >
              .
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
