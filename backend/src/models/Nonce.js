import mongoose from "mongoose";

const nonceSchema = new mongoose.Schema(
  {
    walletAddress: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    nonce: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index auto-removes expired nonces
    },
  },
  {
    versionKey: false,
  }
);

export const Nonce = mongoose.model("Nonce", nonceSchema);
