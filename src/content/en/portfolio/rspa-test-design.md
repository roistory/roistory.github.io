---
title: "Designing a 387-Case Standard Test Matrix for Remote Smart Parking Assist (RSPA)"
summary: "Structured power rails (B+/IGN1/ACC), CAN signals, prior head-unit (HU) states, and phone connectivity into 387 prioritized standard test cases (A: 77 / B: 280 / C: 30) ranked by safety, functionality, and criticality."
order: 7
roles: ["QA", "PM"]
featured: true
---

> *Note: Employer/client names and all real CAN IDs, signal names, message names, and HEX payloads are masked (`0x@@@`, `SIG_@@`, `MSG_@@`, `0x@@`) for public web publication.*

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">Total TCs</div><div class="kpi-value">387</div><div class="kpi-sub">54 unique test purposes</div></div>
  <div class="kpi-card"><div class="kpi-label">Risk Tiers</div><div class="kpi-value">A · B · C</div><div class="kpi-sub">Safety · Function · Criticality</div></div>
  <div class="kpi-card"><div class="kpi-label">CAN Timing</div><div class="kpi-value">160ms × 2</div><div class="kpi-sub">Cancel output verification</div></div>
  <div class="kpi-card"><div class="kpi-label">Power Timers</div><div class="kpi-value">4s / 3m</div><div class="kpi-sub">Screen OFF → System OFF</div></div>
</div>

<div class="metric-box">
  <div class="metric-title">Test Case Distribution by Priority (Total: 387 TCs)</div>
  <div class="metric-row">
    <div class="metric-head"><span>Priority A · Safety-Critical Core Scenarios</span><span>77 TCs (19.9%)</span></div>
    <div class="metric-track"><div class="metric-fill prio-a" style="width:19.9%"></div></div>
  </div>
  <div class="metric-row">
    <div class="metric-head"><span>Priority B · Functional Prior-HU State Transitions</span><span>280 TCs (72.4%)</span></div>
    <div class="metric-track"><div class="metric-fill prio-b" style="width:72.4%"></div></div>
  </div>
  <div class="metric-row">
    <div class="metric-head"><span>Priority C · Connectivity & Media Contention</span><span>30 TCs (7.7%)</span></div>
    <div class="metric-track"><div class="metric-fill prio-c" style="width:7.7%"></div></div>
  </div>
</div>

## 1. Context & Problem Definition

During an automotive infotainment (AV/AVN) validation project for global export markets, I was responsible for designing a standardized test case (TC) suite for a new **Remote Smart Parking Assist (RSPA)** integration feature.

Because RSPA allows remote forward/backward vehicle movement from outside the cabin, it is a safety-critical feature. The head unit (HU) must respond accurately to vehicle CAN signals—displaying exact prompts, camera views, warnings, and cancellation states—regardless of its prior state (power off, display off, clock screensavers, or active Bluetooth/phone projection playback).

Ad-hoc checklists risked missing cross-domain edge cases across vehicle fault conditions (open doors/trunk, EPB engagement, steering override, steep slopes, blocked ultrasonic sensors, transmission overheating) and HU power/media states. A **reusable, risk-prioritized standard TC architecture** was required.

Notably, no ready-made global test sheet existed at the start. I approached this by **reverse-analyzing the behavior of the OE (Original Equipment) unit, building a variable matrix, verifying actual behavior on the bench, and authoring global-market TCs**. Although several OE features were initially excluded for the target export region, **I anticipated future feature expansion and proactively authored a complete Full TC suite (387 cases) covering those excluded functions as well**.

## 2. Objective

- Systematically combine four input axes—hardware power rails, CAN signals, prior HU states, and connectivity (BT / wired & wireless phone projection)—into a structured test matrix.
- Prioritize test cases into three tiers (**A / B / C**) based on **Safety, Core Functionality, and Criticality**, enabling flexible execution under tight release schedules.
- Replace subjective visual checks with **quantitative pass/fail criteria**, including current draw during background boot, CAN Trace response timing (160ms interval), and power-down timers (4s / 3m).

## 3. Role & Ownership

- **Test Matrix Architect & Sole Author of 387 Standard Test Cases**
- Owned specification analysis, 4-axis variable decomposition, safety/function/criticality prioritization (A/B/C), CANoe/PEAK-CAN bench verification criteria, and documentation.

## 4. Approach & Decision Rationale

A naive full-factorial matrix would explode into thousands of unexecutable cases, while a flat checklist would miss critical power, timing, and media-contention defects.

| Option | Design Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Flat feature checklist | Fast to draft | Misses power/CAN timing/media contention edge cases; high tester variance | Rejected |
| **Option B** | Exhaustive full-factorial matrix (thousands of TCs) | Maximum theoretical coverage | Unexecutable within schedule; collapses during spec updates | Rejected |
| **Option C (Selected)** | **3-tier matrix (A: 77 / B: 280 / C: 30 = 387 TCs) ranked by Safety, Function & Criticality + quantitative criteria** | **Supports Smoke → Full execution; ensures objective Pass/Fail** | Higher upfront effort for spec analysis and timing definitions | **Selected** |

### 4-1. Priority Classification Criteria (Safety · Function · Criticality)

| Priority | TC Count | Unique Purposes | Classification Basis (Safety · Function · Criticality) | Core Validation Scope |
| :---: | :---: | :---: | :--- | :--- |
| **Priority A** | **77** | 54 | **Safety-First:** Core scenarios where the vehicle actively moves or triggers safety cancellations | Ignition OFF/ON background boot (current draw), front/rear moving camera UI, `CANCEL` soft-key CAN output (2x at 160ms), EPB/steering/slope/overheat cancellations |
| **Priority B** | **280** | 53 | **Functional Transitions:** Scenarios where the vehicle operates but AV/AVN display or power transitions may fail depending on prior state | Cross-matrix of prior HU states (`Power OFF`, `Display Off`, `Analogue/Digital Clock Screensaver`, `AV OFF`) across 53 vehicle scenarios |
| **Priority C** | **30** | 1 | **Criticality / Edge Contention:** Partial feature or power-off timing issues during active media/connectivity | Active `BT Audio/HFP` or wired/wireless CarPlay/Android Auto playback during remote-moving completion, verifying **4s Screen OFF → 3m System OFF** transitions |

## 5. Test Architecture & Masked TC Structure

```mermaid
flowchart TB
    SPEC["System & CAN Specification Analysis"] --> AXES["4-Axis Variable Decomposition<br/>Power Rails (B+/IGN1/ACC) × 54 Vehicle Scenarios × Prior HU State × Connectivity"]
    AXES --> PA["Priority A (77 TCs)<br/>Safety-Critical Core<br/>Boot / Moving UI / Cancel (160ms) / Safety Cancellations"]
    AXES --> PB["Priority B (280 TCs)<br/>Functional State Transitions<br/>Power OFF / Display Off / Clock Screensavers × 53 Scenarios"]
    AXES --> PC["Priority C (30 TCs)<br/>Connectivity & Media Contention<br/>BT / Phone Projection + 4s Screen OFF / 3m System OFF"]
    PA & PB & PC --> OUT["387 Standardized Reusable TCs<br/>with Quantitative Pass/Fail Criteria"]

    classDef core fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef prioA fill:#FFE5E5,stroke:#D9534F,stroke-width:1.4px,color:#1B1F24;
    classDef prioB fill:#FFF6E0,stroke:#D4A017,stroke-width:1.2px,color:#1B1F24;
    classDef prioC fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.2px,color:#1B1F24;
    class SPEC,AXES,OUT core;
    class PA prioA;
    class PB prioB;
    class PC prioC;
```

### 5-1. Masked Standard TC Format Example

Each test case links `Precondition → Step-by-Step Action → Quantitative Expected Result` so any engineer can reproduce the exact bench state and pass/fail criteria consistently. *(All CAN IDs, signals, messages, and HEX values are masked with `@@`.)*

| Priority | Purpose | Precondition (Power / CAN / HU State) | Step-by-Step Action (Masked) | Expected Result (Quantitative Criteria) |
| :---: | :--- | :--- | :--- | :--- |
| **A** | Verify background boot after RSPA signal in Ignition OFF | Wire: `B+ ON`, `IGN1 OFF`, `ACC OFF` | 1. `0x@@@` (`SIG_@@` / `MSG_@@` = `0x@@` RSPA On)<br/>2. Wire: `IGN1 ON`<br/>3. `0x@@@` (`MSG_@@` = `0x@@`) | • **Current draw increase observed with LCD OFF** upon CAN signal injection<br/>• Background boot confirmed with no unintended display output |
| **A** | Verify Front Moving display & Cancel CAN output in Ignition OFF | Wire: `B+ ON`, `IGN1 ON`<br/>CAN: `0x@@@` (`MSG_@@` = `0x@@`) | 1. `0x@@@` (`MSG_@@` = `0x@@` Moving Forward)<br/>2. `0x@@@` (`MSG_@@` = `0x@@` Front Wide)<br/>3. Press `CANCEL` soft-key | • Front Wide view and top `CANCEL` button displayed<br/>• CAN Trace confirms `0x@@@` (`SIG_@@` / `MSG_@@` = Cancel Input) transmitted **2 times at 160ms interval** |
| **B** | Verify boot & display transition across prior HU states | Prior HU State: `Power OFF` / `Display Off` / `Screensaver (Analogue/Digital)`<br/>Wire: `B+ ON`, `IGN1 OFF`, `ACC OFF` | 1. `0x@@@` (`MSG_@@` = `0x@@` RSPA On)<br/>2. Apply `IGN1 ON` and sequential state signals | • Clean boot and UI transition with no rendering glitches regardless of prior screensaver or sleep state |
| **C** | Verify power-down timers after completion during media playback | Media/BT: Active `BT Audio/HFP` or wired/wireless phone projection<br/>Wire: `B+ ON`, `IGN1 ON` | 1. `0x@@@` (`MSG_@@` = `0x@@` Moving Completed)<br/>2. `0x@@@` (`MSG_@@` = `0x@@` RSPA OFF)<br/>3. Wire: `IGN1 OFF` | • Completion prompt shown, followed by **Screen OFF after 4 seconds**<br/>• **System OFF confirmed after 3-minute** standby |

## 6. Outcome

- **387 Reusable Standard TCs (54 Unique Purposes):** Layered into Priority A (77), B (280), and C (30), enabling fast Priority-A smoke testing under tight deadlines and full 387-case regression coverage for formal sign-off.
- **Objective, Quantitative Quality Gates:** Eliminated subjective tester variance by specifying hardware current draw, CAN Trace timing (160ms × 2), and power-state timeouts (4s / 3m).

- **Real-World Reuse After Feature Expansion:** Because I proactively built a Full TC matrix including functions initially omitted for the region, **when those features were later added after my departure, the team could reuse the existing TC suite directly without rewriting it from scratch**.

## 7. Retrospective & Transferability

- **Key Takeaway:** For complex vehicle-integration features, validation effectiveness depends less on raw test volume and more on **risk-based prioritization (safety, function, criticality)** and **reproducible quantitative pass/fail criteria**.
- **Limitation:** The suite was designed for manual bench execution via CANoe/PEAK-CAN and was not extended into automated CAPL execution scripts due to project schedule constraints.
- **Transferability:** Decomposing multi-variable systems into input axes and defining risk-tiered, quantitative acceptance criteria transfers directly to web/AI QA, robotics safety validation, and Technical PM requirement definitions (PRD).
