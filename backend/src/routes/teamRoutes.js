import { Router } from "express";
import { getTeamMembers } from "../controllers/teamController.js";
import { requireDatabase } from "../middleware/errorHandler.js";

const router = Router();

router.get("/", requireDatabase, getTeamMembers);

export default router;
