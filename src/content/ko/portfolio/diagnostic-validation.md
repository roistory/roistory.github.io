---
title: "진단 데이터 구성과 출시 전 검증"
summary: "멀티 OEM 차량 진단 사양(UDS·CAN·DoIP·KWP2000)을 분석해 동적 옵션 필터링 기반의 규격 XML 진단 DB를 구성하고, 정기 릴리즈 사전 점검 및 해외 딜러 긴급 원격 기술지원(3근무일 해결)을 수행한 사례입니다."
order: 6
roles: ["FDE","QA"]
---

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">원격 긴급 해결</div><div class="kpi-value">3근무일</div><div class="kpi-sub">해외 딜러 ADAS 보정 완결</div></div>
  <div class="kpi-card"><div class="kpi-label">정기 릴리즈</div><div class="kpi-value">연 4회</div><div class="kpi-sub">분기별 HW·통신 사전 점검</div></div>
  <div class="kpi-card"><div class="kpi-label">DB 필터링</div><div class="kpi-value">4단계 게이트</div><div class="kpi-sub">VIN · CCF · Variant · NRC</div></div>
  <div class="kpi-card"><div class="kpi-label">품질 원칙</div><div class="kpi-value">3회 교차검증</div><div class="kpi-sub">표준 템플릿 기반 DB 운영</div></div>
</div>

## 1. 배경 및 문제 정의

글로벌 완성차 제조사별(유럽·국내 다수 OEM) 진단 통신 사양과 제어기 동작을 분석해 범용 진단기에서 정확히 동작하도록 진단 데이터베이스(DB)를 구성하고, 정기 릴리즈 전 품질 검증과 해외 현장 기술지원을 수행하는 업무였습니다.

차량 연식과 제어기(ECU) 파생 변형이 매년 늘어나면서 세 가지 핵심 과제가 존재했습니다.

- **옵션·트림별 오탐 방지:** 같은 차종·연식이라도 엔진, 변속기, 서스펜션, ADAS 옵션에 따라 장착 ECU와 지원 DTC·센서 목록이 달라지므로, 미장착 항목을 정확히 걸러내는 동적 필터링 구조 이해가 필수적이었습니다.
- **출시 전 SW·HW 복합 결함 차단:** 분기별 정기 릴리즈 전 통신 규격 동작과 하드웨어 상태를 교차 점검해 출고 불량을 예방해야 했습니다.
- **해외 현장 긴급 이슈 대응:** 정비 현장에서 발생하는 미지원 기능 요청을 로그 분석과 원격 지원으로 신속히 해결해야 했습니다.

## 2. 목표

- 담당 차종의 진단 기능(고장코드 읽기/소거, 센서 데이터, ECU 식별, 서비스 기능)을 사양에 맞게 규격 XML DB로 구성하고 재사용성을 높이는 것
- 차량 식별(VIN)·옵션 구성(CCF)·부품번호 기반의 동적 필터링 흐름을 반영해 오탐 없는 검증 기준을 유지하는 것
- 시뮬레이터·VCI·실차 검증과 출시 전 HW/통신 사전 점검을 통해 정기 릴리즈 품질을 안정적으로 유지하고, 해외 딜러 긴급 요청에 신속 대응하는 것

## 3. 담당 역할

- **차량 진단 통신 분석 및 검증 엔지니어**
- 주 담당 유럽 프리미엄 브랜드 및 다수 글로벌 OEM의 진단 통신 사양·로그 분석, 규격 XML 진단 DB 구성 및 예외처리, Git 기반 버전 관리
- 분기별(연 4회) 정기 릴리즈 사전 품질 점검(HW·통신) 및 공식 릴리즈 노트 작성
- 해외 딜러 긴급 기술 요청 대응 및 원격 지원 *(※ 제품 프로그램이나 통신 엔진 자체의 코딩이 아닌, 진단 사양 분석·XML DB 구성·예외처리·검증 영역 수행)*

## 4. 동적 진단 DB 필터링 아키텍처 (옵션·트림별 분기 구조)

동일 플랫폼 내에서도 차량별 장착 사양이 크게 다르기 때문에, 진단기는 연결 직후 **4단계 게이팅(Gating) 파이프라인**을 거쳐 유효한 ECU·DTC·센서·서비스 메뉴만 활성화합니다.

```mermaid
flowchart LR
    S1["1. Vehicle Identification<br/>22 F1 90 (VIN) &<br/>Model Year Split"] --> S2["2. Vehicle Config Read<br/>22 F1 XX / 22 EX XX<br/>(Option Bitmask / CCF)"]
    S2 --> S3["3. ECU Variant Resolution<br/>22 F1 87 / 22 F1 88<br/>(Part & SW Number Match)"]
    S3 --> S4["4. Dynamic Feature Gating<br/>Active ECU Topology<br/>Qualified DTC / Live Data / Services"]
    S4 --> RT["Runtime Guard<br/>NRC 7F 22 31 (OutOfRange)<br/>Auto-Exclude Unfitted Signals"]

    classDef step fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef guard fill:#FFF6E0,stroke:#D4A017,stroke-width:1.2px,color:#1B1F24;
    class S1,S2,S3,S4 step;
    class RT guard;
```

### 4-1. 일반화된 DID·구성 파라미터 기반 옵션 분기 예시

*(※ 공개 보안을 위해 특정 OEM 고유 주소와 DID는 `XX`로 마스킹했으며, 항목 명칭은 특정 진단기 원문이 아닌 미국식 영어 표준 기술 표현으로 재구성했습니다.)*

| UDS Request (Masked) | Generalized Parameter Name (US English) | Response / Bit Condition | Dynamic Diagnostic Impact |
| :--- | :--- | :--- | :--- |
| `07E0: 22 F1 90` | Vehicle Identification Number (VIN) | Model year & serial range | Selects target vehicle database generation and CAN vs. DoIP routing path |
| `07XX / 17XX: 22 F1 XX` | Vehicle Configuration Data Block (Standard / Extended) | Air Suspension Feature Flag (`0x01` Coil vs. `0x02` Air) | Activates Ride Height Controller, height sensor channels, and leveling calibration menu |
| `07XX / 17XX: 22 EX XX` | Electrified Powertrain Architecture Byte | ICE (`0x00`) vs. Hybrid/EV (`0x03`/`0x04`) | Enables High-Voltage Battery & Inverter ECUs, cell voltage live data, and hybrid-only DTC rules |
| `07XX / 17XX: 22 EX XX` | Forward ADAS Camera Option Bit | Not Equipped vs. Equipped | Exposes camera processing ECU and dynamic lane/safety calibration routines |
| `07XX / 17XX: 22 XX XX` | Two-Speed Transfer Case Hardware Variant | Single-Speed (`0x01`) vs. Dual-Range (`0x02`) | Activates low-range clutch position sensors and transfer-case actuator calibration |
| `07E0 / 17E0: 22 F1 87 / F1 88` | ECU Spare Part & Software Identification | ASCII Engineering Part Number | Resolves engine/transmission sub-variant (e.g., diesel injector coding vs. gasoline throttle adaptation) |
| `07E0: 22 XX XX` | Stop-Start Inhibition Status Bitmask | 32-bit status flags (Bit 0–31) | Breaks down individual inhibition causes (battery state, cabin HVAC demand, door status) into separate status rows |
| `Master ECU: 22 F1 XX` | Sub-Bus Peripheral Node Identification | Valid ASCII Part Number vs. `7F 22 31` | Detects installed LIN / private-bus slave sensors and actuators dynamically |

### 4-2. 차량 시스템 구성별 센서 · 부가기능 · DTC 표출 로직 분석

차량 시스템(파워트레인·섀시·바디·ADAS·전동화)마다 동일한 UDS 서비스를 쓰더라도 **표출 조건과 데이터 해석 방식**이 다릅니다. 실무에서는 아래 3대 진단 영역의 표출 로직을 분리해 분석·반영했습니다.

| 진단 영역 | 시스템별 표출 결정 구조 | 실무 분석 및 검증 포인트 (비식별 일반화) |
| :--- | :--- | :--- |
| **DTC (고장코드)** | • 표준 UDS `19 02` (3B DTC + 1B Status) + 확장 데이터(`19 06` 발생횟수/에이징) + 스냅샷(`19 04` 시간·주행거리·전압)<br/>• 구형 비-UDS 바디 모듈은 특정 상태 PID의 32비트 시프트 매핑으로 DTC 합성 | • 동일 DTC라도 **모듈별 전용 설명 우선 매칭** 후 기본 사전 폴백<br/>• 엔진/하이브리드 옵션(예: 디젤 vs. 하이브리드)에 따라 허용된 적격 DTC만 필터링 표출 |
| **센서 (Live Data)** | • 선형 물리량(`y = (x × mul / div) + add`)과 32비트 상태 비트맵(Bitmapped Flags) 분리<br/>• 양방향 강제구동(`0x2F`) 지원 여부 및 트림별 교집합 필터링 | • 환산식 오류 시 앱 크래시 방지를 위해 표준 템플릿 + 3회 사전 검증 적용<br/>• 실차 폴링 중 `7F 22 31 (RequestOutOfRange)` 수신 시 미장착 센서 자동 제외 |
| **부가기능 (Special Functions)** | • VIN·연식 + 차량 구성 비트(CCF) + ECU SW 부품번호 + 보안 등급(Security Access / PKI) 4중 게이팅 | • 파워트레인(DPF 재생·인젝터 코딩), 섀시(에어서스펜션 차고 보정·ABS 블리딩), ADAS(전방 카메라 보정), 보안(키 등록·CCF 구성) 등 도메인별 전제조건 검증 |

## 5. 접근 방식 및 의사결정 근거

반복적인 멀티 OEM 대응과 긴급 현장 지원에서 품질과 속도를 동시에 잡기 위해 세 가지 기준을 적용했습니다.

1. **표준화 및 재사용 구조:** 기존 진단기 동작과 OEM 진단 사양을 비교 분석해 반복되는 데이터 표현과 센서 환산식 규칙을 검증된 템플릿 DB로 표준화했습니다. *(초기 환산식 수동 입력 실수로 인한 앱 크래시를 겪은 뒤, 표준 템플릿 기반 작성 + 배포 전 최소 3회 반복 검증 원칙을 확립해 동일 오류를 근절했습니다.)*
2. **출시 전 다계층 사전 점검:** 소프트웨어 DB 검증뿐 아니라, 출시 전 하드웨어(PCB 납땜 상태, 소자 연결 등)와 통신 규격 동작을 교차 점검해 현장 출고 불량을 사전에 예방했습니다.
3. **긴급 원격 지원 시 절차 최적화(의사결정 사례):** 담당자 부재 중 해외 딜러로부터 유럽 차종의 **ADAS 전방 카메라 캘리브레이션 미지원** 긴급 요청과 OEM 로그가 접수되었을 때, 단순 대기나 원본 로그의 1:1 복제 대신 **'불필요 중복 절차 제거 후 실차 사전 검증'**을 선택했습니다.

| 대안 (해외 긴급 이슈 대응) | 접근 방식 | 장점 | 단점 및 리스크 | 판단 |
| :--- | :--- | :--- | :--- | :---: |
| **대안 A** | 주 담당자 복귀까지 대기 | 오작업 리스크 최소화 | 해외 현장 출고 수일 이상 중단, 고객 신뢰 저하 | 기각 |
| **대안 B** | OEM 로그 전체를 1:1 그대로 복제 | 원본 시퀀스 충실 | 중복 DTC·전압 조회 단계에서 불필요한 예외·충돌 재발 | 기각 |
| **대안 C (채택)** | **중복 절차 제거(흐름 최적화) + 유사 실차 사전 검증 + 원격 확인** | 오류 원인 제거, 3근무일 내 신속 해결 및 안전성 확보 | 생략 단계의 부작용 여부를 실차에서 직접 검증해야 함 | **채택** |

- **도구 선택 이유:**
  - **XML 스키마 편집기 & Git 버전 관리:** 다수 차종의 진단 DB를 규격화된 스키마로 관리하고 변경 이력을 추적하기 위해 활용
  - **시뮬레이터 + 실차 2단계 검증:** 시뮬레이터에서 빠르게 1차 정합성을 잡고, 실차에서 최종 동작을 확인해 배포 리스크 최소화
  - **TeamViewer 원격 지원:** 물리적 해외 출장 없이 해외 딜러 현장 차량의 실시간 통신과 보정 성공 여부를 직접 확인

### 해외 딜러 긴급 ADAS 카메라 보정 이슈 3근무일 원격 해결 타임라인

<div class="timeline-grid">
  <div class="timeline-step">
    <div class="timeline-day">DAY 1 · 인수 및 로그 분해</div>
    담당자 부재 중 긴급 이슈 자발적 인수 → OEM 통신 로그 분해 및 시뮬레이터 재현 벤치 구성
  </div>
  <div class="timeline-step">
    <div class="timeline-day">DAY 2 · 절차 최적화 및 실차 검증</div>
    중복 DTC·전압 조회 제거로 XML DB 흐름 최적화 → 국내 유사 사양 실차 섭외 및 사전 검증 완료
  </div>
  <div class="timeline-step">
    <div class="timeline-day">DAY 3 · 배포 및 원격 현장 완결</div>
    해외 딜러 테스트 버전 배포 → TeamViewer 원격 접속으로 실차 ADAS 카메라 보정 성공 확인
  </div>
</div>

## 6. 실행 및 결과

- **정기 릴리즈 안정 운영:** 분기별(연 4회) 정기 릴리즈에 맞춰 시뮬레이터·실차 검증, 출시 전 HW(PCB)·통신 사전 점검 및 공식 릴리즈 노트·기술지원 자료를 체계적으로 정리했습니다.
- **긴급 해외 이슈 3근무일 완결:** 담당자 부재 중 자발적으로 이슈를 인수해 OEM 통신 로그를 분해·시뮬레이터에 재현한 뒤, 오류를 유발하던 중복 DTC 조회 및 진단기 자체 확인 가능한 배터리 전압 조회 단계를 압축해 DB 흐름을 최적화했습니다. 국내 유사 사양 실차 사전 검증 후 테스트 버전을 배포해 **3근무일 만에 TeamViewer 원격으로 해외 현장 보정 성공까지 완결**했습니다.

## 7. 회고 및 확장성

- **배운 점:** 반복되는 다차종·다버전 업무에서 품질을 유지하려면 검증된 템플릿과 동적 필터링 구조를 이해하고 변경 이력을 철저히 남겨야 하며, 긴급 현장 이슈일수록 로그를 그대로 복제하기보다 불필요한 절차를 덜어내고 실차로 사전 검증하는 원칙이 효과적임을 배웠습니다.
- **확장성:** 고객 현장의 로그를 빠르게 해독해 핵심 원인만 추려내고, 사전 검증을 거쳐 원격으로 끝까지 해결하는 오너십은 글로벌 FDE, 기술지원, 솔루션 엔지니어링 직무에 바로 연결됩니다.
