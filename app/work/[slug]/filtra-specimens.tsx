'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  EditorialEquation,
  EquationFraction,
  EquationOperator,
  EquationTerm,
} from '@/components/ui/editorial-equation';
import { EditorialPlate } from '@/components/ui/editorial-plate';
import { UserFlowBoard } from '@/components/ui/user-flow-board';
import {
  FILTRA_COMMIT_CHAIN_FLOW,
  FILTRA_UNIT_LIFECYCLE_FLOW,
} from '@/lib/filtra-state-flows';
import { FILTRA_USER_FLOWS } from '@/lib/filtra-user-flows';
import type { HomeLanguage } from '@/lib/home-copy';
import './filtra-specimens.css';

/* =====================================================================
   Specimen 00 · Confidentiality Lock (Overview Anonymization Plate)
   ===================================================================== */
export function FiltraConfidentialityLockSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialPlate padding="generous" align="center">
      <svg
        viewBox="0 0 80 88"
        width="64"
        height="70"
        fill="none"
        className="fl-lock-svg"
        aria-label={
          zh
            ? '保密脱敏图示：居中呈现一把极简金属挂锁'
            : 'Confidentiality mark: a minimal architectural padlock'
        }
      >
        <path
          d="M27 40V24A13 13 0 0 1 53 24V40"
          stroke="var(--editorial-accent, #ff670d)"
          strokeOpacity="0.72"
          strokeWidth="5.5"
          strokeLinecap="butt"
        />
        <rect
          x="14"
          y="38"
          width="52"
          height="38"
          rx="6"
          fill="var(--editorial-accent, #ff670d)"
        />
        <circle
          cx="40"
          cy="54"
          r="4"
          fill="var(--editorial-surface, #f7f7f7)"
        />
        <rect
          x="38"
          y="55.5"
          width="4"
          height="10"
          rx="2"
          fill="var(--editorial-surface, #f7f7f7)"
        />
      </svg>
    </EditorialPlate>
  );
}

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
    <EditorialPlate
      caption={
        <span
          className="fl-legend"
          aria-label={zh ? '曲线图例' : 'Chart legend'}
        >
          <span className="fl-legend__item">
            <span
              className="fl-legend__line fl-legend__line--high"
              aria-hidden="true"
            />
            <span>{zh ? '高尘采煤队' : 'High-dust mining crew'}</span>
          </span>
          <span className="fl-legend__item">
            <span
              className="fl-legend__line fl-legend__line--low"
              aria-hidden="true"
            />
            <span>{zh ? '低尘机电队' : 'Low-dust electrical crew'}</span>
          </span>
          <span className="fl-legend__item">
            <span
              className="fl-legend__line fl-legend__line--limit"
              aria-hidden="true"
            />
            <span>{zh ? '300 Pa 判废线' : '300 Pa discard line'}</span>
          </span>
          <span className="fl-legend__item">
            <span className="fl-legend__ring" aria-hidden="true" />
            <span>{zh ? '实测触发换新' : 'Measured swap trigger'}</span>
          </span>
        </span>
      }
    >
      <svg
        viewBox="0 0 640 272"
        className="fl-svg"
        aria-label={
          zh
            ? '85 L/min 标定流量吸气阻力曲线对比：橙色高尘采煤队在固定周期前超限致憋气风险，蓝色低尘机电队在固定周期时远未到限致余量浪费；以检代换在 300 Pa 判废线精准触发'
            : '85 L/min breathing resistance curves: orange high-dust mining crew exceeds 300 Pa before fixed-cycle issue, while cobalt low-dust crew still has ample margin; measure-to-replace triggers accurately at 300 Pa'
        }
      >
        {/* Danger band above 300 Pa threshold */}
        <rect
          x="76"
          y="20"
          width="532"
          height="62"
          fill="#b91c1c"
          fillOpacity="0.06"
        />
        <text x="88" y="44" className="fl-svg__fail">
          {zh
            ? '高阻憋气区 · 拉下面罩防护归零'
            : 'High-resistance zone · Mask off = 0%'}
        </text>

        {/* Axes */}
        <line
          x1="76"
          y1="20"
          x2="76"
          y2="232"
          stroke="#c6c6c2"
          strokeWidth="1"
        />
        <line
          x1="76"
          y1="232"
          x2="608"
          y2="232"
          stroke="#c6c6c2"
          strokeWidth="1"
        />

        {/* Y-axis labels */}
        <text x="66" y="86" textAnchor="end" className="fl-svg__fail">
          300 Pa
        </text>
        <text x="66" y="220" textAnchor="end" className="fl-svg__note">
          100 Pa
        </text>
        <line
          x1="76"
          y1="216"
          x2="608"
          y2="216"
          stroke="#d4d4d4"
          strokeWidth="0.8"
          strokeDasharray="2 3"
        />

        {/* 300 Pa discard line (bottom edge of danger band) */}
        <line
          x1="76"
          y1="82"
          x2="608"
          y2="82"
          stroke="#b91c1c"
          strokeWidth="1.25"
          strokeDasharray="4 3"
        />
        <text x="602" y="72" textAnchor="end" className="fl-svg__fail">
          {zh ? '300 Pa 判废线' : '300 Pa Discard Line'}
        </text>

        {/* Fixed-cycle vertical line */}
        <line
          x1="344"
          y1="20"
          x2="344"
          y2="232"
          stroke="#8a8a8a"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <text x="344" y="254" textAnchor="middle" className="fl-svg__dist">
          {zh ? '固定周期发盒（如 7 天）' : 'Fixed cycle (e.g. 7 days)'}
        </text>
        <text x="608" y="254" textAnchor="end" className="fl-svg__subtle">
          {zh ? '井下暴露 →' : 'Exposure →'}
        </text>

        {/* High-dust curve (Braun orange) hits 300 Pa early at x=216 */}
        <path
          d="M 76 216 C 136 196, 180 144, 216 82"
          fill="none"
          stroke="#ff670d"
          strokeWidth="2.25"
          strokeLinecap="round"
        />
        <path
          d="M 216 82 C 254 56, 296 42, 344 34"
          fill="none"
          stroke="#b91c1c"
          strokeWidth="1.85"
          strokeDasharray="4 3"
        />

        {/* Low-dust curve (Engineering cobalt) hits 300 Pa late at x=552 */}
        <path
          d="M 76 216 C 194 206, 278 188, 344 168 C 428 143, 496 112, 552 82"
          fill="none"
          stroke="#155dfc"
          strokeWidth="2.25"
          strokeLinecap="round"
        />

        {/* Caliper 1: Too-late danger gap */}
        <line
          x1="216"
          y1="89"
          x2="216"
          y2="118"
          stroke="#b91c1c"
          strokeWidth="0.9"
        />
        <line
          x1="216"
          y1="108"
          x2="344"
          y2="108"
          stroke="#b91c1c"
          strokeWidth="1.05"
        />
        <polygon points="216,108 223,105 223,111" fill="#b91c1c" />
        <polygon points="344,108 337,105 337,111" fill="#b91c1c" />
        <text x="280" y="130" textAnchor="middle" className="fl-svg__fail">
          {zh ? '换晚 · 憋气风险' : 'Too late · Hazard'}
        </text>

        {/* Caliper 2: Too-early waste gap */}
        <line
          x1="552"
          y1="89"
          x2="552"
          y2="198"
          stroke="#155dfc"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          strokeDasharray="2 2"
        />
        <line
          x1="344"
          y1="190"
          x2="552"
          y2="190"
          stroke="#155dfc"
          strokeOpacity="0.72"
          strokeWidth="1.05"
        />
        <polygon points="344,190 351,187 351,193" fill="#155dfc" />
        <polygon points="552,190 545,187 545,193" fill="#155dfc" />
        <text x="448" y="210" textAnchor="middle" className="fl-svg__cobalt">
          {zh ? '换早 · 余量浪费' : 'Too early · Waste'}
        </text>

        {/* Threshold trigger points */}
        <circle
          cx="216"
          cy="82"
          r="5.5"
          fill="#f7f7f7"
          stroke="#ff670d"
          strokeWidth="2.2"
        />
        <circle cx="216" cy="82" r="2" fill="#ff670d" />

        <circle
          cx="552"
          cy="82"
          r="5.5"
          fill="#f7f7f7"
          stroke="#155dfc"
          strokeWidth="2.2"
        />
        <circle cx="552" cy="82" r="2" fill="#155dfc" />

        <circle cx="344" cy="168" r="3.5" fill="#155dfc" />
      </svg>
    </EditorialPlate>
  );
}

/* =====================================================================
   Specimen 01b · Three-Party Economic Deadlock Illustration
   ===================================================================== */
export function FiltraStakeholderDeadlockSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialPlate>
      <svg
        viewBox="0 0 640 310"
        className="fl-svg"
        aria-label={
          zh
            ? '三方经济利益死结关系图：一线矿工、矿厂管理与耗材厂商因缺少客观物理判据，陷入怀疑囤积与怕看脸色硬扛、旧机繁琐与遭弃用、只压单价与陷入低价红海的三方互锁'
            : 'Three-party economic deadlock diagram linking Miners, Mine Ops, and Cartridge Vendors around the missing objective physical proof at the center'
        }
      >
        {/* Radial pull lines into central deadlock core */}
        <line
          x1="320"
          y1="96"
          x2="320"
          y2="146"
          stroke="#ff670d"
          strokeOpacity="0.42"
          strokeWidth="1.15"
          strokeDasharray="3 3"
        />
        <line
          x1="158"
          y1="241"
          x2="256"
          y2="205"
          stroke="#ff670d"
          strokeOpacity="0.42"
          strokeWidth="1.15"
          strokeDasharray="3 3"
        />
        <line
          x1="482"
          y1="241"
          x2="384"
          y2="205"
          stroke="#ff670d"
          strokeOpacity="0.42"
          strokeWidth="1.15"
          strokeDasharray="3 3"
        />

        {/* Left friction arc: Miner <-> Mine Ops */}
        <path
          d="M 294 84 Q 204 140 150 226"
          fill="none"
          stroke="#8a8a8a"
          strokeWidth="1.25"
        />
        <polygon points="295,83 287.5,84.2 290.8,89.8" fill="#8a8a8a" />
        <polygon points="149,227 155.8,223 150.5,219.2" fill="#8a8a8a" />
        <circle cx="213" cy="148" r="8" fill="#ff670d" />
        <path
          d="M 210.4 145.4 L 215.6 150.6 M 215.6 145.4 L 210.4 150.6"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <text x="194" y="152" textAnchor="end" className="fl-svg__dist">
          {zh ? '怀疑多领囤积' : 'Suspects hoarding'}
        </text>

        {/* Right friction arc: Miner <-> Vendor */}
        <path
          d="M 346 84 Q 436 140 490 226"
          fill="none"
          stroke="#8a8a8a"
          strokeWidth="1.25"
        />
        <polygon points="345,83 352.5,84.2 349.2,89.8" fill="#8a8a8a" />
        <polygon points="491,227 484.2,223 489.5,219.2" fill="#8a8a8a" />
        <circle cx="427" cy="148" r="8" fill="#ff670d" />
        <path
          d="M 424.4 145.4 L 429.6 150.6 M 429.6 145.4 L 424.4 150.6"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <text x="446" y="152" textAnchor="start" className="fl-svg__dist">
          {zh ? '旧机繁琐绕过' : 'Legacy friction bypass'}
        </text>

        {/* Bottom friction edge: Mine Ops <-> Vendor */}
        <line
          x1="166"
          y1="250"
          x2="474"
          y2="250"
          stroke="#8a8a8a"
          strokeWidth="1.25"
        />
        <polygon points="164,250 171,246.5 171,253.5" fill="#8a8a8a" />
        <polygon points="476,250 469,246.5 469,253.5" fill="#8a8a8a" />
        <circle cx="320" cy="250" r="8" fill="#ff670d" />
        <path
          d="M 317.4 247.4 L 322.6 252.6 M 322.6 247.4 L 317.4 252.6"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <text x="320" y="276" textAnchor="middle" className="fl-svg__dist">
          {zh ? '只压单价 · 陷入低价红海' : 'Price squeeze · Commodity trap'}
        </text>

        {/* Central Deadlock Core */}
        <rect x="252" y="148" width="136" height="80" rx="40" fill="#ff670d" />
        <path
          d="M 315.5 168 V 163.5 A 4.5 4.5 0 0 1 324.5 163.5 V 168"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.86"
          strokeWidth="1.9"
        />
        <rect
          x="311.5"
          y="167.5"
          width="17"
          height="12.5"
          rx="2.5"
          fill="#ffffff"
        />
        <circle cx="320" cy="173.8" r="1.6" fill="#ff670d" />
        <text
          x="320"
          y="198"
          textAnchor="middle"
          className="fl-svg__inv"
          fontWeight="600"
        >
          {zh ? '无客观物理判据' : 'No Objective Proof'}
        </text>
        <text
          x="320"
          y="214"
          textAnchor="middle"
          className="fl-svg__inv"
          fillOpacity="0.82"
        >
          {zh ? '三方互锁死结' : '3-Way Deadlock'}
        </text>

        {/* Top Node: Miners */}
        <text x="320" y="36" textAnchor="middle" className="fl-svg__title">
          {zh ? '一线矿工' : 'Miners'}
        </text>
        <circle
          cx="320"
          cy="72"
          r="22"
          fill="#f7f7f7"
          stroke="#171717"
          strokeWidth="1.4"
        />
        {/* Miner helmet geometric mark */}
        <path
          d="M 310.5 75.5 A 9.5 9.5 0 0 1 329.5 75.5"
          fill="none"
          stroke="#171717"
          strokeWidth="1.5"
        />
        <line
          x1="307.5"
          y1="75.5"
          x2="332.5"
          y2="75.5"
          stroke="#171717"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <rect x="317" y="62.5" width="6" height="4.5" rx="1" fill="#171717" />
        <path
          d="M 314.5 79.5 Q 320 82 325.5 79.5"
          fill="none"
          stroke="#666666"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Bottom-Left Node: Mine Ops */}
        <circle
          cx="136"
          cy="250"
          r="22"
          fill="#f7f7f7"
          stroke="#171717"
          strokeWidth="1.4"
        />
        {/* Governance / mine ops geometric mark */}
        <path
          d="M 126.5 245.5 L 136 239.5 L 145.5 245.5 Z"
          fill="none"
          stroke="#171717"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <line
          x1="129.5"
          y1="248"
          x2="129.5"
          y2="256.5"
          stroke="#171717"
          strokeWidth="1.5"
        />
        <line
          x1="136"
          y1="248"
          x2="136"
          y2="256.5"
          stroke="#171717"
          strokeWidth="1.5"
        />
        <line
          x1="142.5"
          y1="248"
          x2="142.5"
          y2="256.5"
          stroke="#171717"
          strokeWidth="1.5"
        />
        <line
          x1="125.5"
          y1="258.5"
          x2="146.5"
          y2="258.5"
          stroke="#171717"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <text x="136" y="292" textAnchor="middle" className="fl-svg__title">
          {zh ? '矿厂管理' : 'Mine Ops'}
        </text>

        {/* Bottom-Right Node: Cartridge Vendor */}
        <circle
          cx="504"
          cy="250"
          r="22"
          fill="#f7f7f7"
          stroke="#171717"
          strokeWidth="1.4"
        />
        {/* Filter cartridge geometric mark */}
        <rect
          x="494"
          y="241"
          width="20"
          height="14.5"
          rx="2.5"
          fill="none"
          stroke="#171717"
          strokeWidth="1.4"
        />
        <line
          x1="499"
          y1="241.5"
          x2="499"
          y2="255"
          stroke="#8a8a8a"
          strokeWidth="1.1"
        />
        <line
          x1="504"
          y1="241.5"
          x2="504"
          y2="255"
          stroke="#8a8a8a"
          strokeWidth="1.1"
        />
        <line
          x1="509"
          y1="241.5"
          x2="509"
          y2="255"
          stroke="#8a8a8a"
          strokeWidth="1.1"
        />
        <path
          d="M 498.5 255.5 V 259 H 509.5 V 255.5"
          fill="none"
          stroke="#171717"
          strokeWidth="1.4"
        />
        <text x="504" y="292" textAnchor="middle" className="fl-svg__title">
          {zh ? '耗材厂商' : 'Vendor'}
        </text>
      </svg>
    </EditorialPlate>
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
          n: '05',
          name: '运营层',
          desc: '白纸开矿 · 料盒补给与清运',
          core: false,
        },
        {
          n: '04',
          name: '应用层',
          desc: '服务站 · 控制台 · 移动端 · 大屏',
          core: false,
        },
        {
          n: '03',
          name: '平台层',
          desc: '滤盒履历 · 判废规则 · 只追加账本',
          core: true,
        },
        {
          n: '02',
          name: '设备层',
          desc: '一体化服务站 · 检测即回收',
          core: true,
        },
        {
          n: '01',
          name: '物品层',
          desc: '一物一码 RFID 滤盒 · 适配器',
          core: false,
        },
      ]
    : [
        {
          n: '05',
          name: 'Operations',
          desc: 'Day-0 setup · Cassette supply',
          core: false,
        },
        {
          n: '04',
          name: 'Apps',
          desc: 'Station · Console · Mobile · Wallboard',
          core: false,
        },
        {
          n: '03',
          name: 'Platform',
          desc: 'Unit log · Rules · Append-only ledger',
          core: true,
        },
        {
          n: '02',
          name: 'Hardware',
          desc: 'All-in-one station · Drop-in port',
          core: true,
        },
        {
          n: '01',
          name: 'Physical',
          desc: 'RFID cartridge · Port adapter',
          core: false,
        },
      ];

  return (
    <EditorialPlate>
      <svg
        viewBox="0 0 640 276"
        className="fl-svg"
        fill="none"
        aria-label={
          zh
            ? '滤盾五层软硬协同架构：从物品层、设备层、平台层、应用层到运营层，右侧以橙色双向数据回路闭环联动'
            : 'Filtra five-layer hardware-software architecture from physical RFID cartridges to operations, closed by an orange bidirectional data loop'
        }
      >
        {/* Five clean horizontal architecture strata */}
        {layers.map((layer, i) => {
          const y = 14 + i * 52;
          return (
            <g key={layer.n}>
              <rect
                x="34"
                y={y}
                width="404"
                height="40"
                rx="4"
                fill={layer.core ? '#efefef' : 'transparent'}
                stroke={layer.core ? '#171717' : '#d4d4d4'}
                strokeWidth={layer.core ? '1.25' : '1'}
              />
              <text
                x="50"
                y={y + 24.5}
                className={layer.core ? 'fl-svg__accent' : 'fl-svg__subtle'}
              >
                {layer.n}
              </text>
              <text
                x="76"
                y={y + 24.5}
                className={layer.core ? 'fl-svg__title' : 'fl-svg__dist'}
              >
                {layer.name}
              </text>
              <text x={zh ? 140 : 154} y={y + 24.5} className="fl-svg__note">
                {layer.desc}
              </text>
            </g>
          );
        })}

        {/* Right-side closed data feedback spine (aligned to x=546) */}
        <g stroke="#ff670d" strokeWidth="1.25" strokeLinecap="round">
          {/* Upward collection from Physical (y=242) & Hardware (y=190) into Data Loop */}
          <path d="M 438 242 H 538 Q 546 242 546 234 V 168" />
          <path d="M 438 190 H 538 Q 546 190 546 182" />
          {/* Bidirectional link with Platform core (y=138) */}
          <line x1="444" y1="138" x2="484" y2="138" />
          {/* Feedback from Data Loop into Apps (y=86) & Operations (y=34) */}
          <path d="M 546 110 V 42 Q 546 34 538 34 H 444" />
          <path d="M 546 94 Q 546 86 538 86 H 444" />
        </g>

        {/* Crisp directional arrowheads */}
        <polygon points="546,166 542.5,173 549.5,173" fill="#ff670d" />
        <polygon points="440,34 447,30.5 447,37.5" fill="#ff670d" />
        <polygon points="440,86 447,82.5 447,89.5" fill="#ff670d" />
        <polygon points="440,138 447,134.5 447,141.5" fill="#ff670d" />
        <polygon points="486,138 479,134.5 479,141.5" fill="#ff670d" />

        {/* Central solid Braun-orange Data Loop capsule (x=486..606, y=110..166) */}
        <rect x="486" y="110" width="120" height="56" rx="28" fill="#ff670d" />
        <text
          x="546"
          y="134"
          textAnchor="middle"
          className="fl-svg__inv"
          fontWeight="600"
        >
          {zh ? '双向数据回路' : 'Data Loop'}
        </text>
        <text
          x="546"
          y="151"
          textAnchor="middle"
          className="fl-svg__inv"
          fillOpacity="0.86"
        >
          {zh ? '实测 ⇄ 规则' : 'Data ⇄ Rules'}
        </text>
      </svg>
    </EditorialPlate>
  );
}

/* =====================================================================
   Specimen 02b · Two Physical Lifelines (Cartridge & Miner Icon Plates)
   ===================================================================== */
export function FiltraTwoLifelinesSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-pair">
      <EditorialPlate
        padding="generous"
        align="center"
        caption={zh ? '滤盒' : 'Filter Cartridge'}
      >
        <svg
          viewBox="0 0 88 88"
          width="70"
          height="70"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '滤盒图示：居中呈现一只极简几何防尘滤盒'
              : 'Filter cartridge mark: a minimal geometric respirator cartridge'
          }
        >
          {/* Bayonet mount collar */}
          <rect
            x="28"
            y="63"
            width="32"
            height="11"
            rx="3.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          {/* Main cartridge housing */}
          <rect
            x="13"
            y="16"
            width="62"
            height="47"
            rx="8"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Pleated intake vents cut out in matte plate surface */}
          {[25.5, 36.5, 47.5, 58.5].map((vx) => (
            <rect
              key={vx}
              x={vx}
              y="26.5"
              width="4"
              height="26"
              rx="2"
              fill="var(--editorial-surface, #f7f7f7)"
            />
          ))}
        </svg>
      </EditorialPlate>

      <EditorialPlate
        padding="generous"
        align="center"
        caption={zh ? '矿工' : 'Miner'}
      >
        <svg
          viewBox="0 0 88 88"
          width="70"
          height="70"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '员工图示：居中呈现一位佩戴矿灯安全帽的矿工轮廓'
              : 'Miner mark: a minimal geometric worker silhouette with safety helmet'
          }
        >
          {/* Lower head / face silhouette */}
          <path
            d="M 32 35 H 56 V 38 A 12 12 0 0 1 32 38 Z"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          {/* Safety helmet dome & brim */}
          <path
            d="M 28.5 32.5 A 15.5 15.5 0 0 1 59.5 32.5 Z"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect
            x="24.5"
            y="30.5"
            width="39"
            height="4.5"
            rx="2.25"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Headlamp cutout */}
          <rect
            x="39.5"
            y="21"
            width="9"
            height="6.5"
            rx="2"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          {/* Sculptural shoulders */}
          <path
            d="M 18 73 C 18 59.5 29 53 44 53 C 59 53 70 59.5 70 73 A 3.5 3.5 0 0 1 66.5 76.5 H 21.5 A 3.5 3.5 0 0 1 18 73 Z"
            fill="var(--editorial-accent, #ff670d)"
          />
        </svg>
      </EditorialPlate>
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
    <EditorialPlate>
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
    </EditorialPlate>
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
  return (
    <UserFlowBoard graph={FILTRA_UNIT_LIFECYCLE_FLOW} language={language} />
  );
}

/* =====================================================================
   Specimen 04b · Paired Cartridges Iconic Plate (Paired Verdict & Sync)
   ===================================================================== */
export function FiltraPairedCartridgesSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialPlate padding="generous" align="center">
      <svg
        viewBox="0 0 164 88"
        width="124"
        height="66"
        fill="none"
        className="fl-pair-icon-svg"
        aria-label={
          zh
            ? '成对滤盒图示：居中并排呈现一对极简几何防尘滤盒'
            : 'Paired cartridges mark: a matched pair of minimal geometric respirator cartridges'
        }
      >
        {[10, 94].map((ox) => (
          <g key={ox}>
            {/* Bayonet mount collar */}
            <rect
              x={ox + 15}
              y="61"
              width="30"
              height="11"
              rx="3.5"
              fill="var(--editorial-accent, #ff670d)"
              fillOpacity="0.72"
            />
            {/* Main cartridge housing */}
            <rect
              x={ox}
              y="16"
              width="60"
              height="45"
              rx="8"
              fill="var(--editorial-accent, #ff670d)"
            />
            {/* Pleated intake vents cut out in matte plate surface */}
            {[12, 22.7, 33.3, 44].map((dx) => (
              <rect
                key={dx}
                x={ox + dx}
                y="26"
                width="4"
                height="25"
                rx="2"
                fill="var(--editorial-surface, #f7f7f7)"
              />
            ))}
          </g>
        ))}
      </svg>
    </EditorialPlate>
  );
}

/* =====================================================================
   Specimen 05 · Ventilation Margin Display Equation (Standalone Paper Math)
   ===================================================================== */
export function FiltraLifetimeMathSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialEquation
      aria-label={
        zh
          ? '通气余量等于（300 帕减去实测阻力）除以（300 帕减去 100 帕）乘以百分之百'
          : 'Ventilation Margin equals (300 Pa minus Measured Resistance) divided by (300 Pa minus 100 Pa) times 100%'
      }
    >
      <EquationTerm>{zh ? '通气余量' : 'Ventilation Margin'}</EquationTerm>
      <EquationOperator>=</EquationOperator>
      <EquationFraction
        numerator={zh ? '300 Pa − 实测阻力' : '300 Pa − Measured'}
        denominator="300 Pa − 100 Pa"
      />
      <EquationOperator>×</EquationOperator>
      <EquationTerm>100%</EquationTerm>
    </EditorialEquation>
  );
}

/* =====================================================================
   Specimen 05b · Front-Access Modular Service Station Iconic Plate
   ===================================================================== */
export function FiltraStationFrontSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialPlate padding="generous" align="center">
      <svg
        viewBox="0 0 112 116"
        width="84"
        height="87"
        fill="none"
        className="fl-station-icon-svg"
        aria-label={
          zh
            ? '一体化服务站正面结构图示：左侧主机含触控屏、双检测直落口与回收仓门，右侧发放舱含三层可抽料盒与取货口'
            : 'Front-access modular service station mark: left host unit with screen, twin drop-in test ports, and recycle bin beside right dispense column with swappable cassettes and pickup bay'
        }
      >
        {/* Leveling plinth feet */}
        <rect
          x="18"
          y="102"
          width="10"
          height="6"
          rx="2"
          fill="var(--editorial-accent, #ff670d)"
          fillOpacity="0.72"
        />
        <rect
          x="84"
          y="102"
          width="10"
          height="6"
          rx="2"
          fill="var(--editorial-accent, #ff670d)"
          fillOpacity="0.72"
        />

        {/* Left Host Module: Screen + Twin Test/Recycle Ports + Recycle Bin */}
        <rect
          x="10"
          y="8"
          width="48"
          height="96"
          rx="6.5"
          fill="var(--editorial-accent, #ff670d)"
        />
        <rect
          x="18"
          y="18"
          width="32"
          height="24"
          rx="3"
          fill="var(--editorial-surface, #f7f7f7)"
        />
        <rect
          x="20"
          y="51"
          width="12"
          height="14"
          rx="3"
          fill="var(--editorial-surface, #f7f7f7)"
        />
        <rect
          x="36"
          y="51"
          width="12"
          height="14"
          rx="3"
          fill="var(--editorial-surface, #f7f7f7)"
        />
        <rect
          x="24"
          y="82"
          width="20"
          height="4"
          rx="2"
          fill="var(--editorial-surface, #f7f7f7)"
        />

        {/* Right Dispense Column: Swappable Cassette Trays + Pickup Outlet */}
        <rect
          x="62"
          y="8"
          width="40"
          height="96"
          rx="6.5"
          fill="var(--editorial-accent, #ff670d)"
          fillOpacity="0.72"
        />
        {[20, 33, 46].map((ry) => (
          <rect
            key={ry}
            x="70"
            y={ry}
            width="24"
            height="6"
            rx="2.5"
            fill="var(--editorial-surface, #f7f7f7)"
          />
        ))}
        <rect
          x="70"
          y="72"
          width="24"
          height="20"
          rx="3"
          fill="var(--editorial-surface, #f7f7f7)"
        />
      </svg>
    </EditorialPlate>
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
  return <UserFlowBoard graph={FILTRA_COMMIT_CHAIN_FLOW} language={language} />;
}

/* =====================================================================
   Specimen 06b · Four Back-Office Loops (2x2 Iconic EditorialPlate Grid)
   ===================================================================== */
export function FiltraOpsLoopsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-quad">
      {/* 01 · ATM Cassette Restock */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={
          zh ? 'ATM 整盒换料盒补货（红灯硬锁）' : 'ATM-Style Cassette Restock'
        }
      >
        <svg
          viewBox="0 0 88 88"
          width="68"
          height="68"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? 'ATM 整盒换料盒补货图示：可抽出料盒滑入机柜货道槽位'
              : 'ATM cassette restock mark: swappable filter tray sliding into cabinet slot'
          }
        >
          {/* Receiving cabinet slot bay */}
          <rect
            x="40"
            y="16"
            width="36"
            height="56"
            rx="7"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          {/* Bay opening channel */}
          <rect
            x="38"
            y="26"
            width="24"
            height="36"
            rx="4"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          {/* Sliding swappable cassette tray */}
          <rect
            x="12"
            y="29"
            width="44"
            height="30"
            rx="5"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Pre-packed single-batch filter slots inside cassette */}
          {[20, 31, 42].map((cx) => (
            <rect
              key={cx}
              x={cx}
              y="36"
              width="5"
              height="16"
              rx="2.5"
              fill="var(--editorial-surface, #f7f7f7)"
            />
          ))}
          {/* Insert direction notch */}
          <path
            d="M 65 39 L 70 44 L 65 49"
            stroke="var(--editorial-surface, #f7f7f7)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </EditorialPlate>

      {/* 02 · EPC + Door-Closed IR Clearing */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={
          zh
            ? '精确 EPC + 关门红外判空清运'
            : 'Exact EPC + Door-Closed IR Clear'
        }
      >
        <svg
          viewBox="0 0 88 88"
          width="68"
          height="68"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '红外判空清运图示：封闭回收仓内红外对射光束贯通确认空仓'
              : 'Door-closed infrared empty check mark: uninterrupted IR beam crossing an empty recycle bin'
          }
        >
          {/* Top sealed door cap */}
          <rect
            x="24"
            y="15"
            width="40"
            height="7"
            rx="3.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          {/* Recycle bin body */}
          <rect
            x="16"
            y="25"
            width="56"
            height="48"
            rx="7"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Empty interior chamber */}
          <rect
            x="24"
            y="33"
            width="40"
            height="32"
            rx="4"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          {/* Opposing IR sensor nodes */}
          <rect
            x="24"
            y="45"
            width="5"
            height="8"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect
            x="59"
            y="45"
            width="5"
            height="8"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Uninterrupted IR beam pulses */}
          {[36, 44, 52].map((bx) => (
            <circle
              key={bx}
              cx={bx}
              cy="49"
              r="2.4"
              fill="var(--editorial-accent, #ff670d)"
              fillOpacity="0.78"
            />
          ))}
        </svg>
      </EditorialPlate>

      {/* 03 · Nightly Self-Check & Dual-Track 90-Day Calibration */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={
          zh
            ? '夜间自检与双轨 90 天校准'
            : 'Nightly Self-Check & 90d Calibration'
        }
      >
        <svg
          viewBox="0 0 88 88"
          width="68"
          height="68"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '校准仪表图示：精密圆形表盘与零点量程指针'
              : 'Precision calibration gauge mark: circular dial with zero/span ticks and calibration needle'
          }
        >
          {/* Outer instrument bezel */}
          <circle
            cx="44"
            cy="44"
            r="30"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Inner dial cutout */}
          <circle
            cx="44"
            cy="44"
            r="21.5"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          {/* 90-degree calibration arc band */}
          <path
            d="M 44 27 A 17 17 0 0 1 61 44"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.38"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Cardinal zero / span ticks */}
          <rect
            x="42.5"
            y="25.5"
            width="3"
            height="6"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect
            x="56.5"
            y="42.5"
            width="6"
            height="3"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect
            x="25.5"
            y="42.5"
            width="6"
            height="3"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.6"
          />
          {/* Calibration needle & center hub */}
          <line
            x1="44"
            y1="44"
            x2="54.5"
            y2="33.5"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle
            cx="44"
            cy="44"
            r="5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <circle
            cx="44"
            cy="44"
            r="2"
            fill="var(--editorial-surface, #f7f7f7)"
          />
        </svg>
      </EditorialPlate>

      {/* 04 · 30-Day Historical Rule Replay */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={
          zh
            ? '判废规则 30 天样本重判发布'
            : '30-Day Historical Rule Simulation'
        }
      >
        <svg
          viewBox="0 0 88 88"
          width="68"
          height="68"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '30 天样本重判图示：水平判废阈值线切过样本分布柱状图，识别超限翻转样本'
              : '30-day rule simulation mark: horizontal threshold line slicing across sample bars to preview verdict flips'
          }
        >
          {/* 30-day sample bars: left 3 passing (soft), right 2 above threshold (solid) */}
          <rect
            x="16"
            y="50"
            width="9"
            height="22"
            rx="3"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.45"
          />
          <rect
            x="28"
            y="45"
            width="9"
            height="27"
            rx="3"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.45"
          />
          <rect
            x="40"
            y="48"
            width="9"
            height="24"
            rx="3"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.45"
          />
          <rect
            x="52"
            y="24"
            width="9"
            height="48"
            rx="3"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect
            x="64"
            y="18"
            width="9"
            height="54"
            rx="3"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Threshold rule line cutting cleanly across the sample distribution */}
          <line
            x1="12"
            y1="38"
            x2="76"
            y2="38"
            stroke="var(--editorial-surface, #f7f7f7)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="13"
            y1="38"
            x2="75"
            y2="38"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle
            cx="20.5"
            cy="38"
            r="4.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <circle
            cx="20.5"
            cy="38"
            r="2"
            fill="var(--editorial-surface, #f7f7f7)"
          />
        </svg>
      </EditorialPlate>
    </div>
  );
}

/* =====================================================================
   Specimen 07 · Four Terminals (2x2 Iconic EditorialPlate Grid)
   ===================================================================== */
export function FiltraFourTerminalsSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-quad">
      {/* 01 · Station HMI */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={zh ? '服务站终端' : 'Station HMI'}
      >
        <svg
          viewBox="0 0 88 88"
          width="70"
          height="70"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '服务站终端图示：左主机屏与双检测口、右三层料盒发放舱的一体化机柜'
              : 'Station HMI mark: all-in-one modular cabinet with host screen, twin test ports, and cassette column'
          }
        >
          <rect
            x="19"
            y="72"
            width="7"
            height="5"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          <rect
            x="62"
            y="72"
            width="7"
            height="5"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          <rect
            x="14"
            y="12"
            width="32"
            height="62"
            rx="5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect
            x="19"
            y="18"
            width="22"
            height="16"
            rx="2.5"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          <rect
            x="20"
            y="40"
            width="8.5"
            height="10"
            rx="2"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          <rect
            x="31.5"
            y="40"
            width="8.5"
            height="10"
            rx="2"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          <rect
            x="23"
            y="60"
            width="14"
            height="3.5"
            rx="1.75"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          <rect
            x="49"
            y="12"
            width="25"
            height="62"
            rx="5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          {[20, 29, 38].map((ry) => (
            <rect
              key={ry}
              x="54"
              y={ry}
              width="15"
              height="4.5"
              rx="2"
              fill="var(--editorial-surface, #f7f7f7)"
            />
          ))}
          <rect
            x="54"
            y="54"
            width="15"
            height="13"
            rx="2.5"
            fill="var(--editorial-surface, #f7f7f7)"
          />
        </svg>
      </EditorialPlate>

      {/* 02 · Operations Console */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={zh ? '管理控制台' : 'Ops Console'}
      >
        <svg
          viewBox="0 0 88 88"
          width="70"
          height="70"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '管理控制台图示：带侧边栏与工作区的桌面显示器'
              : 'Operations console mark: desktop workstation monitor with sidebar and workspace layout'
          }
        >
          {/* Tapered desktop stand */}
          <rect
            x="39"
            y="59"
            width="10"
            height="12"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          <rect
            x="27"
            y="69"
            width="34"
            height="5"
            rx="2.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          {/* Outer monitor body */}
          <rect
            x="12"
            y="16"
            width="64"
            height="45"
            rx="6"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Inner display screen */}
          <rect
            x="17.5"
            y="21.5"
            width="53"
            height="32"
            rx="2.5"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          {/* Console sidebar & main workspace blocks */}
          <rect
            x="20"
            y="24"
            width="11"
            height="27"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.45"
          />
          <rect
            x="34"
            y="24"
            width="34"
            height="8.5"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          <rect
            x="34"
            y="35.5"
            width="34"
            height="15.5"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.28"
          />
        </svg>
      </EditorialPlate>

      {/* 03 · WeCom Mobile */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={zh ? '企微移动端' : 'WeCom Mobile'}
      >
        <svg
          viewBox="0 0 88 88"
          width="70"
          height="70"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '企微移动端图示：竖屏手机呈现快捷告警与审批卡片'
              : 'WeCom mobile mark: vertical smartphone showing quick alert and approval cards'
          }
        >
          {/* Phone shell */}
          <rect
            x="25"
            y="11"
            width="38"
            height="66"
            rx="8"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Top speaker slit & bottom indicator */}
          <rect
            x="39"
            y="14.5"
            width="10"
            height="2"
            rx="1"
            fill="var(--editorial-surface, #f7f7f7)"
            fillOpacity="0.7"
          />
          <rect
            x="38"
            y="70.5"
            width="12"
            height="2.5"
            rx="1.25"
            fill="var(--editorial-surface, #f7f7f7)"
            fillOpacity="0.85"
          />
          {/* Screen viewport */}
          <rect
            x="29.5"
            y="19"
            width="29"
            height="48"
            rx="3.5"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          {/* Urgent alert & quick approval cards */}
          <rect
            x="33"
            y="23"
            width="22"
            height="13.5"
            rx="2.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          <rect
            x="33"
            y="40"
            width="22"
            height="9"
            rx="2"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.35"
          />
          <rect
            x="33"
            y="52.5"
            width="15"
            height="9"
            rx="2"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.35"
          />
        </svg>
      </EditorialPlate>

      {/* 04 · Control Room Wallboard */}
      <EditorialPlate
        align="center"
        stageClassName="fl-quad__stage"
        caption={zh ? '监控大屏' : 'Wallboard'}
      >
        <svg
          viewBox="0 0 88 88"
          width="70"
          height="70"
          fill="none"
          className="fl-icon-svg"
          aria-label={
            zh
              ? '监控大屏图示：调度室宽幅壁挂大屏展示防护达标率圆环与柱状指标'
              : 'Control wallboard mark: panoramic wall-mounted display showing compliance ring gauge and live metric bars'
          }
        >
          {/* Panoramic wall-mounted frame */}
          <rect
            x="8"
            y="20"
            width="72"
            height="46"
            rx="5.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          {/* Wall-mount rail bar underneath */}
          <rect
            x="22"
            y="69.5"
            width="44"
            height="4"
            rx="2"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          {/* Panoramic screen viewport */}
          <rect
            x="13"
            y="25"
            width="62"
            height="36"
            rx="2.5"
            fill="var(--editorial-surface, #f7f7f7)"
          />
          {/* North-Star Protection Compliance ring */}
          <circle
            cx="29"
            cy="43"
            r="9.5"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.28"
            strokeWidth="4"
          />
          <path
            d="M 29 33.5 A 9.5 9.5 0 1 1 19.5 43"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Live trend bars */}
          <rect
            x="45"
            y="43"
            width="6"
            height="12"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.45"
          />
          <rect
            x="54"
            y="37"
            width="6"
            height="18"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
            fillOpacity="0.72"
          />
          <rect
            x="63"
            y="31"
            width="6"
            height="24"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
          />
        </svg>
      </EditorialPlate>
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
   Specimen 08b · Design System Layer 1 — OKLCH Color System Swatch Plate
   Three centered rows on a single quiet EditorialPlate:
   - Row 1: 90% Zinc cold neutral skeleton (11 steps, White to Zinc 950)
   - Row 2: 5% Engineering Cobalt brand & chart scale (11 steps, Blue 50 to 950)
   - Row 3: 5% Industrial safety 4-state semantics (success/warning/destructive/info)
   ===================================================================== */
type ColorSwatchToken = {
  token: string;
  color: string;
  label: Record<HomeLanguage, string>;
  ring?: boolean;
};

const FILTRA_COLOR_ROWS: readonly (readonly ColorSwatchToken[])[] = [
  // Row 1 · 90% Zinc Cold Neutral Skeleton (11 steps)
  [
    {
      token: 'white',
      color: 'oklch(1 0 0)',
      label: { zh: '画布白 · --background', en: 'Canvas White · --background' },
      ring: true,
    },
    {
      token: 'zinc-100',
      color: 'oklch(0.967 0.001 286.375)',
      label: {
        zh: '柔和底面 · Zinc 100 / --muted',
        en: 'Muted Surface · Zinc 100',
      },
      ring: true,
    },
    {
      token: 'zinc-200',
      color: 'oklch(0.92 0.004 286.32)',
      label: {
        zh: '结构细线 · Zinc 200 / --border',
        en: 'Hairline · Zinc 200',
      },
    },
    {
      token: 'zinc-300',
      color: 'oklch(0.871 0.006 286.286)',
      label: { zh: '控件描边 · Zinc 300', en: 'Control Stroke · Zinc 300' },
    },
    {
      token: 'zinc-400',
      color: 'oklch(0.705 0.015 286.067)',
      label: { zh: '深色辅字 · Zinc 400', en: 'Muted Ink (Dark) · Zinc 400' },
    },
    {
      token: 'zinc-500',
      color: 'oklch(0.552 0.016 285.938)',
      label: {
        zh: '次级文本 · Zinc 500 / --muted-foreground',
        en: 'Secondary Ink · Zinc 500',
      },
    },
    {
      token: 'zinc-600',
      color: 'oklch(0.442 0.017 285.786)',
      label: { zh: '次主正文 · Zinc 600', en: 'Subheading Ink · Zinc 600' },
    },
    {
      token: 'zinc-700',
      color: 'oklch(0.37 0.013 285.805)',
      label: { zh: '深灰图标 · Zinc 700', en: 'Dark Icon · Zinc 700' },
    },
    {
      token: 'zinc-800',
      color: 'oklch(0.274 0.006 286.033)',
      label: { zh: '深色容器 · Zinc 800', en: 'Dark Surface · Zinc 800' },
    },
    {
      token: 'zinc-900',
      color: 'oklch(0.21 0.006 285.885)',
      label: { zh: '深色卡片 · Zinc 900 / --card', en: 'Dark Card · Zinc 900' },
    },
    {
      token: 'zinc-950',
      color: 'oklch(0.141 0.005 285.823)',
      label: {
        zh: '权威正文 · Zinc 950 / --foreground',
        en: 'Primary Ink · Zinc 950',
      },
    },
  ],
  // Row 2 · 5% Engineering Cobalt Brand & Chart Scale (11 steps)
  [
    {
      token: 'blue-50',
      color: 'oklch(0.97 0.014 254.604)',
      label: { zh: '钴蓝极浅底 · Blue 50', en: 'Cobalt Tint · Blue 50' },
      ring: true,
    },
    {
      token: 'blue-100',
      color: 'oklch(0.932 0.032 255.585)',
      label: {
        zh: '钴蓝柔底 · Blue 100 / --info-soft',
        en: 'Soft Fill · Blue 100',
      },
    },
    {
      token: 'blue-200',
      color: 'oklch(0.882 0.059 254.128)',
      label: {
        zh: '钴蓝边框 · Blue 200 / --info-border',
        en: 'Soft Border · Blue 200',
      },
    },
    {
      token: 'blue-300',
      color: 'oklch(0.809 0.105 251.813)',
      label: {
        zh: '数据色阶 1 · Blue 300 / --chart-1',
        en: 'Chart 1 · Blue 300',
      },
    },
    {
      token: 'blue-400',
      color: 'oklch(0.707 0.165 254.624)',
      label: { zh: '深色信息 · Blue 400', en: 'Dark Info · Blue 400' },
    },
    {
      token: 'blue-500',
      color: 'oklch(0.623 0.214 259.815)',
      label: {
        zh: '聚焦环 · Blue 500 / --ring / --chart-2',
        en: 'Focus Ring · Blue 500',
      },
    },
    {
      token: 'blue-600',
      color: 'oklch(0.546 0.245 262.881)',
      label: {
        zh: '工程钴蓝主色 · Blue 600 / --primary',
        en: 'Engineering Cobalt · Blue 600 / --primary',
      },
    },
    {
      token: 'blue-700',
      color: 'oklch(0.488 0.243 264.376)',
      label: {
        zh: '数据色阶 4 · Blue 700 / --chart-4',
        en: 'Chart 4 · Blue 700',
      },
    },
    {
      token: 'blue-800',
      color: 'oklch(0.424 0.199 265.638)',
      label: {
        zh: '数据色阶 5 · Blue 800 / --chart-5',
        en: 'Chart 5 · Blue 800',
      },
    },
    {
      token: 'blue-900',
      color: 'oklch(0.379 0.146 265.522)',
      label: { zh: '深钴按压 · Blue 900', en: 'Deep Navy · Blue 900' },
    },
    {
      token: 'blue-950',
      color: 'oklch(0.282 0.091 267.935)',
      label: { zh: '极深钴蓝 · Blue 950', en: 'Midnight Cobalt · Blue 950' },
    },
  ],
  // Row 3 · 5% Industrial Safety Four-State Semantics (4 steps)
  [
    {
      token: '--success',
      color: 'oklch(0.55 0.145 162)',
      label: { zh: '安全合格 · --success', en: 'Safe / Pass · --success' },
    },
    {
      token: '--warning',
      color: 'oklch(0.62 0.165 62)',
      label: {
        zh: '警示降级 · --warning',
        en: 'Warning / Degraded · --warning',
      },
    },
    {
      token: '--destructive',
      color: 'oklch(0.577 0.245 27.325)',
      label: {
        zh: '判废停服 · --destructive',
        en: 'Discard / Outage · --destructive',
      },
    },
    {
      token: '--info',
      color: 'oklch(0.546 0.245 262.881)',
      label: { zh: '工程信息 · --info', en: 'Engineering Info · --info' },
    },
  ],
];

export function FiltraDesignColorSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialPlate
      className="fl-palette-plate"
      padding="generous"
      align="center"
      caption={zh ? '色彩' : 'Color'}
    >
      <div className="fl-palette">
        {FILTRA_COLOR_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="fl-palette__row">
            {row.map((swatch) => (
              <span
                key={swatch.token}
                className={`fl-palette__swatch${swatch.ring ? ' has-ring' : ''}`}
                style={{ backgroundColor: swatch.color }}
                aria-label={swatch.label[language]}
                title={`${swatch.label[language]} · ${swatch.color}`}
              />
            ))}
          </div>
        ))}
      </div>
    </EditorialPlate>
  );
}

/* =====================================================================
   Specimen 08c · Design System Layer 1 — Typography Scale Plate
   Three-column airy ledger mounted inside a single matte EditorialPlate
   (sample preview · text style · aligned weight / size / font attributes),
   faithfully reflecting Filtra's Noto Sans + JetBrains Mono system.
   ===================================================================== */
type FiltraTypeStyleSpec = {
  id: string;
  sample: string;
  sizePx: number;
  lineHeight: number;
  weight: 400 | 500 | 600;
  letterSpacing?: string;
  mono?: boolean;
  name: Record<HomeLanguage, string>;
  weightLabel: string;
  sizeLabel: string;
  fontLabel: Record<HomeLanguage, string>;
};

const FILTRA_TYPE_STYLES: readonly FiltraTypeStyleSpec[] = [
  {
    id: 'display',
    sample: 'Aa',
    sizePx: 32,
    lineHeight: 1.25,
    weight: 600,
    letterSpacing: '-0.025em',
    name: { zh: '主结论', en: 'Display' },
    weightLabel: '600 Semibold',
    sizeLabel: '32 px / 1.25',
    fontLabel: { zh: 'Noto Sans', en: 'Noto Sans' },
  },
  {
    id: 'kpi-readout',
    sample: '62%',
    sizePx: 26,
    lineHeight: 1,
    weight: 600,
    letterSpacing: '-0.02em',
    mono: true,
    name: { zh: '指标读数', en: 'KPI Readout' },
    weightLabel: '600 Semibold',
    sizeLabel: '26 px / 1.0',
    fontLabel: { zh: 'JetBrains Mono · 等宽', en: 'JetBrains Mono · Tabular' },
  },
  {
    id: 'title',
    sample: 'Aa',
    sizePx: 20,
    lineHeight: 1.3,
    weight: 600,
    letterSpacing: '-0.015em',
    name: { zh: '页头标题', en: 'Title' },
    weightLabel: '600 Semibold',
    sizeLabel: '20 px / 1.3',
    fontLabel: { zh: 'Noto Sans', en: 'Noto Sans' },
  },
  {
    id: 'subtitle',
    sample: 'Aa',
    sizePx: 16,
    lineHeight: 1.4,
    weight: 600,
    letterSpacing: '-0.01em',
    name: { zh: '区块标题', en: 'Subtitle' },
    weightLabel: '600 Semibold',
    sizeLabel: '16 px / 1.4',
    fontLabel: { zh: 'Noto Sans', en: 'Noto Sans' },
  },
  {
    id: 'body',
    sample: 'Aa',
    sizePx: 14,
    lineHeight: 1.6,
    weight: 400,
    name: { zh: '正文', en: 'Body' },
    weightLabel: '400 Regular',
    sizeLabel: '14 px / 1.6',
    fontLabel: { zh: 'Noto Sans', en: 'Noto Sans' },
  },
  {
    id: 'button',
    sample: 'Aa',
    sizePx: 13,
    lineHeight: 1.4,
    weight: 500,
    name: { zh: '操作按钮', en: 'Button' },
    weightLabel: '500 Medium',
    sizeLabel: '13 px / 1.4',
    fontLabel: { zh: 'Noto Sans', en: 'Noto Sans' },
  },
  {
    id: 'label',
    sample: 'Aa',
    sizePx: 12,
    lineHeight: 1.5,
    weight: 400,
    name: { zh: '标签与辅字', en: 'Label' },
    weightLabel: '400 Regular',
    sizeLabel: '12 px / 1.5',
    fontLabel: { zh: 'Noto Sans', en: 'Noto Sans' },
  },
  {
    id: 'mono-code',
    sample: 'E31',
    sizePx: 12,
    lineHeight: 1.5,
    weight: 500,
    mono: true,
    name: { zh: '等宽编号', en: 'Mono Code' },
    weightLabel: '500 Medium',
    sizeLabel: '12 px / 1.5',
    fontLabel: { zh: 'JetBrains Mono · 等宽', en: 'JetBrains Mono · Tabular' },
  },
];

export function FiltraDesignTypeSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialPlate
      className="fl-type-plate"
      padding="none"
      caption={zh ? '字体' : 'Typography'}
    >
      <div className="fl-type">
        <div className="fl-type__head" aria-hidden="true">
          <span />
          <span>{zh ? '样式' : 'Text style'}</span>
          <span>{zh ? '属性' : 'Text attributes'}</span>
        </div>

        <ul
          className="fl-type__list"
          aria-label={
            zh
              ? '滤盾设计系统字体层级规范：Noto Sans 与 JetBrains Mono 八级字号字重表'
              : 'Filtra design system typography scale covering Noto Sans and JetBrains Mono styles, sizes, and weights'
          }
        >
          {FILTRA_TYPE_STYLES.map((item) => (
            <li key={item.id} className="fl-type__row">
              <div className="fl-type__sample-col" aria-hidden="true">
                <span
                  className={`fl-type__sample${item.mono ? ' is-mono' : ''}`}
                  style={{
                    fontSize: `${item.sizePx}px`,
                    fontWeight: item.weight,
                    lineHeight: item.lineHeight,
                    letterSpacing: item.letterSpacing,
                  }}
                >
                  {item.sample}
                </span>
              </div>

              <div className="fl-type__style">{item.name[language]}</div>

              <dl className="fl-type__attrs">
                <div className="fl-type__attr">
                  <dt>{zh ? '字重' : 'Weight'}</dt>
                  <dd>{item.weightLabel}</dd>
                </div>
                <div className="fl-type__attr">
                  <dt>{zh ? '字号' : 'Size'}</dt>
                  <dd>{item.sizeLabel}</dd>
                </div>
                <div className="fl-type__attr">
                  <dt>{zh ? '字体' : 'Font'}</dt>
                  <dd>{item.fontLabel[language]}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </EditorialPlate>
  );
}

/* =====================================================================
   Specimen 08d · Design System Layer 1 — Spacing Scale Plate
   Six pairs of vertical Braun-orange dashed lines whose exact inner gap
   renders true-to-pixel 4 / 8 / 12 / 16 / 24 / 32 px on EditorialPlate.
   ===================================================================== */
type FiltraSpacingToken = {
  px: number;
  token: string;
  usage: Record<HomeLanguage, string>;
};

const FILTRA_SPACING_STEPS: readonly FiltraSpacingToken[] = [
  {
    px: 4,
    token: 'gap-1',
    usage: { zh: '微间距 · 标题与直属摘要', en: 'Micro · title to subtitle' },
  },
  {
    px: 8,
    token: 'gap-2',
    usage: { zh: '相关间距 · 控件与标签', en: 'Related · control to label' },
  },
  {
    px: 12,
    token: 'gap-3',
    usage: { zh: '行内节奏 · 列表行内距', en: 'Compact · row rhythm' },
  },
  {
    px: 16,
    token: 'gap-4',
    usage: { zh: '组间距 · 卡片标准内边距', en: 'Group · card padding' },
  },
  {
    px: 24,
    token: 'gap-6',
    usage: { zh: '区块间距 · 双栏列距', en: 'Section · column gutter' },
  },
  {
    px: 32,
    token: 'gap-8',
    usage: { zh: '宏观节奏 · 舞台区块外距', en: 'Macro · stage outer rhythm' },
  },
];

export function FiltraDesignSpacingSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <EditorialPlate
      className="fl-spacing-plate"
      padding="generous"
      align="center"
      caption={zh ? '间距' : 'Spacing'}
    >
      <ul
        className="fl-spacing"
        aria-label={
          zh
            ? '滤盾设计系统间距标尺：以双橙色虚线净距呈现 4、8、12、16、24、32 像素 1:1 真实间距'
            : 'Filtra design system spacing scale showing 4, 8, 12, 16, 24, and 32 px true-to-pixel gaps between paired orange dashed lines'
        }
      >
        {FILTRA_SPACING_STEPS.map((step) => {
          const stroke = 1.25;
          const svgWidth = step.px + stroke * 2;
          const leftX = stroke / 2;
          const rightX = step.px + stroke * 1.5;

          return (
            <li
              key={step.px}
              className="fl-spacing__item"
              title={`${step.px} px · ${step.token} · ${step.usage[language]}`}
            >
              <div className="fl-spacing__stage" aria-hidden="true">
                <svg
                  className="fl-spacing__guides"
                  width={svgWidth}
                  height={108}
                  viewBox={`0 0 ${svgWidth} 108`}
                  fill="none"
                >
                  <line
                    x1={leftX}
                    y1={0}
                    x2={leftX}
                    y2={108}
                    stroke="var(--editorial-accent, #ff670d)"
                    strokeWidth={stroke}
                    strokeDasharray="4 4"
                  />
                  <line
                    x1={rightX}
                    y1={0}
                    x2={rightX}
                    y2={108}
                    stroke="var(--editorial-accent, #ff670d)"
                    strokeWidth={stroke}
                    strokeDasharray="4 4"
                  />
                </svg>
              </div>
              <div className="fl-spacing__meta">
                <span className="fl-spacing__px">{step.px} px</span>
                <span className="fl-spacing__token">{step.token}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </EditorialPlate>
  );
}

/* =====================================================================
   Specimen 09 · Layer 2 Composition Grammar (2 + 2 + 2 + 1 Plate Suite)
   Seven architectural schematic plates in neutral grey primitives and
   Braun-orange dashed guides: Alignment, Grouping, Proportion,
   Hierarchy, Rhythm, Nesting, and full-width Information Organization.
   ===================================================================== */
export function FiltraCompositionGrammarSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  return (
    <div className="fl-comp-grid">
      {/* 01 · Alignment */}
      <EditorialPlate
        align="center"
        stageClassName="fl-comp__stage"
        caption={zh ? '对齐' : 'Alignment'}
      >
        <svg
          viewBox="0 0 300 216"
          className="fl-svg"
          fill="none"
          aria-label={
            zh
              ? '对齐图示：四行列表通过定宽状态点轨与贯通的橙色垂直虚线将主标题左缘像素级切齐，右侧元信息齐平'
              : 'Alignment diagram: four list rows locked to a single vertical orange dashed scanline on the left title edge and flush right metadata'
          }
        >
          {/* Four aligned list rows */}
          {[
            { y: 50, mainW: 118, subW: 74, active: true },
            { y: 86, mainW: 88, subW: 102, active: false },
            { y: 122, mainW: 132, subW: 66, active: false },
            { y: 158, mainW: 96, subW: 84, active: false },
          ].map((row, idx) => (
            <g key={row.y}>
              <circle
                cx="42"
                cy={row.y - 3}
                r="3.5"
                fill={
                  row.active ? 'var(--editorial-accent, #ff670d)' : '#bdbdbd'
                }
              />
              <rect
                x="64"
                y={row.y - 9}
                width={row.mainW}
                height="7"
                rx="2"
                fill="#171717"
              />
              <rect
                x="64"
                y={row.y + 2}
                width={row.subW}
                height="4.5"
                rx="2"
                fill="#cfcfcf"
              />
              <rect
                x="232"
                y={row.y - 6}
                width="26"
                height="5"
                rx="2"
                fill="#bdbdbd"
              />
              {idx < 3 ? (
                <line
                  x1="34"
                  y1={row.y + 18}
                  x2="266"
                  y2={row.y + 18}
                  stroke="#e6e6e6"
                  strokeWidth="1"
                />
              ) : null}
            </g>
          ))}

          {/* Primary orange dashed vertical scanline */}
          <line
            x1="64"
            y1="22"
            x2="64"
            y2="178"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <circle
            cx="64"
            cy="22"
            r="2.5"
            fill="var(--editorial-accent, #ff670d)"
          />

          {/* Secondary right-edge alignment guide */}
          <line
            x1="258"
            y1="26"
            x2="258"
            y2="174"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.45"
            strokeWidth="1.15"
            strokeDasharray="4 4"
          />

          <text x="64" y="198" className="fl-svg__accent">
            {zh ? '单轨扫描线' : 'Single Scanline'}
          </text>
          <text x="258" y="198" textAnchor="end" className="fl-svg__subtle">
            {zh ? '右缘齐平' : 'Flush Right'}
          </text>
        </svg>
      </EditorialPlate>

      {/* 02 · Grouping */}
      <EditorialPlate
        align="center"
        stageClassName="fl-comp__stage"
        caption={zh ? '分组' : 'Grouping'}
      >
        <svg
          viewBox="0 0 300 216"
          className="fl-svg"
          fill="none"
          aria-label={
            zh
              ? '分组图示：两组无框元素通过外距大于等于 1.5 倍内距的留白亲密律自然成组，以双橙色虚线标注内距与外距'
              : 'Grouping diagram: two frameless element groups separated by proximity where outer gap is at least 1.5x inner gap, marked with paired orange dashed guides'
          }
        >
          {/* Group A (frameless) */}
          <rect x="34" y="34" width="144" height="13" rx="3" fill="#171717" />
          <rect x="34" y="57" width="108" height="10" rx="2.5" fill="#bdbdbd" />

          {/* Group B (frameless) */}
          <rect x="34" y="110" width="144" height="13" rx="3" fill="#171717" />
          <rect
            x="34"
            y="133"
            width="122"
            height="10"
            rx="2.5"
            fill="#bdbdbd"
          />
          <rect x="34" y="153" width="88" height="10" rx="2.5" fill="#d4d4d4" />

          {/* Inner gap paired dashed lines (a = 10px) */}
          <line
            x1="186"
            y1="47"
            x2="234"
            y2="47"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <line
            x1="186"
            y1="57"
            x2="234"
            y2="57"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <text x="242" y="56" className="fl-svg__note">
            a
          </text>

          {/* Outer gap paired dashed lines (>= 1.5a = 43px) */}
          <line
            x1="186"
            y1="67"
            x2="234"
            y2="67"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <line
            x1="186"
            y1="110"
            x2="234"
            y2="110"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <line
            x1="210"
            y1="71"
            x2="210"
            y2="106"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <polygon
            points="210,69 207,75 213,75"
            fill="var(--editorial-accent, #ff670d)"
          />
          <polygon
            points="210,108 207,102 213,102"
            fill="var(--editorial-accent, #ff670d)"
          />
          <text x="242" y="93" className="fl-svg__accent">
            ≥ 1.5a
          </text>

          <text x="150" y="198" textAnchor="middle" className="fl-svg__subtle">
            {zh
              ? '外距 ≥ 1.5 × 内距 · 无框成组'
              : 'Outer ≥ 1.5 × Inner · Frameless'}
          </text>
        </svg>
      </EditorialPlate>

      {/* 03 · Proportion */}
      <EditorialPlate
        align="center"
        stageClassName="fl-comp__stage"
        caption={zh ? '比例' : 'Proportion'}
      >
        <svg
          viewBox="0 0 300 216"
          className="fl-svg"
          fill="none"
          aria-label={
            zh
              ? '比例图示：12 栏网格下按 8 比 4 主从切分页面重心，以橙色虚线标明主区与辅助区边界'
              : 'Proportion diagram: a 12-column canvas divided 8 to 4 between primary workspace and secondary panel along an orange dashed axis'
          }
        >
          {/* Outer page frame */}
          <rect
            x="28"
            y="28"
            width="244"
            height="128"
            rx="6"
            fill="#ffffff"
            stroke="#e2e2e2"
            strokeWidth="1"
          />

          {/* Subtle 12-column background grid */}
          {Array.from({ length: 11 }, (_, i) => {
            const gx = 42 + (i + 1) * 18;
            return (
              <line
                key={gx}
                x1={gx}
                y1="36"
                x2={gx}
                y2="148"
                stroke="#f2f2f2"
                strokeWidth="1"
              />
            );
          })}

          {/* Primary 8-column workspace */}
          <rect x="42" y="42" width="138" height="100" rx="4" fill="#ececec" />
          <rect x="54" y="56" width="66" height="7" rx="2" fill="#171717" />
          <rect x="54" y="72" width="114" height="5" rx="2" fill="#c8c8c8" />
          <path
            d="M 54 126 C 78 122, 92 98, 114 104 C 134 110, 148 88, 168 84"
            stroke="#525252"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Secondary 4-column support lane */}
          <rect
            x="192"
            y="42"
            width="66"
            height="100"
            rx="4"
            fill="#f5f5f5"
            stroke="#e5e5e5"
            strokeWidth="1"
          />
          <rect x="202" y="56" width="38" height="6" rx="2" fill="#737373" />
          <rect x="202" y="72" width="46" height="4.5" rx="2" fill="#d4d4d4" />
          <rect x="202" y="88" width="42" height="4.5" rx="2" fill="#d4d4d4" />
          <rect x="202" y="104" width="34" height="4.5" rx="2" fill="#d4d4d4" />

          {/* Orange dashed proportion split axis */}
          <line
            x1="186"
            y1="18"
            x2="186"
            y2="178"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />

          {/* Bottom ratio ticks */}
          <line
            x1="42"
            y1="170"
            x2="180"
            y2="170"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.1"
          />
          <line
            x1="192"
            y1="170"
            x2="258"
            y2="170"
            stroke="#bdbdbd"
            strokeWidth="1.1"
          />

          <text x="111" y="198" textAnchor="middle" className="fl-svg__accent">
            {zh ? '8 栏 · 主区' : '8 cols · Primary'}
          </text>
          <text x="225" y="198" textAnchor="middle" className="fl-svg__subtle">
            {zh ? '4 栏 · 辅区' : '4 cols · Aside'}
          </text>
        </svg>
      </EditorialPlate>

      {/* 04 · Hierarchy */}
      <EditorialPlate
        align="center"
        stageClassName="fl-comp__stage"
        caption={zh ? '层级' : 'Hierarchy'}
      >
        <svg
          viewBox="0 0 300 216"
          className="fl-svg"
          fill="none"
          aria-label={
            zh
              ? '层级图示：以尺寸、字重与明度拉开主焦点、次状态与辅信息三级对比差，仅用单颗橙色状态点聚焦'
              : 'Hierarchy diagram: three distinct tiers separated by scale, weight, and value contrast with a single orange accent dot'
          }
        >
          {/* Minimal specimen unit */}
          <rect
            x="28"
            y="30"
            width="148"
            height="136"
            rx="6"
            fill="#ffffff"
            stroke="#e2e2e2"
            strokeWidth="1"
          />

          {/* Tier 3: Meta label */}
          <rect x="44" y="48" width="54" height="6" rx="2" fill="#d4d4d4" />

          {/* Tier 1: Focal KPI */}
          <text
            x="44"
            y="106"
            fill="#171717"
            fontFamily="'JetBrains Mono', 'SF Mono', ui-monospace, monospace"
            fontSize="34"
            fontWeight="600"
            letterSpacing="-0.03em"
          >
            62%
          </text>

          {/* Tier 2: Status cue + line */}
          <circle
            cx="48"
            cy="138"
            r="3.8"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect x="60" y="134" width="84" height="7" rx="2" fill="#737373" />

          {/* Right-side callout leaders */}
          <line
            x1="106"
            y1="51"
            x2="202"
            y2="51"
            stroke="#bdbdbd"
            strokeWidth="1.15"
            strokeDasharray="4 4"
          />
          <text x="210" y="55" className="fl-svg__subtle">
            {zh ? '3° 辅信息' : '3° Meta'}
          </text>

          <line
            x1="126"
            y1="94"
            x2="202"
            y2="94"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <text x="210" y="98" className="fl-svg__accent">
            {zh ? '1° 主焦点' : '1° Focal'}
          </text>

          <line
            x1="152"
            y1="138"
            x2="202"
            y2="138"
            stroke="#8a8a8a"
            strokeWidth="1.15"
            strokeDasharray="4 4"
          />
          <text x="210" y="142" className="fl-svg__dist">
            {zh ? '2° 次状态' : '2° Status'}
          </text>

          <text x="150" y="198" textAnchor="middle" className="fl-svg__subtle">
            {zh
              ? '尺寸 · 字重 · 明度三阶对比'
              : 'Scale · Weight · Value Contrast'}
          </text>
        </svg>
      </EditorialPlate>

      {/* 05 · Rhythm */}
      <EditorialPlate
        align="center"
        stageClassName="fl-comp__stage"
        caption={zh ? '节奏' : 'Rhythm'}
      >
        <svg
          viewBox="0 0 300 216"
          className="fl-svg"
          fill="none"
          aria-label={
            zh
              ? '节奏图示：页面纵向采用宽幅指标带、紧凑清单行与舒展图面交替排布，右侧以橙色脉冲刻度呈现疏、密、疏的呼吸节奏'
              : 'Rhythm diagram: alternating open metric band, dense action rows, and spacious visual panel paired with a vertical orange cadence meter'
          }
        >
          {/* Page frame */}
          <rect
            x="32"
            y="24"
            width="168"
            height="152"
            rx="6"
            fill="#ffffff"
            stroke="#e2e2e2"
            strokeWidth="1"
          />

          {/* Band 1: Open / wide metrics */}
          <rect x="44" y="36" width="44" height="28" rx="3" fill="#ededed" />
          <rect x="94" y="36" width="44" height="28" rx="3" fill="#ededed" />
          <rect x="144" y="36" width="44" height="28" rx="3" fill="#ededed" />
          <rect x="50" y="47" width="22" height="6" rx="1.5" fill="#171717" />
          <rect x="100" y="47" width="20" height="6" rx="1.5" fill="#171717" />
          <rect x="150" y="47" width="24" height="6" rx="1.5" fill="#171717" />

          {/* Band 2: Dense scan rows */}
          {[78, 90, 102, 114].map((ry) => (
            <g key={ry}>
              <circle cx="48" cy={ry} r="2.2" fill="#8a8a8a" />
              <rect
                x="56"
                y={ry - 2.5}
                width="92"
                height="5"
                rx="1.5"
                fill="#525252"
              />
              <rect
                x="164"
                y={ry - 2}
                width="24"
                height="4"
                rx="1.5"
                fill="#cfcfcf"
              />
            </g>
          ))}

          {/* Band 3: Open / breathing canvas */}
          <rect x="44" y="130" width="144" height="34" rx="3" fill="#f3f3f3" />
          <path
            d="M 56 154 C 78 152, 92 138, 116 144 C 138 150, 156 138, 176 138"
            stroke="#737373"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Right-side vertical cadence ruler */}
          <line
            x1="220"
            y1="36"
            x2="220"
            y2="164"
            stroke="#dcdcdc"
            strokeWidth="1"
          />

          {/* Open top bracket */}
          <line
            x1="220"
            y1="36"
            x2="220"
            y2="64"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <text x="234" y="54" className="fl-svg__note">
            {zh ? '疏' : 'Open'}
          </text>

          {/* Dense middle ticks */}
          {[78, 90, 102, 114].map((ty) => (
            <line
              key={`tick-${ty}`}
              x1="214"
              y1={ty}
              x2="226"
              y2={ty}
              stroke="var(--editorial-accent, #ff670d)"
              strokeWidth="1.5"
            />
          ))}
          <text x="234" y="100" className="fl-svg__accent">
            {zh ? '密' : 'Dense'}
          </text>

          {/* Open bottom bracket */}
          <line
            x1="220"
            y1="130"
            x2="220"
            y2="164"
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <text x="234" y="151" className="fl-svg__note">
            {zh ? '疏' : 'Open'}
          </text>

          <text x="150" y="198" textAnchor="middle" className="fl-svg__subtle">
            {zh ? '疏密交替 · 避免肌理单调' : 'Alternating Cadence & Texture'}
          </text>
        </svg>
      </EditorialPlate>

      {/* 06 · Nesting */}
      <EditorialPlate
        align="center"
        stageClassName="fl-comp__stage"
        caption={zh ? '嵌套' : 'Nesting'}
      >
        <svg
          viewBox="0 0 300 216"
          className="fl-svg"
          fill="none"
          aria-label={
            zh
              ? '嵌套图示：左侧反例为 4 层边框层层套娃造成视觉窒息；右侧正例收敛至单一纯白容器加内部细线分隔，消灭卡套卡'
              : 'Nesting diagram comparing four nested borders on the left against a single white surface with an internal hairline divider on the right'
          }
        >
          {/* Center hairline */}
          <line
            x1="150"
            y1="26"
            x2="150"
            y2="168"
            stroke="#e5e5e5"
            strokeWidth="1"
          />

          {/* Left: Over-nested 4 borders */}
          <rect
            x="24"
            y="34"
            width="108"
            height="118"
            rx="6"
            fill="#ffffff"
            stroke="#bdbdbd"
            strokeWidth="1.15"
          />
          <rect
            x="35"
            y="45"
            width="86"
            height="96"
            rx="5"
            fill="#fafafa"
            stroke="#a3a3a3"
            strokeWidth="1.15"
          />
          <rect
            x="46"
            y="56"
            width="64"
            height="74"
            rx="4"
            fill="#f5f5f5"
            stroke="#8a8a8a"
            strokeWidth="1.15"
          />
          <rect
            x="57"
            y="67"
            width="42"
            height="52"
            rx="3"
            fill="#efefef"
            stroke="#525252"
            strokeWidth="1.15"
          />
          <rect x="65" y="88" width="26" height="6" rx="1.5" fill="#737373" />
          <text x="78" y="176" textAnchor="middle" className="fl-svg__subtle">
            {zh ? '✕ 4 层边框套娃' : '✕ 4 Nested Boxes'}
          </text>

          {/* Right: Converged L0 -> L1 -> L2 hairline */}
          <rect
            x="168"
            y="34"
            width="108"
            height="118"
            rx="6"
            fill="#ffffff"
            stroke="#e2e2e2"
            strokeWidth="1"
          />
          {/* Upper content block inside L1 */}
          <rect x="182" y="52" width="54" height="7" rx="2" fill="#171717" />
          <rect x="182" y="66" width="76" height="5" rx="2" fill="#d4d4d4" />

          {/* L2 orange-highlighted internal hairline */}
          <line
            x1="182"
            y1="92"
            x2="262"
            y2="92"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />

          {/* Lower content block inside L1 */}
          <rect x="182" y="108" width="66" height="6" rx="2" fill="#525252" />
          <rect x="182" y="122" width="48" height="5" rx="2" fill="#d4d4d4" />

          <text x="222" y="176" textAnchor="middle" className="fl-svg__accent">
            {zh ? '✓ 单层 + 细线' : '✓ 1 Box + Hairline'}
          </text>

          <text x="150" y="198" textAnchor="middle" className="fl-svg__subtle">
            {zh ? '景深收敛 · 杜绝卡套卡' : 'Depth Budget · Zero Card-in-Card'}
          </text>
        </svg>
      </EditorialPlate>

      {/* 07 · Information Organization (Full-Width Finale) */}
      <EditorialPlate
        align="center"
        className="fl-comp-grid__full"
        stageClassName="fl-comp__stage"
        caption={zh ? '信息组织' : 'Information Organization'}
      >
        <svg
          viewBox="0 0 640 232"
          className="fl-svg"
          fill="none"
          aria-label={
            zh
              ? '信息组织图示：三层渐进落位架构——20% 核心决策常驻主面，50% 上下文细节收入按需抽屉，30% 长尾日志下沉归档详情'
              : 'Information organization diagram showing three progressive disclosure tiers: 20% core decisions on primary surface, 50% context in on-demand drawer, and 30% archive logs in deep detail'
          }
        >
          {/* Tier 1: Primary Surface (20%) */}
          <text x="108" y="24" textAnchor="middle" className="fl-svg__title">
            {zh ? '常驻主面' : 'Primary Surface'}
          </text>
          <rect
            x="28"
            y="38"
            width="160"
            height="140"
            rx="6"
            fill="#ffffff"
            stroke="#d4d4d4"
            strokeWidth="1.15"
          />
          {/* Minimal 3 core atoms with ample breathing room */}
          <rect x="44" y="56" width="58" height="10" rx="2.5" fill="#171717" />
          <line
            x1="44"
            y1="84"
            x2="172"
            y2="84"
            stroke="#ededed"
            strokeWidth="1"
          />
          <circle cx="48" cy="106" r="3.5" fill="#bdbdbd" />
          <rect x="60" y="102" width="84" height="7" rx="2" fill="#404040" />
          <line
            x1="44"
            y1="126"
            x2="172"
            y2="126"
            stroke="#ededed"
            strokeWidth="1"
          />
          <circle
            cx="48"
            cy="148"
            r="3.8"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect x="60" y="144" width="96" height="7" rx="2" fill="#171717" />
          <text x="108" y="204" textAnchor="middle" className="fl-svg__accent">
            {zh ? '20% · 核心决策' : '20% · Core'}
          </text>

          {/* Dashed bridge 1 -> 2 */}
          <line
            x1="188"
            y1="108"
            x2="234"
            y2="108"
            stroke="var(--editorial-accent, #ff670d)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <polygon
            points="238,108 231,104.5 231,111.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <text x="213" y="96" textAnchor="middle" className="fl-svg__subtle">
            {zh ? '按需' : 'Expand'}
          </text>

          {/* Tier 2: On-Demand Drawer (50%) */}
          <text x="320" y="24" textAnchor="middle" className="fl-svg__dist">
            {zh ? '按需抽屉' : 'Detail Drawer'}
          </text>
          <rect
            x="240"
            y="38"
            width="160"
            height="140"
            rx="6"
            fill="#ffffff"
            stroke="#dcdcdc"
            strokeWidth="1"
          />
          {/* Subtle orange drawer slide-in edge */}
          <rect
            x="240"
            y="50"
            width="3"
            height="116"
            rx="1.5"
            fill="var(--editorial-accent, #ff670d)"
          />
          <rect x="256" y="54" width="76" height="8" rx="2" fill="#262626" />
          <rect x="256" y="68" width="112" height="5" rx="1.5" fill="#cfcfcf" />
          <rect x="256" y="86" width="58" height="32" rx="3" fill="#f3f3f3" />
          <rect x="322" y="86" width="58" height="32" rx="3" fill="#f3f3f3" />
          <rect x="264" y="98" width="32" height="6" rx="1.5" fill="#737373" />
          <rect x="330" y="98" width="28" height="6" rx="1.5" fill="#737373" />
          <rect
            x="256"
            y="132"
            width="124"
            height="5"
            rx="1.5"
            fill="#d4d4d4"
          />
          <rect x="256" y="146" width="94" height="5" rx="1.5" fill="#d4d4d4" />
          <text x="320" y="204" textAnchor="middle" className="fl-svg__dist">
            {zh ? '50% · 上下文细节' : '50% · Context'}
          </text>

          {/* Dashed bridge 2 -> 3 */}
          <line
            x1="400"
            y1="108"
            x2="446"
            y2="108"
            stroke="#a3a3a3"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <polygon points="450,108 443,104.5 443,111.5" fill="#a3a3a3" />
          <text x="425" y="96" textAnchor="middle" className="fl-svg__subtle">
            {zh ? '追溯' : 'Audit'}
          </text>

          {/* Tier 3: Deep Archive & Logs (30%) */}
          <text x="532" y="24" textAnchor="middle" className="fl-svg__note">
            {zh ? '下沉详情' : 'Deep Log'}
          </text>
          <rect
            x="452"
            y="38"
            width="160"
            height="140"
            rx="6"
            fill="#fafafa"
            stroke="#cccccc"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          {[58, 80, 102, 124, 146].map((ly, i) => (
            <g key={ly}>
              <circle cx="470" cy={ly} r="2.5" fill="#bdbdbd" />
              {i < 4 ? (
                <line
                  x1="470"
                  y1={ly + 4}
                  x2="470"
                  y2={ly + 18}
                  stroke="#e0e0e0"
                  strokeWidth="1"
                />
              ) : null}
              <rect
                x="482"
                y={ly - 2.5}
                width={104 - (i % 3) * 14}
                height="5"
                rx="1.5"
                fill="#c8c8c8"
              />
            </g>
          ))}
          <text x="532" y="204" textAnchor="middle" className="fl-svg__subtle">
            {zh ? '30% · 历史与审计' : '30% · Archive'}
          </text>
        </svg>
      </EditorialPlate>
    </div>
  );
}

/* =====================================================================
   Specimen 10 · Chapter 07 Wind-Tunnel Feedback Loop Plate
   Minimalist horizontal simulation timeline with 4 orange anomaly pulses
   feeding back into the upstream domain model via a dashed return line.
   ===================================================================== */
export function FiltraWindTunnelSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  const findings = zh
    ? [
        { x: 236, code: '01', label: '主页 0 余额' },
        { x: 350, code: '02', label: '规则卡安全' },
        { x: 464, code: '03', label: '截尾与口径' },
        { x: 578, code: '04', label: '多窗与冲正' },
      ]
    : [
        { x: 236, code: '01', label: 'Zero Credit' },
        { x: 350, code: '02', label: 'Rigid Gate' },
        { x: 464, code: '03', label: 'Censoring' },
        { x: 578, code: '04', label: 'Sync Loop' },
      ];

  return (
    <EditorialPlate
      caption={zh ? '虚拟矿风洞回写' : 'Virtual Mine Feedback Loop'}
    >
      <svg
        viewBox="0 0 640 218"
        className="fl-svg"
        fill="none"
        aria-label={
          zh
            ? '虚拟矿风洞回写图示：240 名矿工、3 台服务站与 6,700 只滤盒经 6 个月仿真推进，暴露 4 批逻辑盲区后通过橙色虚线逆向回写领域模型'
            : 'Virtual mine feedback diagram: 240 miners, 3 stations, and 6,700 cartridges simulated over 6 months surface 4 blind spots written back into the domain model'
        }
      >
        {/* Top timeline progression label */}
        <text x="612" y="26" textAnchor="end" className="fl-svg__subtle">
          {zh ? '6 个月虚拟矿仿真 →' : '6-Month Simulation →'}
        </text>

        {/* Left anchor: Domain Model */}
        <rect
          x="24"
          y="46"
          width="126"
          height="84"
          rx="6"
          fill="#ffffff"
          stroke="#171717"
          strokeWidth="1.2"
        />
        <text x="87" y="76" textAnchor="middle" className="fl-svg__title">
          {zh ? '领域模型' : 'Domain Model'}
        </text>
        <text x="87" y="97" textAnchor="middle" className="fl-svg__subtle">
          {zh ? '240 人 · 3 站' : '240 · 3 Kiosks'}
        </text>
        <text x="87" y="115" textAnchor="middle" className="fl-svg__subtle">
          {zh ? '6,700 滤盒' : '6,700 Units'}
        </text>

        {/* Forward simulation spine */}
        <line
          x1="150"
          y1="88"
          x2="608"
          y2="88"
          stroke="#c6c6c6"
          strokeWidth="1.25"
        />
        <polygon points="614,88 606,84.5 606,91.5" fill="#c6c6c6" />

        {/* Orange dashed feedback return loop from all 4 nodes back into Domain Model */}
        <path
          d="M 578 97 V 158 Q 578 166 570 166 H 95 Q 87 166 87 158 V 136"
          stroke="var(--editorial-accent, #ff670d)"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        {[236, 350, 464].map((nx) => (
          <path
            key={`ret-${nx}`}
            d={`M ${nx} 97 V 158 Q ${nx} 166 ${nx - 8} 166`}
            stroke="var(--editorial-accent, #ff670d)"
            strokeOpacity="0.72"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        ))}
        <polygon
          points="87,132 83.5,139 90.5,139"
          fill="var(--editorial-accent, #ff670d)"
        />

        {/* Four exposed blind-spot pulse nodes */}
        {findings.map((f) => (
          <g key={f.code}>
            <text x={f.x} y="46" textAnchor="middle" className="fl-svg__subtle">
              {f.code}
            </text>
            <text x={f.x} y="65" textAnchor="middle" className="fl-svg__dist">
              {f.label}
            </text>
            <circle
              cx={f.x}
              cy="88"
              r="9.5"
              fill="var(--editorial-accent, #ff670d)"
              fillOpacity="0.12"
            />
            <circle
              cx={f.x}
              cy="88"
              r="4.2"
              fill="var(--editorial-accent, #ff670d)"
            />
          </g>
        ))}

        {/* Bottom feedback label */}
        <text x="348" y="194" textAnchor="middle" className="fl-svg__accent">
          {zh ? '暴露盲区逆向回写模型' : 'Live Faults Written Back Upstream'}
        </text>
      </svg>
    </EditorialPlate>
  );
}

/* =====================================================================
   Specimen 11 · Chapter 07 Concentric L1 / L2 / L3 Scope Convergence
   Three concentric rings (solid L1 core, solid-stroke L2 guardrails,
   orange-dashed L3 plugin boundary) with single-scanline right callouts
   and permanently cut heavy concepts placed outside the dashed perimeter.
   ===================================================================== */
export function FiltraScopeConvergenceSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  const zh = language === 'zh';

  // Concentric geometry centered at (186, 158)
  // r3 = 120 (L3 dashed perimeter), r2 = 82 (L2 guardrails), r1 = 44 (L1 core)
  return (
    <EditorialPlate
      caption={zh ? 'L1 / L2 / L3 边界收敛' : 'L1 / L2 / L3 Scope Convergence'}
    >
      <svg
        viewBox="0 0 640 314"
        className="fl-svg"
        fill="none"
        aria-label={
          zh
            ? '同心三环系统收敛图：最内橙色实心圆为 L1 核心内核，中层白环为 L2 工业护栏，外层橙色虚线环为 L3 可插拔插件边界，虚线外为已彻底砍除的深度相机、面罩 RFID 与仓底称重等过重设想'
            : 'Concentric scope convergence diagram: solid orange L1 core, solid-ring L2 guardrails, dashed-orange L3 plugins boundary, with cut heavy concepts placed outside the perimeter'
        }
      >
        {/* Subtle discarded markers scattered outside the dashed perimeter */}
        {[
          { x: 46, y: 74 },
          { x: 52, y: 244 },
          { x: 320, y: 254 },
        ].map((dot) => (
          <g key={`${dot.x}-${dot.y}`} stroke="#c4c4c4" strokeWidth="1.2">
            <circle cx={dot.x} cy={dot.y} r="7" fill="#f7f7f7" />
            <path
              d={`M ${dot.x - 2.6} ${dot.y - 2.6} L ${dot.x + 2.6} ${dot.y + 2.6} M ${dot.x + 2.6} ${dot.y - 2.6} L ${dot.x - 2.6} ${dot.y + 2.6}`}
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Ring L3: Plug-in expansion boundary (orange dashed) */}
        <circle
          cx="186"
          cy="158"
          r="120"
          fill="#ffffff"
          fillOpacity="0.6"
          stroke="var(--editorial-accent, #ff670d)"
          strokeWidth="1.35"
          strokeDasharray="4 4"
        />

        {/* Ring L2: Industrial guardrails (clean solid stroke) */}
        <circle
          cx="186"
          cy="158"
          r="82"
          fill="#ffffff"
          stroke="#bdbdbd"
          strokeWidth="1.2"
        />

        {/* Core L1: Product core (solid Braun orange) */}
        <circle
          cx="186"
          cy="158"
          r="44"
          fill="var(--editorial-accent, #ff670d)"
        />

        {/* Minimal ring codes aligned along vertical center axis */}
        <text
          x="186"
          y="60"
          textAnchor="middle"
          className="fl-svg__subtle"
          fontWeight="600"
        >
          L3
        </text>
        <text
          x="186"
          y="99"
          textAnchor="middle"
          className="fl-svg__dist"
          fontWeight="600"
        >
          L2
        </text>
        <text
          x="186"
          y="163"
          textAnchor="middle"
          className="fl-svg__inv"
          fontWeight="600"
        >
          L1
        </text>

        {/* Horizontal leader 1: L3 Plugins (y=62 -> outer circle point x=186+sqrt(120^2-96^2)=258) */}
        <circle
          cx="258"
          cy="62"
          r="2.8"
          fill="var(--editorial-accent, #ff670d)"
        />
        <line
          x1="261"
          y1="62"
          x2="372"
          y2="62"
          stroke="var(--editorial-accent, #ff670d)"
          strokeOpacity="0.6"
          strokeWidth="1.15"
          strokeDasharray="4 4"
        />
        <text x="382" y="66" className="fl-svg__dist">
          {zh ? 'L3 · 可插拔插件' : 'L3 · Optional Plugins'}
        </text>
        <text x="382" y="86" className="fl-svg__subtle">
          {zh ? '培训 · 大屏 · 外部系统对接' : 'Training · Wallboard · HR/WMS'}
        </text>

        {/* Horizontal leader 2: L2 Guardrails (y=114 -> middle circle point x=186+sqrt(82^2-44^2)=255) */}
        <circle cx="255" cy="114" r="2.8" fill="#8a8a8a" />
        <line
          x1="258"
          y1="114"
          x2="372"
          y2="114"
          stroke="#a3a3a3"
          strokeWidth="1.15"
          strokeDasharray="4 4"
        />
        <text x="382" y="118" className="fl-svg__title">
          {zh ? 'L2 · 工业护栏' : 'L2 · Industrial Guardrails'}
        </text>
        <text x="382" y="138" className="fl-svg__note">
          {zh
            ? '物理提交点 · 降级 · 校准隔离'
            : 'Commit Points · Degrade · Calibration'}
        </text>

        {/* Horizontal leader 3: L1 Core (y=166 -> inner core point x=186+sqrt(44^2-8^2)=229) */}
        <circle
          cx="229"
          cy="166"
          r="3"
          fill="var(--editorial-accent, #ff670d)"
        />
        <line
          x1="232"
          y1="166"
          x2="372"
          y2="166"
          stroke="var(--editorial-accent, #ff670d)"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        <text x="382" y="170" className="fl-svg__accent">
          {zh ? 'L1 · 核心内核' : 'L1 · Product Core'}
        </text>
        <text x="382" y="190" className="fl-svg__dist">
          {zh
            ? '人/账本 · 滤盒 · 服务站主闭环'
            : 'Ledger · RFID Units · Core Loop'}
        </text>

        {/* Subtle divider separating inside scope from cut concepts */}
        <line
          x1="382"
          y1="218"
          x2="604"
          y2="218"
          stroke="#e5e5e5"
          strokeWidth="1"
        />

        {/* Horizontal leader 4: Outside perimeter (permanently cut) */}
        <line
          x1="327"
          y1="254"
          x2="372"
          y2="254"
          stroke="#c4c4c4"
          strokeWidth="1.15"
          strokeDasharray="4 4"
        />
        <text x="382" y="250" className="fl-svg__note">
          {zh ? '边界外 · 彻底砍除' : 'Outside · Permanently Cut'}
        </text>
        <text x="382" y="270" className="fl-svg__subtle">
          {zh
            ? '深度相机 · 面罩 RFID · 仓底称重 · 割裂角色'
            : 'Depth Camera · Mask RFID · Scales · Split Roles'}
        </text>
      </svg>
    </EditorialPlate>
  );
}

/* =====================================================================
   Chapter 05 · Four-Terminal Interactive User Flow Boards
   ===================================================================== */
export function FiltraStationFlowSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  return (
    <UserFlowBoard graph={FILTRA_USER_FLOWS.station} language={language} />
  );
}

export function FiltraConsoleFlowSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  return (
    <UserFlowBoard graph={FILTRA_USER_FLOWS.console} language={language} />
  );
}

export function FiltraMobileFlowSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  return <UserFlowBoard graph={FILTRA_USER_FLOWS.mobile} language={language} />;
}

export function FiltraScreenFlowSpecimen({
  language,
}: {
  language: HomeLanguage;
}) {
  return <UserFlowBoard graph={FILTRA_USER_FLOWS.screen} language={language} />;
}
