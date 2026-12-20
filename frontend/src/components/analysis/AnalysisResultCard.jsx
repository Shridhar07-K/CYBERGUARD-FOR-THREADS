import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Cpu, Info, Link2, Lock, ShieldAlert } from "lucide-react";
import RiskBadge, { getRiskStyle } from "../common/RiskBadge";
import DemoBanner from "../common/DemoBanner";
import HighlightedText from "./HighlightedText";
import ExplainablePanel from "./ExplainablePanel";

export default function AnalysisResultCard({ result, originalText }) {
  const [selectedIdx, setSelectedIdx] = useState(null);

  if (!result) return null;

  const riskStyle = getRiskStyle(result.riskLevel);
  const findings = result.findings || [];

  return (
    <div className="space-y-5">
      <DemoBanner isSimulated={result.isSimulated} modeNotice={result.modeNotice} />

      {result.secretRedactionApplied && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <Lock className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <span>{result.secretWarning}</span>
        </div>
      )}

      {/* Top Score & Risk Classification Card */}
      <div className="cyber-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <RiskBadge level={result.riskLevel} />
              {result.detectedLanguage && (
                <span className="rounded-full border border-slate-700 bg-navy-850 px-3 py-1 text-xs text-slate-300">
                  Input Script: {result.detectedLanguage}
                </span>
              )}
              <span className="rounded-full border border-slate-700 bg-navy-850 px-3 py-1 text-xs text-slate-300">
                Confidence: {result.confidence}%
              </span>
            </div>
            <h3 className="text-lg font-bold text-white">
              {result.summary || result.securityExplanation}
            </h3>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-navy-950/90 px-5 py-3">
            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-slate-400">Risk Score</p>
              <p className={`text-3xl font-extrabold ${riskStyle.text}`}>
                {result.riskScore}
                <span className="text-sm font-medium text-slate-500">/100</span>
              </p>
            </div>
          </div>
        </div>

        {/* Progress gauge */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${riskStyle.bar} transition-all duration-500`}
            style={{ width: `${Math.max(4, result.riskScore)}%` }}
          />
        </div>

        {/* Uncertainty notice */}
        {result.uncertaintyNote && (
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 text-xs text-slate-300">
            <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
            <span>{result.uncertaintyNote}</span>
          </div>
        )}
      </div>

      {/* Inline Highlighted Text + Findings */}
      {originalText && (
        <div className="cyber-card p-6 space-y-4">
          <h3 className="text-base font-bold text-white">
            Explainable AI Highlighting ({findings.length} indicator{findings.length === 1 ? "" : "s"})
          </h3>
          <HighlightedText
            text={originalText}
            findings={findings}
            activeIndex={selectedIdx}
            onSelectFinding={setSelectedIdx}
          />
        </div>
      )}

      {/* Detailed Warning Findings */}
      {findings.length > 0 && (
        <div className="cyber-card p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-cyan-400" />
            Detected Warning Signs & Explanations
          </h3>
          <div className="space-y-3">
            {findings.map((f, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedIdx(idx)}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  selectedIdx === idx
                    ? "border-cyan-400 bg-cyan-500/10"
                    : "border-slate-800 bg-navy-950/70 hover:border-slate-700"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{f.threatCategory}</span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
                      Severity: {f.severity}
                    </span>
                    <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-cyan-300">
                      +{f.riskContribution} risk
                    </span>
                  </div>
                </div>
                {f.highlightedText && (
                  <p className="mt-2 rounded-lg bg-navy-900 px-3 py-1.5 font-mono text-xs text-amber-200 break-words">
                    “{f.highlightedText}”
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-300">{f.explanation}</p>
                {f.suggestedAction && (
                  <p className="mt-2 text-xs text-cyan-300">
                    Recommended Action: {f.suggestedAction}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detected Tactics & Extracted IOCs */}
      {(result.tactics?.length > 0 ||
        result.extractedIocs?.urls?.length > 0 ||
        result.extractedIocs?.emails?.length > 0 ||
        result.extractedIocs?.cryptoWallets?.length > 0 ||
        result.extractedIocs?.attachments?.length > 0) && (
        <div className="cyber-card p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="h-5 w-5 text-cyan-400" />
            Detected Threat Tactics & Extracted Artifacts (IOCs)
          </h3>

          {result.tactics?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {result.tactics.map((tac) => (
                <span
                  key={tac}
                  className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300"
                >
                  {tac}
                </span>
              ))}
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {result.extractedIocs?.urls?.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-4 space-y-2">
                <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Link2 className="h-3.5 w-3.5 text-cyan-400" />
                  Embedded Links Inspected ({result.extractedIocs.urls.length})
                </p>
                {result.extractedIocs.urls.map((u, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg bg-navy-900 px-3 py-1.5 text-xs"
                  >
                    <span className="font-mono text-amber-200 truncate">{u.url}</span>
                    <span className="shrink-0 font-semibold text-rose-300">
                      Risk {u.riskScore}/100
                    </span>
                  </div>
                ))}
              </div>
            )}

            {(result.extractedIocs?.emails?.length > 0 ||
              result.extractedIocs?.attachments?.length > 0 ||
              result.extractedIocs?.cryptoWallets?.length > 0) && (
              <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-4 space-y-2 text-xs">
                {result.extractedIocs.emails?.length > 0 && (
                  <div>
                    <p className="font-semibold text-slate-300">Extracted Email Addresses:</p>
                    <p className="mt-1 font-mono text-cyan-300 break-all">
                      {result.extractedIocs.emails.join(", ")}
                    </p>
                  </div>
                )}
                {result.extractedIocs.attachments?.length > 0 && (
                  <div>
                    <p className="font-semibold text-slate-300">Referenced Attachments:</p>
                    <p className="mt-1 font-mono text-rose-300 break-all">
                      {result.extractedIocs.attachments.join(", ")}
                    </p>
                  </div>
                )}
                {result.extractedIocs.cryptoWallets?.length > 0 && (
                  <div>
                    <p className="font-semibold text-slate-300">Crypto Wallet Addresses:</p>
                    <p className="mt-1 font-mono text-amber-300 break-all">
                      {result.extractedIocs.cryptoWallets.join(", ")}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fraud Message Explanation Panel */}
      <ExplainablePanel panel={result.explanationPanel} />

      {/* Recommended Safety Actions */}
      {result.recommendedActions?.length > 0 && (
        <div className="cyber-card p-6 space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            Recommended Safety Actions
          </h3>
          <ul className="space-y-2">
            {result.recommendedActions.map((act, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                <span>{act}</span>
              </li>
            ))}
          </ul>
          {result.disclaimer && (
            <p className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              {result.disclaimer}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
