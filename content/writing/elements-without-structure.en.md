## Introduction

Walk into any industrial equipment trade show, or stand in front of almost any domestic or imported machine, and you will likely see the same kind of touchscreen: brightly coloured buttons packed wall to wall, boxes inside boxes, parameters crowded across every inch, and a scrolling strip of alarm text running along the bottom.

I work at a design and engineering studio that builds HMIs for OEMs (equipment manufacturers). Across projects with more than 300 companies—including industry leaders like Schneider Electric—we have honestly almost never seen a genuinely good HMI. The picture on the trade-show floor is no different.

For a long time, we summed up these issues as “ugly visuals, poor interaction, unclear business logic,” and tried to fix them project by project. Yet the longer we worked in this space, the clearer it became: designing a better screen—or even building a design system—cannot solve the root problem.

This essay records a systemic analysis we carried out: starting from observable symptoms, tracing causes layer by layer, and connecting what appears on screen to the underlying structure of the industry. Our goal here is not to prescribe a solution, but to state the problem clearly first.

## 1. Where We Are Looking From

Before examining the problem, we should be clear about where these observations come from—and where their limits lie.

**Sources of observation**

- Projects: HMI engagements with over 300 OEM clients across multiple equipment sectors, including industry leaders.
- Trade shows: On-site observation at domestic and international industrial equipment exhibitions.
- End-to-end delivery: As an external partner, we do not just see the finished screen—we see the entire chain from requirements and design to implementation and handover.

**Limitations to acknowledge**

- Sample bias: Companies that hire an external design partner are usually dissatisfied with what they have. Companies already doing well rarely come to us, so our client sample naturally under-represents good examples. Trade-show observations partially offset this bias, but cannot eliminate it.
- China-weighted sample: Most of our projects are with domestic OEMs. Our belief that the issue is widespread globally rests on trade-show observations and international client work, and still calls for more systematic cross-regional evidence.

---

## 2. Symptoms: What We Actually Saw

Setting aside value judgements (“ugly,” “hard to use”) and easy explanations (“engineers don’t understand design”), here are the facts we can directly observe.

### Symptom 1: Alarms Are Just a “Ticker Plus a List”

On most machines, alarm handling consists of two parts: a scrolling marquee at the top or bottom of the screen, and a separate alarm-list page. The table usually contains only timestamp, alarm text, and status.

Almost every other step an operator needs during abnormal-situation recovery is missing:

- No direct jump from an alarm to the affected unit or screen
- No cause explanation or recommended action
- No explicit recovery and confirmation workflow
- No statistical view or trend analysis of historical alarms

### Symptom 2: The Home Screen Has No Clear Role

Home screens are typically filled edge to edge with buttons and parameters, all carrying roughly the same visual weight. Grouping relies almost entirely on borders and rectangles—boxes everywhere.

Looking at the home screen, an operator cannot quickly answer the three most basic questions: Is the machine healthy right now? What is it doing? What should I do next?

### Symptom 3: No Navigation Hierarchy

Many interfaces lack persistent global navigation, relying instead on a standalone menu page of coloured tiles. Screens sit in a flat list rather than a layered hierarchy such as “Overview → Unit → Detail.”

### Symptom 4: No Visual System

Multiple high-saturation colours appear on the same screen without semantic meaning—the same colour means different things in different places. Charts, spacing, typography, and icons vary from page to page, sometimes even within a single screen, and diverge even further across machine models.

### Symptom 5: Good Designs Cannot Be Built in the Tool

After design handover, clients implement the screens inside the configuration software bundled with their touchscreen hardware. Many configuration tools are severely limited—for example, offering only a single built-in alarm widget: a list. Even when we design a far better alarm workflow, it often cannot be realised inside the tool.

### Symptom 6: Demand Is Driven by “Competitiveness”

OEMs come to us primarily to make their machines look more competitive—most commonly ahead of a trade show or an export push.

### Symptom 7: Budgets Are Consistently Low

Low budgets are the norm. The largest HMI project we have ever taken on—covering both design and software development—was around RMB 100,000, for a pharmaceutical manufacturer. In well-funded projects, tool constraints can usually be bypassed, or the team can switch to a different technology stack altogether.

### Symptom 8: OEMs Have No Internal HMI Design Teams

Across the OEMs we have worked with, HMIs are typically drawn by automation or electrical engineers, or outsourced to third parties. We have yet to see an OEM with a dedicated in-house HMI design team.

---

## 3. First Abstraction: Elements Without Structure

Putting Symptoms 1 through 4 side by side reveals that they sit at three distinct layers—and suffer from the exact same underlying flaw:

| Layer       | What Is Present            | What Is Missing                                                             | Related Symptoms |
| ----------- | -------------------------- | --------------------------------------------------------------------------- | ---------------- |
| Visual      | Colours, type, charts      | A visual system: colours carry no semantics; styling follows no rules       | Symptom 4        |
| Information | Pages, buttons, parameters | Information architecture: no home-screen role; no hierarchy across pages    | Symptoms 2 & 3   |
| Task        | Alarm records              | A recovery workflow: no path from detecting an anomaly to restoring service | Symptom 1        |

All three can be captured in one sentence:

> The interface has elements, but no structure.

Look one level deeper and these gaps share a single root pattern: the interface is organised around **what the system contains**, not **what the human needs**.

- The home screen mirrors the parameter list: whatever sits in the PLC gets placed on screen.
- The navigation page mirrors the program structure: however the code is split into modules becomes the set of buttons.
- The alarm page mirrors the alarm table: the system holds a table, so the screen displays the table verbatim.

This leads to our first core thesis:

> Today’s HMI is a projection of the control program onto a screen, rather than a working tool designed for the operator.

Take alarms as an example. From an operator’s point of view, handling an abnormal event should follow a complete arc:

**Detect → Understand → Locate → Diagnose → Act → Confirm recovery → Log**

Over a longer time horizon, alarm data should also feed a second loop: tracking which alarms fire most frequently, which ones stay active indefinitely, and which ones are nuisance noise—so teams can tune alarm rules and even improve the machine itself.

The “ticker plus list” found on most machines covers only the very first step of that chain.

---

## 4. Direct Cause: How Interfaces Are Produced

Why does an HMI end up as a projection of the control program? Looking at how a screen is actually built makes the answer clear.

| Question           | Current Reality                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------- |
| Who builds it?     | Automation or electrical engineers, trained in control logic rather than ergonomics or UX   |
| With what tools?   | Hardware-bundled configuration software built around “draw shapes + bind tags”              |
| From what inputs?  | I/O lists, PLC logic, and functional specs—none describing operator tasks or usage contexts |
| When is it built?  | Usually late in the project, often edited on the fly during on-site commissioning           |
| How is it signed off? | Functions run, tags communicate properly                                                 |
| After delivery?    | Rarely iterated; the same machine runs in the field for ten to twenty years                 |

Tools deserve special attention here.

Symptom 5 shows that alarms are reduced to a “ticker plus list” not simply because engineers failed to think further, but because that is the only alarm widget the configuration software provides. The tool vendor’s mental model of an alarm is a table—and through their software, that model is replicated across tens of thousands of machines.

> The tool sets the ceiling of the interface.

Configuration software offers low-level drawing primitives—rectangles, text boxes, tag bindings—rather than domain structures such as alarm-recovery flows, equipment states, or operating modes. Working inside tools like these, engineers inevitably produce interfaces with elements, but no structure.

---

## 5. Economic Constraint: Perceived Value Falls Below Delivery Cost

At first, we assumed low budgets were the core problem. Budgets certainly act as the most immediate constraint: as Symptom 7 shows, once funding is sufficient, even tool limitations can be worked around.

Keep asking *why* budgets are so consistently low, however, and low budget turns out to be a downstream result of a gap on both sides of the equation:

> Perceived value < Cost of building it well
>
> What the buyer believes an HMI is worth < What it actually costs to build a good one

### The Value Side: Why Is Perceived Value Low?

- **Demand stops at surface appearance.** Symptom 6 shows that OEMs hire designers for exhibitions and export sales—to make the equipment *look* competitive. The existing market demand is a buyer-facing aesthetic demand, not an operator-facing usability demand.
- **Operator pain never reaches the payer.** The OEM pays for the HMI, while operators on the end factory floor live with it every day. Inefficiency, misoperation, and training overhead occur at the customer’s plant—and are usually blamed on “operator error” or “insufficient training,” rarely traced back to the interface.
- **Possible hardware anchoring.** We suspect buyers may mentally anchor what an HMI “should” cost against the price of the touchscreen hardware itself, though this hypothesis still needs verification.

### The Cost Side: Why Is Delivery Cost High?

- **Constrained tooling:** Doing it well often requires custom engineering or switching technology stacks.
- **No internal capability:** Without in-house design teams, OEMs must outsource.
- **No reusable assets:** Lacking shared industry guidelines, component libraries, and methodologies, every project starts from scratch.

Low budgets and limited tooling are therefore not two separate problems, but two sides of the same coin. When demand stops at appearance, budgets only cover appearance; deeper work on workflows, interaction, and alarm handling simply has no room to exist. That also explains why bringing in a design studio only partially resolves the problem.

---

## 6. Industry Structure: Why This Persists Across the Entire Sector

Economic constraints explain why an individual project falls short. Why does the entire industry stay locked in this state for decades? We see four structural causes.

### 1. HMI Has No “Owner”

The value chain spans equipment manufacturers, touchscreen and configuration-software vendors, system integrators, and end-user factories. Each party owns only its slice; “whether the operator can use the machine effectively” sits in nobody’s job description.

Symptom 8 confirms this organisationally: OEMs have no HMI designer role, which means the HMI is not treated as a product discipline requiring dedicated expertise, but as an appendage to electrical engineering. Without a role, no one accumulates craft and no one drives improvement.

### 2. The Payer and the User Are Separated

Purchasing and engineering departments at OEMs and factories decide and sign off; frontline operators live with the outcome. The first group does not feel the friction; the second group has no voice in procurement.

### 3. Diseconomies of Scale

We believe this is one of the most decisive structural causes.

Doing HMI well requires fixed upfront investment: design standards, component libraries, methodology, and engineering capability. Yet equipment manufacturing consists of tens of thousands of OEMs, with high model variety and small batch sizes, each building in isolation. That fixed investment is fractured into countless tiny pieces—each too small to justify on its own, and impossible to amortise across companies.

Consider the contrast: consumer software amortises design investment across millions of users. In the maritime sector, the open-source **OpenBridge** design system—spearheaded by research institutions and backed by multiple vendors—turned design investment no single manufacturer could shoulder alone into shared industry infrastructure.

This highlights from another angle why fixing one screen never changes the landscape: single-project investment always falls below the threshold.

### 4. A Fragmented, Closed Tool Ecosystem

Countless touchscreen vendors ship their own proprietary, mutually incompatible configuration software. Even if someone crafts strong guidelines, there is no shared medium to carry them across projects. Meanwhile, the low level of abstraction in these tools continues to cap interface quality.

**How these four causes reinforce one another**

- Missing ownership and split incentives strip away **motivation**.
- Diseconomies of scale and fragmented tooling strip away **capability**.

With neither motivation nor capability, the problem settles into a stable, self-sustaining equilibrium.

---

## 7. The Complete Problem Structure

Putting every symptom and inference into one chain:

```text
[Interface Symptoms]
  Elements without structure
  No visual system / No information architecture / No alarm workflow
              ↑
[Direct Causes]
  Drawn by engineers (lack of design capability)
  Built in constrained configuration tools (tool sets the ceiling)
  Organised around control logic (what the system has, not what people need)
              ↑
[Economic Constraint]
  Good HMI: Perceived value < Cost to build well
  Value side: Demand stops at appearance; operator value never reaches the payer
  Cost side: Constrained tools, no reusable assets, no internal capability
              ↑
[Industry Structure]
  No owner for HMI (no organisational role)
  Payer and user are separated
  Fragmented OEMs unable to amortise fixed investment (diseconomies of scale)
  Fragmented, closed tooling ecosystem
```

**Problem statement**

> Across equipment manufacturing, human-machine interfaces broadly exhibit “elements without structure”: visuals lack a system, information lacks architecture, and abnormal-situation handling lacks a workflow.
> The direct cause is that HMIs are built by engineers without design training, inside constrained configuration software, organised around control programs rather than operator tasks.
> Deeper down, the perceived value of a good HMI remains persistently lower than the cost of building it well: market demand stops at surface appearance and operator-level value never flows back to the payer, while a fragmented OEM landscape prevents fixed design investment from being amortised—keeping single-project budgets below threshold as closed, fragmented tools push delivery costs even higher.
> Consequently, improvements made at the level of an individual screen or single project cannot change the overall state of the industry.

---

## 8. Why Point Fixes Fall Short

With this structure in view, it becomes clear why common remedies only ever work partially: each intervenes at just one link in the chain.

| Intervention                                | Link Addressed         | Links Left Untouched                                                                         |
| ------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------- |
| Designing a polished UI for one project     | Interface symptoms     | Tool limits, budget threshold, zero reuse—the next project resets to square one              |
| Creating a design system                    | Missing design knowledge | Tools cannot implement it; nobody owns execution; no vehicle to distribute it               |
| Web-based, post-configuration HMI tools     | Tool expression ceiling | Who designs, from what inputs, and how it is accepted; more freedom without rules adds chaos |
| Training engineers in UI/UX                 | Individual skill       | Missing budgets, constrained tools, and absent organisational ownership                      |

This is also why we kept hitting the same wall in practice.

### References from Adjacent Industries

Notably, the underlying body of knowledge has existed for decades:

- Process industries have **ISA-101** (Human Machine Interfaces for Process Automation Systems), defining the HMI lifecycle and display hierarchy.
- Alarm management has **ISA-18.2 / IEC 62682** and **EEMUA 191**, specifying the full alarm lifecycle, state models, and performance metrics.
- Discrete manufacturing has **PackML (ISA-TR88)**, defining standardised machine state models.
- The maritime sector has **OpenBridge**, establishing a cross-vendor design system backed by research, industry consortia, and regulation.

Yet very little of this knowledge enters day-to-day equipment manufacturing. What is missing is not the knowledge itself, but the structure that brings it down to earth: between abstract standards and concrete configuration work, a translation layer is missing—and no single company can afford to build that layer alone.

---

## 9. Open Questions Still to Verify

This analysis is grounded in our own project experience and trade-show observations. Several links remain hypotheses that warrant deeper verification:

1. **Evidence on the value side:** When end factories procure machines, do they ever evaluate the HMI? Do they raise HMI complaints with OEMs? When interface-induced misoperation or downtime occurs, where does blame actually land?
2. **Price anchoring:** Do buyers genuinely anchor HMI value against touchscreen hardware prices?
3. **Positive exceptions:** In domains that do relatively better—process industries, high-end machine tools, medical devices, maritime—which structural causes above were removed? Exceptions are the sharpest test of whether this analysis holds.
4. **Regional differences:** Do equipment makers in Europe, Japan, and North America face the same pattern? Where severity differs, what drives the difference?
5. **Quantification:** What share of total machine price goes to the HMI? How many engineering hours does an OEM spend on HMI work each year?

---

## Closing

For years, we kept asking: “How do we make this interface better?”

This analysis showed us a sharper question: **Why does the entire industry struggle to build good interfaces—and keep struggling?**

The answer does not sit on the screen itself. It lives in the production process, economic constraints, and industry structure behind the screen. The HMI predicament is fundamentally structural: it has no owner, its value goes unseen, its fixed costs cannot be shared, and its tooling is fractured.

Describing the problem clearly is the first step toward changing it. We hope this essay helps more people across the industry—OEMs, touchscreen and configuration-software vendors, system integrators, factory teams, designers, and researchers—see the full system behind the problem, rather than only the boxes crowded onto the screen.

---

**3 November 2026**\
**At SAVE HMI**
