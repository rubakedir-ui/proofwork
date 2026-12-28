import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ShieldCheck,
  ShieldX,
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Blocks,
} from "lucide-react";
import { Layout } from "../components/Layout";
import { HashDisplay } from "../components/HashDisplay";
import { CopyButton } from "../components/CopyButton";
import { api } from "../services/api";
import { shortenAddress } from "../services/hash";

export function VerifyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get("id") || "";

  const [contributionId, setContributionId] = useState(initialId);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const runVerification = async (targetId) => {
    const clean = String(targetId || "").trim();
    if (!clean) {
      setError("Please enter a contribution ID to verify.");
      return;
    }

    setVerifying(true);
    setError("");
    setResult(null);
    setSearchParams({ id: clean });

    try {
      const res = await api.verifyContribution(clean);
      setResult(res);
    } catch (err) {
      if (err.data?.status === "NOT_FOUND") {
        setResult(err.data);
      } else {
        setError(err.message || "Verification request failed.");
      }
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      runVerification(initialId);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerification(contributionId);
  };

  const hashesMatch =
    result?.recalculatedHash &&
    result?.onChainHash &&
    result.recalculatedHash.toLowerCase() === result.onChainHash.toLowerCase();

  return (
    <Layout title="Public Verifier">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center max-w-2xl mx-auto pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/12 border border-indigo-400/25 text-xs font-medium text-indigo-200 mb-3">
            <Blocks className="w-3.5 h-3.5 text-indigo-400" />
            Real-Time Smart Contract Verification
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Verify Contribution Authenticity
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Enter any contribution ID to compare its recalculated MongoDB hash directly against the
            immutable hash stored in the ProofWork Solidity smart contract. No wallet required.
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="glass-card p-5 sm:p-6">
          <label className="label-text">Contribution ID</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={contributionId}
                onChange={(e) => setContributionId(e.target.value)}
                placeholder="e.g., ctr-m9abc123-xyz1"
                className="input-field pl-10 font-mono"
              />
            </div>
            <button type="submit" disabled={verifying} className="btn-primary px-7 shrink-0">
              {verifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Verify On-Chain
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="glass-card p-5 border-rose-500/35 bg-rose-500/10 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-rose-100">Verification Error</p>
              <p className="text-xs text-rose-200/80 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div
            className={`glass-card p-6 sm:p-8 space-y-6 animate-slide-up border ${
              result.verified
                ? "border-emerald-500/40 bg-emerald-500/[0.06]"
                : "border-rose-500/40 bg-rose-500/[0.06]"
            }`}
          >
            {/* Primary Verdict Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
                  result.verified
                    ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                    : "bg-rose-500/15 border-rose-400/35 text-rose-300"
                }`}
              >
                {result.verified ? (
                  <ShieldCheck className="w-7 h-7" />
                ) : (
                  <ShieldX className="w-7 h-7" />
                )}
              </div>

              <div className="flex-1">
                <p
                  className={`text-xs font-bold uppercase tracking-widest mb-1 ${
                    result.verified ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {result.verified ? "Cryptographic Match Confirmed" : "Integrity Check Failed"}
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {result.message}
                </h3>
              </div>
            </div>

            {/* Hash Comparison Grid */}
            {result.recalculatedHash && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">Hash Comparison</span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      hashesMatch ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {hashesMatch ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Exact match
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Mismatch / Missing on-chain
                      </>
                    )}
                  </span>
                </div>

                <div className="grid gap-3">
                  <HashDisplay
                    label="Original Blockchain Hash (from Smart Contract)"
                    value={result.onChainHash}
                    truncate={false}
                  />
                  <HashDisplay
                    label="Recalculated Hash (from current MongoDB record)"
                    value={result.recalculatedHash}
                    truncate={false}
                  />
                </div>
              </div>
            )}

            {/* Metadata Summary */}
            {result.contributionId && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-2 border-t border-white/10">
                <div className="rounded-xl bg-navy-950/60 border border-white/10 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Contribution ID
                  </p>
                  <div className="flex items-center justify-between font-mono text-slate-200">
                    <span className="truncate">{result.contributionId}</span>
                    <CopyButton text={result.contributionId} />
                  </div>
                </div>

                <div className="rounded-xl bg-navy-950/60 border border-white/10 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Project ID
                  </p>
                  <p className="font-mono text-slate-200 truncate">{result.projectId}</p>
                </div>

                <div className="rounded-xl bg-navy-950/60 border border-white/10 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Contributor Wallet
                  </p>
                  <div className="flex items-center justify-between font-mono text-slate-200">
                    <span>{shortenAddress(result.contributorWallet, 6)}</span>
                    <CopyButton text={result.contributorWallet} />
                  </div>
                </div>

                <div className="rounded-xl bg-navy-950/60 border border-white/10 p-3.5 sm:col-span-2">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Transaction Hash
                  </p>
                  <div className="flex items-center justify-between font-mono text-indigo-200 gap-2">
                    <span className="truncate">{result.transactionHash || "Not recorded"}</span>
                    {result.transactionHash && <CopyButton text={result.transactionHash} />}
                  </div>
                </div>

                <div className="rounded-xl bg-navy-950/60 border border-white/10 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Blockchain Timestamp
                  </p>
                  <p className="text-slate-200">
                    {result.blockchainTimestamp
                      ? new Date(result.blockchainTimestamp).toLocaleString()
                      : "Unavailable"}
                  </p>
                </div>
              </div>
            )}

            {result.title && (
              <div className="rounded-xl bg-navy-950/60 border border-white/10 p-4 text-xs space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">
                  Verified Metadata Snapshot
                </p>
                <p className="text-sm font-semibold text-white">{result.title}</p>
                <p className="text-slate-300 leading-relaxed">{result.description}</p>
                <p className="text-slate-500 pt-1">
                  Category: {result.category} · Checked at{" "}
                  {new Date(result.checkedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
