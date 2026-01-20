import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

// Test cases from EIP-7939 specification
interface TestCase {
  name: string;
  input: string;
  expected: string;
}

const TEST_CASES: TestCase[] = [
  {
    name: "Zero input - should return 256",
    input: "0x0000000000000000000000000000000000000000000000000000000000000000",
    expected: "0x0000000000000000000000000000000000000000000000000000000000000100", // 256
  },
  {
    name: "MSB set (0x8000...0000) - should return 0",
    input: "0x8000000000000000000000000000000000000000000000000000000000000000",
    expected: "0x0000000000000000000000000000000000000000000000000000000000000000", // 0
  },
  {
    name: "All bits set (0xffff...ffff) - should return 0",
    input: "0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    expected: "0x0000000000000000000000000000000000000000000000000000000000000000", // 0
  },
  {
    name: "Second MSB set (0x4000...0000) - should return 1",
    input: "0x4000000000000000000000000000000000000000000000000000000000000000",
    expected: "0x0000000000000000000000000000000000000000000000000000000000000001", // 1
  },
  {
    name: "All bits except MSB set (0x7fff...ffff) - should return 1",
    input: "0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    expected: "0x0000000000000000000000000000000000000000000000000000000000000001", // 1
  },
  {
    name: "LSB set (0x0000...0001) - should return 255",
    input: "0x0000000000000000000000000000000000000000000000000000000000000001",
    expected: "0x00000000000000000000000000000000000000000000000000000000000000ff", // 255
  },
];

async function runTest(contract: any, testCase: TestCase): Promise<boolean> {
  try {
    const input = BigInt(testCase.input);
    const expected = BigInt(testCase.expected);

    console.log(`\n  Test: ${testCase.name}`);
    console.log(`    Input:  ${testCase.input}`);
    console.log(`    Expected: ${testCase.expected}`);

    const result = await contract.clz.staticCall(input);
    const resultBigInt = BigInt(result.toString());

    console.log(`    Result:  0x${resultBigInt.toString(16).padStart(64, "0")}`);

    if (resultBigInt === expected) {
      console.log(`    ✅ PASS`);
      return true;
    } else {
      console.log(`    ❌ FAIL - Expected ${expected}, got ${resultBigInt}`);
      return false;
    }
  } catch (error: any) {
    console.log(`    ❌ ERROR: ${error.message}`);
    if (error.data) {
      console.log(`    Error data: ${error.data}`);
    }
    if (error.reason) {
      console.log(`    Reason: ${error.reason}`);
    }
    if (error.error) {
      console.log(`    Error details: ${JSON.stringify(error.error, null, 2)}`);
    }
    return false;
  }
}

function getContractFromDeployment(): { address: string; abi: any[] } | null {
  const deploymentFile = path.join(__dirname, "../../../deployments/CLZ.json");
  if (fs.existsSync(deploymentFile)) {
    const content = fs.readFileSync(deploymentFile, "utf-8");
    return JSON.parse(content);
  }
  return null;
}

async function main() {
  console.log("\n=== CLZ Opcode Test Suite ===\n");

  // Get deployed CLZ contract (or deploy if not found)
  let clzContract;
  let deploymentInfo = getContractFromDeployment();
  
  if (deploymentInfo) {
    try {
      const CLZ = await ethers.getContractFactory("CLZ");
      clzContract = CLZ.attach(deploymentInfo.address);
      const address = await clzContract.getAddress();
      console.log(`Using existing CLZ contract at: ${address}\n`);
    } catch (error: any) {
      console.log(`Failed to connect to existing contract: ${error.message}`);
      console.log("Deploying new contract...\n");
      deploymentInfo = null;
    }
  }

  if (!deploymentInfo) {
    try {
      const [deployer] = await ethers.getSigners();
      const balance = await ethers.provider.getBalance(deployer.address);
      console.log(`Deployer: ${deployer.address}`);
      console.log(`Balance: ${ethers.formatEther(balance)} ETH\n`);
      
      const CLZ = await ethers.getContractFactory("CLZ");
      clzContract = await CLZ.deploy();
      await clzContract.waitForDeployment();
      const address = await clzContract.getAddress();
      console.log(`✅ CLZ contract deployed at: ${address}\n`);
    } catch (deployError: any) {
      console.error(`❌ Failed to deploy CLZ contract: ${deployError.message}`);
      if (deployError.message.includes("insufficient funds")) {
        console.error("Please ensure your account has sufficient funds on the network.");
      }
      process.exit(1);
    }
  }

  // Run all test cases
  console.log(`Running ${TEST_CASES.length} test cases...\n`);

  let passed = 0;
  let failed = 0;

  for (const testCase of TEST_CASES) {
    const result = await runTest(clzContract, testCase);
    if (result) {
      passed++;
    } else {
      failed++;
    }
  }

  // Print summary
  console.log("\n" + "=".repeat(50));
  console.log("Test Summary:");
  console.log(`  Total:  ${TEST_CASES.length}`);
  console.log(`  Passed: ${passed} ✅`);
  console.log(`  Failed: ${failed} ${failed > 0 ? "❌" : ""}`);
  console.log("=".repeat(50));

  if (failed > 0) {
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

