import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
  GitBranch,
  Calendar,
  Tag,
  User,
  Lock,
} from "lucide-react";
import { Layout } from "../components/Layout";
import { StatusBadge } from "../components/StatusBadge";
import { HashDisplay } from "../components/HashDisplay";
import { CopyButton } from "../components/CopyButton";
import { Skeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { api } from "../services/api";
import { useToast } from "../context/ToastContext";
import { shortenAddress } from "../services/hash";

export function ContributionDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.getContribution(id);
        setData(res);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <Layout title="Contribution Details">
        <div className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </Layout>
    );
  }

  if (!data?.contribution) {
    return (
      <Layout title="Not Found">
        <div className="glass-card">
          <EmptyState
            icon={ShieldCheck}
            title="Contribution not found"
            description="No contribution exists with this identifier."
            action={
              <Link to="/contributions" className="btn-primary">
                Back to History
              </Link>
            }
          />
        </div>
      </Layout>
    );
  }

  const c = data.contribution;

  return (
    <Layout title="Contribution Details">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          to="/contributions"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to History
        </Link>

        <div className="glass-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
                  {c.contributionId}
                  <CopyButton text={c.contributionId} />
                </span>
                <StatusBadge status={c.transactionStatus} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">{c.title}</h2>
              <Link
                to={`/projects/${c.projectId}`}
                className="text-sm text-indigo-300 hover:text-indigo-200 inline-block"
              >
                Project: {c.projectTitle}
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to={`/verify?id=${encodeURIComponent(c.contributionId)}`}
                className="btn-primary py-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Verify On-Chain
              </Link>
              <Link
                to={`/contributions/new?projectId=${encodeURIComponent(
                  c.projectId
                )}&correctionOf=${encodeURIComponent(c.contributionId)}`}
                className="btn-secondary py-2"
              >
                <GitBranch className="w-4 h-4" />
                Submit Correction
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-2">Description</p>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {c.description}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                <User className="w-3 h-3" /> Contributor
              </p>
              <div className="flex items-center justify-between font-mono text-indigo-200">
                <span>{shortenAddress(c.contributorWallet, 6)}</span>
                <CopyButton text={c.contributorWallet} />
              </div>
            </div>

            <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                <Tag className="w-3 h-3" /> Category
              </p>
              <p className="text-slate-200 font-medium">{c.category}</p>
            </div>

            <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Submitted
              </p>
              <p className="text-slate-200">{new Date(c.createdAt).toLocaleString()}</p>
            </div>
          </div>

          {(c.evidenceUrl || c.taskReference || c.correctionOf) && (
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {c.evidenceUrl && (
                <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Evidence URL
                  </p>
                  <a
                    href={c.evidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-1.5 break-all"
                  >
                    {c.evidenceUrl}
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              )}
              {c.taskReference && (
                <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Task Reference
                  </p>
                  <p className="text-slate-200 font-mono">{c.taskReference}</p>
                </div>
              )}
              {c.correctionOf && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 sm:col-span-2">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300 mb-1">
                    Linked Correction
                  </p>
                  <Link
                    to={`/contributions/${c.correctionOf}`}
                    className="text-xs font-mono text-amber-100 underline"
                  >
                    Original contribution: {c.correctionOf}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Cryptographic Proof Section */}
          <div className="pt-4 border-t border-indigo-500/12 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              Immutable Blockchain Proof
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <HashDisplay label="Content Hash (keccak256)" value={c.contentHash} truncate={false} />
              <HashDisplay label="Transaction Hash" value={c.transactionHash} truncate={false} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                  Block Number
                </p>
                <p className="font-mono text-slate-200">{c.blockNumber ?? "Not confirmed"}</p>
              </div>
              <div className="rounded-xl bg-navy-950/60 border border-indigo-500/12 p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                  Blockchain Timestamp
                </p>
                <p className="text-slate-200">
                  {c.blockchainTimestamp
                    ? new Date(c.blockchainTimestamp).toLocaleString()
                    : "Not confirmed"}
                </p>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Confirmed contributions cannot be edited or deleted. If details need correction, use
            &quot;Submit Correction&quot; to create a new proof linked to this record.
          </p>
        </div>

        {data.corrections?.length > 0 && (
          <div className="glass-card p-6 space-y-3">
            <h3 className="text-base font-semibold text-white">Linked Corrections</h3>
            <div className="space-y-2">
              {data.corrections.map((corr) => (
                <Link
                  key={corr.contributionId}
                  to={`/contributions/${corr.contributionId}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-navy-950/60 border border-indigo-500/15 hover:border-indigo-400/35 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{corr.title}</p>
                    <p className="text-[11px] font-mono text-slate-400">{corr.contributionId}</p>
                  </div>
                  <StatusBadge status={corr.transactionStatus} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
