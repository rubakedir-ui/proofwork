import { ShieldAlert, Wallet, ArrowLeftRight } from "lucide-react";
import { useWallet } from "../hooks/useWallet";

export function WalletBanner({ requireAuth = false, requireNetwork = false }) {
  const {
    account,
    isAuthenticated,
    isCorrectNetwork,
    expectedChainId,
    chainId,
    connectWallet,
    signInWithWallet,
    switchNetwork,
    isAuthenticating,
    isConnecting,
  } = useWallet();

  if (!account) {
    return (
      <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Wallet className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white">Connect your MetaMask wallet</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Connect and sign a free message to create projects, manage teams, or submit verified contributions.
            </p>
          </div>
        </div>
        <button onClick={() => connectWallet(true)} disabled={isConnecting} className="btn-primary shrink-0">
          <Wallet className="w-4 h-4" />
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </button>
      </div>
    );
  }

  if (requireNetwork && !isCorrectNetwork) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ArrowLeftRight className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-100">Switch to Hardhat Local Network</p>
            <p className="text-xs text-amber-200/80 mt-0.5">
              Connected to Chain ID {chainId}. Please switch to Hardhat Local (Chain ID {expectedChainId}, RPC http://127.0.0.1:8545).
            </p>
          </div>
        </div>
        <button onClick={switchNetwork} className="btn-secondary border-amber-500/40 text-amber-100 shrink-0">
          Switch Network
        </button>
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return (
      <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white">Verify wallet ownership</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Sign a gasless message in MetaMask so the backend can cryptographically verify your wallet.
            </p>
          </div>
        </div>
        <button onClick={() => signInWithWallet()} disabled={isAuthenticating} className="btn-primary shrink-0">
          {isAuthenticating ? "Waiting for signature..." : "Sign In With Wallet"}
        </button>
      </div>
    );
  }

  return null;
}
