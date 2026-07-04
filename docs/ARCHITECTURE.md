# CipherLend — Architecture

## 1. System overview

```mermaid
flowchart TD
    subgraph Browser["Borrower's Browser"]
        UI["Dashboard UI\n(Next.js / React)"]
        SDK["Zama Relayer SDK\n(client-side FHE encryption)"]
        UI -->|plaintext, in-memory only| SDK
    end

    subgraph Chain["Ethereum Sepolia"]
        Contract["CipherLend.sol"]
        ACL["FHE ACL Registry\n(per-ciphertext permissions)"]
    end

    subgraph Zama["Zama FHEVM Infrastructure"]
        Coprocessor["FHE Coprocessor\n(encrypted arithmetic)"]
        Gateway["Decryption Gateway"]
        Relayer["Relayer"]
        KMS["Threshold KMS"]
    end

    SDK -->|"ciphertexts + ZK proof\nsubmitProfile()"| Contract
    Contract -->|encrypted ops| Coprocessor
    Contract --> ACL
    Contract -->|"computeEligibility()"| Coprocessor
    UI -->|"getDecisionHandles()"| Contract
    UI -->|"userDecrypt(handles, signature)"| Relayer
    Relayer --> Gateway --> KMS
    KMS -->|"plaintext, only to authorized wallet"| UI

    Lender["Authorized Lender"] -->|"userDecrypt (decision only)"| Relayer
```

**The one rule that matters:** plaintext financial data exists in exactly two
places — the borrower's own browser session before encryption, and the
borrower's own browser session after an authorized `userDecrypt`. Everywhere
in between (network transit, contract storage, coprocessor execution) is
ciphertext.

## 2. Data model

| Ciphertext | Type | ACL granted to |
|---|---|---|
| `monthlySalary`, `monthlyIncome`, `existingDebt`, `savings` | `euint64` | borrower only + contract |
| `creditScore` | `euint32` | borrower only + contract |
| `eligible` | `ebool` | borrower + any authorized lender |
| `maxLoanAmount` | `euint64` | borrower + any authorized lender |
| `riskCategory`, `interestTier` | `euint32` | borrower + any authorized lender |

This asymmetry — inputs locked to the borrower, outputs shareable by
choice — is enforced entirely through Zama's on-chain ACL (`FHE.allow`,
`FHE.allowThis`), not through application-layer trust.

## 3. Why encrypted arithmetic instead of division

FHEVM supports ciphertext ⊕ ciphertext and ciphertext ⊕ plaintext-scalar
operations (add, sub, mul, comparisons), but not ciphertext ÷ ciphertext
division. Computing a true debt-to-income *percentage* would require
dividing one encrypted value by another. Instead, `CipherLend.sol` restates
every ratio check as a cross-multiplied comparison:

```
debt / income ≤ 0.40   ⇔   debt × 100 ≤ income × 40
```

This produces mathematically identical eligibility decisions while staying
entirely inside operations FHEVM natively supports.

## 4. Encrypted control flow

Solidity `if/else` can't branch on an encrypted condition — the EVM would
need to know the plaintext to pick a path, which defeats the purpose.
Instead, the contract uses `FHE.select(condition, valueIfTrue, valueIfFalse)`,
which homomorphically evaluates both branches and blends the result based
on the encrypted boolean, so execution time and gas are the same regardless
of which branch "wins." Risk tiering and interest-tier assignment are built
from nested `FHE.select` calls for exactly this reason.

## 5. Design system

CipherLend's visual identity is built around one idea: showing the viewer
*plaintext turning into ciphertext* rather than just telling them it happens.

| Token | Value | Role |
|---|---|---|
| `--ink` | `#0A0E14` | page background |
| `--ink-surface` | `#12161F` | card / panel background |
| `--cipher` | `#4FD1C5` | primary accent ("ciphertext teal") |
| `--gold` | `#C9A961` | secondary accent ("ledger gold") |
| `--ash` | `#E6E9EF` | primary text |
| Display font | Space Grotesk | headings |
| Body font | Inter | paragraph text |
| Mono font | JetBrains Mono | numbers, addresses, ciphertext previews |

The signature component, `CipherVisualizer`, appears in the hero and (as a
live per-field preview) in the loan form — a small panel of hex strings that
continuously scramble, paired with copy like *"never leaves your device
unencrypted."* It's the same motif in both the marketing surface and the
functional UI, so the story and the product are visually the same object.

## 6. Trust boundaries

- **The contract owner** cannot read any borrower's profile or decision —
  there is no owner-only decryption backdoor in `CipherLend.sol`.
- **A lender** only gains ACL access to a borrower's decision after the
  borrower calls `authorizeLender()`, and never gains access to profile
  ciphertexts under any circumstance.
- **The relayer/KMS infrastructure** performs threshold decryption — no
  single party holds a complete decryption key.
