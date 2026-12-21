'use client';

import { useState } from 'react';
import type { HomeLanguage } from '@/lib/home-copy';
import './renbo-specimens.css';

/* =====================================================================
   Shared 20-segment semicircular arc path generator matching Renbo HMI
   ===================================================================== */
function buildArcSegmentPath(index: number, count = 20): string {
  const outer = 104;
  const inner = 92;
  const gap = 2.4 / 98;
  const start = (index * Math.PI) / count + gap / 2;
  const end = ((index + 1) * Math.PI) / count - gap / 2;
  const pt = (r: number, a: number) =>
    `${(116 - r * Math.cos(a)).toFixed(2)} ${(112 - r * Math.sin(a)).toFixed(2)}`;
  return `M${pt(outer, start)} A${outer} ${outer} 0 0 1 ${pt(outer, end)} L${pt(inner, end)} A${inner} ${inner} 0 0 0 ${pt(inner, start)} Z`;
}

const ARC_SEGMENTS = Array.from({ length: 20 }, (_, i) =>
  buildArcSegmentPath(i, 20),
);

/* =====================================================================
   Specimen 01 · Fixed 800 × 480 Canvas Anatomy & Zone Inspector
   ===================================================================== */
type CanvasZoneId = 'header' | 'dp-matrix' | 'right-rail' | 'bottom-nav';

const CANVAS_ZONES: {
  id: CanvasZoneId;
  tab: { zh: string; en: string };
  rect: string;
  spec: { zh: string; en: string };
  detail: { zh: string; en: string };
}[] = [
  {
    id: 'header',
    tab: { zh: '顶栏 52 px', en: 'Header 52 px' },
    rect: '800 × 52 px · #0B1F3A',
    spec: {
      zh: '品牌 · 内嵌报警槽（36 px）· 三语 / 手自动 · 时钟',
      en: 'Brand · 36 px inset alarm slot · Lang / Mode · Clock',
    },
    detail: {
      zh: '全屏所有页面常驻。报警横幅嵌在顶栏中段而非额外顶出一行，保住下方 372 px 主内容高度不跳动。',
      en: 'Persistent across every view. Nesting the 36 px alarm strip inside the header keeps the 372 px stage height locked with zero layout jump.',
    },
  },
  {
    id: 'dp-matrix',
    tab: { zh: '四级压差 512 px', en: '4× ΔP 512 px' },
    rect: '512 × 356 px · 2 × 2',
    spec: {
      zh: '20 段半圆弧表 · 40 px 等宽读数 · 1 px 内分隔线',
      en: '20-segment arc gauges · 40 px tabular numerals · 1 px grid',
    },
    detail: {
      zh: '占工作区三分之二宽，四级滤芯压差一次扫完。单卡独立着色，预警只点亮异常级，不污染其余三路。',
      en: 'Occupies two-thirds of the stage so all four filter stages read in one scan. Only the affected stage shifts tint while normal stages stay calm.',
    },
  },
  {
    id: 'right-rail',
    tab: { zh: '右列三态 264 px', en: 'Side Rail 264 px' },
    rect: '264 × 356 px · 3 Rows',
    spec: {
      zh: '双向入口负压 · 0–60 Hz 频率 · 回液泵动态流路图',
      en: 'Bidirectional inlet ΔP · 0–60 Hz · Return-pump flow schematic',
    },
    detail: {
      zh: '三张等高卡片各用最贴合其物理形态的图示：负压用中零双向条、频率用单向条、回液泵用液槽与管路流态图。',
      en: 'Three equal-height cards matched to physics: a center-zero bidirectional bar for vacuum, a linear bar for frequency, and an oil-path schematic for the pump.',
    },
  },
  {
    id: 'bottom-nav',
    tab: { zh: '底栏与启停 56 px', en: 'Nav & Cmd 56 px' },
    rect: '800 × 56 px · #0B1F3A',
    spec: {
      zh: '左 4 × 96 px 导航 · 右隔离 112 px 计时 + 48 px 圆形启停',
      en: 'Left 4×96 px nav · Right 112 px timer + 48 px circular command',
    },
    detail: {
      zh: '「看页面」靠左，「控设备」推至最右并用 25 px 留白与竖线物理隔离，避免切页时误碰主启停键。',
      en: 'Navigation stays left while machine power sits far right behind a 25 px divider gap, preventing accidental stops while switching screens.',
    },
  },
];

export function RenboCanvasAnatomySpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [zone, setZone] = useState<CanvasZoneId>('dp-matrix');
  const active = CANVAS_ZONES.find((z) => z.id === zone) ?? CANVAS_ZONES[1];

  return (
    <div className="rb-wrap">
      <div className="rb-slab">
        <div
          className="rb-rail rb-rail--4"
          role="tablist"
          aria-label={zh ? '800 × 480 分区结构' : '800 × 480 layout zones'}
        >
          {CANVAS_ZONES.map((item) => {
            const selected = item.id === zone;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`rb-rail__btn${selected ? ' is-active' : ''}`}
                onClick={() => setZone(item.id)}
              >
                {item.tab[language]}
              </button>
            );
          })}
        </div>

        <div className="rb-stage">
          <svg
            viewBox="0 0 640 392"
            className="rb-svg"
            aria-label={
              zh
                ? '800 × 480 工业触控屏分区结构示意：顶栏 52 px、左侧 512 px 四级压差矩阵、右侧 264 px 三态监控、底栏 56 px 导航与隔离启停键'
                : '800 × 480 industrial touchscreen anatomy: 52 px header, 512 px 4-stage differential pressure matrix, 264 px right telemetry rail, and 56 px bottom nav with isolated command button'
            }
          >
            {/* Outer screen coordinate calipers */}
            <line
              x1="44"
              y1="20"
              x2="604"
              y2="20"
              stroke="#b8b8b4"
              strokeWidth="0.9"
            />
            <line
              x1="44"
              y1="15"
              x2="44"
              y2="25"
              stroke="#b8b8b4"
              strokeWidth="0.9"
            />
            <line
              x1="604"
              y1="15"
              x2="604"
              y2="25"
              stroke="#b8b8b4"
              strokeWidth="0.9"
            />
            <text x="324" y="14" textAnchor="middle" className="rb-svg__dist">
              800 px (7&quot; · 16:9.6)
            </text>

            <line
              x1="28"
              y1="34"
              x2="28"
              y2="370"
              stroke="#b8b8b4"
              strokeWidth="0.9"
            />
            <line
              x1="23"
              y1="34"
              x2="33"
              y2="34"
              stroke="#b8b8b4"
              strokeWidth="0.9"
            />
            <line
              x1="23"
              y1="370"
              x2="33"
              y2="370"
              stroke="#b8b8b4"
              strokeWidth="0.9"
            />
            <text
              x="21"
              y="202"
              textAnchor="middle"
              transform="rotate(-90 21 202)"
              className="rb-svg__dist"
            >
              480 px
            </text>

            {/* Screen frame: 560 x 336 (exact 0.7x scale of 800 x 480) */}
            <g transform="translate(44 34)">
              {/* Canvas bg */}
              <rect
                x="0"
                y="0"
                width="560"
                height="336"
                fill="#eaf0f5"
                stroke="#c8cdd2"
                strokeWidth="1"
              />

              {/* 1. Header: 560 x 36.4 (52 * 0.7) */}
              <g
                className="rb-zone-hit"
                onClick={() => setZone('header')}
                opacity={zone === 'header' ? 1 : 0.76}
              >
                <rect x="0" y="0" width="560" height="36.4" fill="#0b1f3a" />
                <rect
                  x="10"
                  y="11"
                  width="68"
                  height="14"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1"
                  opacity="0.7"
                />
                <text
                  x="44"
                  y="21"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="7.5"
                  fontWeight="700"
                  letterSpacing="0.8"
                >
                  RAINBOW
                </text>
                {/* Inset yellow warning banner */}
                <rect
                  x="96"
                  y="6"
                  width="318"
                  height="24.4"
                  rx="2.5"
                  fill="#ffd633"
                />
                <text
                  x="110"
                  y="21"
                  fill="#241800"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  {zh
                    ? '三级压差 · 压差偏高 · 可继续运行'
                    : 'Stage 3 ΔP · High pressure · Operation permitted'}
                </text>
                {/* Right header controls */}
                <circle
                  cx="434"
                  cy="18.2"
                  r="10"
                  fill="none"
                  stroke="#536570"
                  strokeWidth="1"
                />
                <circle
                  cx="462"
                  cy="18.2"
                  r="10"
                  fill="none"
                  stroke="#536570"
                  strokeWidth="1"
                />
                <text
                  x="462"
                  y="21"
                  textAnchor="middle"
                  fill="#d6e2e8"
                  fontSize="8"
                  fontWeight="700"
                >
                  M
                </text>
                <text
                  x="550"
                  y="16"
                  textAnchor="end"
                  fill="#f3f7f9"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  11:57
                </text>
                <text
                  x="550"
                  y="27"
                  textAnchor="end"
                  fill="#aab7be"
                  fontSize="7"
                >
                  2026/12/18
                </text>
                {zone === 'header' ? (
                  <rect
                    x="0.75"
                    y="0.75"
                    width="558.5"
                    height="35"
                    fill="none"
                    stroke="#ff670d"
                    strokeWidth="2"
                  />
                ) : null}
              </g>

              {/* 2. Left 2x2 Differential Pressure Matrix: 512*0.7=358.4 x 249.2 */}
              <g
                className="rb-zone-hit"
                onClick={() => setZone('dp-matrix')}
                opacity={zone === 'dp-matrix' ? 1 : 0.7}
              >
                <rect
                  x="5.6"
                  y="42"
                  width="358.4"
                  height="249.2"
                  rx="2.5"
                  fill="#ffffff"
                  stroke="#dce4ed"
                  strokeWidth="1"
                />
                {/* 2x2 internal 1px dividers */}
                <line
                  x1="184.8"
                  y1="42"
                  x2="184.8"
                  y2="291.2"
                  stroke="#dce4ed"
                  strokeWidth="1"
                />
                <line
                  x1="5.6"
                  y1="166.6"
                  x2="364"
                  y2="166.6"
                  stroke="#dce4ed"
                  strokeWidth="1"
                />
                {/* Stage 3 warm amber cell */}
                <rect
                  x="6.1"
                  y="167.1"
                  width="178.2"
                  height="123.6"
                  fill="#fffdf8"
                  stroke="#e7c68e"
                  strokeWidth="1"
                />
                {[
                  {
                    x: 5.6,
                    y: 42,
                    label: zh ? '一级压差' : 'Stage 1 ΔP',
                    val: '320',
                    ratio: 0.16,
                    color: '#3c77bb',
                    dot: '#18845e',
                  },
                  {
                    x: 184.8,
                    y: 42,
                    label: zh ? '二级压差' : 'Stage 2 ΔP',
                    val: '560',
                    ratio: 0.28,
                    color: '#3c77bb',
                    dot: '#18845e',
                  },
                  {
                    x: 5.6,
                    y: 166.6,
                    label: zh ? '三级压差' : 'Stage 3 ΔP',
                    val: '1,280',
                    ratio: 0.64,
                    color: '#c18d37',
                    dot: '#82571f',
                  },
                  {
                    x: 184.8,
                    y: 166.6,
                    label: zh ? '四级压差' : 'Stage 4 ΔP',
                    val: '410',
                    ratio: 0.205,
                    color: '#3c77bb',
                    dot: '#18845e',
                  },
                ].map((ch) => {
                  const filled = Math.round(ch.ratio * 20);
                  return (
                    <g key={ch.label} transform={`translate(${ch.x} ${ch.y})`}>
                      <text
                        x="12"
                        y="18"
                        fill="#20344e"
                        fontSize="8.5"
                        fontWeight="700"
                      >
                        {ch.label}
                      </text>
                      <circle cx="166" cy="14" r="3" fill={ch.dot} />
                      <g transform="translate(23 24) scale(0.58)">
                        {ARC_SEGMENTS.map((d, idx) => (
                          <path
                            key={idx}
                            d={d}
                            fill={idx < filled ? ch.color : '#e8eef5'}
                          />
                        ))}
                      </g>
                      <text
                        x="90"
                        y="88"
                        textAnchor="middle"
                        fill="#203d60"
                        fontSize="21"
                        fontWeight="700"
                      >
                        {ch.val}
                      </text>
                      <text
                        x="90"
                        y="101"
                        textAnchor="middle"
                        fill="#64758a"
                        fontSize="8"
                      >
                        Pa
                      </text>
                    </g>
                  );
                })}
                {zone === 'dp-matrix' ? (
                  <rect
                    x="5.6"
                    y="42"
                    width="358.4"
                    height="249.2"
                    fill="none"
                    stroke="#ff670d"
                    strokeWidth="2"
                  />
                ) : null}
              </g>

              {/* 3. Right Rail (264*0.7=184.8 x 249.2, 3 equal cards) */}
              <g
                className="rb-zone-hit"
                onClick={() => setZone('right-rail')}
                opacity={zone === 'right-rail' ? 1 : 0.7}
              >
                {/* Inlet card */}
                <rect
                  x="369.6"
                  y="42"
                  width="184.8"
                  height="79.3"
                  rx="2.5"
                  fill="#ffffff"
                  stroke="#dce4ed"
                  strokeWidth="1"
                />
                <text
                  x="379"
                  y="56"
                  fill="#20344e"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  {zh ? '入口压力' : 'Inlet pressure'}
                </text>
                <text
                  x="545"
                  y="79"
                  textAnchor="end"
                  fill="#203d60"
                  fontSize="15"
                  fontWeight="700"
                >
                  −800{' '}
                  <tspan fontSize="8" fill="#75869b">
                    Pa
                  </tspan>
                </text>
                {/* Bidirectional 12-segment inlet bar */}
                {Array.from({ length: 12 }, (_, idx) => {
                  const neg = idx < 6;
                  const bx = neg ? 380 + idx * 12.6 : 468 + (idx - 6) * 12.6;
                  const activeBar = neg && idx >= 3;
                  return (
                    <rect
                      key={idx}
                      x={bx}
                      y="90"
                      width="10.5"
                      height="8"
                      rx="1.2"
                      fill={activeBar ? '#3c77bb' : '#e8eef5'}
                    />
                  );
                })}
                <line
                  x1="461"
                  y1="88"
                  x2="461"
                  y2="100"
                  stroke="#59738f"
                  strokeWidth="1.4"
                />
                <text x="380" y="111" fill="#75869b" fontSize="7">
                  −2000
                </text>
                <text
                  x="461"
                  y="111"
                  textAnchor="middle"
                  fill="#59738f"
                  fontSize="7"
                >
                  0
                </text>
                <text
                  x="544"
                  y="111"
                  textAnchor="end"
                  fill="#75869b"
                  fontSize="7"
                >
                  +2000
                </text>

                {/* Frequency card */}
                <rect
                  x="369.6"
                  y="126.9"
                  width="184.8"
                  height="79.3"
                  rx="2.5"
                  fill="#ffffff"
                  stroke="#dce4ed"
                  strokeWidth="1"
                />
                <text
                  x="379"
                  y="141"
                  fill="#20344e"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  {zh ? '运行频率' : 'Frequency'}
                </text>
                <text
                  x="545"
                  y="164"
                  textAnchor="end"
                  fill="#203d60"
                  fontSize="15"
                  fontWeight="700"
                >
                  42.5{' '}
                  <tspan fontSize="8" fill="#75869b">
                    Hz
                  </tspan>
                </text>
                {Array.from({ length: 12 }, (_, idx) => (
                  <rect
                    key={idx}
                    x={380 + idx * 13.7}
                    y="175"
                    width="11.5"
                    height="8"
                    rx="1.2"
                    fill={idx < 9 ? '#3c77bb' : '#e8eef5'}
                    opacity={idx === 8 ? 0.55 : 1}
                  />
                ))}
                <text x="380" y="196" fill="#75869b" fontSize="7">
                  0
                </text>
                <text
                  x="462"
                  y="196"
                  textAnchor="middle"
                  fill="#75869b"
                  fontSize="7"
                >
                  30
                </text>
                <text
                  x="544"
                  y="196"
                  textAnchor="end"
                  fill="#75869b"
                  fontSize="7"
                >
                  60
                </text>

                {/* Return pump card */}
                <rect
                  x="369.6"
                  y="211.8"
                  width="184.8"
                  height="79.4"
                  rx="2.5"
                  fill="#ffffff"
                  stroke="#dce4ed"
                  strokeWidth="1"
                />
                <text
                  x="379"
                  y="226"
                  fill="#20344e"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  {zh ? '回液泵' : 'Return pump'}
                </text>
                <circle cx="543" cy="222" r="3" fill="#18845e" />
                {/* Miniature pump flow schematic */}
                <g transform="translate(382 238) scale(0.67)">
                  <path
                    d="M4 34v18a4 4 0 0 0 4 4h88a4 4 0 0 0 4-4V34"
                    fill="#f7f9fb"
                    stroke="#60788f"
                    strokeWidth="1.8"
                  />
                  <path d="M6 46h92v8H6z" fill="#b78135" fillOpacity="0.22" />
                  <rect
                    x="60"
                    y="6"
                    width="24"
                    height="20"
                    rx="4"
                    fill="#edf2f6"
                    stroke="#60788f"
                    strokeWidth="1.6"
                  />
                  <rect
                    x="64"
                    y="30"
                    width="16"
                    height="22"
                    rx="3"
                    fill="#edf2f6"
                    stroke="#60788f"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M80 36h28a4 4 0 0 0 4-4v-8a4 4 0 0 1 4-4h84a4 4 0 0 1 4 4v12"
                    fill="none"
                    stroke="#afbfce"
                    strokeWidth="6"
                  />
                  <path
                    d="M80 36h28a4 4 0 0 0 4-4v-8a4 4 0 0 1 4-4h84a4 4 0 0 1 4 4v12"
                    fill="none"
                    stroke="#b78135"
                    strokeWidth="2.2"
                    strokeDasharray="6 10"
                  />
                  <path
                    d="M184 36v16a4 4 0 0 0 4 4h44a4 4 0 0 0 4-4V36"
                    fill="#f7f9fb"
                    stroke="#60788f"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M186 46h48v8h-48z"
                    fill="#b78135"
                    fillOpacity="0.22"
                  />
                </g>

                {zone === 'right-rail' ? (
                  <rect
                    x="369.6"
                    y="42"
                    width="184.8"
                    height="249.2"
                    fill="none"
                    stroke="#ff670d"
                    strokeWidth="2"
                  />
                ) : null}
              </g>

              {/* 4. Bottom Nav: 560 x 39.2 (56 * 0.7) */}
              <g
                className="rb-zone-hit"
                onClick={() => setZone('bottom-nav')}
                opacity={zone === 'bottom-nav' ? 1 : 0.76}
              >
                <rect
                  x="0"
                  y="296.8"
                  width="560"
                  height="39.2"
                  fill="#0b1f3a"
                />
                <rect
                  x="0"
                  y="296.8"
                  width="67.2"
                  height="39.2"
                  fill="#3f7bc6"
                />
                {[
                  zh ? '主界面' : 'Overview',
                  zh ? '报警' : 'Alarms',
                  zh ? '参数' : 'Monitor',
                  zh ? '设置' : 'Settings',
                ].map((label, idx) => (
                  <g key={label}>
                    <text
                      x={33.6 + idx * 67.2}
                      y="320"
                      textAnchor="middle"
                      fill={idx === 0 ? '#ffffff' : '#cbd8e1'}
                      fontSize="8.2"
                      fontWeight={idx === 0 ? '700' : '400'}
                    >
                      {label}
                    </text>
                    <line
                      x1={(idx + 1) * 67.2}
                      y1="296.8"
                      x2={(idx + 1) * 67.2}
                      y2="336"
                      stroke="#01060d"
                      strokeWidth="1"
                    />
                  </g>
                ))}
                {/* Alarm badge on nav */}
                <circle cx="111" cy="306" r="5" fill="#ae752b" />
                <text
                  x="111"
                  y="309"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="6.5"
                  fontWeight="700"
                >
                  1
                </text>
                {/* Runtime + divider + 48px circular command */}
                <text
                  x="502"
                  y="314"
                  textAnchor="end"
                  fill="#ffffff"
                  fontSize="9"
                  fontFamily="ui-monospace, monospace"
                >
                  00:12:48
                </text>
                <text
                  x="502"
                  y="326"
                  textAnchor="end"
                  fill="#aab7be"
                  fontSize="7"
                >
                  {zh ? '本次运行' : 'Current run'}
                </text>
                <line
                  x1="511"
                  y1="309"
                  x2="511"
                  y2="324"
                  stroke="#01060d"
                  strokeWidth="1.2"
                />
                <circle cx="537" cy="316.4" r="16" fill="#c94753" />
                <rect
                  x="531.5"
                  y="310.9"
                  width="11"
                  height="11"
                  rx="1"
                  fill="#ffffff"
                />
                {zone === 'bottom-nav' ? (
                  <rect
                    x="0.75"
                    y="297.5"
                    width="558.5"
                    height="37.7"
                    fill="none"
                    stroke="#ff670d"
                    strokeWidth="2"
                  />
                ) : null}
              </g>
            </g>

            {/* Bottom proportion ticks */}
            <text x="224" y="385" textAnchor="middle" className="rb-svg__note">
              512 px (65.3%)
            </text>
            <text x="506" y="385" textAnchor="middle" className="rb-svg__note">
              264 px (33.7%)
            </text>
          </svg>

          <div className="rb-inspector-bar">
            <div className="rb-inspector-bar__top">
              <span className="rb-mono rb-inspector-bar__rect">
                {active.rect}
              </span>
              <span className="rb-inspector-bar__spec">
                {active.spec[language]}
              </span>
            </div>
            <p className="rb-inspector-bar__detail">
              {active.detail[language]}
            </p>
          </div>
        </div>
      </div>

      <div className="rb-note">
        <span>
          {zh
            ? '点击上方分区或示意画板，查看 800 × 480 像素预算分配'
            : 'Select any zone above or on the blueprint to inspect the 800 × 480 pixel budget'}
        </span>
        <span className="rb-mono">6 Type Sizes · 2 Weights · 0 Scroll</span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 02 · Four-State Alarm Priority & Color Role Decoupling
   ===================================================================== */
type AlarmStateId = 'normal' | 'warning' | 'maintenance' | 'fault';

const ALARM_STATES: {
  id: AlarmStateId;
  label: { zh: string; en: string };
  pressure: number;
  bannerBg: string | null;
  bannerText: string;
  bannerCopy: { zh: string; en: string };
  cardBg: string;
  cardBorder: string;
  arcColor: string;
  dotColor: string;
  statusTag: { zh: string; en: string };
  cmdBg: string;
  cmdText: string;
  cmdLabel: { zh: string; en: string };
  cmdDisabled: boolean;
  swatches: { role: { zh: string; en: string }; hex: string }[];
}[] = [
  {
    id: 'normal',
    label: { zh: '运行正常', en: 'Normal' },
    pressure: 760,
    bannerBg: null,
    bannerText: '#aab7be',
    bannerCopy: {
      zh: '报警槽静默隐藏 · 顶栏只留品牌与系统态',
      en: 'Alarm slot stays hidden · Header remains quiet',
    },
    cardBg: '#ffffff',
    cardBorder: '#dce4ed',
    arcColor: '#3c77bb',
    dotColor: '#18845e',
    statusTag: { zh: '0 ≤ 760 ≤ ① 1200 Pa', en: '0 ≤ 760 ≤ ① 1200 Pa' },
    cmdBg: '#c94753',
    cmdText: '#ffffff',
    cmdLabel: { zh: '运行中 · 一键停止', en: 'Running · 1-Tap Stop' },
    cmdDisabled: false,
    swatches: [
      { role: { zh: '框架深蓝', en: 'Frame Navy' }, hex: '#0B1F3A' },
      { role: { zh: '读数弧蓝', en: 'Gauge Blue' }, hex: '#3C77BB' },
      { role: { zh: '运行态绿', en: 'Status Green' }, hex: '#18845E' },
      { role: { zh: '停止命令', en: 'Stop Cmd' }, hex: '#C94753' },
    ],
  },
  {
    id: 'warning',
    label: { zh: '压差偏高', en: 'Warning' },
    pressure: 1280,
    bannerBg: '#ffd633',
    bannerText: '#241800',
    bannerCopy: {
      zh: '三级压差 · 压差偏高 · 可继续运行',
      en: 'Stage 3 ΔP · High pressure · Operation permitted',
    },
    cardBg: '#fffdf8',
    cardBorder: '#e7c68e',
    arcColor: '#c18d37',
    dotColor: '#82571f',
    statusTag: {
      zh: '① 1200 < 1280 ≤ ② 1800 Pa',
      en: '① 1200 < 1280 ≤ ② 1800 Pa',
    },
    cmdBg: '#c94753',
    cmdText: '#ffffff',
    cmdLabel: { zh: '可继续运行 · 可停机', en: 'Permitted · Stop Ready' },
    cmdDisabled: false,
    swatches: [
      { role: { zh: '横幅警示黄', en: 'Banner Yellow' }, hex: '#FFD633' },
      { role: { zh: '横幅深墨字', en: 'Banner Ink' }, hex: '#241800' },
      { role: { zh: '仪表暖琥珀', en: 'Gauge Amber' }, hex: '#C18D37' },
      { role: { zh: '卡片浅暖底', en: 'Card Tint' }, hex: '#FFFDF8' },
    ],
  },
  {
    id: 'maintenance',
    label: { zh: '需换滤芯', en: 'Replace Filter' },
    pressure: 1860,
    bannerBg: '#ffd633',
    bannerText: '#241800',
    bannerCopy: {
      zh: '三级压差 · 需换滤芯 · 可继续运行',
      en: 'Stage 3 ΔP · Replace filter · Operation permitted',
    },
    cardBg: '#fff9fa',
    cardBorder: '#e5a5aa',
    arcColor: '#ca414b',
    dotColor: '#b33b49',
    statusTag: {
      zh: '1860 > ② 1800 Pa · 待换芯',
      en: '1860 > ② 1800 Pa · Replace',
    },
    cmdBg: '#c94753',
    cmdText: '#ffffff',
    cmdLabel: { zh: '优先级高于压差偏高', en: 'Outranks high-ΔP warning' },
    cmdDisabled: false,
    swatches: [
      { role: { zh: '横幅警示黄', en: 'Banner Yellow' }, hex: '#FFD633' },
      { role: { zh: '卡片换芯红', en: 'Gauge Crimson' }, hex: '#CA414B' },
      { role: { zh: '卡片警示描边', en: 'Card Border' }, hex: '#E5A5AA' },
      { role: { zh: '状态红字', en: 'Status Red' }, hex: '#B33B49' },
    ],
  },
  {
    id: 'fault',
    label: { zh: '故障停机', en: 'Fault Stop' },
    pressure: 0,
    bannerBg: '#e02020',
    bannerText: '#ffffff',
    bannerCopy: {
      zh: '风机故障 · 设备已停机',
      en: 'Fan fault · System stopped',
    },
    cardBg: '#fff9fa',
    cardBorder: '#e5a5aa',
    arcColor: '#ca414b',
    dotColor: '#b33b49',
    statusTag: {
      zh: '故障锁存 · 未复位禁启',
      en: 'Fault latched · Start locked',
    },
    cmdBg: '#42515a',
    cmdText: '#aab7be',
    cmdLabel: { zh: '启动已物理禁用', en: 'Start Blocked Until Reset' },
    cmdDisabled: true,
    swatches: [
      { role: { zh: '停机故障红', en: 'Fault Banner' }, hex: '#E02020' },
      { role: { zh: '白字高对比', en: 'Fault Text' }, hex: '#FFFFFF' },
      { role: { zh: '卡片故障红', en: 'Card Fault' }, hex: '#CA414B' },
      { role: { zh: '禁启暗灰键', en: 'Locked Cmd' }, hex: '#42515A' },
    ],
  },
];

export function RenboAlarmMatrixSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [stateId, setStateId] = useState<AlarmStateId>('warning');
  const current =
    ALARM_STATES.find((item) => item.id === stateId) ?? ALARM_STATES[1];
  const filled = Math.round((current.pressure / 2000) * 20);

  return (
    <div className="rb-wrap">
      <div className="rb-slab">
        <div
          className="rb-rail rb-rail--4"
          role="tablist"
          aria-label={
            zh
              ? '报警级别与色彩解耦模拟'
              : 'Alarm priority & color role switcher'
          }
        >
          {ALARM_STATES.map((item) => {
            const selected = item.id === stateId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`rb-rail__btn${selected ? ' is-active' : ''}`}
                onClick={() => setStateId(item.id)}
              >
                {item.label[language]}
              </button>
            );
          })}
        </div>

        <div className="rb-stage rb-alarm-stage">
          {/* 1. Authentic Header Alarm Banner Slot */}
          <div className="rb-alarm-header">
            <span className="rb-alarm-header__brand">RAINBOW</span>
            <div
              className="rb-alarm-banner"
              style={
                current.bannerBg
                  ? {
                      background: current.bannerBg,
                      color: current.bannerText,
                      borderColor:
                        current.id === 'fault' ? '#980b0b' : 'transparent',
                    }
                  : undefined
              }
              data-silent={current.bannerBg ? 'false' : 'true'}
            >
              {current.bannerBg ? (
                <span className="rb-alarm-banner__icon" aria-hidden="true">
                  ▲
                </span>
              ) : null}
              <span className="rb-alarm-banner__msg">
                {current.bannerCopy[language]}
              </span>
              {current.bannerBg ? (
                <span className="rb-alarm-banner__arrow" aria-hidden="true">
                  ›
                </span>
              ) : null}
            </div>
          </div>

          {/* 2. Side-by-side: Stage 3 Card vs Bottom Command vs Decoupled Swatches */}
          <div className="rb-alarm-grid">
            <div
              className="rb-dp-sample"
              style={{
                background: current.cardBg,
                boxShadow: `inset 0 0 0 1px ${current.cardBorder}`,
              }}
            >
              <div className="rb-dp-sample__head">
                <span>{zh ? '三级压差' : 'Stage 3 ΔP'}</span>
                <span
                  className="rb-dp-sample__dot"
                  style={{ background: current.dotColor }}
                />
              </div>
              <div className="rb-dp-sample__plot">
                <svg viewBox="0 0 232 126" className="rb-dp-sample__svg">
                  {ARC_SEGMENTS.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill={idx < filled ? current.arcColor : '#e8eef5'}
                    />
                  ))}
                  <text
                    x="116"
                    y="92"
                    textAnchor="middle"
                    fill="#203d60"
                    fontSize="36"
                    fontWeight="700"
                  >
                    {current.pressure.toLocaleString('en-US')}
                  </text>
                  <text
                    x="116"
                    y="110"
                    textAnchor="middle"
                    fill="#64758a"
                    fontSize="12"
                  >
                    Pa
                  </text>
                </svg>
              </div>
              <div className="rb-mono rb-dp-sample__band">
                {current.statusTag[language]}
              </div>
            </div>

            <div className="rb-alarm-meta">
              <div className="rb-cmd-preview">
                <div className="rb-cmd-preview__nav">
                  <div className="rb-cmd-preview__time">
                    <span>
                      {current.id === 'fault' ? '00:00:00' : '00:12:48'}
                    </span>
                    <small>{zh ? '本次运行' : 'Current run'}</small>
                  </div>
                  <span className="rb-cmd-preview__sep" aria-hidden="true" />
                  <span
                    className="rb-cmd-preview__btn"
                    style={{
                      background: current.cmdBg,
                      color: current.cmdText,
                    }}
                    aria-label={current.cmdLabel[language]}
                  >
                    {current.cmdDisabled ? '▶' : '■'}
                  </span>
                </div>
                <span className="rb-cmd-preview__caption">
                  {current.cmdLabel[language]}
                </span>
              </div>

              <div className="rb-swatches">
                {current.swatches.map((swatch) => (
                  <div key={swatch.hex} className="rb-swatch">
                    <span
                      className="rb-swatch__chip"
                      style={{ background: swatch.hex }}
                    />
                    <span className="rb-swatch__role">
                      {swatch.role[language]}
                    </span>
                    <span className="rb-mono rb-swatch__hex">{swatch.hex}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rb-note">
        <span>
          {zh
            ? '优先级：风机故障 > 需换滤芯 > 压差偏高 > 异常已解除 · 待复位'
            : 'Priority: Fan Fault > Replace Filter > High ΔP > Cleared · Reset Required'}
        </span>
        <span className="rb-mono">colors.css v0.5 · Decoupled Roles</span>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 03 · Asymmetric Start/Stop Flow & Reading Honesty
   ===================================================================== */
type ControlPhase = 'running' | 'stopped' | 'confirm' | 'starting' | 'blocked';

export function RenboAsymmetricControlSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [phase, setPhase] = useState<ControlPhase>('running');

  const handlePrimaryClick = () => {
    if (phase === 'running') {
      setPhase('stopped');
    } else if (phase === 'stopped') {
      setPhase('confirm');
    } else if (phase === 'starting') {
      setPhase('running');
    }
  };

  return (
    <div className="rb-wrap">
      <div className="rb-pair">
        {/* Left tile: Asymmetric Start / Stop Interactive Loop */}
        <div className="rb-col">
          <div className="rb-tile">
            <div className="rb-tile__head">
              <span className="rb-mono rb-tile__tag">
                {zh ? '非对称启停路径' : 'Asymmetric Command Path'}
              </span>
              <div className="rb-pill-row">
                <button
                  type="button"
                  className={`rb-mini-btn${phase !== 'blocked' ? ' is-active' : ''}`}
                  onClick={() => setPhase('running')}
                >
                  {zh ? '就地可控' : 'Local'}
                </button>
                <button
                  type="button"
                  className={`rb-mini-btn${phase === 'blocked' ? ' is-active' : ''}`}
                  onClick={() => setPhase('blocked')}
                >
                  {zh ? '故障/远程锁止' : 'Locked'}
                </button>
              </div>
            </div>

            <div className="rb-tile__body">
              <div className="rb-ctrl-box">
                <div className="rb-ctrl-box__status">
                  <span className={`rb-ctrl-badge is-${phase}`}>
                    {phase === 'running'
                      ? zh
                        ? '运行中 · 1 键直停'
                        : 'Running · 1-Tap Stop'
                      : phase === 'stopped'
                        ? zh
                          ? '已停止 · 启动需确认'
                          : 'Stopped · Confirm to Start'
                        : phase === 'confirm'
                          ? zh
                            ? '弹窗确认 · 默认聚焦取消'
                            : 'Modal Confirm · Cancel Focused'
                          : phase === 'starting'
                            ? zh
                              ? '启动中 · 1200 ms 扫表自检'
                              : 'Starting · 1200 ms Sweep'
                            : zh
                              ? '已联锁禁启（故障未复位 / 远程）'
                              : 'Start Blocked (Fault / Remote)'}
                  </span>
                </div>

                {phase === 'confirm' ? (
                  <div className="rb-confirm-mock">
                    <p className="rb-confirm-mock__text">
                      {zh
                        ? '确认启动设备？确认后设备将进入启动流程。'
                        : 'Start the device? Confirm to begin the startup sequence.'}
                    </p>
                    <div className="rb-confirm-mock__actions">
                      <button
                        type="button"
                        className="rb-confirm-mock__cancel"
                        onClick={() => setPhase('stopped')}
                      >
                        {zh ? '取消（默认焦点）' : 'Cancel (Focused)'}
                      </button>
                      <button
                        type="button"
                        className="rb-confirm-mock__ok"
                        onClick={() => setPhase('starting')}
                      >
                        {zh ? '确认启动' : 'Start device'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rb-ctrl-stage">
                    <button
                      type="button"
                      className={`rb-round-cmd is-${phase}`}
                      disabled={phase === 'blocked'}
                      onClick={handlePrimaryClick}
                      aria-label={
                        phase === 'running'
                          ? zh
                            ? '模拟一键停机'
                            : 'Simulate one-tap stop'
                          : phase === 'stopped'
                            ? zh
                              ? '模拟点击启动触发确认'
                              : 'Simulate start confirmation'
                            : zh
                              ? '进入稳定运行'
                              : 'Finish startup'
                      }
                    >
                      {phase === 'running'
                        ? '■'
                        : phase === 'starting'
                          ? '↻'
                          : '▶'}
                    </button>
                    <div className="rb-ctrl-stage__hint">
                      <strong>
                        {phase === 'running'
                          ? zh
                            ? '点红键：0 弹窗 · 700 ms 退潮停机'
                            : 'Tap Red: 0 modal · 700 ms spin-down'
                          : phase === 'stopped'
                            ? zh
                              ? '点绿键：强制二次确认防误启'
                              : 'Tap Green: mandatory confirm gate'
                            : phase === 'starting'
                              ? zh
                                ? '0–450 ms 满量程上扫 → 800 ms 回零 → 1200 ms 落稳'
                                : '0–450 ms full sweep → 800 ms zero → 1200 ms settle'
                              : zh
                                ? '故障锁存或远程控制下物理置灰禁用'
                                : 'Physically disabled while faulted or remote'}
                      </strong>
                      <span>
                        {phase === 'starting'
                          ? zh
                            ? '再次点击按钮模拟进入稳定运行'
                            : 'Click again to complete startup'
                          : phase === 'blocked'
                            ? zh
                              ? '切回「就地可控」恢复交互'
                              : 'Switch back to Local to test'
                            : zh
                              ? '点击左侧 48 px 圆形按钮亲自体验'
                              : 'Click the 48 px circular button to step through'}
                      </span>
                    </div>
                  </div>
                )}

                {/* 1200ms startup sweep timeline */}
                <div className="rb-timeline">
                  <div className="rb-timeline__bar">
                    <span
                      className={`rb-timeline__seg${phase === 'starting' ? ' is-lit' : ''}`}
                      style={{ width: '37.5%' }}
                    >
                      0–450 ms
                    </span>
                    <span
                      className={`rb-timeline__seg${phase === 'starting' ? ' is-lit-mid' : ''}`}
                      style={{ width: '29.2%' }}
                    >
                      450–800
                    </span>
                    <span
                      className={`rb-timeline__seg${phase === 'running' || phase === 'starting' ? ' is-lit-end' : ''}`}
                      style={{ width: '33.3%' }}
                    >
                      800–1200
                    </span>
                  </div>
                  <div className="rb-timeline__labels">
                    <span>{zh ? '弧表满扫自检' : 'Arc sweep'}</span>
                    <span>{zh ? '归零（数字为 0）' : 'Zero return'}</span>
                    <span>{zh ? '读数平稳建立' : 'Readings settle'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="rb-col__caption">
            {zh
              ? '停机零门槛、启动二次确认，配合仪表扫表建立物理信任感'
              : 'Zero-friction stop, confirmed start, and deterministic sweep feedback'}
          </p>
        </div>

        {/* Right tile: Honest 4-State Reading Semantics */}
        <div className="rb-col">
          <div className="rb-tile">
            <div className="rb-tile__head">
              <span className="rb-mono rb-tile__tag">
                {zh ? '读数四态诚实隔离' : 'Honest 4-State Telemetry'}
              </span>
              <span className="rb-mono rb-tile__tag">0 ≠ —</span>
            </div>

            <div className="rb-tile__body">
              <div className="rb-readings-grid">
                <div className="rb-read-card">
                  <div className="rb-read-card__head">
                    <span>{zh ? '正常读数' : 'Valid'}</span>
                    <span className="rb-read-dot is-ok" />
                  </div>
                  <div className="rb-read-card__val">
                    −800 <small>Pa</small>
                  </div>
                  <span className="rb-read-card__note">
                    {zh ? '实时采样有效' : 'Live sensor reading'}
                  </span>
                </div>

                <div className="rb-read-card">
                  <div className="rb-read-card__head">
                    <span>{zh ? '真实零值' : 'True Zero'}</span>
                    <span className="rb-read-dot is-ok" />
                  </div>
                  <div className="rb-read-card__val">
                    0 <small>Pa</small>
                  </div>
                  <span className="rb-read-card__note">
                    {zh ? '停机静压确实为 0' : 'Verified 0 at rest'}
                  </span>
                </div>

                <div className="rb-read-card is-missing">
                  <div className="rb-read-card__head">
                    <span>{zh ? '信号丢失' : 'Unavailable'}</span>
                    <span className="rb-read-tag">
                      {zh ? '无数据' : 'No data'}
                    </span>
                  </div>
                  <div className="rb-read-card__val">
                    — <small>Pa</small>
                  </div>
                  <span className="rb-read-card__note">
                    {zh ? '断线绝不伪装成 0' : 'Never faked as 0'}
                  </span>
                </div>

                <div className="rb-read-card is-disabled">
                  <div className="rb-read-card__head">
                    <span>{zh ? '通道关闭' : 'Disabled'}</span>
                    <span className="rb-read-tag">
                      {zh ? '未启用' : 'Not enabled'}
                    </span>
                  </div>
                  <div className="rb-read-card__val">
                    — <small>Pa</small>
                  </div>
                  <span className="rb-read-card__note">
                    {zh ? '功能配置中已停用' : 'Turned off in config'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <p className="rb-col__caption">
            {zh
              ? '严格区分「真实 0 Pa」「信号丢失无数据」与「通道未启用」'
              : 'Separates verified zero from missing signal and disabled channels'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   Specimen 04 · Dual-Threshold Validation & Two-Step Calibration Guard
   ===================================================================== */
export function RenboGuardrailsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [set1, setSet1] = useState(1200);
  const [set2, setSet2] = useState(1800);
  const [calReady, setCalReady] = useState(false);
  const [zeroCalibrated, setZeroCalibrated] = useState(false);
  const [spanCalibrated, setSpanCalibrated] = useState(false);

  const invalid = set1 >= set2;
  const p1 = Math.min(92, Math.max(8, (set1 / 2000) * 100));
  const p2 = Math.min(96, Math.max(p1 + 4, (set2 / 2000) * 100));

  const applyPreset = (a: number, b: number) => {
    setSet1(a);
    setSet2(b);
  };

  return (
    <div className="rb-wrap">
      <div className="rb-pair">
        {/* Left tile: Dual-Threshold Constraint (① < ②) */}
        <div className="rb-col">
          <div className="rb-tile">
            <div className="rb-tile__head">
              <span className="rb-mono rb-tile__tag">
                {zh
                  ? '用户参数 · 双阈值硬约束'
                  : 'User · Threshold Order Guard'}
              </span>
              <span
                className={`rb-status-pill ${invalid ? 'is-fail' : 'is-pass'}`}
              >
                {invalid
                  ? zh
                    ? '拒绝写入'
                    : 'Blocked'
                  : zh
                    ? '① < ② 合法'
                    : '① < ② Valid'}
              </span>
            </div>

            <div className="rb-tile__body">
              <div className="rb-thresh-presets">
                <button
                  type="button"
                  className={`rb-mini-btn${!invalid && set1 === 1200 ? ' is-active' : ''}`}
                  onClick={() => applyPreset(1200, 1800)}
                >
                  {zh ? '默认 1200/1800' : '1200 / 1800'}
                </button>
                <button
                  type="button"
                  className={`rb-mini-btn${!invalid && set1 === 900 ? ' is-active' : ''}`}
                  onClick={() => applyPreset(900, 1500)}
                >
                  {zh ? '收严 900/1500' : '900 / 1500'}
                </button>
                <button
                  type="button"
                  className={`rb-mini-btn${invalid ? ' is-active is-danger' : ''}`}
                  onClick={() => applyPreset(1900, 1800)}
                >
                  {zh ? '冲突 1900/1800' : 'Conflict 1900'}
                </button>
              </div>

              <div className="rb-thresh-inputs">
                <div className={`rb-thresh-field${invalid ? ' is-error' : ''}`}>
                  <span className="rb-thresh-field__lbl">
                    {zh ? '① 设定值 1（预警）' : '① Setting 1 (Warn)'}
                  </span>
                  <strong className="rb-mono">{set1} Pa</strong>
                </div>
                <div className={`rb-thresh-field${invalid ? ' is-error' : ''}`}>
                  <span className="rb-thresh-field__lbl">
                    {zh ? '② 设定值 2（换芯）' : '② Setting 2 (Replace)'}
                  </span>
                  <strong className="rb-mono">{set2} Pa</strong>
                </div>
              </div>

              {invalid ? (
                <div className="rb-thresh-err" role="alert">
                  {zh
                    ? '设定值 1 必须小于设定值 2（当前 1900 ≥ 1800 Pa，已拦截保存）'
                    : 'Setting 1 must be less than setting 2 (1900 ≥ 1800 Pa blocked)'}
                </div>
              ) : (
                <div className="rb-band-visual">
                  <div className="rb-band-bar">
                    <span
                      className="rb-band-bar__ok"
                      style={{ width: `${p1}%` }}
                    />
                    <span
                      className="rb-band-bar__warn"
                      style={{ width: `${Math.max(4, p2 - p1)}%` }}
                    />
                    <span
                      className="rb-band-bar__maint"
                      style={{ width: `${Math.max(4, 100 - p2)}%` }}
                    />
                  </div>
                  <div className="rb-band-legend">
                    <span>
                      <i className="is-ok" />
                      0–{set1}
                    </span>
                    <span>
                      <i className="is-warn" />
                      {set1}–{set2}
                    </span>
                    <span>
                      <i className="is-maint" />
                      &gt;{set2} Pa
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
          <p className="rb-col__caption">
            {zh
              ? '输入软键盘实时联动校验，杜绝预警线倒挂高于换芯线'
              : 'Live keypad cross-validation prevents inverted warning/replace bands'}
          </p>
        </div>

        {/* Right tile: Two-Step Calibration Lock & Auto-Expiring Session */}
        <div className="rb-col">
          <div className="rb-tile">
            <div className="rb-tile__head">
              <span className="rb-mono rb-tile__tag">
                {zh
                  ? '高级参数 · 两步校准与超时'
                  : 'Advanced · 2-Step Cal & Timeout'}
              </span>
              <span className="rb-mono rb-tile__tag">PIN 8888</span>
            </div>

            <div className="rb-tile__body">
              <div className="rb-cal-toolbar">
                <button
                  type="button"
                  className={`rb-cal-init${calReady ? ' is-ready' : ''}`}
                  onClick={() => {
                    if (calReady) {
                      setCalReady(false);
                      setZeroCalibrated(false);
                      setSpanCalibrated(false);
                    } else {
                      setCalReady(true);
                    }
                  }}
                >
                  {calReady
                    ? zh
                      ? '已读取初始值（点此重置锁）'
                      : 'Initial Values Read (Reset Lock)'
                    : zh
                      ? '1. 读取初始值以解锁校准'
                      : '1. Read Initial Values to Unlock'}
                </button>
              </div>

              <div className="rb-cal-row">
                <div className="rb-cal-row__ch">
                  <span>{zh ? '三级压差' : 'Stage 3 ΔP'}</span>
                  <strong className="rb-mono">
                    {spanCalibrated
                      ? '3000 Pa'
                      : zeroCalibrated
                        ? '0 Pa'
                        : '1280 Pa'}
                  </strong>
                </div>
                <div className="rb-cal-row__btns">
                  <button
                    type="button"
                    className={`rb-cal-btn${zeroCalibrated ? ' is-done' : ''}`}
                    disabled={!calReady}
                    onClick={() => {
                      setZeroCalibrated(true);
                      setSpanCalibrated(false);
                    }}
                  >
                    <span>{zh ? '0 Pa 校准' : '0 Pa Cal'}</span>
                    <em className="rb-mono">
                      {!calReady ? '—' : zeroCalibrated ? '12' : '0'}
                    </em>
                  </button>
                  <button
                    type="button"
                    className={`rb-cal-btn${spanCalibrated ? ' is-done' : ''}`}
                    disabled={!calReady}
                    onClick={() => {
                      setSpanCalibrated(true);
                      setZeroCalibrated(false);
                    }}
                  >
                    <span>{zh ? '3000 Pa 校准' : '3000 Pa Cal'}</span>
                    <em className="rb-mono">
                      {!calReady ? '—' : spanCalibrated ? '2988' : '3000'}
                    </em>
                  </button>
                </div>
              </div>

              <div className="rb-session-rule">
                <span>
                  {zh
                    ? '会话防护：默认 2 分钟自动退出（支持 1–60 分钟固定 / 无操作超时），离开设置页立即注销权限。'
                    : 'Session guard: 2-min default expiry (1–60 min fixed or idle), plus immediate sign-out on leaving Settings.'}
                </span>
              </div>
            </div>
          </div>
          <p className="rb-col__caption">
            {zh
              ? '校准按钮默认锁定防误触；调完切页自动登出厂家权限'
              : 'Calibration stays locked until baseline read; leaving Settings revokes access'}
          </p>
        </div>
      </div>
    </div>
  );
}
