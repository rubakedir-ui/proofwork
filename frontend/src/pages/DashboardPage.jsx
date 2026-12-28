import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  GitCommitHorizontal,
  Users,
  ShieldCheck,
  Plus,
  ArrowRight,
  AlertCircle,
  Activity,
  RefreshCw,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Layout } from "../components/Layout";
import { StatusBadge } from "../components/StatusBadge";
import { CardSkeleton, TableSkeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { WalletBanner } from "../components/WalletBanner";
import { api } from "../services/api";
import { shortenAddress } from "../services/hash";

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const [healthRes, statsRes] = await Promise.allSettled([api.health(), api.getStats()]);
      if (healthRes.status === "fulfilled") setHealth(healthRes.value);
      if (statsRes.status === "fulfilled") {
        setData(statsRes.value);
      } else {
        setError(statsRes.reason?.message || "Failed to load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = data?.stats || {
    totalProjects: 0,
    activeProjects: 0,
    totalContributions: 0,
    teamMembers: 0,
    verifiedRecords: 0,
    pendingRecords: 0,
    verificationRate: 0,
  };

  const statCards = [
    {
      label: "Total Projects",
      value: stats.totalProjects,
      hint: `${stats.activeProjects} active`,
      icon: FolderKanban,
      accent: "from-indigo-500/20 to-blue-500/10 text-indigo-300 border-indigo-400/25",
    },
    {
      label: "Total Contributions",
      value: stats.totalContributions,
      hint: `${stats.pendingRecords} pending confirmation`,
      icon: GitCommitHorizontal,
      accent: "from-violet-500/20 to-purple-500/10 text-violet-300 border-violet-400/25",
    },
    {
      label: "Team Members",
      value: stats.teamMembers,
      hint: "Unique contributor wallets",
      icon: Users,
      accent: "from-cyan-500/20 to-indigo-500/10 text-cyan-300 border-cyan-400/25",
    },
    {
      label: "Blockchain Verified",
      value: stats.verifiedRecords,
      hint: `${stats.verificationRate}% verification rate`,
      icon: ShieldCheck,
      accent: "from-emerald-500/20 to-teal-500/10 text-emerald-300 border-emerald-400/25",
    },
  ];

  return (
    <Layout title="Dashboard">
      <div className="space-y-6">
        <WalletBanner />

        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Overview</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Real-time project metrics anchored to MongoDB Atlas and the ProofWork smart contract.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={loadDashboard} className="btn-secondary py-2 px-3" title="Refresh data">
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link to="/contributions/new" className="btn-primary py-2">
              <Plus className="w-4 h-4" />
              Submit Contribution
            </Link>
          </div>
        </div>

        {/* System Status Strip */}
        {health && (
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="glass-card px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-slate-400">MongoDB Atlas</span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  health.database?.connected ? "text-emerald-300" : "text-amber-300"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    health.database?.connected ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                {health.database?.connected
                  ? `Connected (${health.database.name || "db"})`
                  : health.database?.configured
                    ? "Connection error"
                    : "Not configured (.env)"}
              </span>
            </div>
            <div className="glass-card px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-slate-400">Blockchain Node</span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  health.blockchain?.connected ? "text-emerald-300" : "text-amber-300"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    health.blockchain?.connected ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                {health.blockchain?.connected
                  ? `Chain ${health.blockchain.chainId} · Block #${health.blockchain.blockNumber}`
                  : "Offline / not deployed"}
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-rose-100">Could not load live metrics</p>
              <p className="text-xs text-rose-200/80 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
            : statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className="glass-card-hover p-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-medium text-slate-400">{card.label}</span>
                      <div
                        className={`w-9 h-9 rounded-xl bg-gradient-to-br border flex items-center justify-center ${card.accent}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-white tracking-tight">{card.value}</p>
                    <p className="text-xs text-slate-400 mt-1">{card.hint}</p>
                  </div>
                );
              })}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="glass-card p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-white">Contribution Activity</h3>
                <p className="text-xs text-slate-400">Last 14 days (total vs. verified on-chain)</p>
              </div>
              <Activity className="w-4 h-4 text-indigo-400" />
            </div>

            <div className="h-64 w-full">
              {data?.activityChart?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.activityChart}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorVerified" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0d1530",
                        border: "1px solid rgba(99,102,241,0.25)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#f1f5f9",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="contributions"
                      name="Submitted"
                      stroke="#818cf8"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorTotal)"
                    />
                    <Area
                      type="monotone"
                      dataKey="verified"
                      name="Verified"
                      stroke="#34d399"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorVerified)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  Activity chart will populate as contributions are recorded.
                </div>
              )}
            </div>
          </div>

          <div className="glass-card p-6">
            <div className="mb-5">
              <h3 className="text-base font-semibold text-white">By Category</h3>
              <p className="text-xs text-slate-400">Distribution of recorded work</p>
            </div>
            <div className="h-64 w-full">
              {data?.categoryBreakdown?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.categoryBreakdown.slice(0, 6)}
                    layout="vertical"
                    margin={{ left: 10, right: 16 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.08)" />
                    <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      stroke="#94a3b8"
                      fontSize={10}
                      width={96}
                      tickFormatter={(v) => (v.length > 14 ? `${v.slice(0, 14)}…` : v)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0d1530",
                        border: "1px solid rgba(99,102,241,0.25)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#f1f5f9",
                      }}
                    />
                    <Bar dataKey="count" name="Contributions" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center px-4">
                  No categories recorded yet. Submit your first contribution to see insights.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Contributions */}
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-indigo-500/12 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Recent Contributions</h3>
              <p className="text-xs text-slate-400">Latest team submissions across projects</p>
            </div>
            <Link
              to="/contributions"
              className="text-xs font-medium text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={4} />
          ) : data?.recentContributions?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-950/50 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Contribution</th>
                    <th className="px-6 py-3">Project</th>
                    <th className="px-6 py-3">Contributor</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-500/10">
                  {data.recentContributions.map((item) => (
                    <tr
                      key={item.contributionId}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-6 py-3.5">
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
                      <td className="px-6 py-3.5 text-slate-300 text-xs">{item.projectTitle}</td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-300">
                        {shortenAddress(item.contributorWallet)}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-300">{item.category}</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={item.transactionStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={GitCommitHorizontal}
              title="No contributions yet"
              description="Create a project and submit your first team contribution to record its cryptographic proof on the blockchain."
              action={
                <Link to="/projects" className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Create a Project
                </Link>
              }
            />
          )}
        </div>
      </div>
    </Layout>
  );
}
