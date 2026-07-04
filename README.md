# CipherLend

**Confidential decentralized lending eligibility, powered by Zama FHEVM.**

Built for the **Zama Developer Program — Mainnet Season 3, Builder Track**.

CipherLend answers a question every lending dApp has dodged so far: *how do you
underwrite a loan on-chain without forcing the borrower to publish their
salary, income, debt and savings for anyone to see?*

It does this by encrypting every financial input in the browser, submitting
only ciphertext to the chain, and running the entire eligibility model —
debt-to-income checks, risk tiering, loan-cap sizing, interest-tier
selection — as Fully Homomorphic Encryption arithmetic inside the smart
contract. The lender receives a decision. Nothing else.

```
✅ / ❌ Eligible        →  visible to authorized lender
💰 Max loan amount      →  visible to authorized lender
📊 Risk category        →  visible to authorized lender
📈 Interest tier         →  visible to authorized lender
──────────────────────────────────────────────────────
🔒 Salary                →  never decryptable by anyone but the borrower
🔒 Monthly income         →  never decryptable by anyone but the borrower
🔒 Existing debt          →  never decryptable by anyone but the borrower
🔒 Savings                →  never decryptable by anyone but the borrower
🔒 Credit score estimate  →  never decryptable by anyone but the borrower
```

---

## Why this needs FHE (not ZK, not an oracle)

A single-condition proof ("income > $50k") is a good fit for a ZK circuit.
Loan underwriting isn't a single condition — it's live arithmetic across
several private numbers *at once*: debt against income, savings against a
minimum buffer, credit score against tiered thresholds, and a loan cap that's
a function of all three. That composition has to be recomputed per
application. FHE is the only primitive that lets a public smart contract
execute that arithmetic directly on encrypted values and emit only the
final decision. See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for the
full technical breakdown.

## Tech stack

| Layer | Technology |
|---|---|
| Confidential compute | Zama FHEVM (`@fhevm/solidity`, `@fhevm/hardhat-plugin`) |
| Smart contracts | Solidity 0.8.24, Hardhat, hardhat-deploy |
| Client-side encryption | `@zama-fhe/relayer-sdk` |
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS, Framer Motion |
| Wallet | MetaMask via `ethers.js` v6 |

## Monorepo structure

```
cipherlend/
├── contracts/                 CipherLend.sol — the confidential lending contract
├── deploy/                    hardhat-deploy scripts
├── tasks/                     Hardhat CLI tasks (status checks, lender auth)
├── test/                      Mocha/Chai tests against the FHEVM mock coprocessor
├── hardhat.config.ts
├── frontend/
│   ├── app/                   Next.js App Router pages (landing + dashboard)
│   ├── components/
│   │   ├── landing/           Hero, WhyFHE, FeatureCards, FAQ, CTA, Navbar
│   │   ├── dashboard/         LoanForm, DecisionCard, StepIndicator
│   │   └── wallet/            WalletConnectButton
│   ├── hooks/useWallet.ts     MetaMask connection state machine
│   ├── lib/fhevm.ts           Client-side encryption / user-decryption
│   ├── lib/contract.ts        ABI + ethers contract helper
│   └── styles/globals.css     Design tokens & component classes
└── docs/                      Architecture, deployment, testing, pitch materials
```

## Quickstart

### 1. Contracts

```bash
cd cipherlend
npm install
cp .env.example .env        # fill in PRIVATE_KEY or MNEMONIC, SEPOLIA_RPC_URL
npm run compile
npm test                    # runs against the FHEVM mock coprocessor
npm run deploy:sepolia
```

Note the deployed address printed by `deploy:sepolia` (also saved under
`deployments/sepolia/CipherLend.json`).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # set NEXT_PUBLIC_CIPHERLEND_ADDRESS from step 1
npm run dev
```

Visit `http://localhost:3000`, connect MetaMask on Sepolia, and try the
dashboard flow end to end.

Full step-by-step instructions: [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).
Testing guide: [`docs/TESTING.md`](./docs/TESTING.md).

## How a decision is computed (in plain English)

1. You type salary, other income, debt, savings and a credit-score estimate
   into the dashboard.
2. The Zama Relayer SDK encrypts each value locally and produces a ZK proof
   binding the ciphertexts to your wallet and the contract address.
3. `submitProfile()` verifies the proof and stores the ciphertexts —
   readable only by you and the contract itself.
4. `computeEligibility()` runs entirely on encrypted values:
   - `debt × 100 ≤ (salary + income) × 40` → debt-to-income check
   - `savings ≥ minimum buffer` → savings check
   - `creditScore ≥ minimum floor` → credit check
   - nested `FHE.select` calls assign a risk tier, an interest tier, and a
     loan cap sized as a multiple of income — all without ever branching
     on plaintext.
5. You (and any lender you explicitly authorize via `authorizeLender()`)
   can decrypt just those four output values with a wallet signature.

## Deliverables in this repo

- ✅ Landing page (hero, why-FHE, feature cards, FAQ, CTA)
- ✅ Dashboard with live client-side encryption preview
- ✅ `CipherLend.sol` — full confidential eligibility contract
- ✅ Hardhat deployment scripts + CLI tasks
- ✅ Test suite against the FHEVM mock coprocessor
- ✅ [Architecture doc](./docs/ARCHITECTURE.md) with diagram
- ✅ [Deployment guide](./docs/DEPLOYMENT.md)
- ✅ [Testing guide](./docs/TESTING.md)
- ✅ [Video demo script](./docs/VIDEO_SCRIPT.md)
- ✅ [Pitch deck outline](./docs/PITCH_DECK.md)
- ✅ [X thread draft](./docs/X_THREAD.md)
- 🟡 Screenshots — see [`docs/SCREENSHOTS.md`](./docs/SCREENSHOTS.md) (capture after `npm run dev`; not pre-rendered in this repo)


## Limitations & Future Work

**FHE guarantees confidentiality and correctness of computation — it does
not guarantee the truthfulness of inputs.** This is worth stating plainly:
if a borrower types a fabricated salary or credit score, CipherLend will
faithfully compute an "eligible" decision on that lie. Encryption hides
the number from observers; it doesn't verify the number is real. Anyone
evaluating this project should understand that distinction clearly.

### The gap, and how to close it

1. **Self-attested data → attestor-signed data.** Right now, the borrower
   both provides and encrypts their own numbers. A production version
   should accept ciphertexts only from a whitelisted set of trusted
   attestors — payroll providers, bank-statement aggregators, credit
   bureaus — each cryptographically signing that the number they
   encrypted came from a verified source. Trust shifts from "the
   borrower's word" to "the attestor's reputation," while the number
   itself stays exactly as private as it is today.

2. **Eligibility → collateralized disbursement.** CipherLend currently
   stops at a decision, not a disbursed loan. Pairing the eligibility
   check with actual on-chain collateral means a false input can't be
   used to extract more value than the collateral backs — capping the
   damage a lie can do, even before attestation exists.

3. **No consequence today for gaming the system.** Any address can call
   `submitProfile()` with any values, any number of times. A production
   deployment should add a refundable bond forfeited on provable
   dishonesty, and/or tie submissions to a persistent identity or
   reputation system so a rejected or fraudulent application has lasting
   cost — rather than the trivial workaround of submitting again from a
   fresh wallet.

4. **Cross-checking against on-chain truth.** Where possible, inputs like
   "savings" could be checked against a borrower's actual encrypted
   balance in a confidential token contract instead of a typed-in
   number — turning a self-reported field into a provably accurate one,
   without sacrificing privacy.

None of this is implemented in the current Builder Track submission —
building oracle attestation and collateral management is its own
significant project. It's documented here because a system that's
honest about what FHE does and doesn't solve is a stronger foundation
than one that overstates its own guarantees.

## License

MIT
