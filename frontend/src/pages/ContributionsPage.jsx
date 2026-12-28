import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, History, ShieldCheck, ExternalLink } from "lucide-react";
import { Layout } from "../components/Layout";
import { StatusBadge } from "../components/StatusBadge";
import { TableSkeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { api } from "../services/api";
import { CONTRIBUTION_CATEGORIES, shortenAddress, shortenHash } from "../services/hash";
import { useToast } from "../context/ToastContext";

export function ContributionsPage() {
  const toast = useToast();
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.listContributions({ search, status, category });
      setContributions(res.contributions || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, category]);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  return (
    <Layout title="Contribution History">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Contribution History</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Immutable audit log of submitted contributions and blockchain confirmation status.
            </p>
          </div>
          <Link to="/contributions/new" className="btn-primary">
            <Plus className="w-4 h-4" />
            Submit Contribution
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by contribution ID, title, or description..."
              className="input-field pl-10"
            />
          </form>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field md:w-52"
          >
            <option value="">All Categories</option>
            {CONTRIBUTION_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input-field md:w-44"
          >
            <option value="">All Statuses</option>
            <option value="confirmed">Verified</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="glass-card overflow-hidden">
          {loading ? (
            <TableSkeleton rows={6} />
          ) : contributions.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-950/50 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Contribution</th>
                    <th className="px-6 py-3">Project</th>
                    <th className="px-6 py-3">Contributor</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">TX Hash</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-500/10">
                  {contributions.map((item) => (
                    <tr
                      key={item.contributionId}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <Link
                          to={`/contributions/${item.contributionId}`}
                          className="font-medium text-white hover:text-indigo-300 transition-colors"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                          {item.contributionId}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-300">
                        <Link
                          to={`/projects/${item.projectId}`}
                          className="hover:text-indigo-300 transition-colors"
                        >
                          {item.projectTitle}
                        </Link>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-300">
                        {shortenAddress(item.contributorWallet)}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-300">{item.category}</td>
                      <td className="px-6 py-4 font-mono text-xs text-indigo-300">
                        {item.transactionHash ? shortenHash(item.transactionHash, 5) : "—"}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={item.transactionStatus} />
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/verify?id=${encodeURIComponent(item.contributionId)}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200"
                            title="Verify on blockchain"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Verify
                          </Link>
                          <Link
                            to={`/contributions/${item.contributionId}`}
                            className="text-slate-400 hover:text-white"
                            title="View details"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={History}
              title="No contributions found"
              description="Try adjusting your filters or submit a new contribution to anchor its proof on-chain."
              action={
                <Link to="/contributions/new" className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Submit Contribution
                </Link>
              }
            />
          )}
        </div>
      </div>
    </Layout>
  );
}
