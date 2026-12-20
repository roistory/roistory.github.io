---
title: "원격 주차 보조(RSPA) 연동 기능 387건 표준 테스트 케이스(TC) 설계"
summary: "전원(B+/IGN1/ACC), CAN 신호, 직전 헤드유닛(HU) 상태, 커넥티비티 조건을 안전·기능·중요도 기준의 3단계 우선순위(A 77 / B 280 / C 30)로 구조화해 총 387건의 표준 TC와 정량 판정 기준을 수립한 사례입니다."
order: 7
roles: ["QA", "PM"]
featured: true
---

> ※ 공개 웹 게시를 위해 재직 기업명, 고객사 실명 및 실제 CAN ID·시그널명·메시지명·HEX 값은 모두 `0x@@@`, `SIG_@@`, `MSG_@@`, `0x@@` 형태로 비식별 마스킹 처리했습니다.

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">총 표준 TC</div><div class="kpi-value">387건</div><div class="kpi-sub">54개 고유 검증 목적</div></div>
  <div class="kpi-card"><div class="kpi-label">우선순위 계층</div><div class="kpi-value">A · B · C</div><div class="kpi-sub">안전 · 기능 · 중요도 분류</div></div>
  <div class="kpi-card"><div class="kpi-label">CAN 타이밍 기준</div><div class="kpi-value">160ms × 2</div><div class="kpi-sub">Cancel 응답 정량 검증</div></div>
  <div class="kpi-card"><div class="kpi-label">전원 타이머</div><div class="kpi-value">4초 / 3분</div><div class="kpi-sub">화면 OFF → System OFF</div></div>
</div>

<div class="metric-box">
  <div class="metric-title">우선순위별 테스트 케이스 분포 (총 387건 = 100%)</div>
  <div class="metric-row">
    <div class="metric-head"><span>Priority A · 안전(Safety) 최우선 핵심 시나리오</span><span>77건 (19.9%)</span></div>
    <div class="metric-track"><div class="metric-fill prio-a" style="width:19.9%"></div></div>
  </div>
  <div class="metric-row">
    <div class="metric-head"><span>Priority B · 기능(Function) 직전 HU 상태 전이 조합</span><span>280건 (72.4%)</span></div>
    <div class="metric-track"><div class="metric-fill prio-b" style="width:72.4%"></div></div>
  </div>
  <div class="metric-row">
    <div class="metric-head"><span>Priority C · 중요도(Connectivity) 미디어·폰 프로젝션 경합</span><span>30건 (7.7%)</span></div>
    <div class="metric-track"><div class="metric-fill prio-c" style="width:7.7%"></div></div>
  </div>
</div>

## 1. 배경 및 문제 정의

글로벌 수출형 차량용 인포테인먼트(AV/AVN) 검증 프로젝트에서 신규 **원격 주차 보조(Remote Smart Parking Assist, RSPA)** 연동 기능의 표준 테스트 케이스(TC)를 설계해야 했습니다.

원격 주차 보조 기능은 운전자가 차량 외부에서 전·후진을 제어하는 안전 직결 기능으로, 차량 제어기(ECU)의 CAN 신호에 따라 인포테인먼트(HU)가 **시동 ON/OFF, 전원 절전, 화면 꺼짐, 시계 화면보호기, 블루투스·폰 프로젝션 재생** 등 어떤 직전 상태에 있더라도 정확한 안내 문구·경고·해제 화면을 출력해야 합니다.

그러나 초기에는 단편적인 기능 확인만으로는 다양한 차량 예외 조건(도어·트렁크 열림, EPB 체결, 핸들 조작, 경사로, 초음파 센서 가림, 변속기 과열 등)과 단말기 상태의 교차 결함을 놓칠 위험이 커, **재사용 가능하고 우선순위가 명확한 표준 TC 체계**가 필요했습니다.

특히 본 프로젝트는 처음부터 완성된 글로벌 검증 시트가 주어지지 않았습니다. **기존 OE(순정) 장비의 실제 동작을 역분석(Reverse Analysis)해 변수 매트릭스를 직접 구성하고, 실제 동작을 확인한 뒤 글로벌 수출 향지에 맞춰 표준 TC를 제작**하는 방식으로 진행했습니다. 당시 향지 사양상 OE 대비 일부 기능이 제외되어 있었으나, **추후 사양 확장 시 해당 기능이 추가될 가능성이 높다고 판단해 제외 항목까지 포함한 Full TC(387건)로 선제 제작**했습니다.

## 2. 목표

- 전원 배선(Wire), CAN 신호, 직전 HU 상태, 커넥티비티(BT·유무선 폰 프로젝션) 4개 변수 축을 체계적으로 조합한 표준 TC 매트릭스 구축
- **안전(Safety) · 핵심 기능(Function) · 중요도(Criticality)** 기준으로 우선순위(A/B/C)를 계층화해, 일정 압박 시에도 핵심 리스크부터 단계적으로 검증할 수 있는 구조 설계
- 모호한 육안 판정을 배제하고, 전류 상승·CAN Trace 응답 주기(160ms)·화면/시스템 타임아웃(4초/3분) 등 **정량적 합격 기준(Expected Result)** 명세화

## 3. 담당 역할

- **테스트 아키텍처 설계 및 표준 TC 387건 작성 전담**
- 사양 분석, 4개 입력 변수 축 정의, 안전·기능·중요도 기반 우선순위(A/B/C) 분류, CANoe·PEAK-CAN 벤치 검증 기준 수립 및 문서화

## 4. 접근 방식 및 의사결정 근거

모든 변수를 무작정 전수 조합하면 케이스가 수천 건으로 폭증해 제한된 프로젝트 일정 내 실행이 불가능해집니다. 반대로 단순 체크리스트만 쓰면 전원·CAN·미디어 경합 결함을 놓치게 됩니다.

| 대안 | 설계 방식 | 장점 | 단점 및 리스크 | 판단 |
| :--- | :--- | :--- | :--- | :---: |
| **대안 A** | 단순 기능 체크리스트 나열 | 초기 작성 속도 빠름 | 전원·CAN 타이밍·미디어 경합 엣지 케이스 누락, 테스터별 편차 큼 | 기각 |
| **대안 B** | 모든 변수 전수 조합 (수천 건) | 이론적 커버리지 최대 | 프로젝트 일정 내 실행 불가, 사양 변경 시 유지보수 붕괴 | 기각 |
| **대안 C (채택)** | **안전·기능·중요도 기반 3계층(A 77 / B 280 / C 30) 총 387건 매트릭스 + 정량 판정 기준** | **일정별 선택 실행(Smoke → Full) 가능, 객관적 Pass/Fail 판정 확보** | 초기 사양 분석 및 CAN·타이밍 기준 명세화 공수 높음 | **채택** |

### 4-1. 우선순위(A / B / C) 분류 기준 — 안전 · 기능 · 중요도

| 우선순위 | TC 건수 | 고유 목적 | 분류 기준 (안전 · 기능 · 중요도) | 검증 핵심 범위 |
| :---: | :---: | :---: | :--- | :--- |
| **Priority A** | **77건** | 54개 | **안전(Safety) 최우선:** 차량이 실제로 움직이는 주행·해제·경고 핵심 시나리오 | 시동 OFF/ON 부팅(전류 상승), 전·후진 카메라 화면, CANCEL 입력 시 CAN 응답(160ms 간격 2회), EPB 체결·핸들 조작·경사로·과열 등 안전 해제 조건 |
| **Priority B** | **280건** | 53개 | **기능(Function) 확장:** 차량은 동작하나 직전 AV/AVN 상태에 따라 화면·전원 전이가 실패할 수 있는 시나리오 | 직전 HU 상태(`Power OFF`, `Display Off`, `Analogue/Digital Clock Screensaver`, `AV OFF` 등)와 53개 차량 시나리오 교차 조합 |
| **Priority C** | **30건** | 1개 | **중요도(Edge / Connectivity):** 기본 동작은 되지만 미디어·커넥티비티 경합으로 부분 오류가 발생할 수 있는 시나리오 | `BT Audio/Hands-Free`, 유·무선 폰 프로젝션(CarPlay / Android Auto) 연결·재생 중 원격 이동 완료 후 **4초 화면 OFF → 3분 System OFF** 타이머 전이 검증 |

## 5. 테스트 아키텍처 및 마스킹된 TC 구조 예시

```mermaid
flowchart TB
    SPEC["System & CAN Specification Analysis"] --> AXES["4-Axis Variable Decomposition<br/>Power Rails (B+/IGN1/ACC) × 54 Vehicle Scenarios × Prior HU State × Connectivity"]
    AXES --> PA["Priority A (77 TCs)<br/>Safety-Critical Core<br/>Boot / Moving UI / Cancel (160ms) / Safety Cancellations"]
    AXES --> PB["Priority B (280 TCs)<br/>Functional State Transitions<br/>Power OFF / Display Off / Clock Screensavers × 53 Scenarios"]
    AXES --> PC["Priority C (30 TCs)<br/>Connectivity & Media Contention<br/>BT / Phone Projection + 4s Screen OFF / 3m System OFF"]
    PA & PB & PC --> OUT["387 Standardized Reusable TCs<br/>with Quantitative Pass/Fail Criteria"]

    classDef core fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef prioA fill:#FFE5E5,stroke:#D9534F,stroke-width:1.4px,color:#1B1F24;
    classDef prioB fill:#FFF6E0,stroke:#D4A017,stroke-width:1.2px,color:#1B1F24;
    classDef prioC fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.2px,color:#1B1F24;
    class SPEC,AXES,OUT core;
    class PA prioA;
    class PB prioB;
    class PC prioC;
```

### 5-1. 마스킹된 표준 TC 작성 포맷 예시

실제 산출물에서는 `Precondition → Step별 Action → Expected Result`가 일관된 열 구조로 연결되어 있어, 누가 실행하더라도 동일한 벤치 조건과 판정 기준을 재현할 수 있습니다. *(※ CAN ID·시그널·메시지·HEX 값은 모두 `@@`로 치환)*

| 우선순위 | Purpose (검증 목적) | Precondition (전원 / CAN / HU 상태) | Step별 Action (마스킹) | Expected Result (정량 판정 기준) |
| :---: | :--- | :--- | :--- | :--- |
| **A** | 시동 OFF 상태에서 RSPA 신호 수신 후 Boot 동작 확인 | Wire: `B+ ON`, `IGN1 OFF`, `ACC OFF` | 1. `0x@@@` (`SIG_@@` / `MSG_@@` = `0x@@` RSPA On)<br/>2. Wire: `IGN1 ON`<br/>3. `0x@@@` (`MSG_@@` = `0x@@`) | • CAN 신호 인가 시 **LCD OFF 상태에서 전류 상승 확인**<br/>• 화면 출력 없이 백그라운드 Boot 동작 확인 |
| **A** | 시동 OFF 상태에서 Front Moving 화면 출력 및 취소 응답 확인 | Wire: `B+ ON`, `IGN1 ON`<br/>CAN: `0x@@@` (`MSG_@@` = `0x@@`) | 1. `0x@@@` (`MSG_@@` = `0x@@` Moving Forward)<br/>2. `0x@@@` (`MSG_@@` = `0x@@` Front Wide)<br/>3. `CANCEL` 소프트키 입력 | • Front Wide 화면 및 상단 `CANCEL` 버튼 표시<br/>• CAN Trace에서 `0x@@@` (`SIG_@@` / `MSG_@@` = Cancel Input) **2회, 160ms 간격** 송신 확인 |
| **B** | 직전 HU 상태별 Boot 및 화면 전이 확인 | 직전 HU 상태: `Power OFF` / `Display Off` / `Screensaver (Analogue/Digital)`<br/>Wire: `B+ ON`, `IGN1 OFF`, `ACC OFF` | 1. `0x@@@` (`MSG_@@` = `0x@@` RSPA On)<br/>2. `IGN1 ON` 및 상태 신호 순차 인가 | • 직전 화면보호기·절전 상태와 무관하게 누락·화면 깨짐 없이 정상 Boot 및 전환 확인 |
| **C** | 커넥티비티·미디어 재생 중 원격 이동 완료 후 전원 종료 타이머 확인 | Media/BT: `BT Audio/HFP` 또는 유·무선 폰 프로젝션 재생 중<br/>Wire: `B+ ON`, `IGN1 ON` | 1. `0x@@@` (`MSG_@@` = `0x@@` Moving Completed)<br/>2. `0x@@@` (`MSG_@@` = `0x@@` RSPA OFF)<br/>3. Wire: `IGN1 OFF` | • 완료 안내 문구 출력 후 **4초 뒤 화면 OFF**<br/>• 화면 OFF 후 **3분 대기 시 System OFF** 전환 확인 |

## 6. 결과

- **총 387건(54개 고유 목적) 표준 TC 자산 구축:** Priority A(77건) · B(280건) · C(30건) 3계층으로 구조화해, 릴리즈 일정이 촉박할 때는 Priority A 중심의 Smoke Test로, 정식 검증 시에는 387건 전체 Full Test로 유연하게 운용할 수 있는 기준을 완성했습니다.
- **객관적·정량적 품질 판정 기준 확립:** 단순 UI 확인을 넘어 하드웨어 전원·전류 변화, CAN Trace 송신 주기(160ms, 2회), 타이머 기반 시스템 종료(4초/3분)까지 수치로 명세화해 테스터 간 판정 편차를 제거했습니다.

- **선제적 Full TC 설계의 실질적 재사용:** 당시 향지 사양에서 빠져 있던 기능까지 포함해 Full TC로 구축해 둔 덕분에, **퇴사 이후 해당 기능이 실제로 추가되었을 때 별도 재작성 없이 기존 TC를 그대로 활용할 수 있는 확장 자산**이 되었습니다.

## 7. 회고 및 확장성

- **배운 점:** 복잡한 전장 연동 기능일수록 테스트 케이스의 '양'보다 **안전·기능·중요도에 따른 우선순위 기준**과 **누가 실행해도 같은 결론이 나오는 정량적 합격 기준**이 실무 효율을 결정한다는 점을 체득했습니다.
- **한계점:** 벤치 기반 CANoe·PEAK-CAN 수동 실행 중심의 TC로 작성되었으며, 당시 일정상 CAPL 스크립트 기반의 자동 실행 파이프라인까지는 확장하지 못한 점이 아쉬웠습니다.
- **확장성:** 다변수 시스템을 입력 축으로 분해하고 리스크 우선순위와 정량 판정 기준(Definition of Done)을 세워 재사용 가능한 검증 체계를 설계하는 역량은 웹·AI 서비스 QA, 로봇 안전 검증, 제품 요구사항 정의(PRD)까지 그대로 확장됩니다.
