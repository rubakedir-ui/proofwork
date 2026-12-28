import { network } from "hardhat";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

async function main() {
  const { ethers, networkName } = await network.create();
  const [deployer] = await ethers.getSigners();
  const provider = ethers.provider;
  const networkInfo = await provider.getNetwork();

  console.log("Deploying ProofWork contract...");
  console.log(`Network: ${networkName} (Chain ID: ${networkInfo.chainId.toString()})`);
  console.log(`Deployer account: ${deployer.address}`);

  const balance = await provider.getBalance(deployer.address);
  console.log(`Deployer balance: ${ethers.formatEther(balance)} ETH`);

  const ProofWork = await ethers.getContractFactory("ProofWork");
  const proofWork = await ProofWork.deploy();
  await proofWork.waitForDeployment();

  const contractAddress = await proofWork.getAddress();
  const deploymentTx = proofWork.deploymentTransaction();

  console.log(`ProofWork deployed successfully to: ${contractAddress}`);
  if (deploymentTx) {
    console.log(`Deployment TX hash: ${deploymentTx.hash}`);
  }

  // Export ABI and deployed address to both frontend and backend
  const artifactPath = path.join(
    rootDir,
    "artifacts",
    "contracts",
    "ProofWork.sol",
    "ProofWork.json"
  );
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const deploymentMeta = {
    address: contractAddress,
    chainId: Number(networkInfo.chainId),
    network: networkName,
    rpcUrl: process.env.RPC_URL || "http://127.0.0.1:8545",
    deployedAt: new Date().toISOString(),
    deploymentTxHash: deploymentTx ? deploymentTx.hash : null,
  };

  const frontendContractsDir = path.join(rootDir, "frontend", "src", "contracts");
  const backendContractsDir = path.join(rootDir, "backend", "src", "contracts");

  fs.mkdirSync(frontendContractsDir, { recursive: true });
  fs.mkdirSync(backendContractsDir, { recursive: true });

  const abiPayload = JSON.stringify({ abi: artifact.abi }, null, 2);
  const metaPayload = JSON.stringify(deploymentMeta, null, 2);

  fs.writeFileSync(path.join(frontendContractsDir, "ProofWork.json"), abiPayload);
  fs.writeFileSync(path.join(frontendContractsDir, "contractAddress.json"), metaPayload);

  fs.writeFileSync(path.join(backendContractsDir, "ProofWork.json"), abiPayload);
  fs.writeFileSync(path.join(backendContractsDir, "contractAddress.json"), metaPayload);

  // Also update backend/.env CONTRACT_ADDRESS if backend/.env exists
  updateEnvContractAddress(path.join(rootDir, ".env"), contractAddress);
  updateEnvContractAddress(path.join(rootDir, "backend", ".env"), contractAddress);

  console.log("ABI and contract address synced to frontend and backend.");
}

function updateEnvContractAddress(envPath, contractAddress) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  const regex = /^CONTRACT_ADDRESS=.*$/m;
  const updated = regex.test(content)
    ? content.replace(regex, `CONTRACT_ADDRESS=${contractAddress}`)
    : `${content.trimEnd()}\nCONTRACT_ADDRESS=${contractAddress}\n`;
  fs.writeFileSync(envPath, updated);
  console.log(`Updated CONTRACT_ADDRESS in ${path.relative(rootDir, envPath)}`);
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
