# Video Pitch Script (target: 3 minutes — Zama Builder Track's stated limit)

**Reminder:** the Builder Track requires a real-person pitch — no AI-generated
voice or avatar. Record this yourself, on camera or narrating live over the
screen.

## 0:00–0:15 — Hook
**Visual:** Landing page hero, `CipherVisualizer` scrambling.
**VO:** "Every lending app today asks you to hand over your salary, your
debt, your savings — in plaintext — before it'll even tell you if you
qualify. CipherLend never asks for that. This is a loan eligibility engine
that runs entirely on encrypted data, built on Zama's FHEVM."

## 0:15–0:40 — The problem
**Visual:** `WhyFHE` section, highlight the three comparison cards.
**VO:** "Underwriting isn't a single yes/no fact you can prove once — it's
live math across several private numbers at the same time: debt against
income, savings against a buffer, credit against a tier. A zero-knowledge
proof can check one fixed threshold. It can't run that composition per
application. Fully Homomorphic Encryption can — it lets a smart contract
compute directly on ciphertext and reveal only the conclusion."

## 0:40–1:05 — Who this is for
**Visual:** Quick cut to feature cards or a simple on-screen list.
**VO:** "Three groups care about this. Individual borrowers, who want an
eligibility answer without exposing their finances to a platform before
they're even approved. DeFi lending protocols, which today are almost
entirely over-collateralized because there's no private way to underwrite
on-chain — this shows the missing piece. And lending marketplaces, where a
borrower can authorize one specific lender to see a decision, and revoke
that later, without re-exposing their full profile to every lender who
might bid."

## 1:05–1:25 — Connect wallet
**Visual:** Click "Launch App," MetaMask connect flow, network check.
**VO:** "Let's try it live. Connect a wallet on Sepolia — CipherLend checks
the network automatically and prompts a switch if needed."

## 1:25–1:55 — Fill the form, show live encryption preview
**Visual:** Type into each of the five fields; ciphertext preview strings
update live next to each input.
**VO:** "Monthly salary, other income, existing debt, savings, and a credit
score estimate. Watch the preview scramble as I type — that's showing you
these values are about to be encrypted client-side by the Zama Relayer
SDK, before anything touches the network."

## 1:55–2:30 — Submit and compute
**Visual:** MetaMask transaction prompts for `submitProfile`, then
`computeEligibility`; brief cutaway to the contract source scrolling past
the `FHE.select` / `FHE.le` logic.
**VO:** "Two transactions: one stores the encrypted profile, the second
runs the eligibility model — debt-to-income checks, risk tiering, loan
sizing — as arithmetic directly on ciphertext, inside `CipherLend.sol`. No
plaintext branch anywhere in this contract ever depends on my real
numbers."

## 2:30–2:55 — Decrypt and reveal the decision
**Visual:** EIP-712 signature prompt, then the `DecisionCard` animating in
with eligibility, max loan, risk category, interest tier.
**VO:** "One wallet signature authorizes decrypting just the decision —
eligible, a maximum loan amount, a risk tier, an interest tier. That's the
entire disclosure. Salary, income, debt, savings — never revealed, not
even to me, running this demo."

## 2:55–3:00 — Close
**Visual:** Return to landing page, CTA section.
**VO:** "CipherLend: prove you qualify, reveal nothing else. Built on Zama
FHEVM for the Mainnet Season 3 Builder Track."

---

**Recording notes**
- Use a fresh Sepolia test wallet, pre-funded, so there's no faucet wait
  mid-recording.
- Keep MetaMask popups visible in frame — show the actual transaction and
  signature prompts, not a cut-away.
- Practice the 0:40–1:05 "who this is for" beat a couple of times out
  loud — it's the densest 25 seconds and easy to rush.
- If you go over 3:00 in a first take, the first thing to trim is the
  "who this is for" section down to one sentence rather than cutting the
  live demo — judges want to see the working product.
