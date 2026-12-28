import crypto from "node:crypto";
import { verifyMessage } from "ethers";
import { Nonce } from "../models/Nonce.js";
import { User } from "../models/User.js";
import { signAuthToken } from "../middleware/auth.js";
import { isValidWallet, normalizeLowerWallet } from "../utils/validation.js";

export async function requestNonce(req, res, next) {
  try {
    const { walletAddress } = req.body;
    if (!isValidWallet(walletAddress)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid Ethereum wallet address.",
      });
    }

    const normalized = normalizeLowerWallet(walletAddress);
    const nonce = crypto.randomBytes(16).toString("hex");
    const issuedAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const message = [
      "Welcome to ProofWork!",
      "",
      "Sign this message to prove ownership of your wallet.",
      "This does NOT send a transaction or cost any gas fees.",
      "",
      `Wallet: ${normalized}`,
      `Nonce: ${nonce}`,
      `Issued At: ${issuedAt}`,
    ].join("\n");

    await Nonce.findOneAndUpdate(
      { walletAddress: normalized },
      { walletAddress: normalized, nonce, message, expiresAt },
      { upsert: true, new: true }
    );

    return res.status(200).json({
      success: true,
      nonce,
      message,
      expiresAt,
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifySignature(req, res, next) {
  try {
    const { walletAddress, signature, displayName } = req.body;
    if (!isValidWallet(walletAddress) || typeof signature !== "string" || !signature.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid walletAddress and signature are required.",
      });
    }

    const normalized = normalizeLowerWallet(walletAddress);
    const record = await Nonce.findOne({ walletAddress: normalized });

    if (!record || record.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        message: "Signature challenge expired or not found. Please request a new nonce.",
      });
    }

    let recovered;
    try {
      recovered = verifyMessage(record.message, signature.trim()).toLowerCase();
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid wallet signature format.",
      });
    }

    if (recovered !== normalized) {
      return res.status(401).json({
        success: false,
        message: "Wallet signature does not match the provided address.",
      });
    }

    // Consume nonce immediately to prevent replay attacks
    await Nonce.deleteOne({ _id: record._id });

    const update = { $setOnInsert: { walletAddress: normalized } };
    if (typeof displayName === "string" && displayName.trim()) {
      update.$set = { displayName: displayName.trim().slice(0, 80) };
    }

    const user = await User.findOneAndUpdate({ walletAddress: normalized }, update, {
      upsert: true,
      new: true,
    });

    const token = signAuthToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        walletAddress: user.walletAddress,
        displayName: user.displayName,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const user = await User.findOne({ walletAddress: req.user.walletAddress }).lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }
    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        walletAddress: user.walletAddress,
        displayName: user.displayName,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { displayName } = req.body;
    if (typeof displayName !== "string" || displayName.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: "Display name must be a string of at most 80 characters.",
      });
    }

    const user = await User.findOneAndUpdate(
      { walletAddress: req.user.walletAddress },
      { $set: { displayName: displayName.trim() } },
      { new: true }
    ).lean();

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        walletAddress: user.walletAddress,
        displayName: user.displayName,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}
