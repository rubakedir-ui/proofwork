import { AbiCoder, getAddress, keccak256 } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();

export function normalizeText(value) {
  return String(value ?? "").trim().replace(/\r\n/g, "\n");
}

export function normalizeWallet(wallet) {
  return getAddress(String(wallet ?? "").trim().toLowerCase());
}

/**
 * Computes the canonical, deterministic, Solidity-compatible keccak256 hash
 * for a contribution payload.
 *
 * Protected fields:
 *  - contributionId
 *  - projectId
 *  - contributorWallet
 *  - title
 *  - description
 *  - category
 *  - evidenceUrl
 *
 * Changing ANY of these fields yields a completely different hash and causes
 * on-chain verification to fail.
 */
export function computeContributionHash(payload) {
  const normalized = {
    contributionId: normalizeText(payload.contributionId),
    projectId: normalizeText(payload.projectId),
    contributorWallet: normalizeWallet(payload.contributorWallet),
    title: normalizeText(payload.title),
    description: normalizeText(payload.description),
    category: normalizeText(payload.category),
    evidenceUrl: normalizeText(payload.evidenceUrl),
  };

  return keccak256(
    abiCoder.encode(
      ["string", "string", "address", "string", "string", "string", "string"],
      [
        normalized.contributionId,
        normalized.projectId,
        normalized.contributorWallet,
        normalized.title,
        normalized.description,
        normalized.category,
        normalized.evidenceUrl,
      ]
    )
  );
}
