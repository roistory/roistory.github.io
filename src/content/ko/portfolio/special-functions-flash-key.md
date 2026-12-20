---
title: "차량 특수 부가기능 · ECU 플래싱 · 키 프로그래밍 진단 통신 분석"
summary: "파워트레인·제동·에어서스펜션·ADAS부터 고보안 영역인 스마트키 프로그래밍 및 ECU 플래싱(Reprogramming)까지, 다수 OEM의 특수 부가기능 UDS 통신 시퀀스와 안전 전제조건을 체계적으로 분석·표준화한 사례입니다."
order: 8
roles: ["FDE", "QA"]
featured: true
---

> ※ 공개 웹 게시를 위해 특정 완성차·브랜드 실명, 진단기 제품명, 고유 ECU 주소·DID·보안 알고리즘 및 키 계산 값은 모두 비식별 마스킹(`0x@@@`, `@@`, 표준 UDS 서비스 기준) 처리했습니다.

<div class="kpi-grid">
  <div class="kpi-card"><div class="kpi-label">분석 도메인</div><div class="kpi-value">6대 영역</div><div class="kpi-sub">엔진·제동·섀시·ADAS·보안·플래시</div></div>
  <div class="kpi-card"><div class="kpi-label">고보안 시퀀스</div><div class="kpi-value">Key & Flash</div><div class="kpi-sub">다중 ECU 동기화 · SBL 전송 흐름</div></div>
  <div class="kpi-card"><div class="kpi-label">안전 제어</div><div class="kpi-value">전제조건 검증</div><div class="kpi-sub">전압 · 시동 · 보안 · 루틴 상태</div></div>
  <div class="kpi-card"><div class="kpi-label">핵심 역량</div><div class="kpi-value">통신 역분석</div><div class="kpi-sub">로그 분해 → 표준 시퀀스 구조화</div></div>
</div>

## 1. 배경 및 문제 정의

단순한 고장코드(DTC) 읽기나 센서 조회와 달리, **특수 부가기능(Special Functions)**은 차량 제어기의 물리적 액추에이터를 강제 구동하거나 메모리의 학습값·보안 키·펌웨어 자체를 덮어쓰는 고위험 작업입니다.

특히 **스마트키 프로그래밍(Key Programming)**이나 **ECU 플래싱(Software Reprogramming)**은 한 단계라도 시퀀스 순서, 타이밍, 보안 인증, 전압 유지 조건이 어긋나면 제어기가 응답 불능(Brick) 상태에 빠지거나 시동이 걸리지 않는 치명적 장애로 직결됩니다. 따라서 제조사별 방대한 부가기능 통신 로그를 정확히 해독하고, **공통 표준 시퀀스와 안전 전제조건(Preconditions)**을 체계적으로 정리하는 것이 핵심 과제였습니다.

## 2. 목표

- 파워트레인, 제동, 서스펜션, ADAS, 보안, 구성 변경 등 다수 도메인의 특수 부가기능 통신 패턴을 구조화하는 것
- 고위험·고보안 작업인 **스마트키 프로그래밍**과 **ECU 플래싱(Reprogramming)**의 표준 UDS 상태 전이 및 예외 복구 조건을 명확히 정리하는 것

## 3. 도메인별 특수 부가기능 통신 분석 매트릭스

실무에서 분석·검증한 주요 부가기능을 6대 도메인으로 분류하고, 공통적으로 활용되는 국제 표준 UDS 서비스 패턴을 정리했습니다. *(※ 고유 주소·루틴 ID는 `@@`로 마스킹)*

| 도메인 | 대표 부가기능 (일반화) | 핵심 UDS 서비스 패턴 | 필수 안전 전제조건 (Preconditions) |
| :--- | :--- | :--- | :--- |
| **파워트레인** | DPF 강제 재생, 인젝터 보정 코드 입력, 스로틀·학습값 초기화 | `10 03` → `27 XX` → `2E @@ @@` / `31 01 @@ @@` | 냉각수 온도 범위, 파킹/중립 기어, 배터리 전압 안정, 관련 DTC 부재 |
| **제동 · ABS** | ABS 유압 모듈 블리딩, EPB(전자식 파킹브레이크) 정비 모드 진입/해제 | `10 03` → `2F @@ @@` (IO Control) / `31 01 @@ @@` | 차량 정지(0 km/h), 브레이크 페달 상태 확인, `3E 80` 세션 유지 |
| **서스펜션 · 섀시** | 4코너 에어서스펜션 차고 캘리브레이션, 조향각 센서(SAS) 영점 보정 | `10 03` → `27 XX` → `2E @@ @@` (목표 높이) → `31 01` | 평탄 노면, 도어 닫힘, 컴프레서 과열 여부 및 4륜 센서 정상 범위 |
| **ADAS · 비전** | 전방 카메라 동적/정적 보정, 레이더 정렬 | `10 03` → `31 01 @@ @@` → `31 03` (진행률 폴링) | 타깃 보드 정렬 또는 주행 조건, 불필요 중복 절차 제거로 안정화 |
| **보안 · 키** | 스마트키 추가/분실 삭제, 이모빌라이저·모듈 간 보안 동기화 | `10 03` → `27/29` 보안 인증 → 다중 ECU 루틴(`31 01`) | 안정 전원 공급, 등록 대상 키 물리 배치, 보안 인증(Seed-Key / PKI) 통과 |
| **플래시 · 구성** | ECU 펌웨어 업데이트(Reprogramming), 차량 구성(CCF) 백업/복원 | `10 02` → `27/29` → `34/36/37` → `31 01` → `11 01` | 외부 전원 안정기(12.5V+ 권장), 통신 차단(`28`), DTC 기록 중지(`85`) |

## 4. 핵심 고보안 통신 시퀀스 분석

### 4-1. ECU 플래싱(Reprogramming) 표준 UDS 시퀀스 구조

제어기 펌웨어 업데이트는 일반 진단 세션이 아닌 **프로그래밍 세션(`10 02`)**으로 진입한 뒤, 보조 부트로더(SBL) 및 애플리케이션 블록을 순차 전송하고 무결성 검증(Checksum/Signature) 후 리셋하는 엄격한 상태 머신을 따릅니다.

```mermaid
flowchart LR
    P1["1. 사전 준비<br/>10 03 (Extended)<br/>85 02 (DTC Off)<br/>28 03 (Comm Off)"] --> P2["2. 프로그래밍 진입 & 보안<br/>10 02 (Programming)<br/>27 XX / 29 XX (Unlock)"]
    P2 --> P3["3. 메모리 삭제 & 전송<br/>31 01 @@ @@ (Erase)<br/>34 (ReqDownload)<br/>36 (TransferData 반복)<br/>37 (TransferExit)"]
    P3 --> P4["4. 무결성 검증 & 리셋<br/>31 01 @@ @@ (Checksum/Dep)<br/>11 01 (Hard Reset)"]
    P4 --> P5["5. 사후 복구<br/>14 FF FF FF (Clear DTC)<br/>22 F1 88 (SW 버전 확인)"]

    classDef prep fill:#EEF4FF,stroke:#3B6FD4,stroke-width:1.4px,color:#1B1F24;
    classDef sec fill:#FFF6E0,stroke:#D4A017,stroke-width:1.4px,color:#1B1F24;
    classDef flash fill:#FFE5E5,stroke:#D9534F,stroke-width:1.4px,color:#1B1F24;
    classDef ok fill:#E7F6EC,stroke:#2E8B57,stroke-width:1.4px,color:#1B1F24;
    class P1,P4 prep;
    class P2 sec;
    class P3 flash;
    class P5 ok;
```

### 4-2. 스마트키 프로그래밍(Key Programming) 다중 ECU 동기화 흐름

키 프로그래밍은 단일 ECU 작업이 아니라 **키리스 모듈(RFA/KVM) · 바디 제어기(BCM) · 파워트레인(PCM) · 계기판(IPC)** 간의 보안 상태와 키 슬롯 동기화가 맞물려 동작합니다. *(※ 구체적 암호화·보안 키 계산 방식은 비공개이며, 표준 통신 절차 구조만 도식화했습니다.)*

```mermaid
sequenceDiagram
    participant T as Diagnostic Tester
    participant K as Keyless / Immobilizer ECU (0x@@@)
    participant B as Body / Powertrain ECUs (0x@@@)

    Note over T,K: 1. 전제조건 확인 및 보안 인증
    T->>K: 10 03 (Extended Session) + 22 @@ @@ (현재 등록 키 개수 조회)
    K-->>T: 62 @@ @@ [Key Count]
    T->>K: 27 XX / 29 XX (Security Access / PKI Authentication)
    K-->>T: 67 XX / 69 XX (Security Unlocked)

    Note over T,K: 2. 키 학습 루틴 실행 및 상태 폴링
    T->>K: 31 01 @@ @@ (Start Key Learning / Erase Routine)
    K-->>T: 71 01 @@ @@ (Routine Active - Place Key)
    loop 완료 또는 타임아웃까지 폴링
        T->>K: 31 03 @@ @@ (Request Routine Results)
        K-->>T: 71 03 @@ @@ [In Progress / Key Learned]
    end

    Note over T,B: 3. 다중 ECU 보안 동기화 및 최종 확인
    T->>B: 31 01 @@ @@ (Sync Security State / Reset)
    B-->>T: 71 01 @@ @@ (Sync Complete)
    T->>K: 22 @@ @@ (등록 키 개수 재확인) + 14 FF FF FF (Clear DTC)
```

## 5. 분석 및 검증 시 중점 관리 포인트

1. **Pending 응답(`7F [SID] 78`)과 타임아웃 분리:** 플래시 메모리 삭제(`Erase`)나 키 학습·DPF 재생 루틴은 응답에 수초~수십 초가 걸리므로, 일반 무응답 오류와 `7F [SID] 78 (ResponsePending)`을 명확히 구분해 세션이 강제 종료되지 않도록 검증했습니다.
2. **비필수 절차 압축 및 예외 처리:** 제조사 원본 시퀀스에 포함된 중복 DTC 조회나 진단기 자체 확인 가능한 전압 조회 단계가 호환성 예외를 유발할 경우, 핵심 기능에 영향이 없음을 시뮬레이터·실차로 교차 검증한 뒤 흐름을 최적화했습니다.
3. **실차 검증 안전 프로토콜:** 고위험 부가기능 검증 시에는 반드시 시뮬레이터에서 전체 TX/RX 시퀀스와 부정 응답(NRC) 분기를 먼저 통과시킨 뒤, 안정 전원이 확보된 실차에서 최종 검증을 수행했습니다.

## 6. 회고 및 확장성

- **배운 점:** 수백 종의 부가기능도 결국 **세션 제어(`0x10`) · 보안 해제(`0x27`/`0x29`) · 데이터 쓰기(`0x2E`) · 입출력 제어(`0x2F`) · 루틴 제어(`0x31`) · 메모리 전송(`0x34`~`0x37`)**이라는 표준 블록의 조합으로 해체해 이해할 수 있다는 원리를 체득했습니다.
- **확장성:** 복잡한 제어기 펌웨어 업데이트(OTA/Flash)와 보안 인증(Key/PKI) 절차를 안전 전제조건·예외 복구 관점에서 설계하고 검증하는 역량은 SDV, 자동차 사이버보안, 로봇 펌웨어 배포 및 FDE 현장 지원 업무에 직접 연결됩니다.
