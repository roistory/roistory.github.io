---
title: "차량 진단 검증 환경 구성"
summary: "차세대 이더넷 진단(DoIP) 시뮬레이터 연결 실패 원인을 ISO 13400 표준 대조로 규명하고, 멀티 세대 진단 통신 분기 아키텍처 정리·커스텀 케이블 제작·실차 검증 및 인수인계 가이드를 표준화한 사례입니다."
order: 2
roles: ["FDE","QA"]
featured: true
---

## 1. 배경 및 문제 정의

유럽 프리미엄 완성차 라인업이 기존 CAN 기반 진단(UDS, ISO 14229)에서 차량용 이더넷 기반 **DoIP(Diagnostics over IP, ISO 13400)** 아키텍처로 전환되면서, 신규 연식 차종을 지원하는 진단 데이터베이스(DB) 구축과 검증이 필요했습니다.

하지만 최신 실차를 매번 확보하기 어려운 상황에서, **시뮬레이터 벤치 환경에 OEM 진단 프로그램을 연결했을 때 DoIP 통신 세션 자체가 열리지 않는 차단(Blocker) 이슈**가 발생해 분석과 검증이 멈출 위기에 놓였습니다.

## 2. 목표

- 시뮬레이터 환경에서 DoIP 통신이 실패하는 물리·프로토콜 원인을 정확히 규명하고 안정적인 벤치 검증 환경을 구축하는 것
- 구형 프로토콜(K-Line·J1850)부터 29-bit/11-bit CAN, 차세대 DoIP까지 멀티 세대 진단 시작 시퀀스를 구조화해 시뮬레이터·실차 검증 기준을 세우는 것
- 프로젝트 종료 후에도 후임자가 업무를 이어갈 수 있도록 재사용 가능한 기술 인수인계 가이드를 남기는 것

## 3. 담당 역할

- **전담 진단 통신 분석 및 검증 엔지니어** *(회사 측 프로젝트 합류 요청으로 재입사하여 수행)*
- ISO 13400 표준 분석, 시뮬레이션용 커스텀 OBD–RJ45 케이블 직접 제작, Wireshark 패킷·라우팅 분석, XML 진단 DB 구성, 실차 검증 및 기술 인수인계 가이드 작성 담당 *(필요 의사결정은 상급자와 협의하여 진행)*

## 4. 접근 방식 및 의사결정 근거

문제를 소프트웨어 설정 오류로 단정 짓지 않고 **물리 계층(Physical) → 네트워크 계층(TCP/UDP·IP) → 응용 계층(UDS)** 순서로 원인을 좁혀 나갔습니다.

1. **계층 분리:** Wireshark로 이더넷 인터페이스를 확인했으나 초기 차량 식별 응답(Vehicle Identification)조차 수신되지 않아, 상위 로직 이전의 **물리적 활성화(HW Activation) 조건 누락**으로 가설을 좁혔습니다.
2. **표준 및 타 사례 대조:** ISO 13400 표준 원문과 타 OEM DoIP 구현 사례를 대조해, 시뮬레이터가 진단기 연결을 인식하고 이더넷 통신을 깨우기 위한 **활성화 라인(Activation Line) 하드웨어 조건**을 규명했습니다. *(※ 보안상 구체적 핀 번호·저항/전압 수치·회로 세부는 비공개)*

이후 검증 환경 구축 방안을 두고 아래 대안을 비교했습니다.

| 대안 | 접근 방식 | 장점 | 단점 및 리스크 | 판단 |
| :--- | :--- | :--- | :--- | :---: |
| **대안 A** | 실차 입고 대기 후 실차에서만 분석 | 케이블 제작 공수 없음 | 고가 최신 차종 섭외 비용·대기 시간 과다, 반복 테스트 불가 | 기각 |
| **대안 B** | 전용 상용 인터페이스·외주 하네스 발주 | 외관 완성도 높음 | 발주·납기 지연, 시뮬레이터 전용 조건 커스터마이징 한계 | 기각 |
| **대안 C (채택)** | **임시 가설 검증 후 OBD–RJ45 커스텀 케이블 직접 납땜 제작** | 당일 즉시 적용 가능, 반복 검증 환경 확보, 비용 최소화 | 배선 오결선 및 접촉 불량 리스크를 직접 검수해야 함 | **채택** |

- **도구 및 기법 선택 이유:**
  - **멀티미터 사전 검수 + 임시 클립 테스트:** 완제품 제작 전 최소 비용으로 가설을 먼저 증명하고, 제작 후 도통·전압을 검수해 장비 손상 리스크를 차단
  - **Wireshark:** Routing Activation과 Source/Target 논리 주소(Logical Address)를 프레임 단위로 투명하게 확인해 시뮬레이터와 실차 동작을 대조

## 5. 진단 통신 선택 아키텍처 (멀티 세대 프로토콜 분기)

실무에서 분석한 구형 버스(K-Line·J1850·29-bit/11-bit CAN) 및 차세대 이더넷(DoIP) 진단 시작 시퀀스를 표준 프로토콜 구조로 정리한 다이어그램입니다. *(※ 공개 보안을 위해 특정 OEM 고유 ECU 주소·DID·하드웨어 핀/회로 세부는 `XX`/`YY` 등으로 마스킹했습니다.)*

### 5-1. 구형 프로토콜 및 CAN 진단 시작 시퀀스

```mermaid
%%{init: {'flowchart': {'curve': 'linear', 'nodeSpacing': 40, 'rankSpacing': 70}}}%%
flowchart LR
    Start(["세션 시작"]) --> P16{"OBD Pin 16<br/>VBAT >= 12.0V?"}
    P16 -- "미달" --> F0(["통신 실패"])
    P16 -- "정상" --> Mux{"OBD 핀별 프로빙"}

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

### 5-2. 차세대 CAN / DoIP (ISO 13400) 분기 및 인증 시퀀스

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

## 6. 실행 및 진행 과정

1. **MVP 가설 검증:** 임시 리드선으로 활성화 조건을 인가해 시뮬레이터에서 DoIP 응답이 정상 개시되는 것을 먼저 확인했습니다.
2. **커스텀 케이블 제작:** 회로 확인과 납땜을 거쳐 시뮬레이션용 OBD–RJ45 커스텀 케이블을 제작하고 안정화 테스트를 마쳤습니다.
3. **패킷 분석 및 DB 구성:** Wireshark로 DoIP 라우팅 정보와 논리 주소를 분석해 규격 XML 진단 DB(고장코드 읽기/소거, ECU 식별 등)에 반영했습니다.
4. **시뮬레이터·실차 교차 검증:** 벤치에서 확인한 기능과 실차에서만 확인 가능한 항목을 구분해 검증했고, 일부 DoIP 지원 차종은 기존 UDS 통신으로도 진단 가능함을 실차에서 직접 확인해 공유했습니다.
5. **인수인계 문서화:** 후임자 및 유관 부서가 참고할 수 있도록 UDS 분석부터 DoIP 연결, 재사용 가능한 DB 위치와 구조까지 정리한 레퍼런스 가이드를 작성했습니다.

## 7. 결과 및 회고

- **일정 조기 달성:** 1년 목표로 투입된 차세대 DoIP 통합 프로젝트의 핵심 분석·DB 구성·실차 검증을 **5개월 만에 완료**하고, 이후 2개월간 안정화 및 피드백 대응을 지원했습니다.
- **차세대 커버리지 확장:** 차세대 DoIP 지원 연식 차종까지 진단 검증 환경을 확장하고, 팀 내 재사용 가능한 벤치 자산과 기술 인수인계 가이드를 남겼습니다.
- **배운 점과 확장성:** 시뮬레이터 벤치 결과만 믿지 않고 실차 동작과 교차 검증하는 습관, 그리고 물리 계층(배선·활성화 조건)부터 네트워크 패킷(Wireshark)·응용 계층(DB·실차)까지 경계를 가리지 않고 원인을 분리하는 역량은 로봇·자율주행·전장 솔루션의 FDE/FAE 및 현장 Bring-up 업무에 직접 적용됩니다.
