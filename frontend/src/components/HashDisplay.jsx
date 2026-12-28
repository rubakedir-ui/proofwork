import { CopyButton } from "./CopyButton";
import { shortenHash } from "../services/hash";

export function HashDisplay({ label, value, truncate = true }) {
  if (!value) {
    return (
      <div className="rounded-xl bg-navy-950/60 border border-indigo-500/10 px-3.5 py-2.5">
        {label && <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">{label}</p>}
        <p className="text-xs font-mono text-slate-500 italic">Not recorded</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-navy-950/60 border border-indigo-500/15 px-3.5 py-2.5">
      {label && <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1">{label}</p>}
      <div className="flex items-center justify-between gap-2">
        <code className="text-xs font-mono text-indigo-200 break-all">
          {truncate ? shortenHash(value, 10) : value}
        </code>
        <CopyButton text={value} label={`Copy ${label || "hash"}`} />
      </div>
    </div>
  );
}
