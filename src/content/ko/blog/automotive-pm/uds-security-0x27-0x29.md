---
title: "차량 진단 보안 인증의 진화: UDS 0x27 (Seed-Key) vs. UDS 0x29 (PKI / APCE)"
summary: "ISO 14229-1 국제 표준을 기반으로 기존 대칭키 방식(0x27 SecurityAccess)의 한계와 차세대 비대칭키 PKI 인증(0x29 Authentication)의 통신 시퀀스, 그리고 검증(QA) 관점의 체크포인트를 정리했습니다."
order: 1
date: "2026-12"
---

> ※ 본 글은 ISO 14229-1 국제 표준 및 일반화된 차량 네트워크 아키텍처를 기반으로 작성한 기술 학습·정리 노트입니다. 특정 제조사의 실제 DID·주소·보안 값은 모두 가상의 마스킹 값(`0x17XX`, `22 C0 FF`, `@@`)으로 치환했습니다.

---

## 1. 왜 UDS 0x27에서 0x29로 진화했는가?

커넥티드 카와 SDV(Software-Defined Vehicle) 아키텍처가 확산되면서, 차량 OBD-II 포트나 게이트웨이(Gateway ECU)를 통한 무단 제어기 접근과 펌웨어 변조를 막는 **진단 보안 인증**이 핵심 요건이 되었습니다.

기존 차량 진단에서 표준으로 쓰이던 **UDS `0x27` (SecurityAccess)**은 구조적으로 **대칭키(공유 비밀, Shared Secret)** 방식에 의존합니다.

- **0x27의 구조적 한계:** 차량 ECU 펌웨어와 진단기 양쪽이 **동일한 비밀 공식(알고리즘/상수)**을 알고 있어야 키를 검증할 수 있습니다. 만약 단 하나의 제어기나 로컬 진단 소프트웨어에서 비밀 알고리즘이 유출되면, 동일 플랫폼의 모든 차량 보안이 영구적으로 무력화되는 리스크가 있습니다.
- **0x29의 해결책 (비대칭키 PKI):** ISO 14229-1:2020에서 도입된 **UDS `0x29` (Authentication)**은 공개키 기반 구조(PKI, Public Key Infrastructure)를 적용합니다. 차량 게이트웨이에는 검증용 **루트 공개키(Public Key)**만 저장하고, 전자서명에 쓰이는 **개인키(Private Key)**는 제조사 원격 보안 서버(HSM)에만 격리 보관합니다. 따라서 ECU 메모리를 통째로 분석하더라도 개인키 없이는 유효한 서명 응답을 위조할 수 없습니다.

---

## 2. UDS 0x27 (SecurityAccess) 구조 요약

`0x27`은 홀수 서브펑션으로 난수 시드(Seed)를 요청하고, 짝수 서브펑션으로 계산된 키(Key)를 회신하는 2단계 핸드셰이크로 동작합니다.

| 구분 | 내용 |
| :--- | :--- |
| **대표 서브펑션 쌍** | `01/02` (플래싱/프로그래밍), `03/04` (확장 루틴/IO 제어), `05/06` (구성 데이터 변경) |
| **시드(Seed) 길이** | 세대·제어기에 따라 2~3바이트, 4바이트(32-bit), 16바이트(128-bit) 난수 사용 |
| **All-Zero Seed 규칙** | 이미 잠금 해제된 세션에서 `27 01` 요청 시 ECU가 `67 01 00 00 00 00`을 반환하면, 진단기는 `27 02` 전송을 생략하고 통과 |
| **무차별 대입 방어 (NRC)** | 오답 시 `7F 27 35` (Invalid Key), 허용 횟수 초과 시 `7F 27 36` (Exceeded Attempts) 후 일정 시간 동안 `7F 27 37` (Required Time Delay Not Expired) 락아웃 작동 |

```text
# UDS 0x27 일반 통신 예시 (마스킹)
TX 07E0: 27 01                      # Request Seed (Level 1)
RX 07E8: 67 01 @@ @@ @@ @@          # 4-Byte PRNG Seed
TX 07E0: 27 02 @@ @@ @@ @@          # Send Computed Key
RX 07E8: 67 02                      # Positive Response (Unlocked)
```

---

## 3. UDS 0x29 (Authentication — APCE PKI) 표준 구조 및 통신 시퀀스

ISO 14229-1:2020 `0x29` 서비스의 핵심 서브펑션은 다음과 같습니다.

- **`29 00` (deAuthenticate):** 현재 인증 세션을 즉시 종료하고 재잠금
- **`29 01` (verifyCertificateUnidirectional):** 진단기가 X.509 인증서를 제출 → ECU가 루트 공개키로 검증 후 난수 Challenge 발급
- **`29 02` (verifyCertificateBidirectional):** 진단기↔ECU 상호 양방향 인증
- **`29 03` (proofOfOwnership):** ECU가 발급한 Challenge를 개인키로 서명한 Proof of Ownership 제출 → 최종 잠금 해제
- **`29 04` (transmitCertificate):** 인증서/폐기목록 업데이트
- **`29 08` (authenticationConfiguration):** ECU가 지원하는 인증 방식(예: APCE) 및 상태 조회

### 3-1. 게이트웨이(0x17XX) 0x29 인증 및 잠금 상태 확인 흐름 (예시)

실제 차세대 DoIP 차량에서는 표준 `29 08` 조회와 제조사 전용 잠금 상태 DID 확인을 결합해 인증 필요 여부를 먼저 판별한 뒤, 잠김 상태일 때만 X.509 인증서 교환과 원격 HSM 서명을 수행합니다. *(※ 아래 DID `22 C0 FF`, 주소 `0x17XX`, 페이로드 `@@`는 실제 값이 아닌 개념 설명용 마스킹 예시입니다.)*

```mermaid
sequenceDiagram
    participant T as Diagnostic Tester (0x0E80)
    participant H as Remote Security Server (HSM)
    participant G as Vehicle Gateway (0x17XX)

    Note over T,G: 1. 인증 방식 및 현재 잠금 상태 확인
    T->>G: 29 08 (AuthenticationConfiguration)
    G-->>T: 69 08 02 (APCE PKI Active)
    T->>G: 22 C0 FF (Masked Lock-Status DID)
    G-->>T: 62 C0 FF 00 (Status: LOCKED)

    Note over T,G: 2. X.509 인증서 검증 및 ECU Challenge 발급
    T->>G: 29 01 00 [X.509 Cert @@ @@ ...]
    G-->>T: 69 01 11 [ECU Challenge @@ @@ ...]

    Note over T,H: 3. 원격 HSM 전자서명 (개인키는 서버 내부 격리)
    T->>H: Forward ECU Challenge + Session Token
    H-->>T: Return Signed ProofOfOwnership [@@ @@ ...]

    Note over T,G: 4. 소유권 증명(ProofOfOwnership) 제출 및 잠금 해제
    T->>G: 29 03 [ProofOfOwnership @@ @@ ...]
    alt Signature Valid
        G-->>T: 69 03 12 (Authenticated / UNLOCKED)
    else Certificate / Signature Invalid
        G-->>T: 7F 29 50..58 (Restricted Read-Only Mode)
    end
```

### 3-2. 패킷 흐름 요약 (마스킹 예시)

```text
# 1) 인증 방식 및 잠금 상태 확인
TX 17XX: 29 08                          # AuthenticationConfiguration 조회
RX 17XX: 69 08 02                       # 0x02 = APCE (비대칭키 인증서 방식)

TX 17XX: 22 C0 FF                       # 잠금 상태 DID 확인 (예시 DID)
RX 17XX: 62 C0 FF @@                    # 00 = LOCKED / @@ = UNLOCKED

# 2) 인증서 제출 및 Challenge 수신
TX 17XX: 29 01 00 [X.509 Cert @@ ...]   # 단방향 인증서 검증 요청
RX 17XX: 69 01 11 [Challenge @@ ...]    # ECU 난수 Challenge 발급

# 3) 원격 HSM 서명 후 소유권 증명 송신
TX 17XX: 29 03 [ProofOfOwnership @@ ...]
RX 17XX: 69 03 12                       # 최종 인증 성공 (잠금 해제)
# (실패 시 RX: 7F 29 50..58 -> 읽기 전용 제한 모드 전환)
```

---

## 4. 0x27 vs. 0x29 핵심 비교

| 비교 항목 | UDS 0x27 (SecurityAccess) | UDS 0x29 (Authentication · APCE) |
| :--- | :--- | :--- |
| **암호화 모델** | 대칭키 (Shared Secret / PRNG 변환) | 비대칭키 PKI (X.509 인증서 + 전자서명) |
| **비밀 보관 위치** | ECU + 진단기(또는 서버) 양쪽 공유 | 개인키는 원격 HSM에만 격리, ECU는 공개키만 보유 |
| **확장성 / 권한 제어** | 보안 레벨 번호 기반 단순 구분 | 인증서 내 역할(Role)·유효기간·폐기(Revocation) 세밀 제어 |
| **네트워크 의존성** | 오프라인 가능 (로컬 알고리즘 시) | 온라인 원격 서명 또는 오프라인 토큰 만료 관리 필요 |
| **실패 시 동작** | `7F 27 35/36/37` + 지연 락아웃 | `7F 29 50..58` 인증서/서명 오류 + 읽기 전용(Read-Only) 제한 |

---

## 5. 검증(QA) 및 진단 엔지니어 관점의 테스트 체크포인트

보안 인증이 적용된 차량 제어기를 검증할 때는 정상 잠금 해제(Happy Path)보다 **예외·경계 시나리오** 확인이 훨씬 중요합니다.

1. **이미 해제된 상태 처리:** `0x27`의 All-Zero Seed 응답이나 `0x29`의 기해제 상태(`62 C0 FF @@`)에서 불필요한 재인증 루프에 빠지지 않는지 검증
2. **부정 응답(NRC) 및 폴백 동작:** 만료된 인증서, 변조된 서명(`7F 29 50..58`), 오프라인 환경에서 진단기가 크래시되지 않고 **안전한 읽기 전용(Read-Only) 모드**로 전환되는지 확인
3. **세션 유지 및 재잠금(Timeout / De-auth):** `TesterPresent (3E 80)` 중단이나 이그니션 OFF/ON, `29 00` 전송 후 보호된 쓰기(`2E`)·루틴(`31`) 서비스가 다시 정상 차단되는지 회귀 검증
