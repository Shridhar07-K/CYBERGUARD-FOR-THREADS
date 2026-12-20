import React from "react";
import { ShieldCheck } from "lucide-react";

export default function LoadingSpinner({ label = "Analyzing threat vectors..." }) {
  return (
    <div className="cyber-card flex flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-cyan-500/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-slate-800 border-t-cyan-400" />
        <ShieldCheck className="h-6 w-6 text-cyan-300" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="mt-1 text-xs text-slate-400">
          Inspecting indicators safely without executing links or trusting unverified claims
        </p>
      </div>
    </div>
  );
}
