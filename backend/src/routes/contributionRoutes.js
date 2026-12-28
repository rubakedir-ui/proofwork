import { Router } from "express";
import {
  confirmContributionTransaction,
  createContribution,
  getContributionById,
  listContributions,
  verifyContribution,
} from "../controllers/contributionController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/errorHandler.js";

const router = Router();

router.use(requireDatabase);

router.get("/", listContributions);
router.get("/:id", getContributionById);
router.post("/", requireAuth, createContribution);
router.post("/:id/confirm", requireAuth, confirmContributionTransaction);
router.post("/:id/verify", verifyContribution);

export default router;
