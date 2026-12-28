import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  GitCommitHorizontal,
  Users,
  Wallet,
  CheckCircle2,
  FileSearch,
  Blocks,
  Fingerprint,
  Sparkles,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { useWallet } from "../hooks/useWallet";
import { shortenAddress } from "../services/hash";

const steps = [
  {
    number: "01",
    title: "Create Project & Add Team",
    description:
      "Connect MetaMask, create your group project, and authorize team members by wallet address on-chain.",
    icon: Users,
  },
  {
    number: "02",
    title: "Submit Contribution Details",
    description:
      "Describe completed work, pick a category, and attach evidence URLs such as GitHub PRs or design files.",
    icon: GitCommitHorizontal,
  },
  {
    number: "03",
    title: "Anchor Cryptographic Proof",
    description:
      "A deterministic keccak256 hash of your contribution is permanently registered in the ProofWork smart contract.",
    icon: Blocks,
  },
  {
    number: "04",
    title: "Verify Anytime, Publicly",
    description:
      "Professors, evaluators, or teammates enter a contribution ID to mathematically verify data integrity.",
    icon: FileSearch,
  },
];

const features = [
  {
    title: "Tamper-Evident Records",
    description:
      "Modifying even a single character in off-chain metadata breaks the keccak256 hash match immediately.",
    icon: Lock,
  },
  {
    title: "Wallet-Signed Identity",
    description:
      "Every action is authenticated with cryptographic MetaMask signatures—never passwords or unverified addresses.",
    icon: Fingerprint,
  },
  {
    title: "Immutable Blockchain Proofs",
    description:
      "Confirmed contribution hashes cannot be overwritten or deleted, preserving a fair audit trail.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent Team Metrics",
    description:
      "Track real contributions per member, category distribution, and on-chain verification rates.",
    icon: Sparkles,
  },
];

export function LandingPage() {
  const { account, connectWallet, isConnecting } = useWallet();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-indigo-500/12 bg-navy-950/75 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/">
            <Logo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#verification" className="hover:text-white transition-colors">
              Verification
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <Link to="/verify" className="hover:text-white transition-colors">
              Public Verifier
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/dashboard" className="btn-ghost hidden sm:inline-flex">
              Open App
            </Link>
            {account ? (
              <Link to="/dashboard" className="btn-primary py-2 px-3.5 text-xs sm:text-sm font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-300" />
                {shortenAddress(account)}
              </Link>
            ) : (
              <button
                onClick={() => connectWallet(true)}
                disabled={isConnecting}
                className="btn-primary py-2 px-4 text-xs sm:text-sm"
              >
                <Wallet className="w-4 h-4" />
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 bg-grid-pattern bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[680px] h-[340px] bg-indigo-500/15 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/12 border border-indigo-400/25 text-xs font-medium text-indigo-200 mb-7 animate-fade-in">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            Powered by Solidity, Hardhat &amp; Cryptographic Verification
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] mb-6 animate-slide-up">
            Every Contribution <br className="hidden sm:block" />
            Deserves <span className="gradient-text">Proof.</span>
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-slate-300/90 max-w-2xl mx-auto leading-relaxed mb-10 animate-slide-up">
            Build trust in every group project. Track contributions, record achievements, and verify
            your team&apos;s work using blockchain.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 animate-slide-up">
            <Link to="/dashboard" className="btn-primary px-7 py-3.5 text-sm sm:text-base w-full sm:w-auto">
              Launch Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/verify" className="btn-secondary px-7 py-3.5 text-sm sm:text-base w-full sm:w-auto">
              <FileSearch className="w-4 h-4 text-indigo-300" />
              Verify a Contribution
            </Link>
          </div>

          {/* Preview Proof Card */}
          <div className="mt-16 max-w-3xl mx-auto glass-card p-5 sm:p-7 text-left relative overflow-hidden shadow-glow animate-slide-up">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-xs font-mono text-slate-400">
                  proofwork://verification-engine
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Hash Match Confirmed
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="rounded-xl bg-navy-950/80 border border-indigo-500/15 p-3.5">
                <p className="text-slate-500 mb-1 uppercase tracking-wider text-[10px]">
                  Recalculated Off-Chain Hash
                </p>
                <p className="text-indigo-200 break-all">
                  keccak256(abi.encode(id, projectId, wallet, title, description, category, evidenceUrl))
                </p>
              </div>
              <div className="rounded-xl bg-navy-950/80 border border-emerald-500/20 p-3.5">
                <p className="text-slate-500 mb-1 uppercase tracking-wider text-[10px]">
                  Smart Contract Verification
                </p>
                <p className="text-emerald-300 break-all">
                  ProofWork.verifyContribution(id, hash) → true
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="py-16 border-t border-indigo-500/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-6">
          <div className="glass-card p-7">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
              The Problem
            </span>
            <h2 className="text-2xl font-bold text-white mt-2 mb-3">
              Group projects lack reliable proof of individual work
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              In university group assignments and team builds, messages get buried and documents get
              overwritten. When grading arrives, it is hard to prove who actually built each module,
              and teams face unfair credit disputes.
            </p>
          </div>
          <div className="glass-card p-7 border-indigo-400/25 bg-gradient-to-br from-indigo-500/10 to-purple-500/5">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              The ProofWork Solution
            </span>
            <h2 className="text-2xl font-bold text-white mt-2 mb-3">
              Transparent off-chain details, immutable on-chain proof
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              ProofWork stores human-readable metadata in MongoDB Atlas while permanently anchoring
              its unique cryptographic keccak256 fingerprint on Ethereum-compatible smart contracts.
              Anyone can verify authenticity in seconds.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 border-t border-indigo-500/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300 mb-2">
              Workflow
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">How ProofWork Works</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="glass-card-hover p-6 flex flex-col">
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-indigo-300" />
                    </div>
                    <span className="text-xs font-mono font-bold text-indigo-400/70">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 border-t border-indigo-500/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-purple-300 mb-2">
              Architecture
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Built for Trust &amp; Accountability
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="glass-card p-6 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-400/25 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-indigo-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white mb-1.5">{f.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{f.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verification Explanation */}
      <section id="verification" className="py-20 border-t border-indigo-500/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="glass-card p-8 sm:p-10 relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-64 h-64 bg-purple-500/15 blur-[90px] rounded-full pointer-events-none" />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="max-w-xl">
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                  Public Verification
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2 mb-3">
                  Independently verify any contribution with one ID
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed mb-5">
                  Our verifier loads the stored metadata from MongoDB, recomputes the canonical
                  keccak256 hash, reads the original proof directly from the ProofWork Solidity
                  contract, and compares both values cryptographically.
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-950/70 border border-indigo-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> No wallet required to verify
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-950/70 border border-indigo-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Detects any tampered field
                  </span>
                </div>
              </div>
              <Link to="/verify" className="btn-primary px-6 py-3.5 shrink-0">
                Open Verifier
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 border-t border-indigo-500/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="glass-card p-8 sm:p-10 relative overflow-hidden">
            <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-indigo-500/15 blur-[90px] rounded-full pointer-events-none" />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
                  About ProofWork
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2 mb-3">
                  Built for transparent, verifiable teamwork
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  ProofWork is a blockchain-based group project contribution tracking and
                  verification platform, developed by{" "}
                  <span className="font-semibold gradient-text">Ruba KEDIR</span>. It helps
                  university teams and collaborators record individual contributions with immutable
                  cryptographic proofs so every member&apos;s work stays traceable and independently
                  verifiable.
                </p>
              </div>

              <div className="shrink-0 w-full md:w-auto rounded-2xl bg-navy-950/75 border border-indigo-500/20 px-6 py-5 text-center md:text-left shadow-glow">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
                  Developer
                </p>
                <p className="text-lg font-bold tracking-wide gradient-text">Ruba KEDIR</p>
                <p className="text-xs text-slate-400 mt-1">Creator of ProofWork</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-indigo-500/15 bg-navy-950/85 backdrop-blur-xl py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
            <Logo size="sm" />
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              ProofWork — Decentralized contribution proofs powered by Solidity, Hardhat, React
              &amp; MongoDB Atlas.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-300">
              <a href="#about" className="hover:text-white transition-colors">
                About
              </a>
              <Link to="/dashboard" className="hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link to="/verify" className="hover:text-white transition-colors">
                Verify
              </Link>
            </div>
          </div>

          <div className="pt-5 border-t border-indigo-500/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 text-center">
            <p>
              &copy; {new Date().getFullYear()} ProofWork. All rights reserved.
            </p>
            <p className="text-slate-300">
              Designed &amp; Developed by{" "}
              <span className="font-semibold gradient-text">Ruba KEDIR</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
