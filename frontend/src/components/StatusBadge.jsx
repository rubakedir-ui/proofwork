import { CheckCircle2, Clock, XCircle, CircleDot, Archive } from "lucide-react";

export function StatusBadge({ status }) {
  const normalized = String(status || "").toLowerCase();

  const configs = {
    confirmed: {
      label: "Verified On-Chain",
      classes: "bg-emerald-500/12 text-emerald-300 border-emerald-500/30",
      icon: CheckCircle2,
    },
    verified: {
      label: "Verified",
      classes: "bg-emerald-500/12 text-emerald-300 border-emerald-500/30",
      icon: CheckCircle2,
    },
    pending: {
      label: "Pending Proof",
      classes: "bg-amber-500/12 text-amber-300 border-amber-500/30",
      icon: Clock,
    },
    failed: {
      label: "Failed",
      classes: "bg-rose-500/12 text-rose-300 border-rose-500/30",
      icon: XCircle,
    },
    active: {
      label: "Active",
      classes: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
      icon: CircleDot,
    },
    completed: {
      label: "Completed",
      classes: "bg-emerald-500/12 text-emerald-300 border-emerald-500/30",
      icon: CheckCircle2,
    },
    archived: {
      label: "Archived",
      classes: "bg-slate-500/15 text-slate-300 border-slate-500/30",
      icon: Archive,
    },
  };

  const config = configs[normalized] || {
    label: status || "Unknown",
    classes: "bg-slate-500/15 text-slate-300 border-slate-500/30",
    icon: CircleDot,
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${config.classes}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}
