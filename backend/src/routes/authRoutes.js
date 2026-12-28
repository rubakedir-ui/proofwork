import { Router } from "express";
import {
  getCurrentUser,
  requestNonce,
  updateProfile,
  verifySignature,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/errorHandler.js";

const router = Router();

router.post("/nonce", requireDatabase, requestNonce);
router.post("/verify", requireDatabase, verifySignature);
router.get("/me", requireDatabase, requireAuth, getCurrentUser);
router.put("/me", requireDatabase, requireAuth, updateProfile);

export default router;
