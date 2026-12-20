---
title: "DoIP Simulation Bench Bring-Up & Custom OBD-RJ45 Cable Fabrication"
summary: "Diagnosed a first-time Ethernet diagnostic (DoIP, ISO 13400) simulator failure from scratch, fabricated a custom OBD-RJ45 cable, and delivered core 1-year project scope in 5 months."
order: 2
roles: ["FDE","QA"]
featured: true
---

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">Early Delivery</div><div class="kpi-value">5 Months</div><div class="kpi-sub">Core 1-yr scope completed early</div></div>
  <div class="kpi-card"><div class="kpi-label">Root-Cause</div><div class="kpi-value">3-Layer Split</div><div class="kpi-sub">Physical → Network → UDS</div></div>
  <div class="kpi-card"><div class="kpi-label">Bench Bring-Up</div><div class="kpi-value">Custom Cable</div><div class="kpi-sub">In-house soldered OBD–RJ45</div></div>
  <div class="kpi-card"><div class="kpi-label">Knowledge Asset</div><div class="kpi-value">Handover Guide</div><div class="kpi-sub">UDS-to-DoIP reference</div></div>
</div>

<div class="layer-stack">
  <div class="layer-item"><span><strong>Layer 3 · Application (UDS)</strong> — Standardized XML diagnostic DB, DTC read/clear, ECU ID vehicle validation</span><span class="layer-badge">XML DB · Vehicle</span></div>
  <div class="layer-item"><span><strong>Layer 2 · Network / Transport (ISO 13400)</strong> — Wireshark UDP/TCP 13400 routing activation & logical addressing</span><span class="layer-badge">Wireshark</span></div>
  <div class="layer-item warn"><span><strong>Layer 1 · Physical (Root Blocker)</strong> — Isolated DoIP HW activation condition → soldered custom OBD–RJ45 cable</span><span class="layer-badge">Breakthrough</span></div>
</div>

## 1. Context & Problem Definition

In my regular legacy-protocol and CAN diagnostic work, the company's diagnostic firmware automatically handled battery voltage checks and OBD pin multiplexing.

However, when European OEM architectures transitioned to Ethernet-based **DoIP (Diagnostics over IP, ISO 13400)**, I took on a next-generation DoIP integration project for the very first time with almost no internal precedent. Connecting OEM diagnostic tools to the bench simulator **completely failed to open a DoIP session**, blocking the project from Day 1.

## 2. Objective

- Isolate from scratch the physical and protocol root cause blocking DoIP simulator communication.
- Build a **reliable bench simulation setup and custom cable** for iterative analysis without relying constantly on scarce physical vehicles.
- Reflect analyzed specifications into standardized XML diagnostic DBs, validate on real vehicles, and deliver a reusable handover guide.

## 3. Role & Ownership

- **Dedicated DoIP Diagnostic Analysis & Validation Engineer** *(rejoined by company request)*
- Owned ISO 13400 specification analysis, custom OBD–RJ45 cable soldering/fabrication, Wireshark packet and routing analysis, XML diagnostic DB configuration, real-vehicle validation, and technical handover documentation *(aligning key decisions with senior leads)*.

## 4. Approach & Decision Rationale

Starting from zero DoIP experience, I avoided guessing software settings and isolated the fault across three layers: **Physical → Network/Transport (TCP/UDP·IP) → Application (UDS)**.

1. **Zero-Packet Observation:** Wireshark showed no response even at the Vehicle Identification stage, narrowing the blocker to **physical-layer hardware activation**.
2. **Standard & Cross-OEM Comparison:** Cross-referencing ISO 13400 with other OEM DoIP implementations revealed a missing **Activation Line hardware condition** required to wake the Ethernet interface. *(Specific pin numbers, resistance/voltage values, and circuit details are omitted for confidentiality.)*

| Option | Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Wait for physical vehicles only | Zero cable effort | High cost, long wait times, impractical for iterative testing | Rejected |
| **Option B** | Order commercial DoIP interface / custom harness | Polished finish | Procurement lead-time delays, limited simulator pin customization | Rejected |
| **Option C (Selected)** | **MVP clip-lead proof + in-house soldered custom OBD–RJ45 cable** | **Same-day bring-up, repeatable bench testing, minimal cost** | Requires multimeter self-verification against wiring faults | **Selected** |

```mermaid
flowchart LR
    A["Blocker:<br/>DoIP Session Fails on Bench"] --> B["Wireshark Layer Split<br/>(No Vehicle ID Response)"]
    B --> C["ISO 13400 Spec Analysis<br/>(HW Activation Condition)"]
    C --> D["Clip-Lead MVP Test<br/>(Verify Wake-up)"]
    D --> E["Custom OBD-RJ45 Cable<br/>Soldering + Multimeter Check"]
    E --> F["Wireshark Routing Analysis<br/>→ XML DB & Vehicle Sign-Off"]

    classDef blocker fill:#FFE5E5,stroke:#D9534F,stroke-width:1.4px,color:#1B1F24;
    classDef action fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef ok fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.4px,color:#1B1F24;
    class A blocker;
    class B,C,D,E action;
    class F ok;
```

## 5. Execution Process

1. **MVP Verification:** Validated the wake-up hypothesis using temporary test leads before fabricating a permanent harness.
2. **Custom Cable Fabrication:** Soldered a custom OBD–RJ45 cable for bench simulation, verified continuity/voltage with a multimeter, and completed stability checks.
3. **Packet Analysis & XML DB:** Analyzed DoIP Routing Activation and logical addressing in Wireshark and configured the standardized XML diagnostic DB (DTC read/clear, ECU identification).
4. **Cross-Validation & Handover:** Validated on real vehicles, confirmed that certain DoIP-capable models also supported legacy UDS diagnostics, and authored a UDS-to-DoIP handover reference guide.

## 6. Outcome

- **Ahead-of-Schedule Delivery:** Completed core analysis, XML DB configuration, and real-vehicle validation of a 1-year target project in **5 months**, followed by 2 months of stabilization.
- **Reusable Team Bench Asset:** Left behind both the custom OBD–RJ45 bench cable and a standardized UDS-to-DoIP handover guide.

## 7. Retrospective & Transferability

- **Key Takeaway:** Even in a completely unfamiliar protocol domain, combining international standards (ISO 13400) with layer-by-layer isolation (HW → Network → App) unlocks systematic root-cause resolution.
- **Transferability:** Bridging physical wiring/soldering, packet-level diagnostics (Wireshark), and real-vehicle validation translates directly to FDE/FAE and field bring-up roles in robotics, autonomy, and embedded systems.
