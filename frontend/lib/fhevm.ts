"use client";

/**
 * lib/fhevm.ts
 * ─────────────────────────────────────────────────────────────────────
 * Thin wrapper around @zama-fhe/relayer-sdk. This is the ONLY place in
 * the frontend that plaintext financial numbers exist in memory before
 * they're encrypted — they are converted to ciphertext here and never
 * sent anywhere else in plaintext form (not to our own backend, because
 * there isn't one; not to analytics; not to the RPC node).
 *
 * Flow:
 *   1. `getFhevmInstance()` boots the relayer SDK, which fetches the
 *      network's FHE public key so we can encrypt locally.
 *   2. `encryptLoanProfile()` builds one ciphertext bundle (5 values +
 *      1 shared ZK proof) sized for `CipherLend.submitProfile`.
 *   3. `decryptDecision()` performs a "user decryption": the connected
 *      wallet signs an EIP-712 message authorizing the relayer to
 *      decrypt specific ciphertext handles FOR THAT WALLET ONLY. The
 *      relayer/KMS returns plaintext that only this browser session
 *      ever sees.
 */

import { BrowserProvider, getAddress, isAddress, type TypedDataField } from "ethers";

export interface LoanProfileInput {
  monthlySalary: number;
  monthlyIncome: number;
  existingDebt: number;
  savings: number;
  creditScore: number;
}

export interface EncryptedLoanProfile {
  handles: [string, string, string, string, string]; // externalEuint64 x4, externalEuint32 x1
  inputProof: string;
}

export interface DecisionPlaintext {
  eligible: boolean;
  maxLoanAmount: bigint;
  riskCategory: number; // 0 low / 1 medium / 2 high / 3 ineligible
  interestTier: number; // 0 prime / 1 standard / 2 subprime
}

// The SDK is loaded dynamically because it ships WASM and must never be
// evaluated during Next.js server-side rendering.
let fhevmInstancePromise: Promise<any> | null = null;

const NETWORK = {
  chainId: 11155111, // Sepolia
  gatewayUrl: process.env.NEXT_PUBLIC_FHEVM_GATEWAY_URL || "https://gateway.sepolia.zama.ai",
  relayerUrl: process.env.NEXT_PUBLIC_FHEVM_RELAYER_URL || "https://relayer.testnet.zama.cloud",
};

export async function getFhevmInstance() {
  if (!fhevmInstancePromise) {
    fhevmInstancePromise = (async () => {
      const { initSDK, createInstance, SepoliaConfig } = await import("@zama-fhe/relayer-sdk/web");
      await initSDK(); // loads the WASM module once per session

      const instance = await createInstance({
        ...SepoliaConfig,
        network: (window as any).ethereum,
      });
      return instance;
    })();
  }
  return fhevmInstancePromise;
}

/**
 * Encrypts a borrower's five financial fields into a single ciphertext
 * bundle bound to (contractAddress, userAddress) — the ZK proof ensures
 * these ciphertexts can only be consumed by that exact contract call
 * from that exact wallet, preventing replay against a different app.
 */
export async function encryptLoanProfile(
  contractAddress: string,
  userAddress: string,
  profile: LoanProfileInput
): Promise<EncryptedLoanProfile> {
  if (!isAddress(contractAddress)) {
    throw new Error(`Invalid contract address: "${contractAddress}". Check NEXT_PUBLIC_CIPHERLEND_ADDRESS in .env.local.`);
  }
  if (!isAddress(userAddress)) {
    throw new Error(`Invalid wallet address: "${userAddress}". Try reconnecting your wallet.`);
  }
  const checksummedContract = getAddress(contractAddress);
  const checksummedUser = getAddress(userAddress);

  const instance = await getFhevmInstance();

  const buffer = instance.createEncryptedInput(checksummedContract, checksummedUser);
  buffer.add64(BigInt(Math.round(profile.monthlySalary * 1e6))); // scale to 6-decimal fixed point
  buffer.add64(BigInt(Math.round(profile.monthlyIncome * 1e6)));
  buffer.add64(BigInt(Math.round(profile.existingDebt * 1e6)));
  buffer.add64(BigInt(Math.round(profile.savings * 1e6)));
  buffer.add32(Math.round(profile.creditScore));

  const encrypted = await buffer.encrypt();

  return {
    handles: encrypted.handles as [string, string, string, string, string],
    inputProof: encrypted.inputProof,
  };
}

/**
 * Performs a "user decryption" of the four decision-output ciphertext
 * handles. Requires an EIP-712 signature from the connected wallet —
 * this is what proves to the KMS that THIS caller is allowed to see
 * the plaintext, enforcing the same ACL rules that live on-chain.
 */
export async function decryptDecision(
  provider: BrowserProvider,
  contractAddress: string,
  handles: { eligible: string; maxLoanAmount: string; riskCategory: string; interestTier: string }
): Promise<DecisionPlaintext> {
  const instance = await getFhevmInstance();
  const signer = await provider.getSigner();
  const userAddress = await signer.getAddress();

  const keypair = instance.generateKeypair();
  const handleContractPairs = [
    { handle: handles.eligible, contractAddress },
    { handle: handles.maxLoanAmount, contractAddress },
    { handle: handles.riskCategory, contractAddress },
    { handle: handles.interestTier, contractAddress },
  ];

  const startTimeStamp = Math.floor(Date.now() / 1000);
  const durationDays = 1;
  const eip712 = instance.createEIP712(keypair.publicKey, [contractAddress], startTimeStamp, durationDays);

  const signature = await signer.signTypedData(
    eip712.domain,
    Object.fromEntries(
      Object.entries(eip712.types as Record<string, TypedDataField[]>).filter(([key]) => key !== "EIP712Domain")
    ) as Record<string, TypedDataField[]>,
    eip712.message
  );

  const result = await instance.userDecrypt(
    handleContractPairs,
    keypair.privateKey,
    keypair.publicKey,
    signature.replace("0x", ""),
    [contractAddress],
    userAddress,
    startTimeStamp,
    durationDays
  );

  return {
    eligible: Boolean(result[handles.eligible]),
    maxLoanAmount: BigInt(result[handles.maxLoanAmount] ?? 0) / 1_000_000n, // undo 6-decimal scaling
    riskCategory: Number(result[handles.riskCategory] ?? 3),
    interestTier: Number(result[handles.interestTier] ?? 2),
  };
}

export const RISK_LABELS = ["Low Risk", "Medium Risk", "High Risk", "Ineligible"] as const;
export const TIER_LABELS = ["Prime", "Standard", "Subprime"] as const;
