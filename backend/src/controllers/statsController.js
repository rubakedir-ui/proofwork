import { Project } from "../models/Project.js";
import { Contribution } from "../models/Contribution.js";

export async function getDashboardStats(req, res, next) {
  try {
    const [projects, contributions] = await Promise.all([
      Project.find().sort({ createdAt: -1 }).lean(),
      Contribution.find().sort({ createdAt: -1 }).lean(),
    ]);

    const projectTitleMap = new Map(projects.map((p) => [p.projectId, p.title]));

    const memberSet = new Set();
    for (const project of projects) {
      memberSet.add(project.creatorWallet.toLowerCase());
      for (const m of project.members || []) {
        memberSet.add(m.toLowerCase());
      }
    }

    const verifiedRecords = contributions.filter((c) => c.transactionStatus === "confirmed").length;
    const pendingRecords = contributions.filter((c) => c.transactionStatus === "pending").length;
    const failedRecords = contributions.filter((c) => c.transactionStatus === "failed").length;

    // Activity chart for the last 14 days
    const today = new Date();
    const activityMap = new Map();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      activityMap.set(key, {
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        isoDate: key,
        contributions: 0,
        verified: 0,
      });
    }

    for (const c of contributions) {
      const key = new Date(c.createdAt).toISOString().slice(0, 10);
      if (activityMap.has(key)) {
        const bucket = activityMap.get(key);
        bucket.contributions += 1;
        if (c.transactionStatus === "confirmed") bucket.verified += 1;
      }
    }

    // Category distribution
    const categoryCounts = new Map();
    for (const c of contributions) {
      categoryCounts.set(c.category, (categoryCounts.get(c.category) || 0) + 1);
    }
    const categoryBreakdown = Array.from(categoryCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const recentContributions = contributions.slice(0, 6).map((c) => ({
      ...c,
      projectTitle: projectTitleMap.get(c.projectId) || c.projectId,
    }));

    return res.status(200).json({
      success: true,
      stats: {
        totalProjects: projects.length,
        activeProjects: projects.filter((p) => p.status === "Active").length,
        totalContributions: contributions.length,
        teamMembers: memberSet.size,
        verifiedRecords,
        pendingRecords,
        failedRecords,
        verificationRate:
          contributions.length > 0
            ? Math.round((verifiedRecords / contributions.length) * 100)
            : 0,
      },
      activityChart: Array.from(activityMap.values()),
      categoryBreakdown,
      recentContributions,
      recentProjects: projects.slice(0, 4),
    });
  } catch (error) {
    return next(error);
  }
}
