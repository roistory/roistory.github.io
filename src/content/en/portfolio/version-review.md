---
title: "Build Version Comparison Tool Rollout"
summary: "Built a local file-version comparison utility with AI, raised its accuracy through manual cross-validation, and rolled it out to the team—cutting a ~30-minute daily task down to ~10 minutes."
order: 5
roles: ["PM","QA"]
---

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">Time Saved</div><div class="kpi-value">~30m → 10m</div><div class="kpi-sub">Daily recurring check cut by ~67%</div></div>
  <div class="kpi-card"><div class="kpi-label">Quality Gate</div><div class="kpi-value">Cross-Check</div><div class="kpi-sub">Validated against real build files</div></div>
  <div class="kpi-card"><div class="kpi-label">Security</div><div class="kpi-value">100% Local</div><div class="kpi-sub">Zero external upload</div></div>
  <div class="kpi-card"><div class="kpi-label">Adoption</div><div class="kpi-value">Team Rollout</div><div class="kpi-sub">Extended to weekly reports</div></div>
</div>

<div class="metric-box">
  <div class="metric-title">Daily Build Version Comparison Time</div>
  <div class="metric-row">
    <div class="metric-head"><span>Before (Manual Visual Diff & Human-Error Risk)</span><span>~30 min / day</span></div>
    <div class="metric-track"><div class="metric-fill before" style="width:100%"></div></div>
  </div>
  <div class="metric-row">
    <div class="metric-head"><span>After (AI-Assisted Local GUI Utility + Cross-Validation)</span><span>~10 min / day</span></div>
    <div class="metric-track"><div class="metric-fill after" style="width:33%"></div></div>
  </div>
</div>

## 1. Context & Problem Definition

Operating real-vehicle IVI validation across 6 parallel SW branches (up to 5 new builds/day) in a 2-person team required a daily opening step: **comparing the new build's app/package version list against the previous baseline** to identify deltas and define test scope.

Visually comparing long version text lists every day consumed **around 30 minutes of repetitive manual effort** and carried a constant risk of missing changed packages or misreading versions under tight daily schedules.

## 2. Objective

- Introduce a secure, **100% local (zero external data transmission)** comparison program that highlights only delta version changes clearly.
- Reduce daily repetitive diff time so the team could reinvest that bandwidth into exploratory real-vehicle testing and defect root-cause analysis.

## 3. Role & Ownership

- **Problem Owner, Requirements Specifier, Cross-Validation Lead, UI Usability Refiner & Team Rollout Lead**
- *(Transparency Note: Comparison code logic was implemented with AI assistance; my ownership covered problem framing, functional specification, symptom-based debugging direction, manual cross-validation for accuracy, UI refinement, and team rollout.)*

## 4. Approach & Decision Rationale

I compared three options to resolve this daily operational bottleneck:

| Option | Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Keep manual visual comparison | Zero setup effort | Permanent ~30 min/day loss and ongoing human-error risk | Rejected |
| **Option B** | Request formal tool development from internal dev team | Production-grade code | Deprioritized due to pre-SOP engineering bandwidth constraints | Rejected |
| **Option C (Selected)** | **Define spec + build local GUI utility with AI + manual cross-validation before rollout** | **Ready in days, locally secure, tailored to team workflow** | Requires strict human validation to eliminate silent AI parsing omissions | **Selected** |

- **Core Requirements & QA Gate:**
  1. **Security Compliance:** Runs strictly locally so internal build files never leave the workstation.
  2. **Usability:** Simple GUI file picker (single/batch) with clear delta-only output accessible to non-developer teammates.
  3. **Reliability Gate:** Because a silent parsing miss would cause missed test coverage, I enforced **manual cross-validation against real historical build files across different dates and vehicles** before team rollout.

### AI-Assisted Tool Spec, Cross-Validation & Rollout Pipeline

```mermaid
flowchart LR
    P["Daily Pain Point<br/>~30 min Manual Diff"] --> S["Requirements Spec (Me)<br/>- Delta-Only Filter<br/>- 100% Local (Security)<br/>- Non-Dev GUI"]
    S --> AI["AI Implementation &<br/>Symptom-Based Debugging"]
    AI --> QA{"QA Gate:<br/>Manual Cross-Check<br/>on Real Build Files"}
    QA -- "Edge Case Found" --> AI
    QA -- "100% Accuracy" --> UI["UI Usability Polish<br/>& Team Rollout"]
    UI --> RES["Outcome: ~10 min/day<br/>(More Exploratory Testing)"]

    classDef gate fill:#FFF6E0,stroke:#D4A017,stroke-width:1.4px,color:#1B1F24;
    classDef ok fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.4px,color:#1B1F24;
    class QA gate;
    class RES ok;
```

## 5. Execution Process

1. **Specification & Prototyping:** Defined input text formats, edge-case handling, and desired UI output structure to build a local GUI comparison utility with AI.
2. **Iterative Triage & Refinement:** Inspected execution errors and output mismatches, documented exact symptoms and expected behavior, and iterated with AI to resolve parsing edge cases.
3. **Manual Cross-Validation:** Tested the utility against real build files from multiple dates and vehicles, verifying exact agreement with manual comparison results to ensure accuracy.
4. **UI Polish & Team Rollout:** Refined layout readability and deployed the validated program to teammates for daily use *(later extending the same approach to a weekly report markup helper)*.

## 6. Outcome

- **Time Saved:** Cut a recurring **~30-minute daily comparison task down to ~10 minutes**.
- **Team Adoption:** Received positive feedback from teammates that daily scope prep became noticeably simpler, freeing time for hands-on vehicle validation and defect investigation.

## 7. Retrospective & Transferability

- **Key Takeaway:** When applying AI to operational tooling, the decisive factor is not generating code quickly—it is **clear specification design, security boundaries, and rigorous real-data cross-validation before rollout**.
- **Limitation:** Major changes to upstream build log formatting require updating parsing rules, and time savings were tracked through practical daily usage rather than automated telemetry.
- **Transferability:** Identifying repetitive field bottlenecks, writing unambiguous specs, and enforcing strict validation gates on AI-assisted tools serves as an immediate force multiplier in PM, QA, FDE, and consulting roles.
