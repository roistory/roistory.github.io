---
title: "Cross-Boundary Real-Vehicle Issue Coordination"
summary: "Prevented defect leakage during a client–team scope disagreement in real-vehicle IVI validation by separating objective field observations from ownership opinions and establishing a clear handoff trail."
order: 3
roles: ["PM","QA"]
featured: true
---

## 1. Context & Problem Definition

While validating 12 functional domains of a next-generation automotive infotainment (IVI) platform on real test vehicles at an OEM R&D site—and serving as a Korean/English technical bridge between local OEM stakeholders and an offshore engineering team—a cross-boundary defect occurred.

Although a clear defect was observed on the test vehicle, **the OEM stakeholder and our internal team lead held differing views on whether the issue fell within our development scope or another department's responsibility**.

Leaving the issue unresolved due to ambiguous ownership risked **allowing a real defect to slip through the cracks** and resurface as a late-stage risk ahead of Start of Production (SOP).

## 2. Objective

- Protect clear team scope boundaries while ensuring **no observed defect is dropped** between organizations by establishing objective evidence and an explicit handoff path.
- Minimize friction and miscommunication between the local OEM client and the offshore development team through traceable documentation.

## 3. Role & Ownership

- **Real-Vehicle Validation & KR/EN Technical Bridge Engineer**
- Captured objective reproduction conditions and system evidence on the test vehicle, confirmed perspectives from both the client stakeholder and internal team lead, and documented the issue with a clear handoff target in Jira/Confluence.

## 4. Approach & Decision Rationale

When ownership opinions diverged across organizations, I evaluated three ways to handle the defect:

| Option | Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Drop the issue as "out of scope" without logging | Saves immediate effort | Client remains unaware of a real defect; high risk of late-stage leakage | Rejected |
| **Option B** | Push directly to internal dev team without scope alignment | Fast ticket creation | Wastes engineering bandwidth on out-of-scope work and causes internal friction | Rejected |
| **Option C (Selected)** | **Separate 'Observed Facts' from 'Scope Assessment' in the tracker and hand off explicitly to the client owner** | Prevents defect leakage, avoids blame friction, preserves full traceability | Requires extra alignment and clear written documentation | **Selected** |

- **Tool & Method Rationale:**
  - **Jira / Confluence as Single Source of Truth:** Verbal or chat discussions lose context quickly across time zones and languages; logging structured reproduction steps, expected vs. actual behavior, and logs ensured everyone worked from the same evidence.
  - **Fact vs. Opinion Separation:** Separating *what happened* from *who owns it* kept the conversation constructive and enabled faster routing to the right owner.

## 5. Execution Process

1. **Evidence Capture:** Documented exact reproduction steps, vehicle/SW state at the time of failure, and expected vs. actual behavior on the test vehicle.
2. **Stakeholder Alignment:** Confirmed the technical scope rationale with the internal team lead and verified observation details and boundary expectations with the client stakeholder.
3. **Structured Logging & Handoff:** Logged the issue in the tracking system with three clearly separated sections—**(1) objective field observations and evidence**, **(2) scope ownership context**, and **(3) designated follow-up owner**—and handed it off formally to the client contact.
4. **Ongoing Visibility:** Incorporated boundary issues and team-discovered defects into a newly introduced weekly quality reporting workflow so open items stayed visible.

## 6. Outcome

- **Zero Defect Leakage & Full Traceability:** The defect's discovery context, reproduction evidence, scope notes, and handoff owner were permanently recorded, enabling downstream owners to track and follow up cleanly.
- **Maintained Cross-Org Trust:** Protected the internal team from scope creep while giving the client transparent visibility into field risks.

## 7. Retrospective & Transferability

- **Key Takeaway:** When collaborating across organizations with distinct responsibilities, explicitly separating **objective field observations** from **scope ownership judgments** reduces defensive reactions and keeps defects from falling into organizational gaps.
- **Transferability:** Acting as a calm, evidence-driven bridge between customer sites and R&D teams is directly applicable to Technical PM, FDE, and technical consulting roles.
