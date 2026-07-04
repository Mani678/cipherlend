# Deployment Guide

## Prerequisites

- Node.js 18+ and npm
- A Sepolia RPC endpoint (Alchemy, Infura, Blast API, or similar)
- A funded Sepolia deployer wallet ([sepoliafaucet.com](https://sepoliafaucet.com) or similar)
- MetaMask installed for frontend testing
- An Etherscan API key (v2, works across chains) if you want contract verification

## 1. Deploy the contract

```bash
cd cipherlend
npm install

cp .env.example .env
```

Edit `.env`:

```bash
PRIVATE_KEY=0xyour_deployer_private_key   # or leave blank and set MNEMONIC instead
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/your_api_key
ETHERSCAN_API_KEY=your_etherscan_v2_api_key
```

Compile and run the test suite against the FHEVM mock coprocessor first —
this catches logic errors without spending testnet ETH or waiting on the
Sepolia Gateway:

```bash
npm run compile
npm test
```

Deploy to Sepolia:

```bash
npm run deploy:sepolia
```

`hardhat-deploy` writes the deployed address to
`deployments/sepolia/CipherLend.json` and prints it to the console. Copy that
address — you'll need it for the frontend.

Optional: verify on Etherscan so reviewers can read the source directly:

```bash
npm run verify:sepolia -- --contract contracts/CipherLend.sol:CipherLend <deployed_address>
```

## 2. Configure and run the frontend

```bash
cd frontend
npm install

cp .env.example .env.local
```

Edit `.env.local`:

```bash
NEXT_PUBLIC_CIPHERLEND_ADDRESS=0xYourDeployedContractAddress
NEXT_PUBLIC_FHEVM_GATEWAY_URL=https://gateway.sepolia.zama.ai
NEXT_PUBLIC_FHEVM_RELAYER_URL=https://relayer.testnet.zama.cloud
```

Run locally:

```bash
npm run dev
```

Build for production:

```bash
npm run build
npm run start
```

## 3. Deploying the frontend

Any static/edge-capable host works (Vercel is the simplest given this is a
Next.js App Router project):

```bash
# from frontend/
npx vercel deploy --prod
```

Set the same environment variables (`NEXT_PUBLIC_CIPHERLEND_ADDRESS`,
`NEXT_PUBLIC_FHEVM_GATEWAY_URL`, `NEXT_PUBLIC_FHEVM_RELAYER_URL`) in your
hosting provider's dashboard — they must be available at build time since
they're inlined as `NEXT_PUBLIC_*` values.

## 4. Post-deploy smoke test

1. Open the deployed frontend, connect MetaMask, switch to Sepolia.
2. Go to `/dashboard`, fill in the five financial fields, submit.
3. Confirm the `submitProfile` and `computeEligibility` transactions in
   MetaMask.
4. Sign the EIP-712 user-decryption request when prompted.
5. Confirm the decision card renders with eligibility, max loan, risk
   category, and interest tier.

You can cross-check on-chain state without ever seeing plaintext via the
included Hardhat task:

```bash
npx hardhat cipherlend:get-status --network sepolia --address 0xBorrowerAddress
```

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `submitProfile` reverts with a proof error | `NEXT_PUBLIC_CIPHERLEND_ADDRESS` doesn't match the address the ciphertext bundle was encrypted for — the ZK proof is bound to a specific (contract, user) pair. |
| `userDecrypt` hangs or errors | Wallet is not on Sepolia, or the Gateway/Relayer URLs are unreachable — check `NEXT_PUBLIC_FHEVM_GATEWAY_URL` / `NEXT_PUBLIC_FHEVM_RELAYER_URL`. |
| Frontend build fails on WASM | Ensure `next.config.js`'s `asyncWebAssembly` webpack experiment is intact; some hosts require Node 18+ for WASM support in the build step. |
