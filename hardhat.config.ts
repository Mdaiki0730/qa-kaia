import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

export const env = dotenv.config().parsed;

const defaultKey = "0x00000000000000000000000000000000000000000000000000000000cafebabe";

const config: HardhatUserConfig = {
  solidity: {
    compilers: [
      {
        version: "0.8.31",
        settings: {
          optimizer: { enabled: true, runs: 200 },
          evmVersion: "osaka",
        },
      },
    ],
  },
  networks: {
    hardhat: {
      accounts: {
        accountsBalance: 1_000_000_000n.toString() + "0".repeat(18),
      },
    },
    homi: {
      url: "http://127.0.0.1:8551",
      accounts: [env?.["PRIVATE_KEY"] || defaultKey, env?.["PRIVATE_KEY2"] || defaultKey],
    },
  },
};

export default config;
