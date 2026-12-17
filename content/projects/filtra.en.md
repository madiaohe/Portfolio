## Overview

In high-dust mining environments, replacing respirator filters is not a simple consumables errand—it is a three-way deadlock between **safety, cost, and trust**. Fixed-schedule issuance wastes filters in low-dust teams while leaving high-dust workers under-protected. Free on-demand pickup lacks objective criteria, inviting hoarding on one side and delayed replacement on the other because workers worry about being accused of waste.

**Filtra** is a ground-up hardware-software lifecycle system for mining respiratory protection. Its goal is straightforward: **let objective physical measurements decide when to replace a filter, turning replacement into a trustworthy, traceable, near-zero-friction loop targeting completion within 60 seconds.**

### Highlights at a glance

- **0-to-1 system redesign & published patent application**: Led first-principles framing, domain modeling, four-terminal information architecture, and state-machine design. The underlying system methodology is published as patent application **CN122367044A**.
- **Four-terminal live prototype**: Rather than stopping at static screens, the prototype runs as one synchronized web application sharing live state—a Service Station kiosk (38 screens/states, 17 guided scripts, Three.js 3D respirator states, and an external hardware dock), a dual-mode Management Console, a 5-perspective Mobile companion, and a 1080p Command Wallboard.
- **Day-0 "blank mine" backend & deliberate scope cuts**: Discarded an earlier console that only drew polished post-launch dashboards, rebuilding from an empty Day-0 setup flow while intentionally cutting five redundant features such as in-kiosk depth-camera mask sizing and face enrollment.
- **Field-ready business and engineering guardrails**: Item-level RFID paired with a unified test-and-recycle port, an append-only credit ledger, frozen versioned rejection rules with 30-day re-evaluation previews, offline reconciliation, power-loss recovery, and live-enforced account/escalation guardrails.

### Three-party incentives

| Stakeholder         | Core pain point today                                                                                                                    | Value delivered by Filtra                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Miners**          | Clogged filters make breathing exhausting, prompting workers to pull down masks and drop protection to zero; asking early risks pushback | Objective test-driven replacement in under 60 seconds with minimal touch; damage or loss exceptions protect the active shift first  |
| **Mine operators**  | Fixed schedules mix waste with risk; open pickup breaks accountability; hard to prove individual compliance during safety inspections    | Controls waste with real data, proves compliance via Protection Compliance Rate and worker histories, and reduces manual disputes   |
| **Filtra (vendor)** | Selling cartridges alone is a low-margin commodity race; poor kiosks or noisy data drive abandonment                                     | Shifts to a sustained hardware-software service; real underground lifespan data feeds batch quality improvement and supply planning |

## Why rebuild

An earlier generation stitched together a test-and-recycle cabinet, a third-party vending machine, and a web backend. In practice, it failed structurally in three ways:

1. **Tracking counters instead of physical assets**: Optical drop sensors only counted "something falling in," allowing rejected cartridges to be swapped for debris. Administrators could also manually edit credit balances, breaking auditability.
2. **Hardware split by vendor instead of workflow**: Workers had to visit two separate machines, introducing unnecessary friction and brittle cross-machine synchronization.
3. **Unresolved lifecycle rules**: Switching filter brands broke compatibility and dispensing rules, while changing rejection thresholds erased the basis for historical test outcomes.

> The root flaw was not a single clumsy screen. Both hardware and software were organized around procurement boundaries and mutable counters rather than physical facts and frontline tasks.

### Returning to physics

As particulate filters accumulate coal dust, filtration efficiency rarely collapses—breathability degrades first, measured as **breathing resistance** at a calibrated **85 L/min** airflow. Under heavy underground exertion, excessive resistance pushes workers to instinctively pull down their masks, dropping protection to zero. **Timing replacement is therefore a safety problem first, and a cost problem second.**

That insight anchors Filtra's dual core: **test-based replacement** (objective resistance decides when to replace) and **return-to-issue** (rejected filters must physically leave circulation before new ones are issued).

It also reframes the north-star metric from "cartridges issued this month" to **Protection Compliance Rate**—the share of on-duty workers currently holding valid filters. Issuance volume only shows spend; compliance rate answers whether workers heading underground are actually protected.

## Domain model

Every mechanism in Filtra was derived from a concrete failure path rather than a feature wishlist:

| Failure path / loophole     | System mechanism                                  | What it closes                                                                                                                             |
| --------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Physical swapping**       | Item-level RFID + unified test-and-recycle port   | Rejected filters release backward directly into a one-way bin; what is tested is physically what is recycled                               |
| **Mutable balances**        | Append-only credit ledger                         | Balances cannot be edited directly and are always derived from sourced entries separating earned and allotted credits                      |
| **Drifting standards**      | Frozen versioned rules + 30-day impact preview    | Published rules stay read-only and each test locks its version; edits replay the past 30 days of samples before publishing                 |
| **Untrusted calibration**   | Strict calibration role boundary                  | Mine staff can only run guided checks with chipped reference standards; manual coefficient offsets belong solely to Filtra with audit logs |
| **Fragmentation & lock-in** | Modular all-in-one kiosk + model-agnostic credits | Sensing, recycling, and dispensing live in one unit; credits belong to people, not models, and mask kits resolve dispensed specs           |

### Deep dive: why calendar days break remaining-life estimates

Frontline workers do not think in "285 Pa"—they want to know how long a cartridge will last. Yet estimating remaining life with "margin consumed ÷ calendar days elapsed" breaks down in two everyday situations:

- **Cold start / brand-new tests**: A fresh filter at 100% margin has no underground exposure yet; printing an estimated day count is pure guesswork.
- **Leave and surface-duty distortion**: If three calendar days pass since pickup—two on leave or surface training, only one underground—dividing by calendar days understates clogging speed by a third and produces a dangerously optimistic forecast, violating the safety rule of erring on the conservative side.

Dust loading depends on **effective underground shifts**, not calendar days. In the current V1.0 prototype, the station anchors on measured **breathing margin %** alongside estimated remaining days (suppressing estimates whenever no history exists). In the updated domain specification, the metric is further refined to **estimated remaining shifts**: without a personnel-location feed, the station maps current margin against the team's **25th-percentile (P25, faster-clogging) historical curve**, removing calendar days from the denominator; once location data is connected, actual underground exposure refines the personal estimate. This shift-based model is reserved for calibration during field pilots.

## Four terminals

Instead of mirroring hardware vendors, Filtra divides into four terminals shaped by **role, viewing distance, dwell time, and task closure**. All four share one domain state and synchronize across browser tabs via BroadcastChannel. Opening the four-terminal **Task View** shows a 2 × 2 live preview grid with 1–4 keyboard shortcuts and one-click multi-tab launching.

| Terminal               | Canvas & cadence                          | Irreplaceable responsibility                                                                                                                         |
| ---------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Service Station**    | 1920 × 1080 · standing, gloved · ≤ 60 s   | Every task requiring physical interaction at the cabinet: worker test/swap and requests, mine replenishment/emptying/calibration, vendor diagnostics |
| **Management Console** | Web desktop · focused setup & analysis    | Operations and vendor hub: Day-0 onboarding, person/filter/station timelines, rule previews, supply & ops, alerts, and drillable analytics           |
| **Mobile Companion**   | 390 × 844 · enterprise chat · ~10 s tasks | Pocket projection of console queues: tiered alert pushes, one-tap approvals/post-audits, replenishment/emptying tasks, and worker lookup             |
| **Command Wallboard**  | 1920 × 1080 · control room, read-only     | Shifts oversight to Protection Compliance Rate alongside team comparisons, consumption trends, station stock levels, and live gate activity          |

### Service Station: 4 loops and 3D hardware mapping

Guided by the rule that the kiosk only handles physical actions requiring under 60 seconds at the cabinet, the station converges to **38 screens and states** across four loops plus one retained extension: entry identification (standby, face/card scan with inline failures, employee ID + PIN fallback), core test-and-swap (single-cartridge wait, owed return, sequential single-port testing, invalid inspection, replacement), worker exceptions and self-service (personal profile, 3-step quick guide, rerouting banners), and on-site maintenance (admin PIN 2FA, cassette replenishment, bin emptying, calibration, jam clearing, vendor diagnostics, and power-loss recovery), plus a ledger-isolated training mode.

Because non-explosion-proof phones are banned underground, every worker workflow is completable at the kiosk. The exception entry splits cleanly by physical fact—damaged cartridge in hand (drop-chute swap), lost or unrecoverable cartridge (issue-now, audit-later), or extra reserve for special tasks. The canvas embeds a Three.js **3D respirator and cartridge view (14 state modes)** and an expandable external **Hardware Dock** mapping the card reader, dual test ports, drop chute, dispenser, and physical keys 1:1 below the screen.

### Management Console: rebuilt from a "blank mine"

An earlier console felt hollow because it only built the "lower half"—assuming six months of pre-seeded history while leaving out the foundation required for a single 60-second swap to work. V1.0 discarded that logic and rebuilt from **Day 0 → Day 1 → Day N**:

- **5-step Day-0 onboarding wizard**: Covers vendor handoff (site & primary admin → hardware delivery kit) and mine activation (kiosk credentials & on-call chain → rejection rule & stocking → initial teams & workers). The prototype toggles between **Blank Mine (Day 0)** and **Demo Mine Sample Data** so reviewers can inspect either the live state or zero-to-one activation.
- **Strict entity separation**: **Person** (frontline worker) is never merged with **Account** (console/mobile operator). Hundreds or thousands of workers carry two-level org placement (team → crew), a 4-state status machine (on duty / on leave / suspended / resigned), credentials, and a lightweight mask kit—without logging into the console. Only a handful of operators hold accounts; if a team leader also goes underground, the account links to the person record.
- **4 + 3 modules and 4 roles**: Four operational modules (Workbench, Filters & Approvals, Supply & Ops, Analytics) and three foundational modules (Org & People, Devices & Supply, Site & Access). Roles consolidate into **Mine Primary Admin**, **Warehouse & Field Ops**, **Team Admin**, and **Filtra Vendor Engineer**, dynamically scoping navigation and data (including anonymized consumption trends for the vendor role).
- **Decision-grade tooling**: Published rules freeze permanently; draft edits render a **30-day resistance histogram and re-evaluation preview**. Device health uses a **10-dimension health matrix** following a **Silence-First** principle—healthy items stay muted gray so only anomalies and faults stand out—paired with VMI supply coordination and batch-level quality feedback.

### Mobile Companion & Command Wallboard

The **Mobile Companion** targets 10-second actions inside an enterprise-chat shell, switching across all four operator roles plus the worker view (five perspectives total) for tiered alert pushes (critical outage / degraded warning / info notice), contextual approvals, field replenishment/emptying tasks, and cartridge lookup.

The **Command Wallboard** uses a semantic 6-panel 1080p layout: a top 4-metric north-star strip anchored on Protection Compliance Rate, a middle 7:5 comparison row (team compliance and 6-month consumption trend), and a bottom 4:4:4 operations row (station stock levels, central warehouse stock & lifespan, and live gate feed). It stays locked to a mine-wide view regardless of the active role in another tab, and toggles between matte dark and light display modes.

## What was cut

In complex systems, deciding what **not** to build matters as much as what gets shipped. Filtra organizes scope into three tiers: **L1 core** (the product works with this alone), **L2 field guardrails** (proves the design survives real sites), and **L3 pluggable extensions** (folded away so they never compete with the primary loop).

Five cuts and simplifications made during iteration:

| Earlier approach                          | Current approach                                                         | Why it changed                                                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **In-kiosk depth-camera sizing**          | Offline warehouse fitting + lightweight M-600 mask kit (size & expiry)   | Removes millimeter-calibration risk and queues at the shaft, avoiding item-level RFID inventory for masks                                               |
| **Kiosk face enrollment & consent**       | Synced from HR / warehouse onboarding                                    | Keeps the shaft-entrance kiosk focused on high-frequency 60-second swaps                                                                                |
| **Multi-topic kiosk tutorials**           | Single-screen 3-step quick guide                                         | Gloved, standing workers will not browse multi-page manuals during shift change                                                                         |
| **Heavy low-frequency kiosk ops**         | Removed full RFID audits, recall unload, proxy issue, and unboxing setup | Protects the "high-frequency physical tasks only" boundary; replaced bin weighing with exact RFID drop records plus door-close infrared empty detection |
| **6–7 granular roles & split workspaces** | Three-party boundary + 4 console roles in 4 + 3 navigation               | Matches realistic mine team sizes and cuts configuration overhead                                                                                       |

## Field guardrails

Industrial sites are not laboratories—dropped networks, power cuts, coal dust, mechanical jams, and staff turnover are routine. Filtra follows one invariant: **zero friction on the happy path; safety over anti-spoofing on exceptions.**

- **Sensor-verified commit points & power-loss recovery**: Ledgers and ownership update only after physical sensors confirm disposal or pickup. During a power outage, test ports stay locked so cartridges do not drop; on reboot, sessions recover from local logs—**erring on the side of under-recording rather than over-deducting a worker's credits**.
- **Offline resilience & reconciliation**: Stations cache worker, rule, and credit snapshots locally so swaps continue offline within an overdraft cap. Queued events upload idempotently by unique ID upon reconnect, routing conflicting dispenses to manual reconciliation (record debt, recover to stock, or mark valid).
- **Graceful degradation & symmetric timeouts**: A failed test port switches automatically to sequential single-port testing; a jammed lane reroutes to a healthy lane; full bins or stockouts display proactively on the home screen with nearest-station directions. Walk-aways retract unclaimed new filters into a 24-hour reserved lane without charging credits, while left-behind old filters stay locked before automated recovery. Cassette replenishment enforces a **red-light hard lock** so failed validations cannot be booked into inventory.
- **Issue-now, audit-later exceptions**: For damage, loss, or single-cartridge returns, controlled immediate issuance protects the active shift while queuing a post-audit record with automated anomaly flagging—never forcing a worker underground unprotected.
- **Three enforced admin guardrails (live in the prototype)**: Guardrail 1 protects the sole active Mine Primary Admin from deactivation or demotion; Guardrail 2 prevents breaking the 30-minute critical-outage escalation chain (at least one first responder, one mine fallback owner, and one copied Filtra engineer must remain); Guardrail 3 runs a pre-check when offboarding a worker, surfacing linked admin accounts and kiosk maintenance rights first.

## Design system

### One foundation, four densities

All four terminals share a single **shadcn/ui** foundation (radix-mira preset, zinc OKLCH neutrals, Noto Sans paired with JetBrains Mono tabular-nums, and Remixicon), following a disciplined **90% cool neutral skeleton + 5% safety semantics + 5% engineering cobalt focus** ratio.

In safety-critical interfaces, **brand color is strictly decoupled from danger red**. Red belongs exclusively to rejection, hardware faults, and critical outages. Four semantic states (pass/online, warning/degraded/pending, reject/outage, info/sync) remain locked and theme-adaptive across every screen. Density scales by viewing distance: enlarged touch targets and typography for gloved kiosk use, compact tables and Silence-First restraint for desktop and wallboard views.

### Live prototype as a validation testbed

Instead of treating static Figma files as the finish line, this project uses **React 19, TypeScript, and Vite** with AI-assisted coding to treat the prototype as a **testbed for validating system coherence**. The human-AI boundary stayed explicit:

- **Designer-led**: First-principles problem framing, domain objects and invariants, state-machine commit points, guardrail rules, the five scope cuts, and feeding walkthrough flaws back into the core specs—including catching the "dashboard-only" legacy console, escalation-chain gaps on account removal, and calendar-day distortion in life estimates.
- **AI-accelerated**: Implementing reducer state machines, dual-mode sample datasets, cross-window BroadcastChannel sync, 3D respirator state rendering, and token-driven refactoring across all four terminals—compressing multi-week cross-terminal integration checks into days.

## Try it

If you have **2–5 minutes**, four focused paths highlight the system best (the prototype UI is primarily in Chinese, with exact labels noted below):

1. **Core 60-second swap (Service Station)**: The prototype opens on Station 1. Select **展开控制器** (Expand controller) on the bottom pill, open **剧本** (Scripts), choose **① 标准换新** (Standard swap), and run **自动** (Auto) or **跟做** (Guided). Toggle **硬件联动** (Hardware dock) to watch the physical ports mirror the screen 1:1. Try **③ 想作弊** (Spoofing) or **⑥ 只剩一个检测口** (Single-port fallback), or browse all 38 states under **页面** (Pages).
2. **Mine vs. vendor permission boundary (Kiosk ops)**: Under **管理** (Admin), compare **矿方刷卡** (Mine card) and **滤盾厂家刷卡** (Vendor card)—any 4 digits pass the demo admin PIN (or press confirm). Compare calibration and visible tools: mine staff only see guided reference-standard checks, while the vendor gains coefficient offsets, component self-tests, and logs. The worker emergency PIN login (**工号 + PIN 登录**) defaults to **1234**.
3. **Day-0 "blank mine" & rule re-evaluation (Console)**: Click the four-square **Task View** icon on the collapsed pill and press **2** for the Management Console. Open the play-icon **演示控制台** (Demo console) in the top-right bar to switch between **白纸开矿（Day 0）** (Blank Mine) and **示范矿样板数据** (Demo Mine) and test the 5-step onboarding wizard. Explore the 30-day re-evaluation histogram under **设备与货源 → 产品与判废标准**, the 10-dimension health matrix under **站库补给与运维 → 设备健康与校准**, and attempt to disable or demote the sole fallback owner under **场地与权限 → 账号与站端权限** to trigger a guardrail block.
4. **Live multi-window sync**: In **Task View**, select **新标签 ↗** on any card to open the station, console, mobile view, and wallboard side by side. Running a swap or triggering an alert/approval syncs live across tabs via BroadcastChannel.

## Scope & limits

To keep evidence boundaries rigorous, this phase clearly separates what is validated in simulation from assumptions requiring hardware prototyping and field pilots.

### Current demo scope

- V1.0 delivers a **system redesign and browser-only interactive prototype**. It has not been deployed in a live mine and connects to no real hardware or cloud backend. All organization, site, and product names (Filtra, Demo Coal, Demo Mine, KN100-A, M-600) are anonymized examples.
- The Management Console defaults to **Demo Mine Sample Data**—**4 teams, 3 stations, 11 curated worker profiles, and 23 item-level cartridge histories**, alongside aggregated 6-month consumption and 12-week compliance trends—and can switch anytime to the empty **Blank Mine (Day 0)** state.
- Prototype UI copy is primarily in Chinese; only selected Service Station views currently respond to the site's English language toggle.

### Open hypotheses for field piloting

- **Behavioral assumptions**: Real frequency of mask pull-downs under elevated breathing resistance, and the actual scale of hoarding or diversion (which calibrates the relative weight of anti-spoofing versus lifespan traceability).
- **Hardware gates**: Near-field RFID isolation between adjacent test ports; dust durability and airtight sealing of the unified test-and-recycle port (with a two-step test-plus-chute fallback ready); facial recognition reliability under coal dust and hard hats; and infrared empty-bin false-positive rates in dusty enclosures.
- **Parameter & metric calibration**: Compliance window length, rejection resistance thresholds, empirical error when moving from calendar days to effective underground shifts (P25 curve), and monthly damage limits all require **1–3 months** of pilot measurement.

### Intellectual property

The related system methodology is published as patent application **CN122367044A**.
