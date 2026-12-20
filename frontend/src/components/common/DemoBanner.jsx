import React from "react";
import { FlaskConical, Sparkles } from "lucide-react";

export default function DemoBanner({ isSimulated, modeNotice }) {
  if (!isSimulated) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
        <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>{modeNotice || "Live AI & Threat Intelligence Mode active."}</span>
      </div>
    );
  }

  return (
    <div className="flex items-start sm:items-center gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
      <FlaskConical className="h-4 w-4 shrink-0 text-amber-400 mt-0.5 sm:mt-0" />
      <span>
        <strong className="font-semibold text-amber-100">Demonstration Mode (Simulated):</strong>{" "}
        {modeNotice ||
          "Using server-side cybersecurity heuristics & sample telemetry. Configure GEMINI_API_KEY and Firebase credentials in .env for live cloud verification."}
      </span>
    </div>
  );
}
