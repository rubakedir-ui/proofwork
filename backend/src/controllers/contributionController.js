import crypto from "node:crypto";
import { Contribution, CONTRIBUTION_CATEGORIES } from "../models/Contribution.js";
import { Project } from "../models/Project.js";
import { computeContributionHash } from "../utils/hash.js";
import { isValidId, isValidUrl, normalizeLowerWallet } from "../utils/validation.js";
import {
  fetchOnChainContribution,
  fetchTransactionDetails,
  getContractConfig,
  verifyOnChainContribution,
} from "../services/blockchain.js";

export async function createContribution(req, res, next) {
  try {
    const {
      contributionId,
      projectId,
      title,
      description,
      category,
      evidenceUrl,
      taskReference,
      correctionOf,
    } = req.body;

    if (!projectId || !String(projectId).trim()) {
      return res.status(400).json({
        success: false,
        message: "Project selection is required.",
      });
    }

    const project = await Project.findOne({ projectId: String(projectId).trim() });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Selected project does not exist.",
      });
    }

    const contributorWallet = req.user.walletAddress;
    if (!project.members.includes(contributorWallet) && project.creatorWallet !== contributorWallet) {
      return res.status(403).json({
        success: false,
        message: "You are not an authorized member of this project.",
      });
    }

    if (!title || String(title).trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Contribution title must be at least 3 characters.",
      });
    }

    if (!description || String(description).trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Contribution description must be at least 10 characters.",
      });
    }

    if (!CONTRIBUTION_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Choose one of: ${CONTRIBUTION_CATEGORIES.join(", ")}`,
      });
    }

    if (!isValidUrl(evidenceUrl)) {
      return res.status(400).json({
        success: false,
        message: "Evidence URL must be a valid http:// or https:// URL.",
      });
    }

    if (correctionOf) {
      const original = await Contribution.findOne({ contributionId: String(correctionOf).trim() });
      if (!original) {
        return res.status(404).json({
          success: false,
          message: "Original contribution referenced by correctionOf was not found.",
        });
      }
    }

    const finalContributionId =
      contributionId && String(contributionId).trim()
        ? String(contributionId).trim()
        : `ctr-${crypto.randomBytes(4).toString("hex")}`;

    if (!isValidId(finalContributionId)) {
      return res.status(400).json({
        success: false,
        message: "Contribution ID may only contain letters, numbers, hyphens, and underscores (3-100 chars).",
      });
    }

    const duplicate = await Contribution.findOne({ contributionId: finalContributionId });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: `Contribution ID "${finalContributionId}" already exists. Duplicate submissions are not allowed.`,
      });
    }

    // ALWAYS recalculate the canonical hash on the backend — never trust a frontend-supplied hash
    const contentHash = computeContributionHash({
      contributionId: finalContributionId,
      projectId: project.projectId,
      contributorWallet,
      title,
      description,
      category,
      evidenceUrl: evidenceUrl || "",
    });

    const contribution = await Contribution.create({
      contributionId: finalContributionId,
      projectId: project.projectId,
      contributorWallet,
      title: String(title).trim(),
      description: String(description).trim(),
      category,
      evidenceUrl: String(evidenceUrl || "").trim(),
      taskReference: String(taskReference || "").trim(),
      correctionOf: correctionOf ? String(correctionOf).trim() : null,
      contentHash,
      transactionStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      contribution,
    });
  } catch (error) {
    return next(error);
  }
}

export async function confirmContributionTransaction(req, res, next) {
  try {
    const { transactionHash, failed } = req.body;
    const contribution = await Contribution.findOne({ contributionId: req.params.id });

    if (!contribution) {
      return res.status(404).json({
        success: false,
        message: "Contribution not found.",
      });
    }

    if (contribution.contributorWallet !== req.user.walletAddress) {
      return res.status(403).json({
        success: false,
        message: "Only the original contributor can confirm this contribution transaction.",
      });
    }

    // Never silently overwrite an already confirmed contribution
    if (contribution.transactionStatus === "confirmed") {
      return res.status(409).json({
        success: false,
        message: "This contribution is already confirmed on the blockchain and cannot be modified.",
      });
    }

    if (failed === true) {
      contribution.transactionStatus = "failed";
      await contribution.save();
      return res.status(200).json({
        success: true,
        contribution,
        message: "Transaction failure recorded.",
      });
    }

    if (!transactionHash || typeof transactionHash !== "string" || !/^0x[a-fA-F0-9]{64}$/.test(transactionHash)) {
      return res.status(400).json({
        success: false,
        message: "A valid 32-byte transaction hash is required.",
      });
    }

    // Verify directly against the blockchain RPC and smart contract!
    const txDetails = await fetchTransactionDetails(transactionHash);
    if (!txDetails) {
      return res.status(400).json({
        success: false,
        message: "Transaction receipt not found on the blockchain yet.",
      });
    }

    if (txDetails.status !== 1) {
      contribution.transactionHash = transactionHash;
      contribution.blockNumber = txDetails.blockNumber;
      contribution.transactionStatus = "failed";
      await contribution.save();
      return res.status(400).json({
        success: false,
        message: "The blockchain transaction reverted and was NOT verified.",
      });
    }

    const { address: contractAddress } = getContractConfig();
    if (contractAddress && txDetails.to && txDetails.to !== contractAddress.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: "Transaction was not sent to the configured ProofWork smart contract.",
      });
    }

    const onChain = await fetchOnChainContribution(contribution.contributionId);
    const expectedHash = computeContributionHash(contribution);

    if (onChain.contentHash.toLowerCase() !== expectedHash.toLowerCase()) {
      contribution.transactionHash = transactionHash;
      contribution.blockNumber = txDetails.blockNumber;
      contribution.transactionStatus = "failed";
      await contribution.save();
      return res.status(400).json({
        success: false,
        message: "On-chain hash does not match the recorded contribution metadata.",
      });
    }

    contribution.contentHash = expectedHash;
    contribution.transactionHash = transactionHash;
    contribution.blockNumber = txDetails.blockNumber;
    contribution.blockchainTimestamp = onChain.timestamp
      ? new Date(onChain.timestamp * 1000)
      : txDetails.timestamp
        ? new Date(txDetails.timestamp * 1000)
        : new Date();
    contribution.transactionStatus = "confirmed";
    await contribution.save();

    return res.status(200).json({
      success: true,
      contribution,
      message: "Contribution confirmed and permanently anchored on the blockchain.",
    });
  } catch (error) {
    return next(error);
  }
}

export async function listContributions(req, res, next) {
  try {
    const { projectId, contributor, status, category, search } = req.query;
    const filter = {};

    if (projectId) filter.projectId = String(projectId).trim();
    if (contributor) filter.contributorWallet = normalizeLowerWallet(contributor);
    if (status && ["pending", "confirmed", "failed"].includes(status)) {
      filter.transactionStatus = status;
    }
    if (category && CONTRIBUTION_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: regex }, { description: regex }, { contributionId: regex }];
    }

    const contributions = await Contribution.find(filter).sort({ createdAt: -1 }).lean();

    // Attach project titles for convenience
    const projectIds = [...new Set(contributions.map((c) => c.projectId))];
    const projects = await Project.find({ projectId: { $in: projectIds } })
      .select("projectId title")
      .lean();
    const projectTitleMap = new Map(projects.map((p) => [p.projectId, p.title]));

    const enriched = contributions.map((c) => ({
      ...c,
      projectTitle: projectTitleMap.get(c.projectId) || c.projectId,
    }));

    return res.status(200).json({
      success: true,
      contributions: enriched,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getContributionById(req, res, next) {
  try {
    const contribution = await Contribution.findOne({ contributionId: req.params.id }).lean();
    if (!contribution) {
      return res.status(404).json({
        success: false,
        message: "Contribution not found.",
      });
    }

    const [project, corrections] = await Promise.all([
      Project.findOne({ projectId: contribution.projectId })
        .select("projectId title creatorWallet members status")
        .lean(),
      Contribution.find({ correctionOf: contribution.contributionId })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      contribution: {
        ...contribution,
        projectTitle: project?.title || contribution.projectId,
      },
      project,
      corrections,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUBLIC VERIFICATION ENDPOINT
 * 1. Retrieves contribution metadata from MongoDB.
 * 2. Recalculates its canonical keccak256 hash.
 * 3. Fetches the original hash from the smart contract on the blockchain.
 * 4. Calls contract.verifyContribution(contributionId, recalculatedHash).
 * 5. Returns the real cryptographic comparison result.
 */
export async function verifyContribution(req, res, next) {
  try {
    const contributionId = String(req.params.id || "").trim();
    if (!contributionId) {
      return res.status(400).json({
        success: false,
        message: "Contribution ID is required.",
      });
    }

    const contribution = await Contribution.findOne({ contributionId }).lean();
    if (!contribution) {
      return res.status(404).json({
        success: false,
        verified: false,
        status: "NOT_FOUND",
        message: `No contribution record found in database for ID "${contributionId}".`,
      });
    }

    const project = await Project.findOne({ projectId: contribution.projectId })
      .select("title")
      .lean();

    // Recalculate hash from current off-chain MongoDB data
    const recalculatedHash = computeContributionHash({
      contributionId: contribution.contributionId,
      projectId: contribution.projectId,
      contributorWallet: contribution.contributorWallet,
      title: contribution.title,
      description: contribution.description,
      category: contribution.category,
      evidenceUrl: contribution.evidenceUrl,
    });

    // Fetch original proof directly from the blockchain smart contract
    let onChain;
    try {
      onChain = await fetchOnChainContribution(contributionId);
    } catch (err) {
      const msg = err?.message || "";
      const isNotFound = msg.includes("ContributionNotFound") || msg.includes("revert");
      return res.status(isNotFound ? 200 : 503).json({
        success: true,
        verified: false,
        status: isNotFound ? "NOT_ON_CHAIN" : "BLOCKCHAIN_UNREACHABLE",
        message: isNotFound
          ? "VERIFICATION FAILED — No blockchain proof exists for this contribution ID."
          : `Unable to reach the blockchain network to verify this contribution: ${msg}`,
        contributionId: contribution.contributionId,
        projectId: contribution.projectId,
        projectTitle: project?.title || contribution.projectId,
        contributorWallet: contribution.contributorWallet,
        title: contribution.title,
        description: contribution.description,
        category: contribution.category,
        evidenceUrl: contribution.evidenceUrl,
        storedDbHash: contribution.contentHash,
        recalculatedHash,
        onChainHash: null,
        transactionHash: contribution.transactionHash,
        blockNumber: contribution.blockNumber,
        blockchainTimestamp: contribution.blockchainTimestamp,
        checkedAt: new Date().toISOString(),
      });
    }

    // Ask the smart contract itself to verify the recalculated hash
    const verified = await verifyOnChainContribution(contributionId, recalculatedHash);

    return res.status(200).json({
      success: true,
      verified,
      status: verified ? "VERIFIED" : "MISMATCH",
      message: verified
        ? "VERIFIED — This contribution matches its original blockchain record."
        : "VERIFICATION FAILED — The contribution data does not match its original blockchain record.",
      contributionId: contribution.contributionId,
      projectId: contribution.projectId,
      projectTitle: project?.title || contribution.projectId,
      contributorWallet: contribution.contributorWallet,
      onChainContributor: onChain.contributor,
      onChainProjectId: onChain.projectId,
      title: contribution.title,
      description: contribution.description,
      category: contribution.category,
      evidenceUrl: contribution.evidenceUrl,
      storedDbHash: contribution.contentHash,
      recalculatedHash,
      onChainHash: onChain.contentHash,
      transactionHash: contribution.transactionHash,
      blockNumber: contribution.blockNumber,
      blockchainTimestamp: onChain.timestamp
        ? new Date(onChain.timestamp * 1000).toISOString()
        : contribution.blockchainTimestamp,
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    return next(error);
  }
}
