import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  FilePlus2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { Layout } from "../components/Layout";
import { WalletBanner } from "../components/WalletBanner";
import { HashDisplay } from "../components/HashDisplay";
import { api } from "../services/api";
import { parseContractError, recordContributionOnChain } from "../services/blockchain";
import { CONTRIBUTION_CATEGORIES, computeContributionHash } from "../services/hash";
import { useWallet } from "../hooks/useWallet";
import { useToast } from "../context/ToastContext";

export function SubmitContributionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const { account, isAuthenticated, isCorrectNetwork, connectWallet, signInWithWallet } =
    useWallet();

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [form, setForm] = useState({
    projectId: searchParams.get("projectId") || "",
    title: "",
    description: "",
    category: "Backend Development",
    evidenceUrl: "",
    taskReference: "",
    correctionOf: searchParams.get("correctionOf") || "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState(0); // 0 idle, 1 saving db, 2 signing tx, 3 confirming, 4 done, -1 failed
  const [stageMessage, setStageMessage] = useState("");
  const [result, setResult] = useState(null);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoadingProjects(true);
      try {
        const res = await api.listProjects();
        setProjects(res.projects || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoadingProjects(false);
      }
    };
    load();
  }, []);

  const previewHash = useMemo(() => {
    if (!account || !form.projectId || !form.title || !form.description) return "";
    try {
      return computeContributionHash({
        contributionId: "preview-id",
        projectId: form.projectId,
        contributorWallet: account,
        title: form.title,
        description: form.description,
        category: form.category,
        evidenceUrl: form.evidenceUrl,
      });
    } catch {
      return "";
    }
  }, [account, form]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setResult(null);

    if (!account) {
      await connectWallet(true);
      return;
    }
    if (!isAuthenticated) {
      await signInWithWallet();
      return;
    }
    if (!isCorrectNetwork) {
      toast.warning("Please switch MetaMask to Hardhat Local (Chain ID 31337).");
      return;
    }

    const contributionId = `ctr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    let savedContribution = null;

    setSubmitting(true);
    try {
      // Step 1: Validate & store metadata in MongoDB; backend computes canonical keccak256 hash
      setStage(1);
      setStageMessage("Validating metadata and generating deterministic keccak256 hash in MongoDB...");
      const createRes = await api.createContribution({
        contributionId,
        projectId: form.projectId,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        evidenceUrl: form.evidenceUrl.trim(),
        taskReference: form.taskReference.trim(),
        correctionOf: form.correctionOf.trim() || null,
      });
      savedContribution = createRes.contribution;

      // Step 2: Register hash on the ProofWork smart contract via MetaMask
      setStage(2);
      setStageMessage("Waiting for MetaMask approval to record proof on the blockchain...");
      const txResult = await recordContributionOnChain(
        savedContribution.contributionId,
        savedContribution.projectId,
        savedContribution.contentHash
      );

      // Step 3: Verify receipt & save tx hash + block info in MongoDB
      setStage(3);
      setStageMessage("Transaction confirmed! Syncing block proof back to MongoDB...");
      const confirmRes = await api.confirmContribution(savedContribution.contributionId, {
        transactionHash: txResult.transactionHash,
      });

      setStage(4);
      setStageMessage("Contribution permanently verified on the blockchain!");
      setResult(confirmRes.contribution);
      toast.success("Contribution proof confirmed on-chain!", "Verified");
    } catch (err) {
      const friendly = parseContractError(err);
      setStage(-1);
      setSubmitError(friendly);

      if (savedContribution) {
        try {
          await api.confirmContribution(savedContribution.contributionId, { failed: true });
        } catch {
          // Best-effort failure status update
        }
      }
      toast.error(friendly, "Submission Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { id: 1, label: "Hash & Save Metadata (MongoDB)" },
    { id: 2, label: "Approve Smart Contract TX (MetaMask)" },
    { id: 3, label: "Confirm Receipt & Anchor Proof" },
  ];

  return (
    <Layout title="Submit Contribution">
      <div className="max-w-4xl mx-auto space-y-6">
        <WalletBanner requireAuth requireNetwork />

        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Record a New Contribution
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Your contribution metadata is hashed with keccak256 and permanently anchored on the
            ProofWork smart contract.
          </p>
        </div>

        {result ? (
          <div className="glass-card p-8 border-emerald-500/30 bg-emerald-500/5 space-y-6 animate-slide-up">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  Contribution Recorded &amp; Verified On-Chain
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  Your cryptographic proof was confirmed in block #{result.blockNumber}.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <HashDisplay label="Contribution ID" value={result.contributionId} truncate={false} />
              <HashDisplay label="Project ID" value={result.projectId} truncate={false} />
              <HashDisplay label="Content Hash (keccak256)" value={result.contentHash} />
              <HashDisplay label="Transaction Hash" value={result.transactionHash} />
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to={`/verify?id=${encodeURIComponent(result.contributionId)}`}
                className="btn-primary"
              >
                <ShieldCheck className="w-4 h-4" />
                Verify Publicly
              </Link>
              <button
                onClick={() => navigate(`/contributions/${result.contributionId}`)}
                className="btn-secondary"
              >
                View Contribution
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setResult(null);
                  setStage(0);
                  setForm((f) => ({
                    ...f,
                    title: "",
                    description: "",
                    evidenceUrl: "",
                    taskReference: "",
                    correctionOf: "",
                  }));
                }}
                className="btn-ghost"
              >
                Submit Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="glass-card p-6 sm:p-8 space-y-5">
            {form.correctionOf && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-3 text-xs text-amber-200">
                Submitting a correction record linked to original contribution{" "}
                <span className="font-mono font-semibold">{form.correctionOf}</span>. Confirmed
                records are never overwritten.
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="label-text">Project *</label>
                <select
                  required
                  value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                  disabled={loadingProjects}
                  className="input-field"
                >
                  <option value="">Select a project...</option>
                  {projects.map((p) => (
                    <option key={p.projectId} value={p.projectId}>
                      {p.title} ({p.projectId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-text">Category *</label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {CONTRIBUTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label-text">Contribution Title *</label>
              <input
                type="text"
                required
                minLength={3}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Student Registration Module"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Description *</label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Implemented the student registration API and connected it to the frontend..."
                className="input-field resize-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="label-text">Evidence URL (GitHub PR, Drive, Figma)</label>
                <input
                  type="url"
                  value={form.evidenceUrl}
                  onChange={(e) => setForm({ ...form, evidenceUrl: e.target.value })}
                  placeholder="https://github.com/org/repo/pull/12"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">Task Reference (optional)</label>
                <input
                  type="text"
                  value={form.taskReference}
                  onChange={(e) => setForm({ ...form, taskReference: e.target.value })}
                  placeholder="e.g., JIRA-42 or Issue #15"
                  className="input-field"
                />
              </div>
            </div>

            {previewHash && (
              <div className="rounded-xl bg-navy-950/70 border border-indigo-500/15 p-4">
                <p className="text-[11px] uppercase tracking-wider text-indigo-300 font-medium mb-1">
                  Deterministic Hash Preview (final hash computed with unique ID on backend)
                </p>
                <code className="text-xs font-mono text-slate-300 break-all">{previewHash}</code>
              </div>
            )}

            {/* Progress Tracker */}
            {stage !== 0 && (
              <div className="rounded-xl bg-navy-950/80 border border-indigo-500/20 p-4 space-y-3">
                <div className="space-y-2">
                  {steps.map((s) => {
                    const done = stage > s.id;
                    const active = stage === s.id;
                    return (
                      <div key={s.id} className="flex items-center gap-2.5 text-xs">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : active ? (
                          <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-600 shrink-0" />
                        )}
                        <span className={done ? "text-emerald-300" : active ? "text-white font-medium" : "text-slate-500"}>
                          {s.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {stageMessage && stage > 0 && (
                  <p className="text-xs text-indigo-200 pt-1">{stageMessage}</p>
                )}
              </div>
            )}

            {submitError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-rose-200">Transaction Not Verified</p>
                  <p className="text-xs text-rose-100/80 mt-0.5">{submitError}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <p className="text-[11px] text-slate-500">
                Requires MetaMask confirmation. Gas on local Hardhat is free.
              </p>
              <button type="submit" disabled={submitting} className="btn-primary px-6 py-3">
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <FilePlus2 className="w-4 h-4" />
                    Record Proof On-Chain
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
}
