---
title: "Vehicle Diagnostic Validation Environment Setup"
summary: "Isolated the root cause of a DoIP (ISO 13400) simulator bring-up failure, fabricated a custom OBD-RJ45 cable, verified routing via Wireshark, and standardized a UDS-to-DoIP handover guide."
order: 2
roles: ["FDE","QA"]
featured: true
---

## 1. Context & Problem Definition

As European OEM vehicle architectures shifted from legacy CAN-based diagnostics (UDS, ISO 14229) to Ethernet-based **DoIP (Diagnostics over IP, ISO 13400)**, expanding diagnostic database coverage and validation to newer model years became essential.

Because physical vehicles were scarce, bench simulation was critical—yet connecting OEM diagnostic software to the simulator repeatedly **failed to establish a DoIP communication session**, blocking analysis and validation.

## 2. Objective

- Isolate the physical/protocol root cause blocking DoIP simulator communication and build a reliable bench validation setup.
- Reflect analyzed diagnostic specifications into a standardized XML diagnostic database and verify behavior on both bench simulators and real vehicles.
- Deliver a reusable technical handover guide so successor engineers could continue DoIP expansion smoothly.

## 3. Role & Ownership

- **Dedicated Diagnostic Communication Analysis & Validation Engineer** *(rejoined by company request for this project)*
- Owned ISO 13400 specification analysis, custom OBD–RJ45 cable fabrication, Wireshark packet/routing analysis, XML diagnostic DB configuration, real-vehicle verification, and handover documentation *(confirming key decisions with senior leads as needed)*.

## 4. Approach & Decision Rationale

Instead of assuming a software configuration bug, I isolated the fault layer by layer: **Physical Layer → Network Layer (TCP/UDP·IP) → Application Layer (UDS)**.

1. **Layer Isolation:** Wireshark captures showed zero response even at the initial Vehicle Identification stage, narrowing the root cause to **physical-layer activation** prior to upper-layer logic.
2. **Standard & Cross-OEM Comparison:** Cross-referencing the ISO 13400 specification with other OEM DoIP implementations revealed a missing **Activation Line voltage condition** required to wake the Ethernet interface. *(Specific pinouts, voltage values, and circuit details are omitted for confidentiality.)*

I then evaluated three options for building the validation environment:

| Option | Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Wait for physical vehicles and analyze on-vehicle only | No cable build effort | High sourcing cost, long wait times, impractical for iterative testing | Rejected |
| **Option B** | Procure dedicated commercial interface / outsourced harness | Polished hardware | Lead-time delays, limited customization for simulator-specific pin conditions | Rejected |
| **Option C (Selected)** | **MVP clip-lead verification + in-house soldered custom OBD–RJ45 cable** | Same-day bring-up, repeatable bench testing, minimal cost | Requires self-verification against wiring faults or poor contact | **Selected** |

- **Tool & Method Rationale:**
  - **Temporary Clip-Lead MVP + Multimeter Verification:** Validated the wake-up hypothesis at minimal cost before soldering, and checked continuity/voltage to eliminate hardware damage risk.
  - **Wireshark:** Provided packet-level visibility into Routing Activation and Source/Target Logical Addressing to align bench and real-vehicle behavior.

## 5. Execution Process

1. **Hypothesis Validation (MVP):** Applied the activation condition temporarily via test leads and confirmed successful DoIP handshake on the simulator.
2. **Custom Cable Fabrication:** Built and soldered a custom OBD–RJ45 cable for simulation use, followed by multimeter inspection and stability testing.
3. **Packet Analysis & XML DB Configuration:** Analyzed DoIP routing activation and logical addressing in Wireshark and configured the standardized XML diagnostic DB (DTC read/clear, ECU identification, etc.).
4. **Bench & Real-Vehicle Cross-Validation:** Separated bench-verifiable checks from vehicle-only checks, validated on real vehicles, and verified that certain DoIP-capable models could also be diagnosed via UDS—sharing this finding to help address dealer cost concerns.
5. **Handover Standardization:** Documented the end-to-end UDS-to-DoIP analysis workflow, connection setup, and reusable database locations for successor engineers.

## 6. Outcome

- **Ahead-of-Schedule Delivery:** Completed the core analysis, XML DB configuration, and real-vehicle validation of a 1-year target project in **5 months**, followed by 2 months of stabilization and feedback support.
- **Expanded Coverage & Reusable Assets:** Extended diagnostic validation coverage to newer DoIP-equipped model years while leaving behind a reusable bench harness and technical reference guide.

## 7. Retrospective & Transferability

- **Key Takeaway:** Always cross-check bench simulation results against real-vehicle behavior, and document decision rationale and asset locations so the team retains institutional knowledge.
- **Limitation:** Schedule priorities kept verification focused on manual packet checks rather than automated Python regression scripts—a gap I am actively closing through ongoing personal labs.
- **Transferability:** Tracing faults seamlessly across physical hardware (wiring/voltage), network packets (Wireshark), and upper-layer systems (DB/vehicle) directly supports FDE/FAE and field bring-up roles in robotics, autonomy, and embedded solutions.
