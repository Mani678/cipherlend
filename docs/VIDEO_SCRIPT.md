# Video Demo Script (target: 3–4 minutes)

## 0:00–0:20 — Hook
**Visual:** Landing page hero, `CipherVisualizer` scrambling.
**VO:** "Every lending app today asks you to hand over your salary, your
debt, your savings — in plaintext — before it'll even tell you if you
qualify. CipherLend never asks for that. This is a loan eligibility engine
that runs entirely on encrypted data."

## 0:20–0:50 — The problem
**Visual:** Cut to `WhyFHE` section, highlight the three comparison cards.
**VO:** "Underwriting isn't a single yes/no fact you can prove once — it's
live math across several private numbers at the same time: debt against
income, savings against a buffer, credit against a tier. A zero-knowledge
proof can check a single fixed threshold. It can't run that composition per
application. That's exactly the gap Fully Homomorphic Encryption fills."

## 0:50–1:10 — Connect wallet
**Visual:** Click "Launch App," MetaMask connect flow, network check.
**VO:** "Let's actually try it. Connect a wallet on Sepolia — CipherLend
checks the network automatically and prompts a switch if needed."

## 1:10–1:50 — Fill the form, show live encryption preview
**Visual:** Type into each of the five fields; ciphertext preview strings
update live next to each input.
**VO:** "Monthly salary, other income, existing debt, savings, and a credit
score estimate. Watch the right-hand preview — that's not decoration, it's
showing you that these values scramble the moment you type them. When you
hit submit, the Zama Relayer SDK encrypts all five values in the browser,
right here, before anything touches the network."

## 1:50–2:30 — Submit and compute
**Visual:** MetaMask transaction prompts for `submitProfile`, then
`computeEligibility`; brief cutaway to the contract source on GitHub
scrolling past the `FHE.select` / `FHE.le` logic.
**VO:** "Two transactions: one stores the encrypted profile, the second
runs the eligibility model — debt-to-income checks, risk tiering, loan
sizing — as arithmetic directly on ciphertext, inside `CipherLend.sol`. At
no point does the contract, or anyone watching the chain, see a real
number."

## 2:30–3:00 — Decrypt and reveal the decision
**Visual:** EIP-712 signature prompt, then the `DecisionCard` animating in
with eligibility, max loan, risk category, interest tier.
**VO:** "One wallet signature authorizes a user-decryption of just the
decision — eligible, a maximum loan amount, a risk tier, an interest tier.
That's the entire disclosure. Salary, income, debt, savings — never
revealed, not even to me as the person running this demo."

## 3:00–3:30 — Lender authorization (optional deeper cut)
**Visual:** Show `authorizeLender()` call (via Hardhat task or a lender
view, if built out further).
**VO:** "If I want a specific lender to see this decision, I authorize
them explicitly — and I can revoke that later. They still never get
access to my raw financial data. Ever."

## 3:30–3:50 — Close
**Visual:** Return to landing page, CTA section.
**VO:** "CipherLend: prove you qualify, reveal nothing else. Built on Zama
FHEVM for the Mainnet Season 3 Builder Track."

---

**Recording notes**
- Use a fresh Sepolia test wallet with two or three pre-funded accounts so
  you can demo both an eligible and a not-eligible profile back to back.
- Keep MetaMask popups visible in frame — judges want to see the actual
  transaction/signature prompts, not a cut-away.
- If time allows, add a 15-second B-roll of the `test/CipherLend.test.ts`
  suite passing in a terminal to reinforce that confidentiality is
  tested, not just claimed.
