import { Router } from "express";
import {
  addProjectMember,
  createProject,
  getProjectById,
  listProjects,
  updateProject,
} from "../controllers/projectController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/errorHandler.js";

const router = Router();

router.use(requireDatabase);

router.get("/", listProjects);
router.get("/:id", getProjectById);
router.post("/", requireAuth, createProject);
router.put("/:id", requireAuth, updateProject);
router.post("/:id/members", requireAuth, addProjectMember);

export default router;
