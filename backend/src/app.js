import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { getDatabaseStatus } from "./config/db.js";
import { getBlockchainStatus } from "./services/blockchain.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import contributionRoutes from "./routes/contributionRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        env.frontendUrl,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
      ];
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

// Health check route (works even when MongoDB or Hardhat is offline)
app.get("/api/health", async (_req, res) => {
  const [database, blockchain] = await Promise.all([
    Promise.resolve(getDatabaseStatus()),
    getBlockchainStatus(),
  ]);

  res.status(200).json({
    success: true,
    service: "ProofWork API",
    timestamp: new Date().toISOString(),
    database,
    blockchain,
  });
});

// Core REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/contributions", contributionRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/stats", statsRoutes);

// 404 & centralized error handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
