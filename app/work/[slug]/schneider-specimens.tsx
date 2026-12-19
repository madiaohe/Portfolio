'use client';

import Image from 'next/image';
import { useState } from 'react';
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
   Specimen 00A — Touch Ergonomics 2-Tile Matte Plate (Hand)
   Two side-by-side 0px-radius #f7f7f7 tiles sharing the exact same
   millimeter scale (1 mm = 9.0 u), with bottom-left specimen labels
   and a quiet technical caption strip underneath.
   ===================================================================== */
export function SchneiderTouchErgonomicsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="sp-ergo-wrap">
      <div className="sp-ergo-pair">
        {/* Left matte tile: Linear 15 px (3.0 mm) buried under gloved fingertip */}
        <div className="sp-ergo-col">
          <div className="sp-ergo-tile">
            <div className="sp-ergo-tile__stage">
              <svg
                viewBox="0 0 400 236"
                width="400"
                height="236"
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

                {/* Uniform 10 mm reference scale bar (1 mm = 9.0 u -> 90 u) */}
                <line
                  x1="16"
                  y1="18"
                  x2="106"
                  y2="18"
                  stroke="#969691"
                  strokeWidth="0.9"
                />
                <line
                  x1="16"
                  y1="13.5"
                  x2="16"
                  y2="22.5"
                  stroke="#969691"
                  strokeWidth="0.9"
                />
                <line
                  x1="61"
                  y1="15.5"
                  x2="61"
                  y2="20.5"
                  stroke="#b8b8b3"
                  strokeWidth="0.8"
                />
                <line
                  x1="106"
                  y1="13.5"
                  x2="106"
                  y2="22.5"
                  stroke="#969691"
                  strokeWidth="0.9"
                />
                <text x="114" y="21.5" className="sp-ergo__svg-note">
                  {zh ? '标尺 10 mm' : 'Scale 10 mm'}
                </text>

                {/* 3 stacked rows at exact 3.0 mm (27 u) height */}
                <rect
                  x="118"
                  y="84.3"
                  width="148"
                  height="27"
                  rx="2"
                  fill="#ffffff"
                  stroke="#d6d6d2"
                  strokeWidth="0.9"
                />
                <rect
                  x="118"
                  y="118.5"
                  width="148"
                  height="27"
                  rx="2"
                  fill="#fdecec"
                  stroke="#dc2626"
                  strokeWidth="1"
                />
                <text
                  x="192"
                  y="135"
                  textAnchor="middle"
                  className="sp-ergo__svg-btn-fail"
                >
                  To Run Mode
                </text>
                <rect
                  x="118"
                  y="152.7"
                  width="148"
                  height="27"
                  rx="2"
                  fill="#ffffff"
                  stroke="#d6d6d2"
                  strokeWidth="0.9"
                />

                {/* Gloved fingertip envelope: Ø 14 mm (126 u tall, y = 69..195) */}
                <ellipse
                  cx="192"
                  cy="132"
                  rx="48"
                  ry="63"
                  fill="rgba(255, 103, 13, 0.05)"
                  stroke="#ff670d"
                  strokeWidth="1.15"
                  strokeDasharray="3.5 3"
                />

                {/* CAD Dim 1 (Left of Row 2): Control height = 3.0 mm */}
                <line
                  x1="113"
                  y1="118.5"
                  x2="82"
                  y2="118.5"
                  stroke="#dc2626"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="113"
                  y1="145.5"
                  x2="82"
                  y2="145.5"
                  stroke="#dc2626"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="86"
                  y1="119"
                  x2="86"
                  y2="145"
                  stroke="#dc2626"
                  strokeWidth="0.95"
                  markerStart="url(#touch-l-arrow-red)"
                  markerEnd="url(#touch-l-arrow-red)"
                />
                <text
                  x="76"
                  y="129.5"
                  textAnchor="end"
                  className="sp-ergo__svg-fail"
                >
                  3.0 mm
                </text>
                <text
                  x="76"
                  y="143.5"
                  textAnchor="end"
                  className="sp-ergo__svg-note"
                >
                  15 px
                </text>

                {/* CAD Dim 2 (Right of Gloved Oval): Gloved fingertip span = 12–16 mm */}
                <line
                  x1="198"
                  y1="69"
                  x2="298"
                  y2="69"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="198"
                  y1="195"
                  x2="298"
                  y2="195"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="294"
                  y1="69.5"
                  x2="294"
                  y2="194.5"
                  stroke="#ff670d"
                  strokeWidth="0.95"
                  markerStart="url(#touch-l-arrow-orange)"
                  markerEnd="url(#touch-l-arrow-orange)"
                />
                <text x="304" y="129.5" className="sp-ergo__svg-accent">
                  12–16 mm
                </text>
                <text x="304" y="143.5" className="sp-ergo__svg-note">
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

        {/* Right matte tile: Physical floor 28 px (5.5 mm) + 3.0 mm clearance */}
        <div className="sp-ergo-col">
          <div className="sp-ergo-tile">
            <div className="sp-ergo-tile__stage">
              <svg
                viewBox="0 0 400 236"
                width="400"
                height="236"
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

                {/* Control 1 (target 5.5 mm = 49.5 u, y = 69..118.5 — top-aligned with left tile oval) */}
                <rect
                  x="62"
                  y="69"
                  width="160"
                  height="49.5"
                  rx="3"
                  fill="#008029"
                />
                <text
                  x="142"
                  y="97.5"
                  textAnchor="middle"
                  className="sp-ergo__svg-btn-pass"
                >
                  To Run Mode
                </text>

                {/* Control 2 (adjacent row, 3.0 mm = 27 u below -> y = 145.5..195 — bottom-aligned with left tile oval) */}
                <rect
                  x="62"
                  y="145.5"
                  width="160"
                  height="49.5"
                  rx="3"
                  fill="#ffffff"
                  stroke="#d6d6d2"
                  strokeWidth="0.9"
                />

                {/* ISO Chain Dimensioning (Right of Controls) */}
                <line
                  x1="227"
                  y1="69"
                  x2="260"
                  y2="69"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="227"
                  y1="118.5"
                  x2="260"
                  y2="118.5"
                  stroke="#ff670d"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                />
                <line
                  x1="227"
                  y1="145.5"
                  x2="260"
                  y2="145.5"
                  stroke="#b0b0ac"
                  strokeWidth="0.75"
                />

                {/* Segment 1: 5.5 mm control height */}
                <line
                  x1="256"
                  y1="69.5"
                  x2="256"
                  y2="118"
                  stroke="#ff670d"
                  strokeWidth="0.95"
                  markerStart="url(#touch-r-arrow-orange)"
                  markerEnd="url(#touch-r-arrow-orange)"
                />
                <text x="268" y="91" className="sp-ergo__svg-accent">
                  5.5 mm
                </text>
                <text x="268" y="105" className="sp-ergo__svg-note">
                  {zh ? '28 px 下限' : '28 px floor'}
                </text>

                {/* Segment 2: 3.0 mm row gap clearance */}
                <line
                  x1="256"
                  y1="119"
                  x2="256"
                  y2="145"
                  stroke="#8a8a86"
                  strokeWidth="0.95"
                  markerStart="url(#touch-r-arrow-gray)"
                  markerEnd="url(#touch-r-arrow-gray)"
                />
                <text x="268" y="130" className="sp-ergo__svg-dist">
                  3.0 mm
                </text>
                <text x="268" y="144" className="sp-ergo__svg-note">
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
            viewBox="0 0 800 248"
            width="800"
            height="248"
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

            {/* 16′ ISO floor cone: apex (92, 108) -> screen plane x = 516, y = 48..168 (span 120 u) */}
            <polygon
              points="92,108 516,48 516,168"
              fill="rgba(255, 103, 13, 0.055)"
            />
            <line
              x1="92"
              y1="108"
              x2="516"
              y2="48"
              stroke="#ff670d"
              strokeWidth="1.05"
            />
            <line
              x1="92"
              y1="108"
              x2="516"
              y2="168"
              stroke="#ff670d"
              strokeWidth="1.05"
            />

            {/* 7′ linear-scaled cone: exact 7/16 span -> y = 81.75..134.25 (span 52.5 u) */}
            <polygon
              points="92,108 516,81.75 516,134.25"
              fill="rgba(220, 38, 38, 0.085)"
            />
            <line
              x1="92"
              y1="108"
              x2="516"
              y2="81.75"
              stroke="#dc2626"
              strokeWidth="0.95"
              strokeDasharray="3.5 2.5"
            />
            <line
              x1="92"
              y1="108"
              x2="516"
              y2="134.25"
              stroke="#dc2626"
              strokeWidth="0.95"
              strokeDasharray="3.5 2.5"
            />

            {/* Center optical datum axis */}
            <line
              x1="92"
              y1="108"
              x2="516"
              y2="108"
              stroke="#ccccc7"
              strokeWidth="0.85"
              strokeDasharray="2 3"
            />

            {/* Concentric angle arcs */}
            <path
              d="M 250.4 85.6 A 160 160 0 0 1 250.4 130.4"
              fill="none"
              stroke="#ff670d"
              strokeWidth="1"
            />
            <text x="259" y="78" className="sp-ergo__svg-accent">
              16′
            </text>

            <path
              d="M 341.5 92.5 A 250 250 0 0 1 341.5 123.5"
              fill="none"
              stroke="#dc2626"
              strokeWidth="0.95"
            />
            <text x="350" y="103" className="sp-ergo__svg-fail">
              7′
            </text>

            {/* Minimalist architectural side-view eye */}
            <path
              d="M 48 108 C 58 96, 76 96, 88 108 C 76 120, 58 120, 48 108 Z"
              fill="#ffffff"
              stroke="#171717"
              strokeWidth="1.25"
            />
            <circle cx="76" cy="108" r="3.6" fill="#171717" />

            {/* 4.3" HMI screen cross-section plane */}
            <text
              x="518"
              y="18"
              textAnchor="middle"
              className="sp-ergo__svg-note"
            >
              {zh ? '4.3″ 屏面' : '4.3″ panel'}
            </text>
            <line
              x1="516"
              y1="28"
              x2="516"
              y2="188"
              stroke="#171717"
              strokeWidth="1.5"
            />
            <line
              x1="520"
              y1="28"
              x2="520"
              y2="188"
              stroke="#cfcfca"
              strokeWidth="0.9"
            />

            {/* Projected glyph height bars on active surface */}
            <line
              x1="516"
              y1="48"
              x2="516"
              y2="168"
              stroke="#ff670d"
              strokeWidth="3.2"
            />
            <line
              x1="516"
              y1="81.75"
              x2="516"
              y2="134.25"
              stroke="#dc2626"
              strokeWidth="3.2"
            />

            {/* Nested CAD Bracket 1 (Inner): 1.0 mm · 5.25 px · 7′ */}
            <line
              x1="524"
              y1="81.75"
              x2="560"
              y2="81.75"
              stroke="#dc2626"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="524"
              y1="134.25"
              x2="560"
              y2="134.25"
              stroke="#dc2626"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="556"
              y1="82.25"
              x2="556"
              y2="133.75"
              stroke="#dc2626"
              strokeWidth="0.95"
              markerStart="url(#vision-arrow-red)"
              markerEnd="url(#vision-arrow-red)"
            />
            <text x="566" y="104" className="sp-ergo__svg-fail">
              1.0 mm
            </text>
            <text x="566" y="118" className="sp-ergo__svg-note">
              5.25 px · 7′
            </text>

            {/* Nested CAD Bracket 2 (Outer): 2.2 mm · 11 px · 15–17′ */}
            <line
              x1="524"
              y1="48"
              x2="672"
              y2="48"
              stroke="#ff670d"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="524"
              y1="168"
              x2="672"
              y2="168"
              stroke="#ff670d"
              strokeOpacity="0.45"
              strokeWidth="0.75"
            />
            <line
              x1="668"
              y1="48.5"
              x2="668"
              y2="167.5"
              stroke="#ff670d"
              strokeWidth="0.95"
              markerStart="url(#vision-arrow-orange)"
              markerEnd="url(#vision-arrow-orange)"
            />
            <text x="678" y="104" className="sp-ergo__svg-accent">
              2.2 mm
            </text>
            <text x="678" y="118" className="sp-ergo__svg-note">
              11 px · 15–17′
            </text>

            {/* Bottom Viewing Distance CAD Dimension */}
            <line
              x1="92"
              y1="120"
              x2="92"
              y2="226"
              stroke="#d4d4cf"
              strokeWidth="0.75"
            />
            <line
              x1="516"
              y1="194"
              x2="516"
              y2="226"
              stroke="#d4d4cf"
              strokeWidth="0.75"
            />
            <line
              x1="92.5"
              y1="220"
              x2="515.5"
              y2="220"
              stroke="#8f8f8b"
              strokeWidth="0.95"
              markerStart="url(#vision-arrow-gray)"
              markerEnd="url(#vision-arrow-gray)"
            />
            <rect x="236" y="210" width="136" height="20" fill="#f7f7f7" />
            <text
              x="304"
              y="223.5"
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
        <div className="sp-floor__blueprint-meta">
          <span className="sp-mono sp-floor__blueprint-area">
            {zh ? `面积 ${current.areaPct}` : `${current.areaPct} area`}
          </span>
        </div>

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
        </svg>
      </div>

      {/* Band 3: Spacious 2-column 1:1 button comparator with live CAD height calipers */}
      <div className="sp-floor__compare">
        {/* Left column: Linear proportional scaling */}
        <div className={`sp-floor__cell ${naiveFails ? 'is-fail' : ''}`}>
          <span className="sp-floor__cell-title">
            {zh ? '等比缩放' : 'Linear scaling'}
          </span>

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
        </div>

        {/* Right column: Semantic density tier */}
        <div className="sp-floor__cell is-pass">
          <span className="sp-floor__cell-title">
            {zh ? `分档密度 · ${current.tier}` : `Density · ${current.tier}`}
          </span>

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
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 02 — Minimalist 6-Panel Structural Subtraction Plate (Tabs)
   Single 0px-radius #f7f7f7 matte gray slab holding only the flush
   6-panel Tabs and the real prototype screen in relative scale.
   ===================================================================== */
export function SchneiderScaleCutsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [activeIdx, setActiveIdx] = useState(0);

  const current = SCHNEIDER_PANELS[activeIdx];

  return (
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
          <Image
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
      <div className="sp-ergo-pair">
        {/* Left tile: Daylight #FFFFFF surface */}
        <div className="sp-ergo-tile sp-contrast-tile">
          <div className="sp-contrast__body">
            {/* Row 1: Naive bright green on white -> fails */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__row-head">
                <span className="sp-contrast__tag">
                  {zh ? '直接套用亮绿' : 'Naive bright green'}
                </span>
                <ContrastStatusMark pass={false} />
              </div>

              <div className="sp-contrast__sample is-light">
                <span
                  className="sp-contrast__sample-text"
                  style={{ color: '#3DCD58' }}
                >
                  ● 192.168.1.100 · Active
                </span>
              </div>
            </div>

            {/* Row 2: Swapped deep green on white -> passes */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__row-head">
                <span className="sp-contrast__tag is-pass">
                  {zh ? '白班压为深绿' : 'Daylight deep green'}
                </span>
                <ContrastStatusMark pass />
              </div>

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
            </div>
          </div>
        </div>

        {/* Right tile: Night #181E21 surface */}
        <div className="sp-ergo-tile sp-contrast-tile">
          <div className="sp-contrast__body">
            {/* Row 1: Naive deep green on dark -> fails */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__row-head">
                <span className="sp-contrast__tag">
                  {zh ? '直接沿用深绿' : 'Naive deep green'}
                </span>
                <ContrastStatusMark pass={false} />
              </div>

              <div className="sp-contrast__sample is-dark">
                <span
                  className="sp-contrast__sample-text"
                  style={{ color: '#008029' }}
                >
                  ● 192.168.1.100 · Active
                </span>
              </div>
            </div>

            {/* Row 2: Swapped bright green on dark + deep ink button label -> passes */}
            <div className="sp-contrast__row">
              <div className="sp-contrast__row-head">
                <span className="sp-contrast__tag is-pass">
                  {zh ? '夜班提亮为亮绿' : 'Night bright green'}
                </span>
                <ContrastStatusMark pass />
              </div>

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
