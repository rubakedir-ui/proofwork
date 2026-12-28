import { isAddress } from "ethers";

export function isValidWallet(address) {
  return typeof address === "string" && isAddress(address.trim());
}

export function normalizeLowerWallet(address) {
  return String(address ?? "").trim().toLowerCase();
}

export function isValidUrl(value) {
  if (!value || String(value).trim() === "") return true;
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidId(value) {
  return (
    typeof value === "string" &&
    value.trim().length >= 3 &&
    value.trim().length <= 100 &&
    /^[a-zA-Z0-9_-]+$/.test(value.trim())
  );
}
