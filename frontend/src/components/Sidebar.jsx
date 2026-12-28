import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  FilePlus2,
  History,
  ShieldCheck,
  Users,
  X,
  ExternalLink,
} from "lucide-react";
import { Logo } from "./Logo";
import { getContractInfo } from "../services/blockchain";
import { shortenAddress } from "../services/hash";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/contributions/new", label: "Submit Proof", icon: FilePlus2 },
  { to: "/contributions", label: "History", icon: History, end: true },
  { to: "/verify", label: "Verify Proof", icon: ShieldCheck },
  { to: "/team", label: "Team", icon: Users },
];

export function Sidebar({ open, onClose }) {
  const contract = getContractInfo();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-navy-900/95 backdrop-blur-xl border-r border-indigo-500/15 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-indigo-500/10">
          <Link to="/" onClick={onClose}>
            <Logo size="md" />
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/15 text-white border border-indigo-400/30 shadow-sm"
                      : "text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-indigo-500/10 space-y-3">
          <div className="rounded-xl bg-navy-950/70 border border-indigo-500/15 p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-slate-400">Smart Contract</span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                  contract.isDeployed
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-amber-500/15 text-amber-300"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    contract.isDeployed ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                {contract.isDeployed ? "Deployed" : "Pending"}
              </span>
            </div>
            <p className="text-[11px] font-mono text-indigo-300 truncate">
              {contract.isDeployed ? shortenAddress(contract.address, 6) : "Run deploy script"}
            </p>
            <p className="text-[10px] text-slate-500 mt-1">Chain ID: {contract.chainId}</p>
          </div>

          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <span>Back to Home</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>
    </>
  );
}
