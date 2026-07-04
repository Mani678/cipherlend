# Testing Guide

## Contract tests (FHEVM mock coprocessor)

The test suite in `test/CipherLend.test.ts` runs against the mock
coprocessor provided by `@fhevm/hardhat-plugin`, which emulates encrypted
types locally so tests run fast and don't depend on Sepolia's live
Gateway/KMS.

```bash
npm install
npm run compile
npm test
```

What's covered:

- **Eligible path** — a borrower with healthy DTI, sufficient savings and a
  good credit score is marked eligible, receives a non-zero loan cap, and is
  assigned the expected risk tier.
- **Ineligible path** — a borrower with excessive debt-to-income is marked
  ineligible with a zero loan cap.
- **Confidentiality** — an unauthorized address (e.g. a lender who hasn't
  been granted access) cannot decrypt a borrower's raw profile ciphertexts.
  This assertion is the whole point of the project — treat any regression
  here as a release blocker.
- **Selective disclosure** — after `authorizeLender()`, the lender can
  successfully decrypt the *decision* ciphertexts (and only those).

Run a single test file or grep by name:

```bash
npx hardhat test test/CipherLend.test.ts
npx hardhat test --grep "confidentiality"
```

Gas / coverage:

```bash
npm run coverage
REPORT_GAS=true npm test
```

## Testing against real Sepolia infrastructure

Once deployed (see `docs/DEPLOYMENT.md`), you can run the same assertions
against the live network — slower, but validates the real Gateway/Relayer
path end to end:

```bash
npm run test:sepolia
```

This requires a funded `PRIVATE_KEY`/`MNEMONIC` account in `.env` and will
consume real Sepolia ETH per transaction.

## Frontend testing checklist

There's no live financial data to fixture against, so frontend QA is a
manual flow checklist (automating this with Playwright + a MetaMask test
extension is a natural next step, not included in this deliverable):

- [ ] Landing page renders and all sections (`Hero`, `WhyFHE`,
      `FeatureCards`, `FAQ`, `CTA`) animate in on scroll.
- [ ] "Launch App" navigates to `/dashboard`.
- [ ] Wallet connect button cycles through `disconnected → connecting →
      connected` states correctly.
- [ ] Connecting on the wrong network shows the "Switch to Sepolia" state
      and successfully switches on click.
- [ ] Loan form rejects submission until all five fields are filled with
      non-negative numbers.
- [ ] Typing in a field updates its ciphertext preview string.
- [ ] Submitting triggers, in order: encrypt → `submitProfile` tx →
      `computeEligibility` tx → EIP-712 signature prompt → decision card.
- [ ] Decision card correctly reflects eligible vs. not-eligible styling
      and displays max loan / risk / interest tier.
- [ ] "Submit a new profile" resets the flow back to the form.
- [ ] Toasts appear for each async step and for any thrown error
      (e.g. rejected transaction, rejected signature).

## Type safety

```bash
cd frontend && npm run typecheck
cd .. && npx tsc --noEmit -p tsconfig.json
```
