# Pitch Deck Outline

Suggested format: 10 slides, ~90 seconds each if presenting live.

---

### 1. Title
**CipherLend** — Confidential Lending Eligibility, Powered by FHE
*Zama Developer Program — Mainnet Season 3, Builder Track*

### 2. The problem
- Every on-chain (and most off-chain) lending flow requires exposing raw
  financial data — salary, income, debt, savings — before a decision.
- That data sits in a database, a subpoena target, a breach waiting to
  happen.
- On-chain lending today either avoids underwriting entirely (over-collateralized
  only) or leaks the applicant's finances to compute it.

### 3. Why existing tools don't solve it
- **Plaintext smart contracts:** compute correctly, leak everything.
- **Off-chain oracles:** relocate the trust problem instead of solving it.
- **Zero-knowledge proofs:** excellent for proving a single static
  threshold, not built for live multi-variable arithmetic recomputed per
  application.

### 4. The insight
Underwriting is *computation on relationships between private numbers*, not
a single fact. That's exactly the workload Fully Homomorphic Encryption is
built for: real arithmetic, directly on ciphertext, with no decryption
step in between.

### 5. What CipherLend does
- Borrower encrypts 5 fields client-side (Zama Relayer SDK).
- Contract computes DTI check, savings check, credit check, risk tier,
  interest tier, and a loan cap — all as FHE operations.
- Only 4 outputs are ever decryptable, and only by the borrower and any
  lender the borrower explicitly authorizes.

### 6. Live demo
*(switch to screen share / recorded clip — see `VIDEO_SCRIPT.md`)*

### 7. Architecture
*(show the Mermaid diagram from `ARCHITECTURE.md`)*
- Browser encrypts → contract computes on ciphertext → ACL-gated
  user-decryption reveals only the decision.

### 8. Why this is only possible with FHE
- No plaintext branch ever depends on the borrower's real numbers.
- `FHE.select` replaces `if/else` so encrypted control flow costs the same
  gas regardless of outcome — no side-channel from execution timing.
- Threshold KMS decryption means no single party, including us, holds a
  key that unlocks user data.

### 9. What's next
- Real DeFi lending pool integration (fund and disburse the approved
  amount directly, not just decide eligibility).
- Multi-lender marketplace where lenders bid on encrypted risk tiers
  without seeing raw applicant data.
- Mainnet deployment once Zama's FHEVM reaches mainnet GA.

### 9.5. What FHE does — and doesn't — guarantee
- FHE proves the computation was done correctly on whatever ciphertext
  was submitted. It does not prove the ciphertext contains the truth.
- A borrower can encrypt a fabricated salary today; nothing in this
  version stops that.
- The fix isn't more encryption — it's *attestation*: accepting
  ciphertexts only from trusted signers (payroll providers, bank
  aggregators, credit bureaus) instead of the borrower alone, plus
  collateralized disbursement so a lie can't be worth more than what's
  locked up.
- We're flagging this ourselves, deliberately: a lending primitive that
  pretends privacy alone solves fraud would be a worse submission than
  one that names the gap and shows exactly how to close it.

### 10. Ask / close
- Built entirely for the Builder Track: open contract, open frontend,
  tested against the FHEVM mock coprocessor.
- Repository, deployed Sepolia address, and demo video linked below.
