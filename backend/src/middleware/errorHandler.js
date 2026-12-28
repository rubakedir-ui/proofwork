import { getDatabaseStatus } from "../config/db.js";

export function requireDatabase(req, res, next) {
  const status = getDatabaseStatus();
  if (!status.connected) {
    return res.status(503).json({
      success: false,
      code: "DB_UNAVAILABLE",
      message: status.configured
        ? "Database is currently unreachable. Please check your MongoDB Atlas connection and IP allowlist."
        : "MongoDB Atlas is not configured. Add MONGODB_URI to backend/.env and restart the backend.",
    });
  }
  return next();
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);

  // Mongoose duplicate key error
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "record";
    return res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists.`,
    });
  }

  // Mongoose validation error
  if (err && err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(" "),
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
  });
}
