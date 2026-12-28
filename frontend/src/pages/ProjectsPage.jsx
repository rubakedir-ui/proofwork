import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Users,
  GitCommitHorizontal,
  Calendar,
  FolderKanban,
  X,
  Blocks,
} from "lucide-react";
import { Layout } from "../components/Layout";
import { StatusBadge } from "../components/StatusBadge";
import { EmptyState } from "../components/EmptyState";
import { CardSkeleton } from "../components/Skeleton";
import { WalletBanner } from "../components/WalletBanner";
import { api } from "../services/api";
import { createProjectOnChain, parseContractError } from "../services/blockchain";
import { useWallet } from "../hooks/useWallet";
import { useToast } from "../context/ToastContext";
import { shortenAddress } from "../services/hash";

export function ProjectsPage() {
  const toast = useToast();
  const { account, isAuthenticated, isCorrectNetwork, connectWallet, signInWithWallet } =
    useWallet();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    deadline: "",
    projectId: "",
  });
  const [creating, setCreating] = useState(false);
  const [stepMessage, setStepMessage] = useState("");

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.listProjects({ search, status: statusFilter });
      setProjects(res.projects || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadProjects();
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!account) {
      await connectWallet(true);
      return;
    }
    if (!isAuthenticated) {
      await signInWithWallet();
      return;
    }
    if (!isCorrectNetwork) {
      toast.warning("Please switch MetaMask to Hardhat Local (Chain ID 31337) first.");
      return;
    }

    const generatedId =
      form.projectId.trim() ||
      `proj-${form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 20)}-${Math.random().toString(36).slice(2, 6)}`;

    setCreating(true);
    try {
      setStepMessage("1/2 Confirm project creation in MetaMask...");
      const tx = await createProjectOnChain(generatedId);

      setStepMessage("2/2 Saving project metadata to MongoDB...");
      const res = await api.createProject({
        projectId: generatedId,
        title: form.title.trim(),
        description: form.description.trim(),
        deadline: form.deadline || null,
        onChainTxHash: tx.transactionHash,
      });

      toast.success(`Project "${res.project.title}" created and registered on-chain!`);
      setForm({ title: "", description: "", deadline: "", projectId: "" });
      setShowCreate(false);
      await loadProjects();
    } catch (err) {
      toast.error(parseContractError(err), "Project Creation Failed");
    } finally {
      setCreating(false);
      setStepMessage("");
    }
  };

  return (
    <Layout title="Projects">
      <div className="space-y-6">
        <WalletBanner requireAuth requireNetwork />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Group Projects</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Create projects on-chain, authorize team members, and track verified progress.
            </p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects by title, description, or ID..."
              className="input-field pl-10"
            />
          </form>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field sm:w-44"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        {/* Project Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : projects.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => (
              <Link
                key={project.projectId}
                to={`/projects/${project.projectId}`}
                className="glass-card-hover p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                      {project.projectId}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-indigo-500/10">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      {project.members?.length || 1} members
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <GitCommitHorizontal className="w-3.5 h-3.5 text-violet-400" />
                      {project.verifiedContributionCount || 0}/{project.contributionCount || 0} verified
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-mono">
                      Creator: {shortenAddress(project.creatorWallet)}
                    </span>
                    {project.deadline && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(project.deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="glass-card">
            <EmptyState
              icon={FolderKanban}
              title="No projects found"
              description="Get started by creating your first group project. It will be registered on the ProofWork smart contract so your team can submit immutable contribution proofs."
              action={
                <button onClick={() => setShowCreate(true)} className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Create First Project
                </button>
              }
            />
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-lg p-6 relative animate-slide-up">
            <button
              onClick={() => !creating && setShowCreate(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/25 flex items-center justify-center">
                <Blocks className="w-5 h-5 text-indigo-300" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Create New Project</h3>
                <p className="text-xs text-slate-400">
                  Registers ownership on the ProofWork smart contract
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="label-text">Project Title *</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., University Management System"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">Description *</label>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the project scope, goals, and deliverables..."
                  className="input-field resize-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Deadline (optional)</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Custom Project ID (optional)</label>
                  <input
                    type="text"
                    value={form.projectId}
                    onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                    placeholder="Auto-generated if empty"
                    className="input-field font-mono text-xs"
                  />
                </div>
              </div>

              {stepMessage && (
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-400/25 px-4 py-3 text-xs text-indigo-200 flex items-center gap-2.5">
                  <div className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin shrink-0" />
                  {stepMessage}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  disabled={creating}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="btn-primary">
                  {creating ? "Creating..." : "Create & Register On-Chain"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
