import { Router } from "express";
import { getDashboardStats } from "../controllers/statsController.js";
import { requireDatabase } from "../middleware/errorHandler.js";

const router = Router();

router.get("/", requireDatabase, getDashboardStats);

export default router;
