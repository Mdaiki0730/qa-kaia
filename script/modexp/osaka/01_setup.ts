import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  console.log("\n=== MODEXP Precompile Test Setup ===\n");

  const [deployer] = await ethers.getSigners();
  console.log(`Deployer address: ${deployer.address}`);

  // Deploy MODEXP test contract
  console.log("\n1. Deploying MODEXP test contract...");
  const MODEXP = await ethers.getContractFactory("MODEXP");
  const modexpContract = await MODEXP.deploy();
  await modexpContract.waitForDeployment();
  const modexpAddress = await modexpContract.getAddress();

  console.log(`✅ MODEXP contract deployed at: ${modexpAddress}`);

  // Save deployment info to a JSON file
  const deploymentsDir = path.join(__dirname, "../../../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  // Get ABI from the contract factory
  const abi = MODEXP.interface.fragments.map((fragment) => JSON.parse(fragment.format("json")));

  const deploymentInfo = {
    address: modexpAddress,
    abi: abi,
  };

  const deploymentFile = path.join(deploymentsDir, "MODEXP.json");
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`✅ Deployment info saved to: ${deploymentFile}`);

  console.log("\n✅ Setup complete!");
  console.log(`MODEXP contract address: ${modexpAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

