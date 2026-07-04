import { task } from "hardhat/config";

/**
 * Utility CLI tasks for interacting with a deployed CipherLend contract.
 * These intentionally only ever print ciphertext HANDLES (bytes32
 * pointers), never plaintext — decryption is a client-side operation
 * gated by the caller's wallet signature via the Relayer SDK.
 */
task("cipherlend:get-status", "Prints whether an address has submitted a profile / computed a decision")
  .addParam("address", "Borrower address to inspect")
  .addOptionalParam("contract", "CipherLend contract address (defaults to latest deployment)")
  .setAction(async (args, hre) => {
    const { deployments, ethers } = hre;
    const contractAddress = args.contract ?? (await deployments.get("CipherLend")).address;
    const cipherLend = await ethers.getContractAt("CipherLend", contractAddress);

    const submitted = await cipherLend.hasSubmittedProfile(args.address);
    const computed = await cipherLend.hasComputedDecision(args.address);

    console.log(`Borrower:          ${args.address}`);
    console.log(`Contract:          ${contractAddress}`);
    console.log(`Profile submitted: ${submitted}`);
    console.log(`Decision computed: ${computed}`);
    console.log(`\n(No plaintext values are printed — all financial data stays encrypted.)`);
  });

task("cipherlend:authorize-lender", "Authorize a lender to view a borrower's decision outputs")
  .addParam("lender", "Lender address to authorize")
  .addOptionalParam("contract", "CipherLend contract address (defaults to latest deployment)")
  .setAction(async (args, hre) => {
    const { deployments, ethers } = hre;
    const contractAddress = args.contract ?? (await deployments.get("CipherLend")).address;
    const [signer] = await ethers.getSigners();
    const cipherLend = await ethers.getContractAt("CipherLend", contractAddress, signer);

    const tx = await cipherLend.authorizeLender(args.lender);
    await tx.wait();
    console.log(`Authorized lender ${args.lender} for borrower ${signer.address}`);
  });
