import { expect } from "chai";
import { ethers, fhevm } from "hardhat";
import { FhevmType } from "@fhevm/hardhat-plugin";
import type { CipherLend } from "../typechain-types";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

/**
 * These tests run against the FHEVM Hardhat mock coprocessor (enabled by
 * the `@fhevm/hardhat-plugin`), which lets us encrypt inputs, submit them
 * on-chain, run the confidential computation, and then decrypt the
 * RESULT handles locally to assert correctness — all without needing the
 * live Sepolia Gateway/KMS. This mirrors exactly how the real relayer flow
 * works, just without network latency.
 */
describe("CipherLend", function () {
  let cipherLend: CipherLend;
  let deployer: HardhatEthersSigner;
  let borrowerGood: HardhatEthersSigner;
  let borrowerBad: HardhatEthersSigner;
  let lender: HardhatEthersSigner;
  let cipherLendAddress: string;

  beforeEach(async () => {
    // The FHEVM mock coprocessor must be initialized before each test run
    // that touches encrypted types.
    if (!fhevm.isMock) {
      throw new Error("This suite must run against the FHEVM mock coprocessor (`npx hardhat test`).");
    }

    [deployer, borrowerGood, borrowerBad, lender] = await ethers.getSigners();

    const Factory = await ethers.getContractFactory("CipherLend");
    cipherLend = (await Factory.connect(deployer).deploy()) as unknown as CipherLend;
    await cipherLend.waitForDeployment();
    cipherLendAddress = await cipherLend.getAddress();
  });

  /**
   * Monetary fields are encoded as 6-decimal fixed point (matching the
   * frontend's `encryptLoanProfile` in lib/fhevm.ts, and the contract's
   * MIN_SAVINGS constant which is expressed as `500 * 1e6`). Pass plain
   * dollar amounts here; they're scaled internally. creditScore is NOT
   * a currency value and is passed through unscaled.
   */
  const SCALE = 1_000_000;

  async function submitProfile(
    signer: HardhatEthersSigner,
    salary: number,
    income: number,
    debt: number,
    savings: number,
    creditScore: number
  ) {
    const address = await signer.getAddress();
    const input = fhevm.createEncryptedInput(cipherLendAddress, address);
    input
      .add64(salary * SCALE)
      .add64(income * SCALE)
      .add64(debt * SCALE)
      .add64(savings * SCALE)
      .add32(creditScore);
    const encrypted = await input.encrypt();

    const tx = await cipherLend
      .connect(signer)
      .submitProfile(
        encrypted.handles[0],
        encrypted.handles[1],
        encrypted.handles[2],
        encrypted.handles[3],
        encrypted.handles[4],
        encrypted.inputProof
      );
    await tx.wait();
  }

  it("computes ELIGIBLE for a borrower with healthy DTI, savings and credit", async () => {
    const address = await borrowerGood.getAddress();
    // salary 6000, other income 500 -> total 6500/mo
    // debt 1500 -> DTI ≈ 23% (< 40% threshold; not below the 20% "good standing" cut-off)
    // savings 8000 (> 500 min), credit score 710 (> 580 min)
    await submitProfile(borrowerGood, 6000, 500, 1500, 8000, 710);

    await (await cipherLend.connect(borrowerGood).computeEligibility()).wait();

    const [eligibleHandle, maxLoanHandle, riskHandle] = await cipherLend.getDecisionHandles(address);

    const eligible = await fhevm.userDecryptEbool(eligibleHandle, cipherLendAddress, borrowerGood);
    const maxLoan = await fhevm.userDecryptEuint(FhevmType.euint64, maxLoanHandle, cipherLendAddress, borrowerGood);
    const risk = await fhevm.userDecryptEuint(FhevmType.euint32, riskHandle, cipherLendAddress, borrowerGood);

    expect(eligible).to.equal(true);
    expect(maxLoan).to.be.greaterThan(0n);
    // credit 710 >= 650 threshold and DTI 23% > 20% "good standing" cut-off -> RISK_MEDIUM (1)
    expect(risk).to.equal(1n);
  });

  it("computes NOT ELIGIBLE for a borrower with excessive debt-to-income", async () => {
    const address = await borrowerBad.getAddress();
    // total income 3000, debt 2000 -> DTI ≈ 66% (> 40% threshold) -> ineligible
    await submitProfile(borrowerBad, 2500, 500, 2000, 1000, 640);

    await (await cipherLend.connect(borrowerBad).computeEligibility()).wait();

    const [eligibleHandle, maxLoanHandle, riskHandle] = await cipherLend.getDecisionHandles(address);
    const eligible = await fhevm.userDecryptEbool(eligibleHandle, cipherLendAddress, borrowerBad);
    const maxLoan = await fhevm.userDecryptEuint(FhevmType.euint64, maxLoanHandle, cipherLendAddress, borrowerBad);
    const risk = await fhevm.userDecryptEuint(FhevmType.euint32, riskHandle, cipherLendAddress, borrowerBad);

    expect(eligible).to.equal(false);
    expect(maxLoan).to.equal(0n);
    expect(risk).to.equal(3n); // RISK_INELIGIBLE
  });

  it("never reveals plaintext inputs to a party without ACL permission", async () => {
    await submitProfile(borrowerGood, 6000, 500, 1500, 8000, 710);
    await (await cipherLend.connect(borrowerGood).computeEligibility()).wait();

    const [salaryHandle] = await cipherLend.getMyProfileHandles(await borrowerGood.getAddress());

    // The lender has NOT been authorized yet, and even if authorized, is
    // never granted ACL access to raw profile ciphertexts (only decision
    // outputs) — attempting to decrypt as the lender must fail.
    await expect(
      fhevm.userDecryptEuint(FhevmType.euint64, salaryHandle, cipherLendAddress, lender)
    ).to.be.rejected;
  });

  it("allows a lender to see only the decision after explicit authorization", async () => {
    const address = await borrowerGood.getAddress();
    const lenderAddress = await lender.getAddress();

    await submitProfile(borrowerGood, 6000, 500, 1500, 8000, 710);
    await (await cipherLend.connect(borrowerGood).computeEligibility()).wait();

    await expect(cipherLend.connect(borrowerGood).authorizeLender(lenderAddress))
      .to.emit(cipherLend, "LenderAuthorized")
      .withArgs(address, lenderAddress);

    const [eligibleHandle] = await cipherLend.getDecisionHandles(address);
    const eligibleAsLender = await fhevm.userDecryptEbool(eligibleHandle, cipherLendAddress, lender);
    expect(eligibleAsLender).to.equal(true);
  });
});