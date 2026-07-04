import { Contract, BrowserProvider } from "ethers";

// Minimal ABI — only the functions/events the frontend actually calls.
// Full ABI is generated into ../artifacts by Hardhat; copy it here (or
// import directly from the contracts workspace) after each contract change.
export const CIPHERLEND_ABI = [
  "function submitProfile(bytes32 encSalary, bytes32 encIncome, bytes32 encDebt, bytes32 encSavings, bytes32 encCreditScore, bytes calldata inputProof) external",
  "function computeEligibility() external",
  "function authorizeLender(address lender) external",
  "function revokeLender(address lender) external",
  "function getDecisionHandles(address borrower) external view returns (bytes32 eligible, bytes32 maxLoanAmount, bytes32 riskCategory, bytes32 interestTier, bool computed)",
  "function getMyProfileHandles(address borrower) external view returns (bytes32 salary, bytes32 income, bytes32 debt, bytes32 savings, bytes32 creditScore)",
  "function hasSubmittedProfile(address borrower) external view returns (bool)",
  "function hasComputedDecision(address borrower) external view returns (bool)",
  "function lenderAuthorized(address borrower, address lender) external view returns (bool)",
  "event ProfileSubmitted(address indexed borrower, uint256 timestamp)",
  "event EligibilityComputed(address indexed borrower, uint256 timestamp)",
  "event LenderAuthorized(address indexed borrower, address indexed lender)",
] as const;

export const CIPHERLEND_ADDRESS =
  process.env.NEXT_PUBLIC_CIPHERLEND_ADDRESS || "0x0000000000000000000000000000000000000000";

export function getCipherLendContract(provider: BrowserProvider, withSigner = false) {
  if (withSigner) {
    return provider.getSigner().then((signer) => new Contract(CIPHERLEND_ADDRESS, CIPHERLEND_ABI, signer));
  }
  return new Contract(CIPHERLEND_ADDRESS, CIPHERLEND_ABI, provider);
}

export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";
