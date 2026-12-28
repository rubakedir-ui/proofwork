import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserPlus,
  Users,
  Calendar,
  FilePlus2,
  Edit3,
  Check,
  X,
  ShieldCheck,
  Blocks,
} from "lucide-react";
import { isAddress } from "ethers";
import { Layout } from "../components/Layout";
import { StatusBadge } from "../components/StatusBadge";
import { CopyButton } from "../components/CopyButton";
import { HashDisplay } from "../components/HashDisplay";
import { Skeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { api } from "../services/api";
import { addMemberOnChain, parseContractError } from "../services/blockchain";
import { useWallet } from "../hooks/useWallet";
import { useToast } from "../context/ToastContext";
import { shortenAddress } from "../services/hash";

export function ProjectDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const { account, isAuthenticated, isCorrectNetwork } = useWallet();

  const [project, setProject] = useState(null);
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [memberWallet, setMemberWallet] = useState("");
  const [addingMember, setAddingMember] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", description: "", status: "Active", deadline: "" });
  const [saving, setSaving] = useState(false);

  const isCreator =
    Boolean(account && project && account.toLowerCase() === project.creatorWallet.toLowerCase());
  const isMember =
    Boolean(
      account &&
        project &&
        (isCreator || project.members?.some((m) => m.toLowerCase() === account.toLowerCase()))
    );

  const loadProject = async () => {
    setLoading(true);
    try {
      const res = await api.getProject(id);
      setProject(res.project);
      setContributions(res.contributions || []);
      setEditForm({
        title: res.project.title,
        description: res.project.description,
        status: res.project.status,
        deadline: res.project.deadline ? res.project.deadline.slice(0, 10) : "",
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    const trimmed = memberWallet.trim();
    if (!isAddress(trimmed)) {
      toast.error("Please enter a valid Ethereum wallet address (0x...).");
      return;
    }
    if (!isAuthenticated) {
      toast.warning("Please sign in with your wallet first.");
      return;
    }
    if (!isCorrectNetwork) {
      toast.warning("Switch MetaMask to Hardhat Local (Chain ID 31337).");
      return;
    }

    setAddingMember(true);
    try {
      // 1. Add member on the smart contract (only creator succeeds!)
      await addMemberOnChain(project.projectId, trimmed);
      // 2. Sync to MongoDB
      await api.addProjectMember(project.projectId, trimmed);
      toast.success(`Added ${shortenAddress(trimmed)} to the project on-chain and in MongoDB.`);
      setMemberWallet("");
      await loadProject();
    } catch (err) {
      toast.error(parseContractError(err), "Failed to Add Member");
    } finally {
      setAddingMember(false);
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProject(project.projectId, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        status: editForm.status,
        deadline: editForm.deadline || null,
      });
      toast.success("Project details updated.");
      setEditing(false);
      await loadProject();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Project Details">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout title="Project Not Found">
        <div className="glass-card">
          <EmptyState
            icon={Blocks}
            title="Project not found"
            description="The requested project ID does not exist."
            action={
              <Link to="/projects" className="btn-primary">
                Back to Projects
              </Link>
            }
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={project.title}>
      <div className="space-y-6">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Projects
        </Link>

        {/* Project Overview Card */}
        <div className="glass-card p-6 sm:p-8">
          {!editing ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
                      {project.projectId}
                      <CopyButton text={project.projectId} />
                    </span>
                    <StatusBadge status={project.status} />
                    {project.onChainExists && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        On-Chain
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">{project.title}</h2>
                </div>

                <div className="flex items-center gap-2">
                  {isCreator && (
                    <button onClick={() => setEditing(true)} className="btn-secondary py-2">
                      <Edit3 className="w-4 h-4" />
                      Edit Details
                    </button>
                  )}
                  {isMember && (
                    <Link
                      to={`/contributions/new?projectId=${encodeURIComponent(project.projectId)}`}
                      className="btn-primary py-2"
                    >
                      <FilePlus2 className="w-4 h-4" />
                      Submit Proof
                    </Link>
                  )}
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>

              <div className="grid sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-navy-950/60 border border-indigo-500/15 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Project Creator
                  </p>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs text-indigo-200">
                    <span>{shortenAddress(project.creatorWallet, 6)}</span>
                    <CopyButton text={project.creatorWallet} />
                  </div>
                </div>
                <div className="rounded-xl bg-navy-950/60 border border-indigo-500/15 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                    Created / Deadline
                  </p>
                  <p className="text-xs text-slate-200 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    {new Date(project.createdAt).toLocaleDateString()}
                    {project.deadline ? ` → ${new Date(project.deadline).toLocaleDateString()}` : ""}
                  </p>
                </div>
                <HashDisplay label="Creation TX" value={project.onChainTxHash} />
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProject} className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Edit Project Details</h3>
              <div>
                <label className="label-text">Title</label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Description</label>
                <textarea
                  rows={3}
                  required
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Deadline</label>
                  <input
                    type="date"
                    value={editForm.deadline}
                    onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn-secondary py-2"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary py-2">
                  <Check className="w-4 h-4" /> {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Team Members */}
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                Team Members ({project.members?.length || 0})
              </h3>
            </div>

            <div className="space-y-2.5">
              {(project.members || []).map((addr) => {
                const owner = addr.toLowerCase() === project.creatorWallet.toLowerCase();
                return (
                  <div
                    key={addr}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-navy-950/60 border border-indigo-500/12"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-slate-200 truncate">
                        {shortenAddress(addr, 6)}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {owner ? "Project Creator" : "Team Member"}
                      </p>
                    </div>
                    <CopyButton text={addr} />
                  </div>
                );
              })}
            </div>

            {isCreator ? (
              <form onSubmit={handleAddMember} className="pt-3 border-t border-indigo-500/10 space-y-3">
                <label className="label-text">Add Member Wallet</label>
                <input
                  type="text"
                  value={memberWallet}
                  onChange={(e) => setMemberWallet(e.target.value)}
                  placeholder="0x..."
                  className="input-field font-mono text-xs"
                />
                <button
                  type="submit"
                  disabled={addingMember}
                  className="btn-primary w-full py-2 text-xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {addingMember ? "Authorizing on-chain..." : "Add Member On-Chain"}
                </button>
              </form>
            ) : (
              <p className="text-[11px] text-slate-500 pt-2 border-t border-indigo-500/10">
                Only the project creator ({shortenAddress(project.creatorWallet)}) can authorize new
                team members.
              </p>
            )}
          </div>

          {/* Contributions List */}
          <div className="glass-card lg:col-span-2 overflow-hidden">
            <div className="px-6 py-4 border-b border-indigo-500/12 flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">
                Contributions ({contributions.length})
              </h3>
              <span className="text-xs text-slate-400">
                {project.verifiedContributionCount || 0} verified on-chain
              </span>
            </div>

            {contributions.length ? (
              <div className="divide-y divide-indigo-500/10">
                {contributions.map((c) => (
                  <Link
                    key={c.contributionId}
                    to={`/contributions/${c.contributionId}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{c.title}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 mt-1">
                        <span className="font-mono text-indigo-300">{c.contributionId}</span>
                        <span>{c.category}</span>
                        <span className="font-mono">{shortenAddress(c.contributorWallet)}</span>
                        <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <StatusBadge status={c.transactionStatus} />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FilePlus2}
                title="No contributions recorded yet"
                description="Authorized team members can submit their work here to register cryptographic proofs on the blockchain."
              />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
