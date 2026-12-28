import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Contract, JsonRpcProvider } from "ethers";
import { env } from "../config/env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const abiPath = path.resolve(__dirname, "../contracts/ProofWork.json");
const addressPath = path.resolve(__dirname, "../contracts/contractAddress.json");

let cachedProvider = null;

function readJsonIfExists(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

export function getContractConfig() {
  const abiFile = readJsonIfExists(abiPath);
  const addrFile = readJsonIfExists(addressPath);

  const address = env.contractAddress || addrFile?.address || "";
  const abi = abiFile?.abi || null;
  const rpcUrl = env.rpcUrl || addrFile?.rpcUrl || "http://127.0.0.1:8545";
  const chainId = addrFile?.chainId || 31337;

  return { address, abi, rpcUrl, chainId };
}

export function getProvider() {
  const { rpcUrl } = getContractConfig();
  if (!cachedProvider) {
    cachedProvider = new JsonRpcProvider(rpcUrl, undefined, { staticNetwork: false });
  }
  return cachedProvider;
}

export function getReadOnlyContract() {
  const { address, abi } = getContractConfig();
  if (!address || !abi) {
    throw new Error(
      "Smart contract is not deployed or ABI is missing. Run `npm run deploy:local` first."
    );
  }
  return new Contract(address, abi, getProvider());
}

export async function getBlockchainStatus() {
  const config = getContractConfig();
  if (!config.address || !config.abi) {
    return {
      configured: false,
      connected: false,
      rpcUrl: config.rpcUrl,
      contractAddress: null,
      chainId: config.chainId,
      blockNumber: null,
      message: "Contract not deployed yet. Run scripts/deploy.js.",
    };
  }

  try {
    const provider = getProvider();
    const [network, blockNumber, code] = await Promise.all([
      provider.getNetwork(),
      provider.getBlockNumber(),
      provider.getCode(config.address),
    ]);

    const contractExists = Boolean(code && code !== "0x");
    return {
      configured: true,
      connected: contractExists,
      rpcUrl: config.rpcUrl,
      contractAddress: config.address,
      chainId: Number(network.chainId),
      blockNumber,
      contractDeployed: contractExists,
      message: contractExists
        ? "Connected to ProofWork smart contract."
        : "RPC reachable, but no contract found at configured address.",
    };
  } catch (error) {
    return {
      configured: true,
      connected: false,
      rpcUrl: config.rpcUrl,
      contractAddress: config.address,
      chainId: config.chainId,
      blockNumber: null,
      contractDeployed: false,
      message: `Cannot reach blockchain RPC: ${error.message}`,
    };
  }
}

export async function fetchOnChainContribution(contributionId) {
  const contract = getReadOnlyContract();
  const [id, projectId, contributor, contentHash, timestamp] =
    await contract.getContribution(contributionId);
  return {
    contributionId: id,
    projectId,
    contributor: contributor.toLowerCase(),
    contentHash,
    timestamp: Number(timestamp),
  };
}

export async function verifyOnChainContribution(contributionId, recalculatedHash) {
  const contract = getReadOnlyContract();
  const isMatch = await contract.verifyContribution(contributionId, recalculatedHash);
  return Boolean(isMatch);
}

export async function fetchTransactionDetails(txHash) {
  const provider = getProvider();
  const receipt = await provider.getTransactionReceipt(txHash);
  if (!receipt) {
    return null;
  }
  const block = await provider.getBlock(receipt.blockNumber);
  return {
    status: receipt.status, // 1 = success, 0 = reverted
    blockNumber: receipt.blockNumber,
    timestamp: block ? Number(block.timestamp) : null,
    to: receipt.to ? receipt.to.toLowerCase() : null,
    from: receipt.from ? receipt.from.toLowerCase() : null,
  };
}

export async function isOnChainProjectMember(projectId, walletAddress) {
  const contract = getReadOnlyContract();
  return Boolean(await contract.isProjectMember(projectId, walletAddress));
}

export async function checkOnChainProjectExists(projectId) {
  try {
    const contract = getReadOnlyContract();
    await contract.getProject(projectId);
    return true;
  } catch {
    return false;
  }
}
