import React from "react";
import { Shield } from "lucide-react";

export default function EmptyState({ icon: Icon = Shield, title, description, action }) {
  return (
    <div className="cyber-card flex flex-col items-center justify-center p-10 text-center">
      <div className="mb-4 rounded-2xl border border-slate-700/70 bg-navy-850 p-4 text-cyan-400">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
