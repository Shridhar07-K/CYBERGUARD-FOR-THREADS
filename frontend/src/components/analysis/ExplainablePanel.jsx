import React, { useState } from "react";
import { BookOpen, ChevronRight, HelpCircle, ShieldQuestion, Sparkles, UserCheck } from "lucide-react";

export default function ExplainablePanel({ panel }) {
  const [beginnerMode, setBeginnerMode] = useState(false);

  if (!panel) return null;

  const sections = [
    {
      icon: ShieldQuestion,
      title: "What makes this suspicious?",
      text: panel.whySuspicious,
    },
    {
      icon: UserCheck,
      title: "Why might the sender be impersonating someone?",
      text: panel.impersonationReason,
    },
    {
      icon: HelpCircle,
      title: "What information is it attempting to obtain?",
      text: panel.targetInformation,
    },
    {
      icon: ChevronRight,
      title: "What should you do next?",
      text: panel.nextSteps,
    },
  ];

  return (
    <div className="cyber-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Fraud Explanation Panel</h3>
            <p className="text-xs text-slate-400">
              Clear, human-readable reasoning behind the risk assessment
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setBeginnerMode((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            beginnerMode
              ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
              : "border-slate-700 bg-navy-850 text-slate-200 hover:border-cyan-500/50"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          {beginnerMode ? "Hide Beginner Explanation" : "Explain Like I'm a Beginner"}
        </button>
      </div>

      {beginnerMode && panel.beginnerExplanation && (
        <div className="rounded-xl border border-cyan-500/40 bg-gradient-to-r from-blue-950/70 to-cyan-950/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Beginner-Friendly Analogy
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
            {panel.beginnerExplanation}
          </p>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {sections.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 space-y-1.5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{title}</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{text || "Not enough context to determine."}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
