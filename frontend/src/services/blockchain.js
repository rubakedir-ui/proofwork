import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import contractArtifact from "../contracts/ProofWork.json";
import contractMeta from "../contracts/contractAddress.json";

export const EXPECTED_CHAIN_ID = Number(
  import.meta.env.VITE_EXPECTED_CHAIN_ID || contractMeta.chainId || 31337
);
export const EXPECTED_CHAIN_HEX = `0x${EXPECTED_CHAIN_ID.toString(16)}`;
export const RPC_URL = import.meta.env.VITE_RPC_URL || contractMeta.rpcUrl || "http://127.0.0.1:8545";

export function getContractInfo() {
  return {
    address: contractMeta.address || "",
    abi: contractArtifact.abi || [],
    chainId: EXPECTED_CHAIN_ID,
    rpcUrl: RPC_URL,
    isDeployed: Boolean(contractMeta.address && contractArtifact.abi?.length > 0),
  };
}

export function parseContractError(error) {
  if (!error) return "Transaction failed.";
  if (error.code === "ACTION_REJECTED" || error.code === 4001) {
    return "Transaction was rejected in MetaMask.";
  }
  const msg = error.reason || error.shortMessage || error.message || "";
  if (msg.includes("ProjectAlreadyExists")) return "This project ID already exists on-chain.";
  if (msg.includes("ProjectNotFound")) return "This project is not registered on the smart contract yet.";
  if (msg.includes("NotProjectCreator")) return "Only the project creator wallet can perform this action.";
  if (msg.includes("NotProjectMember")) return "Your wallet is not an authorized member of this project on-chain.";
  if (msg.includes("MemberAlreadyExists")) return "This wallet is already registered as a project member on-chain.";
  if (msg.includes("ContributionAlreadyExists")) return "A contribution with this ID already exists on-chain.";
  if (msg.includes("ContributionNotFound")) return "Contribution ID not found on the smart contract.";
  if (msg.includes("InvalidAddress")) return "Invalid Ethereum wallet address.";
  if (msg.includes("Internal JSON-RPC error")) {
    return "Blockchain RPC error. Make sure the local Hardhat node is running and your wallet is on the Hardhat network.";
  }
  return msg || "Smart contract interaction failed.";
}

export async function getSignerContract() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed. Please install the MetaMask browser extension.");
  }
  const { address, abi, isDeployed } = getContractInfo();
  if (!isDeployed) {
    throw new Error("ProofWork contract is not deployed yet. Run `npm run deploy:local`.");
  }

  const provider = new BrowserProvider(window.ethereum);
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== EXPECTED_CHAIN_ID) {
    throw new Error(
      `Wrong network detected (Chain ID ${network.chainId}). Please switch MetaMask to Hardhat Local (Chain ID ${EXPECTED_CHAIN_ID}).`
    );
  }

  const signer = await provider.getSigner();
  return new Contract(address, abi, signer);
}

export function getReadOnlyContract() {
  const { address, abi, rpcUrl, isDeployed } = getContractInfo();
  if (!isDeployed) {
    throw new Error("ProofWork contract is not deployed yet.");
  }
  const provider = new JsonRpcProvider(rpcUrl);
  return new Contract(address, abi, provider);
}

export async function switchToHardhatNetwork() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed.");
  }
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: EXPECTED_CHAIN_HEX }],
    });
  } catch (switchError) {
    // Chain not added to MetaMask yet
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: EXPECTED_CHAIN_HEX,
            chainName: "Hardhat Local (ProofWork)",
            rpcUrls: [RPC_URL],
            nativeCurrency: {
              name: "Ether",
              symbol: "ETH",
              decimals: 18,
            },
          },
        ],
      });
    } else {
      throw switchError;
    }
  }
}

export async function createProjectOnChain(projectId) {
  const contract = await getSignerContract();
  const tx = await contract.createProject(projectId);
  const receipt = await tx.wait();
  return {
    transactionHash: receipt.hash,
    blockNumber: receipt.blockNumber,
  };
}

export async function addMemberOnChain(projectId, memberWallet) {
  const contract = await getSignerContract();
  const tx = await contract.addProjectMember(projectId, memberWallet);
  const receipt = await tx.wait();
  return {
    transactionHash: receipt.hash,
    blockNumber: receipt.blockNumber,
  };
}

export async function recordContributionOnChain(contributionId, projectId, contentHash) {
  const contract = await getSignerContract();
  const tx = await contract.recordContribution(contributionId, projectId, contentHash);
  const receipt = await tx.wait();
  if (receipt.status !== 1) {
    throw new Error("Transaction reverted on the blockchain.");
  }
  return {
    transactionHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    status: receipt.status,
  };
}
