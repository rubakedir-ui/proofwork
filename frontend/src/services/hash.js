import { AbiCoder, getAddress, keccak256 } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();

export function normalizeText(value) {
  return String(value ?? "").trim().replace(/\r\n/g, "\n");
}

/**
 * Matches backend/src/utils/hash.js byte-for-byte.
 */
export function computeContributionHash(payload) {
  return keccak256(
    abiCoder.encode(
      ["string", "string", "address", "string", "string", "string", "string"],
      [
        normalizeText(payload.contributionId),
        normalizeText(payload.projectId),
        getAddress(String(payload.contributorWallet ?? "").trim().toLowerCase()),
        normalizeText(payload.title),
        normalizeText(payload.description),
        normalizeText(payload.category),
        normalizeText(payload.evidenceUrl),
      ]
    )
  );
}

export function shortenAddress(address, chars = 4) {
  if (!address || address.length < 10) return address || "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function shortenHash(hash, chars = 8) {
  if (!hash || hash.length < 20) return hash || "";
  return `${hash.slice(0, chars + 2)}...${hash.slice(-chars)}`;
}

export const CONTRIBUTION_CATEGORIES = [
  "Frontend Development",
  "Backend Development",
  "Smart Contracts",
  "UI/UX Design",
  "Database Architecture",
  "Testing & QA",
  "Documentation",
  "Research & Analysis",
  "DevOps & Deployment",
  "Project Management",
];
