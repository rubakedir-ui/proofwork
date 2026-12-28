import { X, ExternalLink, Wallet, ShieldCheck, AlertTriangle } from "lucide-react";
import { useWallet } from "../hooks/useWallet";

export function WalletModal() {
  const { showWalletModal, setShowWalletModal, hasMetaMask, connectWallet, expectedChainId } =
    useWallet();

  if (!showWalletModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-md p-6 relative animate-slide-up">
        <button
          onClick={() => setShowWalletModal(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Connect Wallet</h3>
            <p className="text-xs text-slate-400">MetaMask Web3 Identity</p>
          </div>
        </div>

        {!hasMetaMask ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-100 leading-relaxed">
                MetaMask was not detected in this browser. Install the official MetaMask extension
                to connect your wallet and register contributions on-chain.
              </div>
            </div>
            <a
              href="https://metamask.io/download/"
              target="_blank"
              rel="noreferrer"
              className="btn-primary w-full"
            >
              Download MetaMask
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            <button onClick={() => connectWallet(true)} className="btn-primary w-full py-3">
              <Wallet className="w-4 h-4" />
              Connect MetaMask
            </button>

            <div className="rounded-xl bg-navy-950/70 border border-indigo-500/15 p-3.5 text-xs text-slate-300 space-y-2">
              <div className="flex items-center gap-2 text-indigo-300 font-medium">
                <ShieldCheck className="w-4 h-4" />
                Local Hardhat Network Settings
              </div>
              <div className="grid grid-cols-2 gap-1 font-mono text-[11px] text-slate-400">
                <span>Network Name:</span>
                <span className="text-slate-200">Hardhat Local</span>
                <span>RPC URL:</span>
                <span className="text-slate-200">http://127.0.0.1:8545</span>
                <span>Chain ID:</span>
                <span className="text-slate-200">{expectedChainId}</span>
                <span>Currency:</span>
                <span className="text-slate-200">ETH</span>
              </div>
            </div>
          </div>
        )}

        <p className="text-[11px] text-slate-500 text-center mt-4">
          ProofWork will never ask for your private key or seed phrase.
        </p>
      </div>
    </div>
  );
}
