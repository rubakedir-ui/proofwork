import mongoose from "mongoose";
import { env } from "./env.js";

let isConnected = false;

export async function connectDatabase() {
  if (!env.mongodbUri) {
    console.warn(
      "[DB] MONGODB_URI is not set. Add your MongoDB Atlas connection string to backend/.env (or root .env)."
    );
    return false;
  }

  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
    return true;
  } catch (error) {
    isConnected = false;
    console.error("[DB] MongoDB connection error:", error.message);
    return false;
  }
}

export function getDatabaseStatus() {
  return {
    configured: Boolean(env.mongodbUri),
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    name: mongoose.connection.name || null,
  };
}
