import crypto from "node:crypto";
import { Project } from "../models/Project.js";
import { Contribution } from "../models/Contribution.js";
import { isValidId, isValidWallet, normalizeLowerWallet } from "../utils/validation.js";
import { checkOnChainProjectExists, fetchTransactionDetails } from "../services/blockchain.js";

export async function createProject(req, res, next) {
  try {
    const { projectId, title, description, deadline, status, onChainTxHash } = req.body;

    if (!title || String(title).trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Project title must be at least 3 characters.",
      });
    }
    if (!description || String(description).trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Project description must be at least 10 characters.",
      });
    }

    const finalProjectId =
      projectId && String(projectId).trim()
        ? String(projectId).trim()
        : `proj-${crypto.randomBytes(4).toString("hex")}`;

    if (!isValidId(finalProjectId)) {
      return res.status(400).json({
        success: false,
        message: "Project ID may only contain letters, numbers, hyphens, and underscores (3-100 chars).",
      });
    }

    const existing = await Project.findOne({ projectId: finalProjectId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Project with ID "${finalProjectId}" already exists.`,
      });
    }

    let onChainRegistered = false;
    if (onChainTxHash) {
      try {
        const txDetails = await fetchTransactionDetails(onChainTxHash);
        if (txDetails && txDetails.status === 1) {
          onChainRegistered = await checkOnChainProjectExists(finalProjectId);
        }
      } catch {
        onChainRegistered = false;
      }
    }

    const creatorWallet = req.user.walletAddress;

    const project = await Project.create({
      projectId: finalProjectId,
      title: String(title).trim(),
      description: String(description).trim(),
      creatorWallet,
      members: [creatorWallet],
      deadline: deadline ? new Date(deadline) : null,
      status: ["Active", "Completed", "Archived"].includes(status) ? status : "Active",
      onChainTxHash: onChainTxHash || null,
      onChainRegistered,
    });

    return res.status(201).json({
      success: true,
      project,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listProjects(req, res, next) {
  try {
    const { status, search, wallet } = req.query;
    const filter = {};

    if (status && ["Active", "Completed", "Archived"].includes(status)) {
      filter.status = status;
    }

    if (wallet && isValidWallet(wallet)) {
      filter.members = normalizeLowerWallet(wallet);
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: regex }, { description: regex }, { projectId: regex }];
    }

    const projects = await Project.find(filter).sort({ createdAt: -1 }).lean();

    // Attach real contribution counts per project
    const counts = await Contribution.aggregate([
      { $match: { projectId: { $in: projects.map((p) => p.projectId) } } },
      {
        $group: {
          _id: "$projectId",
          total: { $sum: 1 },
          verified: {
            $sum: { $cond: [{ $eq: ["$transactionStatus", "confirmed"] }, 1, 0] },
          },
        },
      },
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c]));

    const enriched = projects.map((project) => {
      const stat = countMap.get(project.projectId) || { total: 0, verified: 0 };
      return {
        ...project,
        contributionCount: stat.total,
        verifiedContributionCount: stat.verified,
      };
    });

    return res.status(200).json({
      success: true,
      projects: enriched,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const project = await Project.findOne({ projectId: req.params.id }).lean();
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    const contributions = await Contribution.find({ projectId: project.projectId })
      .sort({ createdAt: -1 })
      .lean();

    const onChainExists = await checkOnChainProjectExists(project.projectId);

    return res.status(200).json({
      success: true,
      project: {
        ...project,
        onChainExists,
        contributionCount: contributions.length,
        verifiedContributionCount: contributions.filter((c) => c.transactionStatus === "confirmed")
          .length,
      },
      contributions,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProject(req, res, next) {
  try {
    const project = await Project.findOne({ projectId: req.params.id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    if (project.creatorWallet !== req.user.walletAddress) {
      return res.status(403).json({
        success: false,
        message: "Only the project creator can update project details.",
      });
    }

    const { title, description, deadline, status, onChainTxHash, onChainRegistered } = req.body;

    if (title !== undefined) {
      if (String(title).trim().length < 3) {
        return res.status(400).json({
          success: false,
          message: "Project title must be at least 3 characters.",
        });
      }
      project.title = String(title).trim();
    }

    if (description !== undefined) {
      if (String(description).trim().length < 10) {
        return res.status(400).json({
          success: false,
          message: "Project description must be at least 10 characters.",
        });
      }
      project.description = String(description).trim();
    }

    if (deadline !== undefined) {
      project.deadline = deadline ? new Date(deadline) : null;
    }

    if (status !== undefined) {
      if (!["Active", "Completed", "Archived"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project status. Use Active, Completed, or Archived.",
        });
      }
      project.status = status;
    }

    if (onChainTxHash !== undefined && onChainTxHash) {
      project.onChainTxHash = String(onChainTxHash);
    }

    if (onChainRegistered === true) {
      const exists = await checkOnChainProjectExists(project.projectId);
      project.onChainRegistered = exists;
    }

    await project.save();

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    return next(error);
  }
}

export async function addProjectMember(req, res, next) {
  try {
    const project = await Project.findOne({ projectId: req.params.id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    if (project.creatorWallet !== req.user.walletAddress) {
      return res.status(403).json({
        success: false,
        message: "Only the project creator can add team members.",
      });
    }

    const { walletAddress } = req.body;
    if (!isValidWallet(walletAddress)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid Ethereum wallet address.",
      });
    }

    const normalized = normalizeLowerWallet(walletAddress);
    if (project.members.includes(normalized)) {
      return res.status(409).json({
        success: false,
        message: "This wallet address is already a member of the project.",
      });
    }

    project.members.push(normalized);
    await project.save();

    return res.status(200).json({
      success: true,
      project,
      addedMember: normalized,
    });
  } catch (error) {
    return next(error);
  }
}
