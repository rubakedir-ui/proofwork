import { ShieldCheck } from "lucide-react";

export function Logo({ size = "md", showText = true }) {
  const iconBox =
    size === "sm" ? "w-8 h-8 rounded-lg" : size === "lg" ? "w-11 h-11 rounded-2xl" : "w-9 h-9 rounded-xl";
  const iconSize = size === "sm" ? "w-4 h-4" : size === "lg" ? "w-6 h-6" : "w-5 h-5";
  const textSize = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/15`}
      >
        <ShieldCheck className={`${iconSize} text-white`} strokeWidth={2.2} />
      </div>
      {showText && (
        <span className={`${textSize} font-bold tracking-tight text-white`}>
          Proof<span className="gradient-text">Work</span>
        </span>
      )}
    </div>
  );
}
