---
title: "Vehicle Diagnostic Validation Environment Setup"
summary: "Isolated the root cause of a DoIP (ISO 13400) simulator bring-up failure, mapped multi-generation diagnostic startup sequences, fabricated a custom OBD-RJ45 cable, and standardized a UDS-to-DoIP handover guide."
order: 2
roles: ["FDE","QA"]
featured: true
---

## 1. Context & Problem Definition

As European OEM vehicle architectures shifted from legacy CAN-based diagnostics (UDS, ISO 14229) to Ethernet-based **DoIP (Diagnostics over IP, ISO 13400)**, expanding diagnostic database coverage and validation to newer model years became essential.

Because physical vehicles were scarce, bench simulation was critical—yet connecting OEM diagnostic software to the simulator repeatedly **failed to establish a DoIP communication session**, blocking analysis and validation.

## 2. Objective

- Isolate the physical/protocol root cause blocking DoIP simulator communication and build a reliable bench validation setup.
- Structure multi-generation diagnostic startup sequences—from legacy K-Line/J1850 and 29-bit/11-bit CAN to Ethernet DoIP—to align bench and real-vehicle verification criteria.
- Deliver a reusable technical handover guide so successor engineers could continue DoIP expansion smoothly.

## 3. Role & Ownership

- **Dedicated Diagnostic Communication Analysis & Validation Engineer** *(rejoined by company request for this project)*
- Owned ISO 13400 specification analysis, custom OBD–RJ45 cable fabrication, Wireshark packet/routing analysis, XML diagnostic DB configuration, real-vehicle verification, and handover documentation *(confirming key decisions with senior leads as needed)*.

## 4. Approach & Decision Rationale

Instead of assuming a software configuration bug, I isolated the fault layer by layer: **Physical Layer → Network Layer (TCP/UDP·IP) → Application Layer (UDS)**.

1. **Layer Isolation:** Wireshark captures showed zero response even at the initial Vehicle Identification stage, narrowing the root cause to **physical-layer hardware activation** prior to upper-layer logic.
2. **Standard & Cross-OEM Comparison:** Cross-referencing the ISO 13400 specification with other OEM DoIP implementations revealed a missing **Activation Line hardware condition** required to wake the Ethernet interface. *(Specific pin numbers, resistance/voltage values, and circuit details are omitted for confidentiality.)*

I then evaluated three options for building the validation environment:

| Option | Approach | Pros | Cons / Risks | Decision |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Wait for physical vehicles and analyze on-vehicle only | No cable build effort | High sourcing cost, long wait times, impractical for iterative testing | Rejected |
| **Option B** | Procure dedicated commercial interface / outsourced harness | Polished hardware | Lead-time delays, limited customization for simulator-specific pin conditions | Rejected |
| **Option C (Selected)** | **MVP clip-lead verification + in-house soldered custom OBD–RJ45 cable** | Same-day bring-up, repeatable bench testing, minimal cost | Requires self-verification against wiring faults or poor contact | **Selected** |

- **Tool & Method Rationale:**
  - **Temporary Clip-Lead MVP + Multimeter Verification:** Validated the wake-up hypothesis at minimal cost before soldering, and checked continuity/voltage to eliminate hardware damage risk.
  - **Wireshark:** Provided packet-level visibility into Routing Activation and Source/Target Logical Addressing to align bench and real-vehicle behavior.

## 5. Diagnostic Communication Selection Architecture

The diagrams below summarize the generalized multi-generation diagnostic startup decision flows (Legacy K-Line/J1850, 29-bit/11-bit CAN, and Ethernet DoIP). *(OEM-specific ECU addresses, proprietary DIDs, and hardware pin/circuit details are masked with `XX`/`YY` placeholders for public security.)*

### 5-1. Legacy Protocols & CAN Startup Sequence

```mermaid
%%{init: {'flowchart': {'curve': 'linear', 'nodeSpacing': 40, 'rankSpacing': 70}}}%%
flowchart LR
    Start(["Session Start"]) --> P16{"OBD Pin 16<br/>VBAT >= 12.0V?"}
    P16 -- "Below Threshold" --> F0(["Comm Failed"])
    P16 -- "Normal" --> Mux{"OBD Pin Probing"}

    %% 1. K-Line / Legacy Bus
    Mux -- "K-Line / Legacy" --> P7_KWP{"Pin 7 K-Line (9.6k)<br/>Fast Init: 81 XX F1 81 XX"}
    P7_KWP -- "61 / C1" --> KWP_TX["[KWP2000 TX]<br/>SID Request (21 / 1A / 18)"]
    KWP_TX --> KWP_RX{"[KWP2000 RX]"}
    KWP_RX -- "SID+0x40" --> KWP_OK(["RX Complete<br/>(61 / 5A / 58)"])
    KWP_RX -- "7F [SID] 78" --> KWP_P["Pending<br/>(Wait Retry)"]
    KWP_RX -- "7F 11/22/31" --> KWP_FAIL(["Request Failed<br/>(OutOfRange, etc.)"])

    P7_KWP -- "Skip / Chain" --> P8_LEG{"Legacy Body Bus<br/>Req: XX 04 00 XX"}
    P8_LEG -- "Positive" --> LEG_TX["[Legacy Bus TX]<br/>Module Polling"]
    LEG_TX --> LEG_RX{"[Legacy Bus RX]"}
    LEG_RX -- "Valid Frame" --> LEG_OK(["RX Complete"])
    LEG_RX -- "No Resp / Err" --> LEG_FAIL(["Comm Failed"])
    P8_LEG -- "Failed" --> M1(["Manual VIN Input"])

    %% 2. Pin 2 & 10 (+ Pin 7)
    Mux -- "Pin 2 & 10" --> P210{"J1850 PWM (41.6k)<br/>0xXX·0xYY: 22 F1 90"}
    P210 -- "7F / Timeout" --> M2(["Manual VIN Input"])
    P210 -- "Positive" --> SCP_TX["[J1850 / ISO9141 TX]<br/>PID & DTC Request<br/>(Pin 7 5-Baud Parallel)"]
    SCP_TX --> SCP_RX{"[J1850 / ISO9141 RX]"}
    SCP_RX -- "62 / 55 08 08" --> SCP_OK(["RX Complete"])
    SCP_RX -- "7F [SID] 78" --> SCP_P["Pending<br/>(Wait Retry)"]
    SCP_RX -- "7F 11/31" --> SCP_FAIL(["Comm Failed"])

    %% 3. Pin 6&14 / 3&11 (CAN)
    Mux -- "Pin 6&14 / 3&11" --> CAN{"CAN Addressing<br/>(HS 500k / MS 125k)"}

    %% 3-1. 29-bit CAN
    CAN -- "29-bit Extended" --> C29_1{"Node 0xXX >= 12V<br/>10 03 -> 50 03?"}
    C29_1 -- "7F / No Resp" --> F1(["Comm Failed"])
    C29_1 -- "Success (3E 80)" --> C29_TX["[29-bit CAN TX]<br/>000FFFXX -> Node<br/>(22 F1 90 / 23 XX)"]
    C29_TX --> C29_RX{"[29-bit CAN RX]"}
    C29_RX -- "SID+0x40" --> C29_OK(["RX Complete<br/>(62 / 63)"])
    C29_RX -- "7F [SID] 78" --> C29_P["Pending<br/>(Wait Retry)"]
    C29_RX -- "7F 22/31" --> C29_FAIL(["Fallback / Fail<br/>(OutOfRange, etc.)"])

    %% 3-2. 11-bit CAN
    CAN -- "11-bit Standard" --> C11_1{"07E0: 22 XX XX -> 62<br/>10 03 -> 50 03?"}
    C11_1 -- "7F / Fail" --> F2(["Comm Failed"])
    C11_1 -- "Success (3E 80)" --> C11_TX["[11-bit UDS TX]<br/>07E0 / 07XX / 07YY<br/>(22 F1 90 / 22 F1 XX)"]
    C11_TX --> C11_RX{"[11-bit UDS RX]<br/>07E8 / 07XX+8 / 07YY+8"}
    C11_RX -- "SID+0x40" --> C11_OK(["RX Complete<br/>(62 F1 90, etc.)"])
    C11_RX -- "7F [SID] 78" --> C11_P["Pending<br/>(P2* Wait)"]
    C11_RX -- "7F 11/22/31" --> C11_FAIL(["Fallback / Fail<br/>(OutOfRange, etc.)"])

    classDef entry fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.5px,color:#1B1F24;
    classDef decision fill:#FFF6E0,stroke:#D4A017,stroke-width:1.2px,color:#1B1F24;
    classDef tx fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef ok fill:#E6F4EA,stroke:#1E8E3E,stroke-width:1.4px,color:#1B1F24;
    classDef pend fill:#FFF3CD,stroke:#B7791F,stroke-width:1.2px,color:#1B1F24;
    classDef fail fill:#FFE5E5,stroke:#D9534F,stroke-width:1.2px,color:#1B1F24;

    class Start,M1,M2 entry;
    class P16,Mux,P7_KWP,P8_LEG,P210,CAN,C29_1,C11_1,KWP_RX,LEG_RX,SCP_RX,C29_RX,C11_RX decision;
    class KWP_TX,LEG_TX,SCP_TX,C29_TX,C11_TX tx;
    class KWP_OK,LEG_OK,SCP_OK,C29_OK,C11_OK ok;
    class KWP_P,SCP_P,C29_P,C11_P pend;
    class F0,F1,F2,KWP_FAIL,LEG_FAIL,SCP_FAIL,C29_FAIL,C11_FAIL fail;
```

### 5-2. Next-Gen CAN vs. DoIP (ISO 13400) Selection & Authentication Flow

```mermaid
%%{init: {'flowchart': {'curve': 'linear', 'nodeSpacing': 40, 'rankSpacing': 70}}}%%
flowchart LR
    Start(["Session Start"]) --> ACT{"DoIP Activation Line Check<br/>(HW Activation Condition)"}

    %% Path 1: 11-bit CAN (UDS)
    ACT -- "Not Detected" --> VBAT{"VBAT >= 12.0V<br/>+ HS-CAN VIN Check"}
    VBAT -- "Low / Unsupported" --> Stop1(["Blocked / End"])
    VBAT -- "Supported (CAN Mode)" --> CAN_TX["[11-bit UDS TX]<br/>07E0 / 07XX / 07YY<br/>(22 F1 88 / 22 F1 XX / 19 02)<br/>07DF: 3E 80 Keep-Alive"]
    CAN_TX --> CAN_RX{"[11-bit UDS RX]<br/>07E8 / 07XX+8 / 07YY+8"}
    CAN_RX -- "SID+0x40" --> CAN_OK(["RX Complete<br/>(62 / 59, etc.)"])
    CAN_RX -- "7F [SID] 78" --> CAN_P["Pending<br/>(P2* Wait)"]
    CAN_RX -- "7F 11/22/31" --> CAN_FAIL(["Comm Failed<br/>(OutOfRange, etc.)"])

    %% Path 2: DoIP (ISO 13400 + UDS)
    ACT -- "Detected (DoIP Active)" --> VIN2["Initial HS-CAN VIN Read<br/>(Verify DoIP Capability)"]
    VIN2 --> HS{"UDP 13400 (0001->0004)<br/>TCP 13400 (0005->0006)"}
    HS -- "Timeout / Fail" --> Reset(["Reset VCI / Fail"])
    HS -- "Routing Active" --> DoIP_TX["[DoIP UDS TX - 0x8001]<br/>0x0E80 -> 0x17XX<br/>(29 08 / 22 C0 FF / 29 01·03 / 22 EX XX)<br/>0xEXXX: 3E 80 Keep-Alive"]
    DoIP_TX --> DoIP_ACK{"[DoIP Header ACK]"}
    DoIP_ACK -- "0x8003 NACK" --> DoIP_NACK(["Transport Fail"])
    DoIP_ACK -- "0x8002 ACK" --> DoIP_RX{"[DoIP UDS RX - 0x8001]<br/>0x17XX -> 0x0E80"}
    DoIP_RX -- "SID+0x40" --> DoIP_OK(["RX Complete<br/>(69 / 62, etc.)"])
    DoIP_RX -- "7F [SID] 78" --> DoIP_P["Pending<br/>(Wait Retry)"]
    DoIP_RX -- "7F 29 50..58" --> DoIP_RO(["Read-Only Restricted<br/>(Auth/Sig Fail)"])
    DoIP_RX -- "7F 11/22/31" --> DoIP_FAIL(["Request Failed<br/>(OutOfRange, etc.)"])

    classDef entry fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.5px,color:#1B1F24;
    classDef decision fill:#FFF6E0,stroke:#D4A017,stroke-width:1.2px,color:#1B1F24;
    classDef proc fill:#F8FAFC,stroke:#64748B,stroke-width:1.2px,color:#1B1F24;
    classDef tx fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef ok fill:#E6F4EA,stroke:#1E8E3E,stroke-width:1.4px,color:#1B1F24;
    classDef pend fill:#FFF3CD,stroke:#B7791F,stroke-width:1.2px,color:#1B1F24;
    classDef fail fill:#FFE5E5,stroke:#D9534F,stroke-width:1.2px,color:#1B1F24;

    class Start entry;
    class ACT,VBAT,HS,CAN_RX,DoIP_ACK,DoIP_RX decision;
    class VIN2 proc;
    class CAN_TX,DoIP_TX tx;
    class CAN_OK,DoIP_OK ok;
    class CAN_P,DoIP_P pend;
    class Stop1,Reset,CAN_FAIL,DoIP_NACK,DoIP_RO,DoIP_FAIL fail;
```

## 6. Execution Process

1. **Hypothesis Validation (MVP):** Applied the activation condition temporarily via test leads and confirmed successful DoIP handshake on the simulator.
2. **Custom Cable Fabrication:** Built and soldered a custom OBD–RJ45 cable for simulation use, followed by multimeter inspection and stability testing.
3. **Packet Analysis & XML DB Configuration:** Analyzed DoIP routing activation and logical addressing in Wireshark and configured the standardized XML diagnostic DB (DTC read/clear, ECU identification, etc.).
4. **Bench & Real-Vehicle Cross-Validation:** Separated bench-verifiable checks from vehicle-only checks, validated on real vehicles, and verified that certain DoIP-capable models could also be diagnosed via UDS—sharing this finding to help address dealer cost concerns.
5. **Handover Standardization:** Documented the end-to-end UDS-to-DoIP analysis workflow, connection setup, and reusable database locations for successor engineers.

## 7. Outcome & Retrospective

- **Ahead-of-Schedule Delivery:** Completed the core analysis, XML DB configuration, and real-vehicle validation of a 1-year target project in **5 months**, followed by 2 months of stabilization and feedback support.
- **Expanded Coverage & Reusable Assets:** Extended diagnostic validation coverage to newer DoIP-equipped model years while leaving behind a reusable bench harness and technical reference guide.
- **Key Takeaway & Transferability:** Cross-checking bench simulation against real-vehicle behavior—and tracing faults seamlessly across physical hardware, network packets, and upper-layer systems—directly supports FDE/FAE and field bring-up roles in robotics, autonomy, and embedded solutions.
