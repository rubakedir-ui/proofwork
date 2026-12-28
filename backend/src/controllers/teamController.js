import { Project } from "../models/Project.js";
import { Contribution } from "../models/Contribution.js";
import { User } from "../models/User.js";

export async function getTeamMembers(req, res, next) {
  try {
    const [projects, contributions, users] = await Promise.all([
      Project.find().lean(),
      Contribution.find().sort({ createdAt: -1 }).lean(),
      User.find().lean(),
    ]);

    const userMap = new Map(users.map((u) => [u.walletAddress.toLowerCase(), u]));
    const projectTitleMap = new Map(projects.map((p) => [p.projectId, p.title]));
    const memberMap = new Map();

    const ensureMember = (wallet) => {
      const key = wallet.toLowerCase();
      if (!memberMap.has(key)) {
        const user = userMap.get(key);
        memberMap.set(key, {
          walletAddress: key,
          displayName: user?.displayName || "",
          projects: [],
          createdProjectsCount: 0,
          contributionCount: 0,
          verifiedCount: 0,
          pendingCount: 0,
          contributions: [],
        });
      }
      return memberMap.get(key);
    };

    for (const project of projects) {
      const creator = ensureMember(project.creatorWallet);
      creator.createdProjectsCount += 1;

      const uniqueMembers = new Set([project.creatorWallet, ...(project.members || [])]);
      for (const memberWallet of uniqueMembers) {
        const member = ensureMember(memberWallet);
        member.projects.push({
          projectId: project.projectId,
          title: project.title,
          role: memberWallet.toLowerCase() === project.creatorWallet.toLowerCase() ? "Creator" : "Member",
          status: project.status,
        });
      }
    }

    for (const c of contributions) {
      const member = ensureMember(c.contributorWallet);
      member.contributionCount += 1;
      if (c.transactionStatus === "confirmed") member.verifiedCount += 1;
      if (c.transactionStatus === "pending") member.pendingCount += 1;
      member.contributions.push({
        contributionId: c.contributionId,
        projectId: c.projectId,
        projectTitle: projectTitleMap.get(c.projectId) || c.projectId,
        title: c.title,
        category: c.category,
        transactionStatus: c.transactionStatus,
        createdAt: c.createdAt,
      });
    }

    const members = Array.from(memberMap.values()).sort(
      (a, b) => b.verifiedCount - a.verifiedCount || b.contributionCount - a.contributionCount
    );

    return res.status(200).json({
      success: true,
      members,
    });
  } catch (error) {
    return next(error);
  }
}
