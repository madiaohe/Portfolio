'use client';

import Image from 'next/image';
import { useState } from 'react';
import { BufferedImage } from '@/components/ui/buffered-image';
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
    dialSub: { zh: '29.6% · 第 1 次减法', en: '29.6% · Cut 01' },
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
    dialSub: { zh: '18.5% · 第 2 次减法', en: '18.5% · Cut 02' },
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
    dialSub: { zh: '6.3% · 第 3 次减法', en: '6.3% · Cut 03' },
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
   Specimen 00A — Touch Ergonomics 2-Tile Stacked Matte Plates (Hand)
   Two full-width stacked matte tiles sharing the exact same millimeter
   scale (1 mm = 9.0 u) and aligned center axis for unhurried comparison.
   ===================================================================== */
export function SchneiderTouchErgonomicsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="sp-ergo-wrap">
      <div className="sp-ergo-pair sp-ergo-pair--stack">
        {/* Top matte tile: Linear 15 px (3.0 mm) buried under gloved fingertip */}
        <div className="sp-ergo-col">
          <div className="sp-ergo-tile sp-ergo-tile--wide">
            <div className="sp-ergo-tile__stage">
              <svg
                viewBox="0 0 640 192"
                width="640"
                height="192"
                className="sp-ergo__svg"
              >
                <title>
                  {zh
                    ? '等比缩放触控人因图：3.0 mm（15 px）按钮被 12–16 mm 戴手套指腹同时覆盖三行'
                    : 'Linear scaling touch ergonomics: 3.0 mm (15 px) row buried under 12–16 mm gloved fingertip'}
                </title>

                <defs>
                  <marker
                    id="touch-l-arrow-red"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#dc2626" />
                  </marker>
                  <marker
                    id="touch-l-arrow-orange"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#ff670d" />
                  </marker>
                </defs>

                {/* 3 stacked rows at exact 3.0 mm (27 u) height */}
                <rect
                  x="236"
                  y="48.3"
                  width="168"
                  height="27"
                  rx="2"
                  fill="#ffffff"
                  stroke="#d6d6d2"
                  strokeWidth="0.9"
                />
                <rect
                  x="236"
                  y="82.5"
                  width="168"
                  height="27"
                  rx="2"
                  fill="#fdecec"
                  stroke="#dc2626"
                  strokeWidth="1"
                />
                <text
                  x="320"
                  y="99"
                  textAnchor="middle"
                  className="sp-ergo__svg-btn-fail"
                >
                  To Run Mode
                </text>
                <rect
                  x="236"
                  y="116.7"
                  width="168"
                  height="27"
                  rx="2"
                  fill="#ffffff"
                  stroke="#d6d6d2"
                  strokeWidth="0.9"
                />

                {/* Gloved fingertip envelope: Ø 14 mm (126 u tall, y = 33..159) */}
                <ellipse
                  cx="320"
                  cy="96"
                  rx="48"
                  ry="63"
                  fill="rgba(255, 103, 13, 0.05)"
                  stroke="#ff670d"
                  strokeWidth="1.15"
                  strokeDasharray="3.5 3"
                />

                {/* CAD Dim 1 (Left of Row 2): Control height = 3.0 mm */}
                <line
                  x1="228"
                  y1="82.5"
                  x2="192"
                  y2="82.5"
                  stroke="#dc2626"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="228"
                  y1="109.5"
                  x2="192"
                  y2="109.5"
                  stroke="#dc2626"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="196"
                  y1="83"
                  x2="196"
                  y2="109"
                  stroke="#dc2626"
                  strokeWidth="0.95"
                  markerStart="url(#touch-l-arrow-red)"
                  markerEnd="url(#touch-l-arrow-red)"
                />
                <text
                  x="184"
                  y="92"
                  textAnchor="end"
                  className="sp-ergo__svg-fail"
                >
                  3.0 mm
                </text>
                <text
                  x="184"
                  y="108"
                  textAnchor="end"
                  className="sp-ergo__svg-note"
                >
                  15 px
                </text>

                {/* CAD Dim 2 (Right of Gloved Oval): Gloved fingertip span = 12–16 mm */}
                <line
                  x1="326"
                  y1="33"
                  x2="434"
                  y2="33"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="326"
                  y1="159"
                  x2="434"
                  y2="159"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="430"
                  y1="33.5"
                  x2="430"
                  y2="158.5"
                  stroke="#ff670d"
                  strokeWidth="0.95"
                  markerStart="url(#touch-l-arrow-orange)"
                  markerEnd="url(#touch-l-arrow-orange)"
                />
                <text x="442" y="92" className="sp-ergo__svg-accent">
                  12–16 mm
                </text>
                <text x="442" y="108" className="sp-ergo__svg-note">
                  {zh ? '手套指腹' : 'Gloved pad'}
                </text>
              </svg>
            </div>
          </div>

          <p className="sp-ergo-col__caption">
            {zh
              ? '等比缩放 · 一指同时盖住相邻多行'
              : 'Linear · one tap covers adjacent rows'}
          </p>
        </div>

        {/* Bottom matte tile: Physical floor 28 px (5.5 mm) + 3.0 mm clearance */}
        <div className="sp-ergo-col">
          <div className="sp-ergo-tile sp-ergo-tile--wide">
            <div className="sp-ergo-tile__stage">
              <svg
                viewBox="0 0 640 192"
                width="640"
                height="192"
                className="sp-ergo__svg"
              >
                <title>
                  {zh
                    ? '物理下限触控人因图：5.5 mm（28 px）按钮配合 3.0 mm 行距缓冲守住单行落指'
                    : 'Physical floor touch ergonomics: 5.5 mm (28 px) control with 3.0 mm row gap'}
                </title>

                <defs>
                  <marker
                    id="touch-r-arrow-orange"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#ff670d" />
                  </marker>
                  <marker
                    id="touch-r-arrow-gray"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#8a8a86" />
                  </marker>
                </defs>

                {/* Control 1 (target 5.5 mm = 49.5 u, y = 33..82.5 — aligned with top tile) */}
                <rect
                  x="236"
                  y="33"
                  width="168"
                  height="49.5"
                  rx="3"
                  fill="#008029"
                />
                <text
                  x="320"
                  y="61.5"
                  textAnchor="middle"
                  className="sp-ergo__svg-btn-pass"
                >
                  To Run Mode
                </text>

                {/* Control 2 (adjacent row, 3.0 mm = 27 u below -> y = 109.5..159) */}
                <rect
                  x="236"
                  y="109.5"
                  width="168"
                  height="49.5"
                  rx="3"
                  fill="#ffffff"
                  stroke="#d6d6d2"
                  strokeWidth="0.9"
                />

                {/* ISO Chain Dimensioning (Right of Controls) */}
                <line
                  x1="412"
                  y1="33"
                  x2="446"
                  y2="33"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="412"
                  y1="82.5"
                  x2="446"
                  y2="82.5"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="412"
                  y1="109.5"
                  x2="446"
                  y2="109.5"
                  stroke="#b0b0ac"
                  strokeWidth="0.75"
                />

                {/* Segment 1: 5.5 mm control height */}
                <line
                  x1="442"
                  y1="33.5"
                  x2="442"
                  y2="82"
                  stroke="#ff670d"
                  strokeWidth="0.95"
                  markerStart="url(#touch-r-arrow-orange)"
                  markerEnd="url(#touch-r-arrow-orange)"
                />
                <text x="454" y="53" className="sp-ergo__svg-accent">
                  5.5 mm
                </text>
                <text x="454" y="69" className="sp-ergo__svg-note">
                  {zh ? '28 px 下限' : '28 px floor'}
                </text>

                {/* Segment 2: 3.0 mm row gap clearance */}
                <line
                  x1="442"
                  y1="83"
                  x2="442"
                  y2="109"
                  stroke="#8a8a86"
                  strokeWidth="0.95"
                  markerStart="url(#touch-r-arrow-gray)"
                  markerEnd="url(#touch-r-arrow-gray)"
                />
                <text x="454" y="92" className="sp-ergo__svg-dist">
                  3.0 mm
                </text>
                <text x="454" y="108" className="sp-ergo__svg-note">
                  {zh ? '行距缓冲' : 'Row gap'}
                </text>
              </svg>
            </div>
          </div>

          <p className="sp-ergo-col__caption">
            {zh
              ? '物理下限 · 守住单行独立落指门槛'
              : 'Floor · clean single-row clearance'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 00B — Visual Ergonomics Matte Plate (Eye)
   Full-width 0px-radius #f7f7f7 matte slab with ISO 129-1 nested
   brackets, bottom-left specimen label, and caption strip underneath.
   ===================================================================== */
export function SchneiderVisualErgonomicsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="sp-ergo-wrap">
      <div className="sp-ergo-tile sp-ergo-tile--wide">
        <div className="sp-ergo-tile__stage">
          <svg
            viewBox="0 0 640 240"
            width="640"
            height="240"
            className="sp-ergo__svg"
          >
            <title>
              {zh
                ? '450–500 mm 机柜操作视距光学视角工程图：对比 7 弧分（1.0 mm / 5.25 px）与 ISO 16 弧分清晰底线（2.2 mm / 11 px）'
                : 'Optical visual-angle CAD plate at 450–500 mm viewing distance: 7 arcmin (1.0 mm / 5.25 px) vs 16 arcmin ISO floor (2.2 mm / 11 px)'}
            </title>

            <defs>
              <marker
                id="vision-arrow-red"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#dc2626" />
              </marker>
              <marker
                id="vision-arrow-orange"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#ff670d" />
              </marker>
              <marker
                id="vision-arrow-gray"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#8f8f8b" />
              </marker>
            </defs>

            {/* 16′ ISO floor cone: apex (60, 104) -> screen plane x = 388, y = 44..164 (span 120 u) */}
            <polygon
              points="60,104 388,44 388,164"
              fill="rgba(255, 103, 13, 0.055)"
            />
            <line
              x1="60"
              y1="104"
              x2="388"
              y2="44"
              stroke="#ff670d"
              strokeWidth="1.05"
            />
            <line
              x1="60"
              y1="104"
              x2="388"
              y2="164"
              stroke="#ff670d"
              strokeWidth="1.05"
            />

            {/* 7′ linear-scaled cone: exact 7/16 span -> y = 77.75..130.25 (span 52.5 u) */}
            <polygon
              points="60,104 388,77.75 388,130.25"
              fill="rgba(220, 38, 38, 0.085)"
            />
            <line
              x1="60"
              y1="104"
              x2="388"
              y2="77.75"
              stroke="#dc2626"
              strokeWidth="0.95"
              strokeDasharray="3.5 2.5"
            />
            <line
              x1="60"
              y1="104"
              x2="388"
              y2="130.25"
              stroke="#dc2626"
              strokeWidth="0.95"
              strokeDasharray="3.5 2.5"
            />

            {/* Center optical datum axis */}
            <line
              x1="60"
              y1="104"
              x2="388"
              y2="104"
              stroke="#ccccc7"
              strokeWidth="0.85"
              strokeDasharray="2 3"
            />

            {/* Concentric angle arcs */}
            <path
              d="M 189.8 80.2 A 132 132 0 0 1 189.8 127.8"
              fill="none"
              stroke="#ff670d"
              strokeWidth="1"
            />
            <text x="198" y="72" className="sp-ergo__svg-accent">
              16′
            </text>

            <path
              d="M 271.3 87.1 A 212 212 0 0 1 271.3 120.9"
              fill="none"
              stroke="#dc2626"
              strokeWidth="0.95"
            />
            <text x="280" y="100" className="sp-ergo__svg-fail">
              7′
            </text>

            {/* Minimalist architectural side-view eye */}
            <path
              d="M 16 104 C 26 92, 44 92, 56 104 C 44 116, 26 116, 16 104 Z"
              fill="#ffffff"
              stroke="#171717"
              strokeWidth="1.25"
            />
            <circle cx="44" cy="104" r="3.6" fill="#171717" />

            {/* 4.3" HMI screen cross-section plane */}
            <text
              x="388"
              y="18"
              textAnchor="middle"
              className="sp-ergo__svg-note"
            >
              {zh ? '4.3″ 屏面' : '4.3″ panel'}
            </text>
            <line
              x1="388"
              y1="28"
              x2="388"
              y2="184"
              stroke="#171717"
              strokeWidth="1.5"
            />
            <line
              x1="392"
              y1="28"
              x2="392"
              y2="184"
              stroke="#cfcfca"
              strokeWidth="0.9"
            />

            {/* Projected glyph height bars on active surface */}
            <line
              x1="388"
              y1="44"
              x2="388"
              y2="164"
              stroke="#ff670d"
              strokeWidth="3.2"
            />
            <line
              x1="388"
              y1="77.75"
              x2="388"
              y2="130.25"
              stroke="#dc2626"
              strokeWidth="3.2"
            />

            {/* Nested CAD Bracket 1 (Inner): 1.0 mm · 5.25 px · 7′ */}
            <line
              x1="396"
              y1="77.75"
              x2="422"
              y2="77.75"
              stroke="#dc2626"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="396"
              y1="130.25"
              x2="422"
              y2="130.25"
              stroke="#dc2626"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="418"
              y1="78.25"
              x2="418"
              y2="129.75"
              stroke="#dc2626"
              strokeWidth="0.95"
              markerStart="url(#vision-arrow-red)"
              markerEnd="url(#vision-arrow-red)"
            />
            <text x="428" y="99" className="sp-ergo__svg-fail">
              1.0 mm
            </text>
            <text x="428" y="116" className="sp-ergo__svg-note">
              5.25 px · 7′
            </text>

            {/* Nested CAD Bracket 2 (Outer): 2.2 mm · 11 px · 15–17′ */}
            <line
              x1="396"
              y1="44"
              x2="532"
              y2="44"
              stroke="#ff670d"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="396"
              y1="164"
              x2="532"
              y2="164"
              stroke="#ff670d"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="528"
              y1="44.5"
              x2="528"
              y2="163.5"
              stroke="#ff670d"
              strokeWidth="0.95"
              markerStart="url(#vision-arrow-orange)"
              markerEnd="url(#vision-arrow-orange)"
            />
            <text x="538" y="99" className="sp-ergo__svg-accent">
              2.2 mm
            </text>
            <text x="538" y="116" className="sp-ergo__svg-note">
              11 px · 15–17′
            </text>

            {/* Bottom Viewing Distance CAD Dimension */}
            <line
              x1="60"
              y1="116"
              x2="60"
              y2="222"
              stroke="#d4d4cf"
              strokeWidth="0.75"
            />
            <line
              x1="388"
              y1="190"
              x2="388"
              y2="222"
              stroke="#d4d4cf"
              strokeWidth="0.75"
            />
            <line
              x1="60.5"
              y1="216"
              x2="387.5"
              y2="216"
              stroke="#8f8f8b"
              strokeWidth="0.95"
              markerStart="url(#vision-arrow-gray)"
              markerEnd="url(#vision-arrow-gray)"
            />
            <rect x="150" y="205" width="148" height="22" fill="#f7f7f7" />
            <text
              x="224"
              y="220"
              textAnchor="middle"
              className="sp-ergo__svg-dist"
            >
              {zh ? '视距 450–500 mm' : 'D = 450–500 mm'}
            </text>
          </svg>
        </div>
      </div>

      {/* Quiet technical annotation strip underneath */}
      <div className="sp-ergo-note">
        <span>
          {zh
            ? '视认人因 · 机柜前操作视距 450–500 mm'
            : 'Visual ergonomics · 450–500 mm cabinet viewing distance'}
        </span>
        <span className="sp-mono">ISO 9241-303 · ≥ 16′</span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 01 — Minimalist Swiss Engineering Plate (Option A)
   Single 0px-radius hairline plate: flush 6-panel scale rail on top,
   full-width proportional 6-screen wireframe in the middle, and a
   shared-baseline 1:1 button comparator crossed by a 28 px datum line.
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
  const naiveTextFails = current.naiveFontPx < 11;

  // Proportional SVG envelope: 1920 × 1080 -> 624 × 351 inside a 760 × 398 drafting box
  const s = 0.325;
  const x0 = 68;
  const y0 = 36;
  const maxW = 1920 * s;
  const maxH = 1080 * s;
  const curW = current.width * s;
  const curH = current.height * s;

  return (
    <div className="sp-floor">
      {/* Band 1: Flush single-row 6-panel precision rail */}
      <div
        className="sp-floor__rail"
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
              className={`sp-floor__rail-item ${active ? 'is-active' : ''}`}
              onClick={() => setSelectedIdx(index)}
            >
              {panel.label}
            </button>
          );
        })}
      </div>

      {/* Band 2: Full-width proportional 6-screen nested wireframe */}
      <div className="sp-floor__blueprint">
        <svg
          viewBox="0 0 760 398"
          width="760"
          height="398"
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
            y1={24}
            x2={x0 + maxW}
            y2={24}
            stroke="#d4d4d0"
            strokeWidth="1"
          />
          <line
            x1={56}
            y1={y0}
            x2={56}
            y2={y0 + maxH}
            stroke="#d4d4d0"
            strokeWidth="1"
          />

          {/* Active axis tick notches */}
          <line
            x1={x0 + curW}
            y1={20}
            x2={x0 + curW}
            y2={28}
            stroke="#ff670d"
            strokeWidth="1.25"
          />
          <line
            x1={52}
            y1={y0 + curH}
            x2={60}
            y2={y0 + curH}
            stroke="#ff670d"
            strokeWidth="1.25"
          />

          {/* X-axis labels */}
          <text x={x0} y={14} className="sp-floor__tick">
            0
          </text>
          <text
            x={x0 + curW}
            y={14}
            textAnchor={current.width === 1920 ? 'end' : 'middle'}
            className="sp-floor__tick is-accent"
          >
            {current.width}
          </text>
          {current.width !== 1920 ? (
            <text
              x={x0 + maxW}
              y={14}
              textAnchor="end"
              className="sp-floor__tick"
            >
              1920
            </text>
          ) : null}

          {/* Y-axis labels */}
          <text
            x={48}
            y={y0 + curH + 3.5}
            textAnchor="end"
            className="sp-floor__tick is-accent"
          >
            {current.height}
          </text>
          {current.height !== 1080 ? (
            <text
              x={48}
              y={y0 + maxH + 3.5}
              textAnchor="end"
              className="sp-floor__tick"
            >
              1080
            </text>
          ) : null}

          {/* Diagonal 16:9 aspect ray */}
          <line
            x1={x0}
            y1={y0}
            x2={x0 + maxW}
            y2={y0 + maxH}
            stroke="#e8e8e5"
            strokeWidth="1"
            strokeDasharray="2 4"
          />

          {/* 6 nested resolution rectangles (largest -> smallest for direct click targeting) */}
          {SCHNEIDER_PANELS.map((panel, index) => {
            const isSelected = index === selectedIdx;
            return (
              <rect
                key={panel.id}
                x={x0}
                y={y0}
                width={panel.width * s}
                height={panel.height * s}
                fill={isSelected ? 'rgba(255, 103, 13, 0.06)' : '#ffffff'}
                fillOpacity={isSelected ? 1 : index === 0 ? 1 : 0}
                stroke={isSelected ? 'none' : '#c8c8c4'}
                strokeWidth={1}
                strokeDasharray={
                  panel.id === '1280x800' && !isSelected ? '3 3' : undefined
                }
                className="sp-floor__rect"
                onClick={() => setSelectedIdx(index)}
              />
            );
          })}

          {/* Unbroken active screen perimeter drawn above inner borders */}
          <rect
            x={x0}
            y={y0}
            width={curW}
            height={curH}
            fill="none"
            stroke="#ff670d"
            strokeWidth={1.5}
            pointerEvents="none"
          />

          {/* Sharp corner anchor marker on active screen */}
          <rect
            x={x0 + curW - 2.5}
            y={y0 + curH - 2.5}
            width="5"
            height="5"
            fill="#ff670d"
          />

          {/* Centered area readout inside the active orange screen box */}
          <text
            x={x0 + curW / 2}
            y={y0 + curH / 2}
            textAnchor="middle"
            dominantBaseline="central"
            className="sp-floor__area-label"
            pointerEvents="none"
          >
            {zh ? `面积 ${current.areaPct}` : `${current.areaPct} area`}
          </text>
        </svg>
      </div>

      {/* Band 3: Spacious 2-column 1:1 button comparator with live CAD height calipers */}
      <div className="sp-floor__compare">
        {/* Left column: Linear proportional scaling */}
        <div className={`sp-floor__cell ${naiveFails ? 'is-fail' : ''}`}>
          <div className="sp-floor__stage">
            <div className="sp-floor__specimen-row">
              <div
                className="sp-floor__mock-btn is-naive"
                style={{
                  height: `${current.naiveBtnPx}px`,
                  paddingInline: `${Math.max(6, Math.round(current.naiveBtnPx * 0.34))}px`,
                  fontSize: `${Math.max(5.25, current.naiveFontPx)}px`,
                }}
              >
                To Run Mode
              </div>

              {/* Exact 1:1 CAD caliper locked to top & bottom of the naive button */}
              <svg
                width="24"
                height={current.naiveBtnPx}
                className="sp-floor__caliper-svg"
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id="floor-cal-naive"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path
                      d="M 1 1.6 L 7 4 L 1 6.4 Z"
                      fill={naiveFails ? '#dc2626' : '#767672'}
                    />
                  </marker>
                </defs>
                <line
                  x1="5"
                  y1="0.5"
                  x2="23"
                  y2="0.5"
                  stroke={naiveFails ? '#dc2626' : '#8a8a86'}
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="5"
                  y1={current.naiveBtnPx - 0.5}
                  x2="23"
                  y2={current.naiveBtnPx - 0.5}
                  stroke={naiveFails ? '#dc2626' : '#8a8a86'}
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="19"
                  y1="1"
                  x2="19"
                  y2={current.naiveBtnPx - 1}
                  stroke={naiveFails ? '#dc2626' : '#767672'}
                  strokeWidth="0.95"
                  markerStart="url(#floor-cal-naive)"
                  markerEnd="url(#floor-cal-naive)"
                />
              </svg>

              <div className="sp-floor__readout">
                <span className="sp-floor__readout-main">
                  {current.naiveBtnPx} px
                </span>
                <span
                  className={`sp-floor__readout-sub ${naiveTextFails ? 'is-fail' : ''}`}
                >
                  {zh
                    ? `正文 ${current.naiveFontPx} px`
                    : `Body ${current.naiveFontPx} px`}
                </span>
              </div>
            </div>
          </div>

          <span className="sp-floor__cell-title">
            {zh ? '等比缩放' : 'Linear scaling'}
          </span>
        </div>

        {/* Right column: Semantic density tier */}
        <div className="sp-floor__cell is-pass">
          <div className="sp-floor__stage">
            <div className="sp-floor__specimen-row">
              <div
                className="sp-floor__mock-btn is-actual"
                style={{
                  height: `${current.actualBtnPx}px`,
                  paddingInline: `${Math.max(12, Math.round(current.actualBtnPx * 0.36))}px`,
                  fontSize: `${current.actualFontPx}px`,
                }}
              >
                To Run Mode
              </div>

              {/* Exact 1:1 CAD caliper locked to top & bottom of the density-floor button */}
              <svg
                width="24"
                height={current.actualBtnPx}
                className="sp-floor__caliper-svg"
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id="floor-cal-actual"
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 1 1.6 L 7 4 L 1 6.4 Z" fill="#ff670d" />
                  </marker>
                </defs>
                <line
                  x1="5"
                  y1="0.5"
                  x2="23"
                  y2="0.5"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="5"
                  y1={current.actualBtnPx - 0.5}
                  x2="23"
                  y2={current.actualBtnPx - 0.5}
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="19"
                  y1="1"
                  x2="19"
                  y2={current.actualBtnPx - 1}
                  stroke="#ff670d"
                  strokeWidth="0.95"
                  markerStart="url(#floor-cal-actual)"
                  markerEnd="url(#floor-cal-actual)"
                />
              </svg>

              <div className="sp-floor__readout">
                <span className="sp-floor__readout-main is-accent">
                  {current.actualBtnPx} px
                </span>
                <span className="sp-floor__readout-sub">
                  {zh
                    ? `正文 ${current.actualFontPx} px`
                    : `Body ${current.actualFontPx} px`}
                </span>
              </div>
            </div>
          </div>

          <span className="sp-floor__cell-title">
            {zh ? `分档密度 · ${current.tier}` : `Density · ${current.tier}`}
          </span>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 02 — Minimalist 6-Panel Structural Subtraction Plate (Tabs)
   Frameless 3-row interactive hairline ledger linked two-way with the
   full-bleed 6-panel Tabs & proportional prototype screen underneath.
   ===================================================================== */
const SCALE_CUT_STEPS: readonly {
  panelIndex: number;
  resolution: string;
  action: Record<HomeLanguage, string>;
  reason: Record<HomeLanguage, string>;
}[] = [
  {
    panelIndex: 3,
    resolution: '1024 × 600',
    action: { zh: '3 列收为 2 列', en: '3 Columns → 2' },
    reason: {
      zh: '宁可多排一行，也不截断卡片里的 IP 地址与状态摘要',
      en: 'Adds one row rather than truncating IP addresses or status copy',
    },
  },
  {
    panelIndex: 4,
    resolution: '800 × 480',
    action: { zh: '顶栏剥离文字', en: 'Icon-Only Header' },
    reason: {
      zh: 'ETH / Wi-Fi / 4G / VPN 只留图标，保住时钟与侧栏文字',
      en: 'Header status chips drop labels to protect the clock and sidebar',
    },
  },
  {
    panelIndex: 5,
    resolution: '480 × 272',
    action: { zh: '侧栏收成图标轨', en: '48 px Icon Rail' },
    reason: {
      zh: '退至 48 px（占 10% 宽），把 90% 宽度留给 8 张配置卡',
      en: 'Collapses to 48 px (10% width), leaving 90% for all eight cards',
    },
  },
];

export function SchneiderScaleCutsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [activeIdx, setActiveIdx] = useState(0);

  const current = SCHNEIDER_PANELS[activeIdx];

  return (
    <div className="sp-cuts-wrap">
      {/* Frameless 3-row Swiss ledger linked directly to the 6-panel canvas */}
      <ul
        className="sp-cuts-ledger"
        aria-label={zh ? '三次结构减法节点' : 'Three structural cut thresholds'}
      >
        {SCALE_CUT_STEPS.map((step) => {
          const isActive = activeIdx === step.panelIndex;
          return (
            <li key={step.resolution}>
              <button
                type="button"
                className={`sp-cuts-ledger__row ${isActive ? 'is-active' : ''}`}
                aria-pressed={isActive}
                onClick={() => setActiveIdx(step.panelIndex)}
              >
                <span className="sp-cuts-ledger__res">
                  <span className="sp-cuts-ledger__dot" aria-hidden="true" />
                  <span>{step.resolution}</span>
                </span>
                <span className="sp-cuts-ledger__reason">
                  {step.reason[language]}
                </span>
                <span className="sp-cuts-ledger__action">
                  {step.action[language]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sp-cuts">
        {/* Integrated 6-panel tabs directly inside the matte gray slab */}
        <div
          className="sp-cuts__rail"
          role="tablist"
          aria-label={
            zh
              ? '按分辨率切换查看结构减法'
              : 'Switch panel resolution to inspect cuts'
          }
        >
          {SCHNEIDER_PANELS.map((panel, index) => {
            const active = index === activeIdx;
            return (
              <button
                key={panel.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`sp-cuts__tab ${active ? 'is-active' : ''}`}
                onClick={() => setActiveIdx(index)}
              >
                <span>{panel.label}</span>
                {panel.isCut ? (
                  <span className="sp-cuts__tab-dot" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Real prototype screen inside the same matte gray surface */}
        <div className="sp-cuts__viewport">
          {current.id !== '1920x1080' ? (
            <div className="sp-cuts__ghost" aria-hidden="true">
              <span>1920 × 1080 · 100%</span>
            </div>
          ) : null}

          <div
            className="sp-cuts__frame"
            style={{
              width: `${current.relWidthPct}%`,
            }}
          >
            <BufferedImage
              key={current.image}
              src={current.image}
              alt={`Schneider Electric HMI at ${current.label}`}
              width={current.width}
              height={current.height}
              sizes="(max-width: 960px) 100vw, 820px"
              className="sp-cuts__img"
              unoptimized
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 03A — Day / Night Green Polarity Contrast Plate
   Two-tile 0px-radius #f7f7f7 matte gray plate contrasting naive vs
   swapped Schneider green tokens on real prototype card surfaces
   (#FFFFFF day vs #181E21 night), marked with crisp ✕ / ✓ symbols.
   ===================================================================== */
function ContrastStatusMark({ pass }: { pass: boolean }) {
  return (
    <span
      className={`sp-contrast__mark ${pass ? 'is-pass' : 'is-fail'}`}
      aria-hidden="true"
    >
      {pass ? (
        <svg viewBox="0 0 14 14" width="13" height="13" fill="none">
          <path
            d="M2.5 7.4 L5.7 10.6 L11.5 3.6"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 14 14" width="13" height="13" fill="none">
          <path
            d="M3.2 3.2 L10.8 10.8 M10.8 3.2 L3.2 10.8"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="square"
          />
        </svg>
      )}
    </span>
  );
}

export function SchneiderContrastSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="sp-ergo-wrap">
      <div className="sp-ergo-pair sp-ergo-pair--stack sp-contrast-stack">
        {/* Top row: Daylight #FFFFFF surface */}
        <div className="sp-ergo-tile sp-contrast-tile">
          <div className="sp-contrast__body">
            {/* Left sample: Naive bright green on white -> fails */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__sample is-light">
                <span
                  className="sp-contrast__sample-text"
                  style={{ color: '#3DCD58' }}
                >
                  ● 192.168.1.100 · Active
                </span>
              </div>

              <div className="sp-contrast__row-head">
                <ContrastStatusMark pass={false} />
                <span className="sp-contrast__tag">
                  {zh ? '直接套用亮绿' : 'Naive bright green'}
                </span>
              </div>
            </div>

            {/* Right sample: Swapped deep green on white -> passes */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__sample is-light">
                <span
                  className="sp-contrast__sample-text"
                  style={{ color: '#008029' }}
                >
                  ● 192.168.1.100 · Active
                </span>
                <span className="sp-contrast__chip is-day-btn">
                  To Run Mode
                </span>
              </div>

              <div className="sp-contrast__row-head">
                <ContrastStatusMark pass />
                <span className="sp-contrast__tag is-pass">
                  {zh ? '白班压为深绿' : 'Daylight deep green'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom row: Night #181E21 surface */}
        <div className="sp-ergo-tile sp-contrast-tile">
          <div className="sp-contrast__body">
            {/* Left sample: Naive deep green on dark -> fails */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__sample is-dark">
                <span
                  className="sp-contrast__sample-text"
                  style={{ color: '#008029' }}
                >
                  ● 192.168.1.100 · Active
                </span>
              </div>

              <div className="sp-contrast__row-head">
                <ContrastStatusMark pass={false} />
                <span className="sp-contrast__tag">
                  {zh ? '直接沿用深绿' : 'Naive deep green'}
                </span>
              </div>
            </div>

            {/* Right sample: Swapped bright green on dark + deep ink button label -> passes */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__sample is-dark">
                <span
                  className="sp-contrast__sample-text"
                  style={{ color: '#3DCD58' }}
                >
                  ● 192.168.1.100 · Active
                </span>
                <span className="sp-contrast__chip is-night-btn">
                  To Run Mode
                </span>
              </div>

              <div className="sp-contrast__row-head">
                <ContrastStatusMark pass />
                <span className="sp-contrast__tag is-pass">
                  {zh ? '夜班提亮为亮绿' : 'Night bright green'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet single-line technical benchmark annotation strip underneath */}
      <div className="sp-ergo-note">
        <span>
          {zh
            ? '色彩对比度实测 · WCAG 2.1 & APCA'
            : 'Contrast benchmark · WCAG 2.1 & APCA'}
        </span>
        <span className="sp-mono">WCAG AA ≥ 4.5 : 1 · APCA |Lc| ≥ 60</span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 03B — Minimalist Day / Night Real Prototype Tabs Slab (Opt A)
   Single 0px-radius #f7f7f7 matte gray slab matching Chapter 02's Tabs:
   integrated 2-tab hairline rail + clean full-width live HMI cross-fade.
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
      <div
        className="sp-light__rail"
        role="tablist"
        aria-label={zh ? '切换白班与夜班主题' : 'Switch day and night theme'}
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isDark}
          className={`sp-light__tab ${!isDark ? 'is-active' : ''}`}
          onClick={() => setMode('light')}
        >
          {zh ? '白班 · 浅色主题' : 'Day · Light Theme'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isDark}
          className={`sp-light__tab ${isDark ? 'is-active' : ''}`}
          onClick={() => setMode('dark')}
        >
          {zh ? '夜班 · 深色主题' : 'Night · Dark Theme'}
        </button>
      </div>

      {/* Live cross-fade real 1920×1080 HMI screens inside the same gray slab */}
      <div className="sp-light__viewport">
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
    </div>
  );
}

/* =====================================================================
   Specimen 04 — Minimalist Field Guardrails Tabs Slab (Option A)
   Single 0px-radius #f7f7f7 matte gray slab matching Specimens 02 & 03B:
   integrated 2-tab hairline rail + pixel-registered real Offline/Network
   prototype screens for Unsaved Changes Gate & 0–255 Numeric Keypad.
   ===================================================================== */
export function SchneiderGuardrailsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [tab, setTab] = useState<'unsaved' | 'keypad'>('unsaved');
  const isKeypad = tab === 'keypad';

  return (
    <div className="sp-light">
      <div
        className="sp-light__rail"
        role="tablist"
        aria-label={zh ? '切换查看现场防错机制' : 'Switch field guardrail view'}
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isKeypad}
          className={`sp-light__tab ${!isKeypad ? 'is-active' : ''}`}
          onClick={() => setTab('unsaved')}
        >
          {zh ? '未保存离页拦截' : 'Unsaved Changes Gate'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isKeypad}
          className={`sp-light__tab ${isKeypad ? 'is-active' : ''}`}
          onClick={() => setTab('keypad')}
        >
          {zh ? '0–255 专用数字键盘' : '0–255 Numeric Keypad'}
        </button>
      </div>

      <div className="sp-light__viewport">
        <Image
          src="/media/schneider-electric/plate-unsaved-guard.png"
          alt="Schneider Electric HMI Unsaved Changes three-way confirmation modal"
          width={1600}
          height={900}
          sizes="(max-width: 960px) 100vw, 820px"
          className={`sp-light__img ${!isKeypad ? 'is-visible' : ''}`}
          unoptimized
        />
        <Image
          src="/media/schneider-electric/plate-numeric-keypad.png"
          alt="Schneider Electric HMI 0 to 255 bounded numeric keypad for IPv4 octet input"
          width={1600}
          height={900}
          sizes="(max-width: 960px) 100vw, 820px"
          className={`sp-light__img sp-light__img--overlay ${isKeypad ? 'is-visible' : ''}`}
          unoptimized
        />
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 05A — Design System: OpenBridge-Style 050–600 Color Ramps
   Clean, label-free 5-column × 7-step primitive color matrix for both
   Day (Light) and Night (Dark) Schneider HMI themes, paired directly
   with the matching 050–600 WCAG 2.1 & APCA contrast steps benchmark.
   ===================================================================== */
const COLOR_RAMP_STEPS = [
  '050',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
] as const;

type ColorRampColumnSpec = {
  id: string;
  label: Record<HomeLanguage, string>;
  base: string;
  steps: readonly [string, string, string, string, string, string, string];
};

const SCHNEIDER_COLOR_RAMPS: Record<
  'light' | 'dark',
  readonly ColorRampColumnSpec[]
> = {
  light: [
    {
      id: 'neutral',
      label: { zh: '中性', en: 'Neutral' },
      base: '#525B61',
      steps: [
        '#EEF0F2',
        '#DDE2E6',
        '#C1C9CE',
        '#8C98A0',
        '#636A6E',
        '#525B61',
        '#0B0E10',
      ],
    },
    {
      id: 'brand',
      label: { zh: '品牌', en: 'Brand' },
      base: '#008029',
      steps: [
        '#E5F6EA',
        '#B6E8C6',
        '#8FD9A5',
        '#3DCD58',
        '#008029',
        '#006821',
        '#004717',
      ],
    },
    {
      id: 'info',
      label: { zh: '信息', en: 'Info' },
      base: '#007DB8',
      steps: [
        '#E1F4FD',
        '#B5E3FA',
        '#85CCF2',
        '#2EA3DC',
        '#007DB8',
        '#005C8A',
        '#003D5C',
      ],
    },
    {
      id: 'warning',
      label: { zh: '警告', en: 'Warning' },
      base: '#B45309',
      steps: [
        '#FEF6E4',
        '#F8DFAC',
        '#E7BE6A',
        '#D48A18',
        '#B45309',
        '#8A3F07',
        '#5C2904',
      ],
    },
    {
      id: 'error',
      label: { zh: '故障', en: 'Error' },
      base: '#C81E11',
      steps: [
        '#FDE8E6',
        '#F6C2BD',
        '#ED9C95',
        '#E05246',
        '#C81E11',
        '#99160C',
        '#660E08',
      ],
    },
  ],
  dark: [
    {
      id: 'neutral',
      label: { zh: '中性', en: 'Neutral' },
      base: '#9AA7AE',
      steps: [
        '#090B0C',
        '#242E34',
        '#3A464E',
        '#556570',
        '#7B8A93',
        '#9AA7AE',
        '#E4EAED',
      ],
    },
    {
      id: 'brand',
      label: { zh: '品牌', en: 'Brand' },
      base: '#3DCD58',
      steps: [
        '#112D1B',
        '#1C4B2D',
        '#297042',
        '#008029',
        '#3DCD58',
        '#52DB6C',
        '#A6F0B4',
      ],
    },
    {
      id: 'info',
      label: { zh: '信息', en: 'Info' },
      base: '#38BDF8',
      steps: [
        '#112B38',
        '#1C465C',
        '#286382',
        '#1B82B5',
        '#38BDF8',
        '#7DD3FC',
        '#BAE6FD',
      ],
    },
    {
      id: 'warning',
      label: { zh: '警告', en: 'Warning' },
      base: '#FBBF24',
      steps: [
        '#2E2411',
        '#4F3C18',
        '#785B22',
        '#B5811C',
        '#FBBF24',
        '#FCD34D',
        '#FEF08A',
      ],
    },
    {
      id: 'error',
      label: { zh: '故障', en: 'Error' },
      base: '#F87171',
      steps: [
        '#361716',
        '#5A2422',
        '#823532',
        '#C24A46',
        '#F87171',
        '#FCA5A5',
        '#FECACA',
      ],
    },
  ],
};

const CONTRAST_STEPS: readonly {
  token: string;
  wcag: string;
  apca: string;
  lightHex: string;
  darkHex: string;
  description: Record<HomeLanguage, string>;
}[] = [
  {
    token: '050',
    wcag: '1.1:1',
    apca: '0',
    lightHex: '#EEF0F2',
    darkHex: '#090B0C',
    description: {
      zh: '底面与轻染色 · 画布与卡片分层',
      en: 'Tints and backgrounds · canvas / card split',
    },
  },
  {
    token: '100',
    wcag: '1.25:1',
    apca: '15',
    lightHex: '#DDE2E6',
    darkHex: '#242E34',
    description: {
      zh: '分割线与结构细线',
      en: 'Dividers and structural lines',
    },
  },
  {
    token: '200',
    wcag: '1.5:1',
    apca: '30',
    lightHex: '#C1C9CE',
    darkHex: '#3A464E',
    description: {
      zh: '禁用文字与不可操作控件底线',
      en: 'Min for disabled text & inactive controls',
    },
  },
  {
    token: '300',
    wcag: '3:1',
    apca: '45',
    lightHex: '#8C98A0',
    darkHex: '#556570',
    description: {
      zh: '非文本元素底线 · 边框、图标与控件轮廓',
      en: 'Min for non-text elements · borders & icons',
    },
  },
  {
    token: '400',
    wcag: '4.5:1',
    apca: '60',
    lightHex: '#008029',
    darkHex: '#3DCD58',
    description: {
      zh: '正文与告警色底线 · 绿 / 蓝 / 黄 / 红达标',
      en: 'Min for body text & semantic alerts',
    },
  },
  {
    token: '500',
    wcag: '7:1',
    apca: '75',
    lightHex: '#525B61',
    darkHex: '#9AA7AE',
    description: {
      zh: '推荐正文阅读对比度 · 次级说明文字',
      en: 'Preferred for body text · secondary copy',
    },
  },
  {
    token: '600',
    wcag: '10:1',
    apca: '90',
    lightHex: '#0B0E10',
    darkHex: '#E4EAED',
    description: {
      zh: '关键文本与主标题 · 高对比快速视认',
      en: 'Important text · high-contrast headings',
    },
  },
];

export function SchneiderDesignColorSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [hovered, setHovered] = useState<{
    col: string;
    step: string;
    hex: string;
  } | null>(null);
  const isDark = theme === 'dark';
  const columns = SCHNEIDER_COLOR_RAMPS[theme];

  return (
    <div className="sp-ds-stack">
      <div className="sp-ds-slab sp-ds-palette" data-theme={theme}>
        <div
          className="sp-ds-rail sp-ds-rail--2"
          role="tablist"
          aria-label={
            zh ? '切换白班与夜班色板' : 'Switch day and night palette'
          }
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isDark}
            className={`sp-ds-tab ${!isDark ? 'is-active' : ''}`}
            onClick={() => setTheme('light')}
          >
            {zh ? '白班 · 浅色主题' : 'Day · Light Palette'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isDark}
            className={`sp-ds-tab ${isDark ? 'is-active' : ''}`}
            onClick={() => setTheme('dark')}
          >
            {zh ? '夜班 · 深色主题' : 'Night · Dark Palette'}
          </button>
        </div>

        <div className="sp-ds-ramps" onMouseLeave={() => setHovered(null)}>
          {/* Base hue squares (clean solid blocks without text clutter) */}
          <div className="sp-ds-ramps__header">
            <span className="sp-ds-ramps__corner" aria-hidden="true" />
            {columns.map((col) => (
              <div key={col.id} className="sp-ds-ramps__col-head">
                <span className="sp-ds-ramps__col-label">
                  {col.label[language]}
                </span>
                <span
                  className="sp-ds-ramps__base"
                  style={{ backgroundColor: col.base }}
                  title={`${col.label[language]} · ${col.base}`}
                  aria-label={`${col.label[language]} ${col.base}`}
                />
              </div>
            ))}
          </div>

          {/* 050–600 vertical primitive ramps aligned with WCAG/APCA steps */}
          <div className="sp-ds-ramps__matrix">
            <div className="sp-ds-ramps__steps" aria-hidden="true">
              {COLOR_RAMP_STEPS.map((step) => (
                <span key={step} className="sp-ds-ramps__step-label">
                  {step}
                </span>
              ))}
            </div>

            {columns.map((col) => (
              <div key={col.id} className="sp-ds-ramps__col">
                {col.steps.map((hex, stepIdx) => {
                  const step = COLOR_RAMP_STEPS[stepIdx];
                  const isActive =
                    hovered?.col === col.label[language] &&
                    hovered?.step === step;
                  return (
                    <button
                      key={step}
                      type="button"
                      className={`sp-ds-ramps__cell ${isActive ? 'is-active' : ''}`}
                      style={{ backgroundColor: hex }}
                      title={`${col.label[language]} ${step} · ${hex}`}
                      aria-label={`${col.label[language]} ${step} ${hex}`}
                      onMouseEnter={() =>
                        setHovered({ col: col.label[language], step, hex })
                      }
                      onFocus={() =>
                        setHovered({ col: col.label[language], step, hex })
                      }
                      onBlur={() => setHovered(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <div className="sp-ds-ramps__footer" aria-live="polite">
            {hovered ? (
              <>
                <span
                  className="sp-ds-ramps__footer-dot"
                  style={{ backgroundColor: hovered.hex }}
                  aria-hidden="true"
                />
                <span>
                  {hovered.col} {hovered.step} · {hovered.hex}
                </span>
              </>
            ) : (
              <span>
                {zh
                  ? '050–600 七档对比度色阶 · 悬停查看色值'
                  : '050–600 contrast ramps · hover any swatch for hex'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* WCAG 2.1 & APCA contrast steps table (OpenBridge-style benchmark) */}
      <div className="sp-ds-contrast">
        <div className="sp-ds-contrast__head" aria-hidden="true">
          <span>{zh ? '色阶' : 'Token'}</span>
          <span className="is-num">WCAG</span>
          <span className="is-num">APCA</span>
          <span className="is-right">
            {zh ? '对比度基准与用途' : 'Description'}
          </span>
        </div>

        <ul
          className="sp-ds-contrast__list"
          aria-label={
            zh
              ? 'WCAG 2.1 与 APCA 对比度阶梯标准'
              : 'WCAG 2.1 and APCA contrast steps'
          }
        >
          {CONTRAST_STEPS.map((step) => {
            const swatchHex = isDark ? step.darkHex : step.lightHex;
            return (
              <li key={step.token} className="sp-ds-contrast__row">
                <span className="sp-ds-contrast__token">
                  <span
                    className="sp-ds-contrast__dot"
                    style={{ backgroundColor: swatchHex }}
                    aria-hidden="true"
                  />
                  <span>{step.token}</span>
                </span>
                <span className="sp-ds-contrast__num">{step.wcag}</span>
                <span className="sp-ds-contrast__num">{step.apca}</span>
                <span className="sp-ds-contrast__desc">
                  {step.description[language]}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 05B — Design System: Frameless HMI Type Scale Ledger
   Clean white-sheet hairline list matching the WCAG/APCA contrast table
   above: five semantic HMI roles from 32 px down to the 11 px floor.
   ===================================================================== */
const SCHNEIDER_TYPE_STYLES: readonly {
  id: string;
  sample: string;
  previewPx: number;
  weight: number;
  weightLabel: string;
  name: Record<HomeLanguage, string>;
  sizeRange: string;
  note?: Record<HomeLanguage, string>;
  accentNote?: boolean;
  tabular?: boolean;
}[] = [
  {
    id: 'brand-header',
    sample: 'Aa',
    previewPx: 24,
    weight: 600,
    weightLabel: 'Semibold 600',
    name: { zh: '品牌顶栏', en: 'Brand Header' },
    sizeRange: '32 → 13.5 px',
  },
  {
    id: 'page-title',
    sample: 'Aa',
    previewPx: 20,
    weight: 600,
    weightLabel: 'Semibold 600',
    name: { zh: '页面标题', en: 'Page Title' },
    sizeRange: '25 → 12.5 px',
  },
  {
    id: 'status-clock',
    sample: '12:11',
    previewPx: 18,
    weight: 500,
    weightLabel: 'Medium 500',
    name: { zh: '顶栏时钟', en: 'Status Clock' },
    sizeRange: '24 → 12 px',
    note: { zh: '等宽', en: 'Tabular' },
    tabular: true,
  },
  {
    id: 'action-button',
    sample: 'Aa',
    previewPx: 16,
    weight: 500,
    weightLabel: 'Medium 500',
    name: { zh: '操作按钮', en: 'Button' },
    sizeRange: '21 → 11 px',
  },
  {
    id: 'body-copy',
    sample: 'Aa',
    previewPx: 14,
    weight: 400,
    weightLabel: 'Regular 400',
    name: { zh: '正文与卡片', en: 'Body & Cards' },
    sizeRange: '21 → 11 px',
    note: { zh: '底线', en: 'Floor' },
    accentNote: true,
  },
];

export function SchneiderDesignTypeSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="sp-ds-type">
      <div className="sp-ds-type__head" aria-hidden="true">
        <span>{zh ? '样本' : 'Sample'}</span>
        <span>{zh ? '文字层级' : 'Style'}</span>
        <span className="is-right">{zh ? '字重' : 'Weight'}</span>
        <span className="is-right">{zh ? '字号' : 'Size'}</span>
      </div>

      <ul
        className="sp-ds-type__list"
        aria-label={zh ? '工业 HMI 文字层级规范' : 'Industrial HMI type scale'}
      >
        {SCHNEIDER_TYPE_STYLES.map((style) => (
          <li key={style.id} className="sp-ds-type__row">
            <span
              className="sp-ds-type__glyph"
              style={{
                fontSize: `${style.previewPx}px`,
                fontWeight: style.weight,
                fontVariantNumeric: style.tabular ? 'tabular-nums' : undefined,
              }}
            >
              {style.sample}
            </span>

            <span className="sp-ds-type__name">{style.name[language]}</span>

            <span className="sp-ds-type__weight">{style.weightLabel}</span>

            <span className="sp-ds-type__size">
              <span>{style.sizeRange}</span>
              {style.note ? (
                <span
                  className={`sp-ds-type__note ${style.accentNote ? 'is-accent' : ''}`}
                >
                  {' · '}
                  {style.note[language]}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* =====================================================================
   Specimen 05C — Design System: 33 Custom Industrial HMI SVG Icons
   Single flat #f7f7f7 11 × 3 monochrome icon specimen grid loaded
   directly from the running Schneider prototype's real SVG asset folder.
   ===================================================================== */
const SCHNEIDER_ICON_ASSETS: readonly {
  file: string;
  label: Record<HomeLanguage, string>;
}[] = [
  // Row 1: Primary domains & connectivity (11)
  { file: 'offline', label: { zh: '离线配置', en: 'Offline' } },
  { file: 'system', label: { zh: '系统域', en: 'System' } },
  { file: 'diagnostics', label: { zh: '诊断域', en: 'Diagnostics' } },
  { file: 'network', label: { zh: '网络配置', en: 'Network' } },
  { file: 'wifi', label: { zh: 'Wi-Fi', en: 'Wi-Fi' } },
  { file: 'wireless', label: { zh: '无线通信', en: 'Wireless' } },
  { file: 'vpn', label: { zh: 'VPN 隧道', en: 'VPN' } },
  { file: 'webgate', label: { zh: 'Web Gate', en: 'Web Gate' } },
  { file: 'secure-connect', label: { zh: '安全连接', en: 'Secure Connect' } },
  { file: 'io', label: { zh: 'IO 驱动', en: 'IO Manager' } },
  { file: 'com', label: { zh: '串口通信', en: 'COM Port' } },
  // Row 2: Hardware, settings & inspection (11)
  { file: 'setting', label: { zh: '系统设置', en: 'Settings' } },
  { file: 'selftest', label: { zh: '硬件自检', en: 'Self Test' } },
  { file: 'touch-panel', label: { zh: '触控屏', en: 'Touch Panel' } },
  { file: 'calibration', label: { zh: '触控校准', en: 'Calibration' } },
  { file: 'brightness', label: { zh: '背光亮度', en: 'Brightness' } },
  { file: 'datetime', label: { zh: '日期时间', en: 'Date & Time' } },
  { file: 'language', label: { zh: '界面语言', en: 'Language' } },
  { file: 'memory', label: { zh: '存储内存', en: 'Memory' } },
  { file: 'variables', label: { zh: '系统变量', en: 'Variables' } },
  { file: 'statistics', label: { zh: '运行统计', en: 'Statistics' } },
  { file: 'ver-info', label: { zh: '版本信息', en: 'Version Info' } },
  // Row 3: Theme, status & controls (11)
  { file: 'sun', label: { zh: '白班模式', en: 'Day Mode' } },
  { file: 'moon', label: { zh: '夜班模式', en: 'Night Mode' } },
  { file: 'ok', label: { zh: '通过 / 正常', en: 'OK / Pass' } },
  { file: 'ng', label: { zh: '异常 / 失败', en: 'NG / Fail' } },
  { file: 'info', label: { zh: '提示信息', en: 'Info' } },
  { file: 'eye', label: { zh: '显示明文', en: 'Reveal' } },
  { file: 'save', label: { zh: '保存配置', en: 'Save' } },
  { file: 'plus', label: { zh: '新增条目', en: 'Add' } },
  { file: 'return', label: { zh: '返回上级', en: 'Return' } },
  { file: 'chevron', label: { zh: '展开箭头', en: 'Chevron' } },
  { file: 'close', label: { zh: '关闭弹窗', en: 'Close' } },
];

export function SchneiderDesignIconsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  return (
    <div className="sp-ds-slab sp-ds-icons">
      <div className="sp-ds-icons__grid">
        {SCHNEIDER_ICON_ASSETS.map((icon) => (
          <div
            key={icon.file}
            className="sp-ds-icons__cell"
            title={`${icon.file}.svg · ${icon.label[language]}`}
          >
            <Image
              src={`/prototypes/schneider-electric/vendor/assets/icons/${icon.file}.svg`}
              alt={icon.label[language]}
              width={20}
              height={20}
              unoptimized
              className="sp-ds-icons__glyph"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
