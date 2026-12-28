import { Menu, Wallet, LogOut, AlertTriangle, ShieldCheck, ArrowLeftRight } from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { shortenAddress } from "../services/hash";

export function Navbar({ onMenuClick, title }) {
  const {
    account,
    chainId,
    expectedChainId,
    isCorrectNetwork,
    isAuthenticated,
    isConnecting,
    isAuthenticating,
    connectWallet,
    signInWithWallet,
    switchNetwork,
    disconnectWallet,
  } = useWallet();

  return (
    <header className="sticky top-0 z-30 h-16 bg-navy-950/80 backdrop-blur-xl border-b border-indigo-500/12 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        {title && (
          <h1 className="text-base sm:text-lg font-semibold text-white truncate">{title}</h1>
        )}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {account && (
          <button
            onClick={() => (!isCorrectNetwork ? switchNetwork() : null)}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              isCorrectNetwork
                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25 cursor-default"
                : "bg-amber-500/15 text-amber-200 border-amber-500/35 hover:bg-amber-500/25"
            }`}
            title={
              isCorrectNetwork
                ? "Connected to expected Hardhat Local Network"
                : `Click to switch to Chain ID ${expectedChainId}`
            }
          >
            {isCorrectNetwork ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Hardhat {chainId}
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                Wrong Network
                <ArrowLeftRight className="w-3 h-3" />
              </>
            )}
          </button>
        )}

        {account ? (
          <div className="flex items-center gap-2">
            {!isAuthenticated && (
              <button
                onClick={() => signInWithWallet()}
                disabled={isAuthenticating}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-violet-500/20 text-violet-200 border border-violet-500/35 hover:bg-violet-500/30 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {isAuthenticating ? "Signing..." : "Verify Sign-In"}
              </button>
            )}

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-navy-900 border border-indigo-500/25 text-xs font-mono text-indigo-100">
              <span
                className={`w-2 h-2 rounded-full ${
                  isAuthenticated ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {shortenAddress(account)}
            </div>

            <button
              onClick={disconnectWallet}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
              title="Disconnect wallet"
              aria-label="Disconnect wallet"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => connectWallet(true)}
            disabled={isConnecting}
            className="btn-primary py-2 px-3.5 text-xs sm:text-sm"
          >
            <Wallet className="w-4 h-4" />
            {isConnecting ? "Connecting..." : "Connect Wallet"}
          </button>
        )}
      </div>
    </header>
  );
}
