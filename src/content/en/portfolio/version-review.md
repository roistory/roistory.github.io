---
title: "Build Version Comparison Tool Rollout"
summary: "Specified and cross-validated (10 real file pairs) an AI-assisted local GUI version-diff utility, cutting daily manual build comparison checks from 20–30 minutes to ~10 minutes."
order: 4
roles: ["PM","QA"]
---

## 1. Context & Problem Definition

Operating real-vehicle IVI validation across 6 parallel SW branches (up to 5 new builds/day) in a 2-person team required a daily opening step: **comparing the new build's app/package version list against the previous baseline** to identify deltas and define test scope.

Visually comparing long version text lists every day consumed **20–30 minutes of repetitive manual effort** and carried a constant risk of human error—missing changed packages or misreading versions under tight daily schedules.

## 2. Objective

- Introduce a secure, **100% local (zero external data transmission)** utility that highlights only delta version changes clearly.
- Reduce daily repetitive diff time so the team could reinvest that bandwidth into exploratory real-vehicle testing and defect root-cause analysis.

## 3. Role & Ownership

- **Problem Owner, Requirements Specifier, Cross-Validation Lead, UI Usability Refiner & Team Rollout Lead**
- *(Transparency Note: Comparison code logic was generated with AI assistance; I did not position this as independent software development—my ownership covered requirements definition, symptom-based debugging direction, 10-pair manual accuracy validation, UI refinement, and team adoption.)*

## 4. Approach & Decision Rationale

I compared three options to resolve this daily operational bottleneck:

| Option | Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Keep manual visual comparison | Zero setup effort | Permanent 20–30 min/day loss and ongoing human-error risk | Rejected |
| **Option B** | Request formal tool development from internal dev team | Production-grade code | Deprioritized due to pre-SOP engineering bandwidth constraints | Rejected |
| **Option C (Selected)** | **Define spec + build local GUI utility with AI + 10-pair manual cross-validation gate** | Ready in days, locally secure, tailored to team workflow | Requires strict human validation to eliminate silent AI parsing omissions | **Selected** |

- **Core Requirements & QA Gate:**
  1. **Security Compliance:** Runs strictly locally so internal build files never leave the workstation.
  2. **Usability:** Simple GUI file picker (single/batch) with clear delta-only output accessible to non-developer teammates.
  3. **Reliability Gate:** Because a silent parsing miss would cause missed test coverage, I established a mandatory **10-pair manual cross-validation gate** against real historical build files before team rollout.

## 5. Execution Process

1. **Specification & Prototyping:** Defined input text formats, edge-case handling, and desired UI output structure to guide AI-assisted creation of a local GUI prototype.
2. **Iterative Triage & Refinement:** Inspected execution errors and output mismatches, documented exact symptoms and expected behavior, and iterated with AI to fix parsing edge cases.
3. **10-Pair Manual Cross-Validation:** Tested the tool against **10 real build file pairs** from different dates and vehicles, verifying 100% agreement against manual comparison results.
4. **UI Polish & Team Rollout:** Refined layout readability and shared the validated tool with teammates for daily use *(later extending the same workflow approach to a weekly report markup helper)*.

## 6. Outcome

- **Time Saved:** Reduced daily version comparison time from **~20–30 minutes to ~10 minutes** *(based on practical daily team usage)*.
- **Team Adoption:** Received positive feedback from teammates that daily scope prep became noticeably simpler, freeing time for hands-on vehicle validation and defect investigation.

## 7. Retrospective & Transferability

- **Key Takeaway:** When applying AI to operational tooling, the decisive factor is not generating code quickly—it is **clear specification design, security boundaries, and rigorous real-data cross-validation before rollout**.
- **Limitation:** Major changes to upstream build log formatting require updating parsing rules, and time savings were tracked through practical daily usage rather than automated telemetry.
- **Transferability:** Identifying repetitive field bottlenecks, writing unambiguous specs, and enforcing strict validation gates on AI-assisted tools serves as an immediate force multiplier in PM, QA, FDE, and consulting roles.
