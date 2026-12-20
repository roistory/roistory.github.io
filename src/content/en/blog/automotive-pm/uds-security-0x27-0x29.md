---
title: "Evolution of Vehicle Diagnostic Security: UDS 0x27 (Seed-Key) vs. UDS 0x29 (PKI / APCE)"
summary: "A technical overview based on ISO 14229-1 comparing legacy symmetric SecurityAccess (0x27) with asymmetric PKI Authentication (0x29), including masked packet flows and QA validation checkpoints."
order: 1
date: "2026-12"
---

> *Note: This article is a technical study note based on ISO 14229-1 international standards and generalized automotive network architectures. All OEM-specific addresses, proprietary DIDs, and payload bytes are replaced with masked placeholders (`0x17XX`, `22 C0 FF`, `@@`).*

---

## 1. Why Diagnostics Evolved from UDS 0x27 to 0x29

As vehicles transition to connected and Software-Defined Vehicle (SDV) architectures, preventing unauthorized ECU access and firmware tampering through the OBD-II port or central gateway has become a core cybersecurity requirement.

For decades, **UDS `0x27` (SecurityAccess)** served as the standard mechanism—relying on a **symmetric shared-secret** model:

- **Structural Limitation of 0x27:** Both the vehicle ECU and the diagnostic tool must hold the same secret algorithm or constants. If a single ECU or local diagnostic package is reverse-engineered, every vehicle on that platform shares the same exposure.
- **The 0x29 Solution (Asymmetric PKI):** Introduced in ISO 14229-1:2020, **UDS `0x29` (Authentication)** applies Public Key Infrastructure (PKI). The vehicle gateway only stores a **Root Public Key** for verification, while the signing **Private Key** stays isolated inside a remote Hardware Security Module (HSM). Even a full ECU memory dump cannot forge a valid authentication signature.

---

## 2. Structural Overview of UDS 0x27 (SecurityAccess)

`0x27` uses an odd/even sub-function pair: requesting a random Seed and returning the computed Key.

| Aspect | Details |
| :--- | :--- |
| **Typical Sub-Function Pairs** | `01/02` (Flashing/Programming), `03/04` (Extended Routines/IO Control), `05/06` (Configuration Write) |
| **Seed Length** | Varies by generation: 2–3 bytes, 4 bytes (32-bit), or 16 bytes (128-bit) PRNG |
| **All-Zero Seed Rule** | If already unlocked, the ECU responds to `27 01` with `67 01 00 00 00 00`, allowing the tester to skip `27 02` |
| **Brute-Force Defense (NRC)** | `7F 27 35` (Invalid Key), `7F 27 36` (Exceeded Attempts), followed by a timed lockout returning `7F 27 37` (Required Time Delay Not Expired) |

```text
# Generalized UDS 0x27 Exchange (Masked)
TX 07E0: 27 01                      # Request Seed (Level 1)
RX 07E8: 67 01 @@ @@ @@ @@          # 4-Byte PRNG Seed
TX 07E0: 27 02 @@ @@ @@ @@          # Send Computed Key
RX 07E8: 67 02                      # Positive Response (Unlocked)
```

---

## 3. UDS 0x29 (Authentication — APCE PKI) Standard & Sequence

Key ISO 14229-1:2020 `0x29` sub-functions include:

- **`29 00` (deAuthenticate):** Immediately terminates the authenticated session and re-locks access.
- **`29 01` (verifyCertificateUnidirectional):** Tester submits its X.509 certificate; ECU validates it against the root public key and issues a random Challenge.
- **`29 02` (verifyCertificateBidirectional):** Mutual authentication between tester and ECU.
- **`29 03` (proofOfOwnership):** Tester submits the signed Challenge (Proof of Ownership); ECU verifies the signature and unlocks access.
- **`29 04` (transmitCertificate):** Updates certificates or revocation data.
- **`29 08` (authenticationConfiguration):** Queries supported authentication mode (e.g., APCE) and configuration state.

### 3-1. Gateway (0x17XX) 0x29 Authentication & Lock-State Flow (Masked Example)

In modern DoIP vehicles, diagnostic clients commonly combine the standard `29 08` configuration query with an OEM-defined lock-status DID check to decide whether full certificate exchange and remote HSM signing are required. *(Note: DID `22 C0 FF`, address `0x17XX`, and `@@` bytes below are illustrative masked placeholders.)*

```mermaid
sequenceDiagram
    participant T as Diagnostic Tester (0x0E80)
    participant H as Remote Security Server (HSM)
    participant G as Vehicle Gateway (0x17XX)

    Note over T,G: 1. Query Auth Mode & Current Lock Status
    T->>G: 29 08 (AuthenticationConfiguration)
    G-->>T: 69 08 02 (APCE PKI Active)
    T->>G: 22 C0 FF (Masked Lock-Status DID)
    G-->>T: 62 C0 FF 00 (Status: LOCKED)

    Note over T,G: 2. X.509 Certificate Verification & Challenge
    T->>G: 29 01 00 [X.509 Cert @@ @@ ...]
    G-->>T: 69 01 11 [ECU Challenge @@ @@ ...]

    Note over T,H: 3. Remote HSM Signing (Private Key Isolated)
    T->>H: Forward ECU Challenge + Session Token
    H-->>T: Return Signed ProofOfOwnership [@@ @@ ...]

    Note over T,G: 4. Submit ProofOfOwnership & Unlock
    T->>G: 29 03 [ProofOfOwnership @@ @@ ...]
    alt Signature Valid
        G-->>T: 69 03 12 (Authenticated / UNLOCKED)
    else Certificate / Signature Invalid
        G-->>T: 7F 29 50..58 (Restricted Read-Only Mode)
    end
```

### 3-2. Packet Exchange Summary (Masked Example)

```text
# 1) Query Authentication Mode & Lock Status
TX 17XX: 29 08                          # Read AuthenticationConfiguration
RX 17XX: 69 08 02                       # 0x02 = APCE (Asymmetric PKI)

TX 17XX: 22 C0 FF                       # Masked Lock-Status DID Check
RX 17XX: 62 C0 FF @@                    # 00 = LOCKED / @@ = UNLOCKED

# 2) Submit Certificate & Receive Challenge
TX 17XX: 29 01 00 [X.509 Cert @@ ...]   # Unidirectional Certificate Verification
RX 17XX: 69 01 11 [Challenge @@ ...]    # Random ECU Challenge

# 3) Remote HSM Signature & Proof of Ownership
TX 17XX: 29 03 [ProofOfOwnership @@ ...]
RX 17XX: 69 03 12                       # Authenticated / Unlocked
# (On failure RX: 7F 29 50..58 -> Fallback to Read-Only Mode)
```

---

## 4. Key Comparison: UDS 0x27 vs. UDS 0x29

| Dimension | UDS 0x27 (SecurityAccess) | UDS 0x29 (Authentication · APCE) |
| :--- | :--- | :--- |
| **Cryptographic Model** | Symmetric (Shared Secret / PRNG transform) | Asymmetric PKI (X.509 Certificates + Digital Signatures) |
| **Secret Storage** | Shared across ECU and diagnostic tool/server | Private key isolated in remote HSM; ECU holds public key only |
| **Granularity** | Coarse security level numbers | Fine-grained roles, expiration timestamps, and certificate revocation |
| **Connectivity** | Can operate offline (if local algorithm) | Requires online HSM signing or time-limited offline tokens |
| **Failure Behavior** | `7F 27 35/36/37` + timed lockout | `7F 29 50..58` cert/sig errors + Read-Only fallback |

---

## 5. QA & Diagnostic Validation Checkpoints

When validating security-protected ECUs, negative and boundary paths matter just as much as the happy path:

1. **Already-Unlocked Handling:** Verify that `0x27` All-Zero Seed responses or an already-unlocked status (`62 C0 FF @@`) proceed cleanly without triggering redundant re-authentication loops.
2. **Negative Response & Read-Only Fallback:** Confirm that expired certificates, invalid signatures (`7F 29 50..58`), or offline conditions degrade gracefully into a safe **Read-Only** diagnostic mode without crashing the client.
3. **Session Persistence & Re-Locking:** Verify that after `TesterPresent (3E 80)` stops, ignition cycles, or `29 00` is sent, protected write (`2E`) and routine (`31`) services are blocked again as expected.
