import mongoose from "mongoose";

export const CONTRIBUTION_CATEGORIES = [
  "Frontend Development",
  "Backend Development",
  "Smart Contracts",
  "UI/UX Design",
  "Database Architecture",
  "Testing & QA",
  "Documentation",
  "Research & Analysis",
  "DevOps & Deployment",
  "Project Management",
];

const contributionSchema = new mongoose.Schema(
  {
    contributionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    projectId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    contributorWallet: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    category: {
      type: String,
      required: true,
      enum: CONTRIBUTION_CATEGORIES,
      index: true,
    },
    evidenceUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    taskReference: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },
    correctionOf: {
      type: String,
      trim: true,
      default: null,
      index: true,
    },
    contentHash: {
      type: String,
      required: true,
      trim: true,
    },
    transactionHash: {
      type: String,
      default: null,
      index: true,
    },
    blockNumber: {
      type: Number,
      default: null,
    },
    blockchainTimestamp: {
      type: Date,
      default: null,
    },
    transactionStatus: {
      type: String,
      enum: ["pending", "confirmed", "failed"],
      default: "pending",
      index: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

contributionSchema.index({ projectId: 1, createdAt: -1 });
contributionSchema.index({ contributorWallet: 1, createdAt: -1 });

export const Contribution = mongoose.model("Contribution", contributionSchema);
