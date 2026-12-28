import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signAuthToken(user) {
  return jwt.sign(
    {
      walletAddress: user.walletAddress.toLowerCase(),
      userId: user._id.toString(),
    },
    env.jwtSecret,
    { expiresIn: "7d" }
  );
}

export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please connect and verify your wallet.",
      });
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, env.jwtSecret);

    if (!decoded || !decoded.walletAddress) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    req.user = {
      walletAddress: decoded.walletAddress.toLowerCase(),
      userId: decoded.userId,
    };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid. Please sign in with MetaMask again.",
    });
  }
}
