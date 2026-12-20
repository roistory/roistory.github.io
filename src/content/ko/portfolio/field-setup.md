---
title: "DoIP 시뮬레이션 환경 구축 및 커스텀 OBD-RJ45 케이블 제작"
summary: "처음 접하는 차세대 이더넷 진단(DoIP, ISO 13400) 환경에서 시뮬레이터 통신이 열리지 않던 원인을 표준 대조로 규명하고, OBD-RJ45 커스텀 케이블을 직접 제작해 1년 목표 핵심 과제를 5개월 만에 완료한 사례입니다."
order: 2
roles: ["FDE","QA"]
featured: true
---

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">목표 조기 달성</div><div class="kpi-value">5개월</div><div class="kpi-sub">1년 목표 핵심 분석·검증 완료</div></div>
  <div class="kpi-card"><div class="kpi-label">원인 규명</div><div class="kpi-value">3계층 분리</div><div class="kpi-sub">HW → Network → UDS</div></div>
  <div class="kpi-card"><div class="kpi-label">현장 돌파</div><div class="kpi-value">커스텀 케이블</div><div class="kpi-sub">OBD–RJ45 직접 납땜 제작</div></div>
  <div class="kpi-card"><div class="kpi-label">자산 표준화</div><div class="kpi-value">인수인계서</div><div class="kpi-sub">UDS-to-DoIP 가이드 구축</div></div>
</div>

<div class="layer-stack">
  <div class="layer-item"><span><strong>Layer 3 · Application (UDS)</strong> — XML 진단 DB 구성, DTC 읽기/소거, ECU 식별 실차 검증</span><span class="layer-badge">XML DB · 실차</span></div>
  <div class="layer-item"><span><strong>Layer 2 · Network / Transport (ISO 13400)</strong> — Wireshark 기반 UDP/TCP 13400 라우팅 및 논리 주소 분석</span><span class="layer-badge">Wireshark</span></div>
  <div class="layer-item warn"><span><strong>Layer 1 · Physical (Root Blocker)</strong> — DoIP 활성화 라인 HW 조건 규명 → 커스텀 OBD–RJ45 케이블 직접 제작</span><span class="layer-badge">핵심 돌파구</span></div>
</div>

## 1. 배경 및 문제 정의

기존에 주로 수행하던 구형 프로토콜(K-Line·J1850) 및 CAN 진단 업무에서는 자사 진단기 펌웨어가 배터리 전압 감지나 핀 설정(Pin Setting)을 자동으로 처리해 주었습니다.

그러나 유럽 프리미엄 완성차 라인업이 차량용 이더넷 기반 **DoIP(Diagnostics over IP, ISO 13400)** 아키텍처로 전환되면서, 처음으로 차세대 DoIP 통합 프로젝트를 맡게 되었습니다. 사내 참고 자료가 거의 없는 상태에서 **시뮬레이터 벤치 환경에 OEM 진단 프로그램을 연결했을 때 DoIP 통신 세션 자체가 전혀 열리지 않는 차단(Blocker) 이슈**가 발생해 분석과 검증이 시작부터 멈출 위기에 놓였습니다.

## 2. 목표

- 처음 접하는 DoIP 시뮬레이터 환경에서 통신이 열리지 않는 물리·프로토콜 원인을 바닥부터 규명하는 것
- 고가의 최신 실차를 매번 섭외하지 않고도 반복 분석이 가능한 **안정적인 DoIP 시뮬레이션 벤치 및 커스텀 케이블**을 구축하는 것
- 분석 결과를 규격 XML 진단 DB에 반영해 실차까지 검증하고, 후임자가 이어갈 수 있는 인수인계 가이드를 남기는 것

## 3. 담당 역할

- **전담 DoIP 진단 통신 분석 및 검증 엔지니어** *(회사 측 프로젝트 합류 요청으로 재입사하여 수행)*
- ISO 13400 표준 분석, 시뮬레이션용 커스텀 OBD–RJ45 케이블 직접 납땜 제작, Wireshark 패킷·라우팅 분석, XML 진단 DB 구성, 실차 검증 및 기술 인수인계 가이드 작성 담당 *(필요 의사결정은 상급자와 협의하여 진행)*

## 4. 접근 방식 및 의사결정 근거

아무런 사전 경험이 없는 DoIP 환경이었기에, 소프트웨어 설정을 추측하는 대신 **물리 계층(Physical) → 네트워크 계층(TCP/UDP·IP) → 응용 계층(UDS)** 3계층으로 쪼개어 역추적했습니다.

1. **패킷 부재 확인:** Wireshark로 이더넷 인터페이스를 모니터링했으나 초기 차량 식별 응답(Vehicle Identification)조차 수신되지 않아, 상위 로직 이전의 **물리적 활성화(HW Activation) 조건 누락**으로 원인을 좁혔습니다.
2. **표준 및 타 사례 대조:** ISO 13400 표준 원문과 타 OEM DoIP 구현 사례를 대조해, 시뮬레이터가 진단기 연결을 인식하고 이더넷 통신을 깨우기 위한 **활성화 라인(Activation Line) 하드웨어 조건**을 규명했습니다. *(※ 보안상 구체적 핀 번호·저항/전압 수치·회로 세부는 비공개)*

| 대안 | 접근 방식 | 장점 | 단점 및 리스크 | 판단 |
| :--- | :--- | :--- | :--- | :---: |
| **대안 A** | 실차 입고 대기 후 실차에서만 분석 | 케이블 제작 공수 없음 | 고가 최신 차종 섭외 비용·대기 시간 과다, 반복 테스트 불가 | 기각 |
| **대안 B** | 전용 상용 인터페이스·외주 하네스 발주 | 외관 완성도 높음 | 발주·납기 지연, 시뮬레이터 전용 조건 커스터마이징 한계 | 기각 |
| **대안 C (채택)** | **임시 가설 검증 후 OBD–RJ45 커스텀 케이블 직접 납땜 제작** | **당일 즉시 적용 가능, 반복 검증 환경 확보, 비용 최소화** | 배선 오결선 및 접촉 불량 리스크를 직접 검수해야 함 | **채택** |

```mermaid
flowchart LR
    A["Blocker:<br/>DoIP 시뮬레이터 통신 불가"] --> B["Wireshark 계층 분리<br/>(Vehicle ID 응답 부재)"]
    B --> C["ISO 13400 표준 대조<br/>(HW 활성화 조건 규명)"]
    C --> D["클립 리드선 MVP 검증<br/>(Wake-up 성공 확인)"]
    D --> E["OBD-RJ45 커스텀 케이블<br/>직접 납땜 제작 + 멀티미터 검수"]
    E --> F["Wireshark 라우팅/주소 분석<br/>→ XML DB · 실차 검증 완료"]

    classDef blocker fill:#FFE5E5,stroke:#D9534F,stroke-width:1.4px,color:#1B1F24;
    classDef action fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef ok fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.4px,color:#1B1F24;
    class A blocker;
    class B,C,D,E action;
    class F ok;
```

## 5. 실행 및 진행 과정

1. **MVP 가설 검증:** 완제품을 만들기 전 임시 클립 리드선으로 활성화 조건을 인가해 시뮬레이터에서 DoIP 응답이 정상 개시되는 것을 먼저 증명했습니다.
2. **커스텀 케이블 제작 및 검수:** 회로 확인과 납땜을 거쳐 시뮬레이션용 OBD–RJ45 커스텀 케이블을 제작하고, 멀티미터 도통·전압 검수와 안정화 테스트를 마쳤습니다.
3. **패킷 분석 및 XML DB 구성:** Wireshark로 DoIP Routing Activation과 Source/Target 논리 주소를 분석해 규격 XML 진단 DB(고장코드 읽기/소거, ECU 식별 등)에 반영했습니다.
4. **시뮬레이터·실차 교차 검증 및 인수인계:** 벤치와 실차 동작을 교차 검증하며 일부 DoIP 지원 차종은 기존 UDS 통신으로도 진단 가능함을 확인해 공유했고, 후임자를 위해 UDS-to-DoIP 분석 흐름과 재사용 DB 위치를 정리한 레퍼런스 가이드를 작성했습니다.

## 6. 결과

- **일정 조기 달성:** 1년 목표로 투입된 차세대 DoIP 통합 프로젝트의 핵심 분석·DB 구성·실차 검증을 **5개월 만에 완료**하고, 이후 2개월간 안정화 및 피드백 대응을 지원했습니다.
- **팀 공용 벤치 자산 확보:** 자작 OBD–RJ45 케이블과 기술 인수인계 가이드를 남겨 이후 차세대 DoIP 차종 확장의 기반을 마련했습니다.

## 7. 회고 및 확장성

- **배운 점:** 처음 해보는 기술 영역이라도 국제 표준(ISO 13400)과 계층 분리(HW → Network → App) 원칙을 적용하면 막힌 지점을 정확히 뚫어낼 수 있음을 확인했습니다.
- **확장성:** 하드웨어 배선·납땜부터 네트워크 패킷(Wireshark)과 실차 검증까지 경계를 가리지 않고 해결하는 역량은 로봇·자율주행·전장 솔루션의 FDE/FAE 및 현장 Bring-up 업무에 직결됩니다.
