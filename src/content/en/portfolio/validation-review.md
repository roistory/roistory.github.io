---
title: "Cross-Boundary Real-Vehicle Issue Coordination"
summary: "Prevented defect leakage and misassignment waste on multi-layer AAOS defects by investing extra effort to log unassigned evidence tickets and route them accurately via Slack, middle managers, and OEM stakeholders."
order: 4
roles: ["PM","QA"]
featured: true
---

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">Platform</div><div class="kpi-value">AAOS IVI</div><div class="kpi-sub">Multi-layer · 12 feature areas</div></div>
  <div class="kpi-card"><div class="kpi-label">Bottleneck</div><div class="kpi-value">Gray Area</div><div class="kpi-sub">Time lost to misassignment</div></div>
  <div class="kpi-card"><div class="kpi-label">Triage Pattern</div><div class="kpi-value">Unassigned</div><div class="kpi-sub">Slack · Manager · OEM check</div></div>
  <div class="kpi-card"><div class="kpi-label">Impact</div><div class="kpi-value">Zero Leakage</div><div class="kpi-sub">Full downstream traceability</div></div>
</div>

## 1. Context & Problem Definition

While validating 12 functional domains of a next-generation **Android Automotive OS (AAOS)** infotainment platform on real test vehicles—and bridging local OEM stakeholders with an offshore engineering team—we repeatedly encountered cross-boundary defects.

Because AAOS spans multiple interacting layers (Apps, Framework, Car Services/HAL), **when overlapping features triggered a defect, it was often unclear which team or engineer owned the fix**.

<div class="layer-stack">
  <div class="layer-item"><span><strong>Layer 3 · App / System UI</strong> — Media, Home, Notifications, Settings user-facing apps</span><span class="layer-badge">Dev Team A / Partner</span></div>
  <div class="layer-item warn"><span><strong>Layer 2 · AAOS Framework & Cross-Feature Overlap</strong> — Ambiguous boundary where multiple features collide</span><span class="layer-badge">Misassignment Zone</span></div>
  <div class="layer-item"><span><strong>Layer 1 · Vehicle HAL / Platform / OEM Scope</strong> — Vehicle signal integration & shared platform</span><span class="layer-badge">OEM / Adjacent Teams</span></div>
</div>

Earlier attempts to guess an assignee resulted in bounced tickets and wasted hours. Meanwhile, given limited team bandwidth, our project leader naturally prioritized focusing strictly on our contracted scope.

Even though these defects fell outside our formal company scope, **as QA engineers who genuinely wanted the vehicle to launch cleanly, we did not want to walk past a real bug we had already found**. I chose to invest a bit of extra personal effort to ensure every discovered issue was properly documented and handed off.

## 2. Objective

- Eliminate **wasted turnaround time from misassigned tickets** bouncing between teams.
- Respect internal schedule priorities while ensuring **no observed real-vehicle defect falls through organizational cracks** by establishing objective evidence and a clear handoff path.

## 3. Role & Ownership

- **Real-Vehicle Validation & KR/EN Technical Bridge Engineer**
- Captured reproduction steps and logs, **logged unassigned Jira tickets first**, and led multi-channel ownership verification (Slack → middle manager → OEM contact) through final handoff.

## 4. Approach & Decision Rationale

When facing multi-layer AAOS defects with unclear ownership, I evaluated three options:

| Option | Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Focus solely on contracted scope and skip logging external issues | Saves immediate effort | Real field defects go unreported; risks vehicle launch quality | Rejected |
| **Option B** | Guess an engineer and assign immediately | Fast ticket creation | Misassignments cause ticket ping-pong, wasted time, and team friction | Rejected |
| **Option C (Selected)** | **Create unassigned evidence ticket first + verify owner via Slack, middle manager, or OEM contact before handoff** | **Prevents misassignment waste & defect leakage; separates facts from scope** | Requires brief extra coordination effort | **Selected** |

## 5. Execution Process

1. **Evidence-First Unassigned Ticket:** Documented exact reproduction steps, vehicle/SW state, and logs in Jira while intentionally leaving **Assignee blank** to avoid premature misassignment.
2. **Staged Ownership Triage (Slack → Middle Manager → OEM Contact):**
   - First messaged candidate feature owners individually on Slack to verify whether the behavior belonged to their layer.
   - If still ambiguous, checked with a middle manager—and when the issue appeared external, reached out to a trusted OEM contact to align on routing and handling.
3. **Fact vs. Scope Separation:** Recorded *objective field observations* separately from *scope routing notes* in Jira comments, preserving clean traceability without cross-team friction.

## 6. Outcome

- **Zero Defect Leakage & Less Rework:** Preserved real defects that could otherwise have been dropped, routing them cleanly to the right owner without ticket ping-pong.
- **Launch-Oriented Trust:** Protected engineering bandwidth from misrouted tickets while earning client trust as a proactive partner committed to a successful vehicle launch.

## 7. Retrospective & Transferability

- **Key Takeaway:** In complex multi-layer platforms like AAOS, **separating observed facts from ownership opinions**—and using **unassigned tickets + rapid Slack/manager/OEM triage** instead of blind assignment—saves the most time across organizations.
- **Transferability:** Stepping up in organizational gray areas with a product-launch mindset is a core strength for Technical PM, FDE, and technical consulting roles.
