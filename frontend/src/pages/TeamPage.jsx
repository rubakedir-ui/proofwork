import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, ShieldCheck, FolderKanban, ChevronDown, ChevronUp } from "lucide-react";
import { Layout } from "../components/Layout";
import { CopyButton } from "../components/CopyButton";
import { StatusBadge } from "../components/StatusBadge";
import { EmptyState } from "../components/EmptyState";
import { CardSkeleton } from "../components/Skeleton";
import { api } from "../services/api";
import { shortenAddress } from "../services/hash";
import { useToast } from "../context/ToastContext";

export function TeamPage() {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.getTeam();
        setMembers(res.members || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <Layout title="Team">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Team Members</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Project memberships, verified contribution totals, and activity history by wallet.
          </p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : members.length ? (
          <div className="space-y-4">
            {members.map((m) => {
              const isOpen = expanded === m.walletAddress;
              return (
                <div key={m.walletAddress} className="glass-card overflow-hidden">
                  <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border border-indigo-400/30 flex items-center justify-center font-mono text-xs font-bold text-indigo-200 shrink-0">
                        {m.walletAddress.slice(2, 4).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-mono font-semibold text-white truncate">
                            {shortenAddress(m.walletAddress, 6)}
                          </p>
                          <CopyButton text={m.walletAddress} label="Copy wallet address" />
                        </div>
                        {m.displayName && (
                          <p className="text-xs text-slate-400 mt-0.5">{m.displayName}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
                      <div>
                        <p className="text-slate-500">Projects</p>
                        <p className="font-semibold text-white flex items-center gap-1 mt-0.5">
                          <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
                          {m.projects.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Contributions</p>
                        <p className="font-semibold text-white mt-0.5">{m.contributionCount}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Verified</p>
                        <p className="font-semibold text-emerald-300 flex items-center gap-1 mt-0.5">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {m.verifiedCount}
                        </p>
                      </div>

                      <button
                        onClick={() => setExpanded(isOpen ? "" : m.walletAddress)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        {isOpen ? (
                          <>
                            Hide <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            History <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-indigo-500/12 bg-navy-950/50 p-5 sm:p-6 space-y-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                          Project Memberships
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {m.projects.map((p) => (
                            <Link
                              key={`${m.walletAddress}-${p.projectId}`}
                              to={`/projects/${p.projectId}`}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-navy-900 border border-indigo-500/20 hover:border-indigo-400/40 text-xs text-slate-200 transition-colors"
                            >
                              <span>{p.title}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                                {p.role}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                          Contribution History
                        </p>
                        {m.contributions.length ? (
                          <div className="space-y-2">
                            {m.contributions.map((c) => (
                              <Link
                                key={c.contributionId}
                                to={`/contributions/${c.contributionId}`}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl bg-navy-900/80 border border-indigo-500/15 hover:border-indigo-400/35 transition-colors"
                              >
                                <div>
                                  <p className="text-sm font-medium text-white">{c.title}</p>
                                  <p className="text-[11px] text-slate-400">
                                    {c.projectTitle} · {c.category} ·{" "}
                                    {new Date(c.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <StatusBadge status={c.transactionStatus} />
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">No contributions submitted yet.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-card">
            <EmptyState
              icon={Users}
              title="No team members yet"
              description="Once you create a project and add team member wallet addresses, their contributions and verification metrics will appear here."
              action={
                <Link to="/projects" className="btn-primary">
                  Go to Projects
                </Link>
              }
            />
          </div>
        )}
      </div>
    </Layout>
  );
}
