---
title: "멀티 세대 차량 진단 통신 선택 아키텍처 분석"
summary: "구형 프로토콜(K-Line·J1850) 및 29-bit/11-bit CAN부터 차세대 이더넷(DoIP, ISO 13400)과 UDS 0x29 인증까지, 멀티 세대 차량의 진단 시작 시퀀스와 자동 분기 구조를 체계적으로 분석·도식화한 사례입니다."
order: 3
roles: ["FDE","QA"]
featured: true
---

> ※ 공개 보안을 위해 특정 OEM 고유 ECU 주소·DID·하드웨어 핀/저항 세부는 `XX`/`YY`/`0x17XX` 등으로 비식별 마스킹 처리했습니다.

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">분석 범위</div><div class="kpi-value">5대 프로토콜</div><div class="kpi-sub">K-Line · J1850 · 29b/11b CAN · DoIP</div></div>
  <div class="kpi-card"><div class="kpi-label">평소 업무 영역</div><div class="kpi-value">펌웨어 연동</div><div class="kpi-sub">전압·핀 설정 자동화 환경 분석</div></div>
  <div class="kpi-card"><div class="kpi-label">신규 확장 영역</div><div class="kpi-value">DoIP + 0x29</div><div class="kpi-sub">ISO 13400 라우팅·보안 분기</div></div>
  <div class="kpi-card"><div class="kpi-label">핵심 산출물</div><div class="kpi-value">분기 흐름도</div><div class="kpi-sub">멀티 세대 연결·폴백 기준 정리</div></div>
</div>

## 1. 배경 및 문제 정의

수십 년간 여러 세대의 플랫폼이 공존하는 글로벌 완성차 브랜드의 범용 진단기를 지원하려면, 단일 프로토콜만 알아서는 한계가 있습니다. 연식과 플랫폼에 따라 **구형 K-Line/J1850 버스 → 29-bit 확장 CAN → 11-bit 표준 CAN → 차세대 이더넷 DoIP(ISO 13400)**까지 통신 계층과 세션 수립 절차가 완전히 달라지기 때문입니다.

특히 평상시 구형/CAN 차종 분석에서는 자사 진단기 펌웨어가 배터리 전압 감지와 OBD 핀 설정(Pin Mux)을 자동으로 처리해 주었지만, 차세대 DoIP 및 보안 게이트웨이(UDS `0x29`)가 도입되면서 **물리 활성화 조건 → 초기 VIN 판별 → 프로토콜 전환 → 부정 응답(NRC) 폴백** 전체를 관통하는 통신 선택 아키텍처 정리가 필수적이었습니다.

## 2. 목표

- 구형 버스·CAN 세대와 차세대 CAN/DoIP 세대의 **진단 시작 시퀀스 및 예외(NRC/타임아웃) 분기 조건**을 명확히 구조화하는 것
- 각 통신 계층에서 발생하는 정상 응답(`SID+0x40`), 대기 응답(`7F [SID] 78`), 실패/제한 응답(`7F 11/22/31`, `7F 29 50..58`)의 처리 경로를 표준화해 디버깅 및 DB 설계 기준으로 활용하는 것

## 3. 구형 프로토콜 및 CAN 진단 시작 시퀀스 (평소 주력 분석 영역)

구형 프로토콜과 29-bit/11-bit CAN 환경에서는 자사 진단기 펌웨어가 배터리 전압(`VBAT >= 12.0V`) 및 OBD 핀 프로빙을 수행한 뒤, 아래 흐름에 따라 세션을 수립하고 VIN·구성 정보를 수집합니다.

```mermaid
%%{init: {'flowchart': {'curve': 'linear', 'nodeSpacing': 40, 'rankSpacing': 70}}}%%
flowchart LR
    Start(["세션 시작"]) --> P16{"OBD Pin 16<br/>VBAT >= 12.0V?"}
    P16 -- "미달" --> F0(["통신 실패"])
    P16 -- "정상" --> Mux{"OBD 핀별 프로빙<br/>(진단기 펌웨어 자동 설정)"}

    %% 1. K-Line / Legacy Bus
    Mux -- "K-Line / Legacy" --> P7_KWP{"Pin 7 K-Line (9.6k)<br/>Fast Init: 81 XX F1 81 XX"}
    P7_KWP -- "61 / C1" --> KWP_TX["[KWP2000 TX]<br/>SID 요청 (21 / 1A / 18)"]
    KWP_TX --> KWP_RX{"[KWP2000 RX]"}
    KWP_RX -- "SID+0x40" --> KWP_OK(["수신 완료<br/>(61 / 5A / 58)"])
    KWP_RX -- "7F [SID] 78" --> KWP_P["Pending<br/>(재수신 대기)"]
    KWP_RX -- "7F 11/22/31" --> KWP_FAIL(["요청 실패<br/>(OutOfRange 등)"])

    P7_KWP -- "Skip / 연계" --> P8_LEG{"Legacy Body Bus<br/>요청: XX 04 00 XX"}
    P8_LEG -- "긍정 응답" --> LEG_TX["[Legacy Bus TX]<br/>모듈 폴링 송신"]
    LEG_TX --> LEG_RX{"[Legacy Bus RX]"}
    LEG_RX -- "정상 프레임" --> LEG_OK(["수신 완료"])
    LEG_RX -- "무응답/에러" --> LEG_FAIL(["통신 실패"])
    P8_LEG -- "실패" --> M1(["수동 VIN 입력"])

    %% 2. Pin 2 & 10 (+ Pin 7)
    Mux -- "Pin 2 & 10" --> P210{"J1850 PWM (41.6k)<br/>0xXX·0xYY: 22 F1 90"}
    P210 -- "7F / 타임아웃" --> M2(["수동 VIN 입력"])
    P210 -- "긍정 응답" --> SCP_TX["[J1850 / ISO9141 TX]<br/>PID·DTC 요청<br/>(Pin 7 5-Baud 병행)"]
    SCP_TX --> SCP_RX{"[J1850 / ISO9141 RX]"}
    SCP_RX -- "62 / 55 08 08" --> SCP_OK(["수신 완료"])
    SCP_RX -- "7F [SID] 78" --> SCP_P["Pending<br/>(재수신 대기)"]
    SCP_RX -- "7F 11/31" --> SCP_FAIL(["통신 실패"])

    %% 3. Pin 6&14 / 3&11 (CAN)
    Mux -- "Pin 6&14 / 3&11" --> CAN{"CAN 주소 체계<br/>(HS 500k / MS 125k)"}

    %% 3-1. 29-bit CAN
    CAN -- "29-bit 확장" --> C29_1{"Node 0xXX >= 12V<br/>10 03 -> 50 03?"}
    C29_1 -- "7F / 무응답" --> F1(["통신 실패"])
    C29_1 -- "성공 (3E 80)" --> C29_TX["[29-bit CAN TX]<br/>000FFFXX -> Node<br/>(22 F1 90 / 23 XX)"]
    C29_TX --> C29_RX{"[29-bit CAN RX]"}
    C29_RX -- "SID+0x40" --> C29_OK(["수신 완료<br/>(62 / 63)"])
    C29_RX -- "7F [SID] 78" --> C29_P["Pending<br/>(재수신 대기)"]
    C29_RX -- "7F 22/31" --> C29_FAIL(["폴백 / 실패<br/>(OutOfRange 등)"])

    %% 3-2. 11-bit CAN
    CAN -- "11-bit 표준" --> C11_1{"07E0: 22 XX XX -> 62<br/>10 03 -> 50 03?"}
    C11_1 -- "7F / 실패" --> F2(["통신 실패"])
    C11_1 -- "성공 (3E 80)" --> C11_TX["[11-bit UDS TX]<br/>07E0 / 07XX / 07YY<br/>(22 F1 90 / 22 F1 XX)"]
    C11_TX --> C11_RX{"[11-bit UDS RX]<br/>07E8 / 07XX+8 / 07YY+8"}
    C11_RX -- "SID+0x40" --> C11_OK(["수신 완료<br/>(62 F1 90 등)"])
    C11_RX -- "7F [SID] 78" --> C11_P["Pending<br/>(P2* 재대기)"]
    C11_RX -- "7F 11/22/31" --> C11_FAIL(["폴백 / 실패<br/>(OutOfRange 등)"])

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

## 4. 차세대 CAN / DoIP (ISO 13400) 분기 및 보안 인증 시퀀스

차세대 아키텍처에서는 DoIP 활성화 라인 감지 여부와 초기 HS-CAN VIN 판별을 결합해 CAN 모드와 DoIP 모드를 분기하며, DoIP 경로에서는 UDP/TCP 13400 라우팅 활성화 이후 게이트웨이(`0x17XX`)의 UDS `0x29` 보안 인증 상태까지 확인합니다.

```mermaid
%%{init: {'flowchart': {'curve': 'linear', 'nodeSpacing': 40, 'rankSpacing': 70}}}%%
flowchart LR
    Start(["세션 시작"]) --> ACT{"DoIP 활성화 라인 감지<br/>(HW Activation 조건)"}

    %% 경로 1: 11-bit CAN (UDS)
    ACT -- "미검출" --> VBAT{"배터리 >= 12.0V<br/>+ HS-CAN VIN 판별"}
    VBAT -- "미달 / 미지원" --> Stop1(["연결 차단 / 종료"])
    VBAT -- "지원 (CAN 모드)" --> CAN_TX["[11-bit UDS TX]<br/>07E0 / 07XX / 07YY<br/>(22 F1 88 / 22 F1 XX / 19 02)<br/>07DF: 3E 80 유지"]
    CAN_TX --> CAN_RX{"[11-bit UDS RX]<br/>07E8 / 07XX+8 / 07YY+8"}
    CAN_RX -- "SID+0x40" --> CAN_OK(["수신 완료<br/>(62 / 59 등)"])
    CAN_RX -- "7F [SID] 78" --> CAN_P["Pending<br/>(P2* 재대기)"]
    CAN_RX -- "7F 11/22/31" --> CAN_FAIL(["통신 실패<br/>(OutOfRange 등)"])

    %% 경로 2: DoIP (ISO 13400 + UDS)
    ACT -- "검출 (DoIP 활성)" --> VIN2["HS-CAN 초기 VIN 확인<br/>(DoIP 지원 판별)"]
    VIN2 --> HS{"UDP 13400 (0001->0004)<br/>TCP 13400 (0005->0006)"}
    HS -- "타임아웃 / 실패" --> Reset(["VCI 리셋 / 실패"])
    HS -- "활성화 완료" --> DoIP_TX["[DoIP UDS TX - 0x8001]<br/>0x0E80 -> 0x17XX<br/>(29 08 / 22 C0 FF / 29 01·03 / 22 EX XX)<br/>0xEXXX: 3E 80 유지"]
    DoIP_TX --> DoIP_ACK{"[DoIP Header ACK]"}
    DoIP_ACK -- "0x8003 NACK" --> DoIP_NACK(["전송 계층 실패"])
    DoIP_ACK -- "0x8002 ACK" --> DoIP_RX{"[DoIP UDS RX - 0x8001]<br/>0x17XX -> 0x0E80"}
    DoIP_RX -- "SID+0x40" --> DoIP_OK(["수신 완료<br/>(69 / 62 등)"])
    DoIP_RX -- "7F [SID] 78" --> DoIP_P["Pending<br/>(재수신 대기)"]
    DoIP_RX -- "7F 29 50..58" --> DoIP_RO(["읽기 전용 제한<br/>(인증/서명 실패)"])
    DoIP_RX -- "7F 11/22/31" --> DoIP_FAIL(["요청 실패<br/>(OutOfRange 등)"])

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

## 5. 분석을 통해 도출한 핵심 포인트

| 세대 구분 | 세션 진입 핵심 조건 | 예외·폴백 설계 포인트 |
| :--- | :--- | :--- |
| **구형 K-Line / J1850** | 펌웨어 자동 전압/핀 프로빙 → Fast Init 또는 5-Baud Init | 주 모듈 무응답 시 백업 모듈 폴백 → 최종 수동 VIN 입력 전환 |
| **29-bit / 11-bit CAN** | `10 03 → 50 03` 확장 세션 + `3E 80` TesterPresent 유지 | 다중 ECU(`07E0 → 07XX → 07YY`) 순차 VIN 조회 및 `7F [SID] 78` Pending 재대기 |
| **차세대 DoIP (ISO 13400)** | HW 활성화 라인 감지 → UDP/TCP 13400 라우팅 → `0x8002` ACK | 전송 계층 NACK(`0x8003`) 분리 + `7F 29 50..58` 인증 실패 시 읽기 전용(Read-Only) 안전 폴백 |

## 6. 회고 및 확장성

- **배운 점:** 평소 펌웨어가 자동으로 처리해 주던 하위 계층(전압·핀·초기화)까지 전체 시퀀스로 조망하고 나니, 신규 아키텍처(DoIP·0x29)에서 통신이 막혔을 때 **물리 계층·전송 계층·응용 계층 중 정확히 어느 단계가 실패했는지 즉시 진단**할 수 있게 되었습니다.
- **확장성:** 다중 프로토콜이 공존하는 현장에서 상태 전이와 예외 폴백 구조를 도식화하는 역량은 전장·로봇·산업용 장비의 시스템 통합(FDE) 및 테스트 아키텍처 설계(QA)에 그대로 적용됩니다.
