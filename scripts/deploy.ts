import { ethers, network } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("─────────────────────────────────────────────");
  console.log(`Deploying CipherLend from ${deployer.address} on ${network.name} ...`);

  const CipherLendFactory = await ethers.getContractFactory("CipherLend");
  const cipherLend = await CipherLendFactory.deploy();
  await cipherLend.waitForDeployment();

  const address = await cipherLend.getAddress();
  console.log(`CipherLend deployed at: ${address}`);
  console.log("─────────────────────────────────────────────");

  const outDir = path.join(__dirname, "..", "deployments-info");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `${network.name}.json`);
  fs.writeFileSync(outFile, JSON.stringify({ address, network: network.name }, null, 2));
  console.log(`Address saved to ${path.relative(process.cwd(), outFile)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});