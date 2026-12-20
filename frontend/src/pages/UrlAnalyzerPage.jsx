import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Globe2, Link2, Lock, Search, ShieldAlert, Unlock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import { LANGUAGE_OPTIONS, SAMPLE_URLS } from "../data/sampleInputs";
import RiskBadge, { getRiskStyle } from "../components/common/RiskBadge";
import DemoBanner from "../components/common/DemoBanner";
import ExplainablePanel from "../components/analysis/ExplainablePanel";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function UrlAnalyzerPage() {
  const { user, refreshNotifications } = useAuth();
  const { addToast } = useToast();

  const [url, setUrl] = useState("");
  const [language, setLanguage] = useState(user?.preferredLanguage || "en");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      addToast("Please enter a URL to inspect.", "error");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const data = await api.analyzeUrl(url.trim(), language);
      setResult(data);
      await refreshNotifications();
      addToast(`URL inspected (${data.riskLevel}).`, "success");
    } catch (err) {
      addToast(err.message || "Failed to analyze URL.", "error");
    } finally {
      setLoading(false);
    }
  };

  const riskStyle = result ? getRiskStyle(result.riskLevel) : null;

  return (
    <div className="space-y-6">
      <div className="cyber-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-blue-600/20 p-3 text-cyan-400">
              <Link2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Smart SSRF-Safe URL Analyzer</h2>
              <p className="mt-1 text-sm text-slate-400">
                Inspect suspicious links for lookalike domains, shorteners, IP literals, and reputation signals. CYBERGUARD never opens submitted URLs in your browser.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-cyan-400" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-1.5 text-xs font-medium text-white focus:border-cyan-400 focus:outline-none"
              aria-label="Explanation language"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} ({opt.native})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_URLS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setUrl(s.url);
                setResult(null);
              }}
              className="rounded-lg border border-slate-700/80 bg-navy-950/90 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-500/50 hover:text-cyan-300 transition"
            >
              {s.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example-login-check.xyz/verify"
            className="cyber-input font-mono text-xs sm:text-sm flex-1"
          />
          <button type="submit" disabled={loading} className="cyber-btn-primary shrink-0 px-6">
            <Search className="h-4 w-4" />
            {loading ? "Inspecting..." : "Analyze URL"}
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner label="Inspecting domain structure & SSRF policies safely..." />}

      {!loading && result && (
        <div className="space-y-5">
          <DemoBanner isSimulated={result.isSimulated} modeNotice={result.modeNotice} />

          <div className="cyber-card p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <RiskBadge level={result.riskLevel} />
                  <span className="rounded-full border border-slate-700 bg-navy-850 px-3 py-1 text-xs text-slate-300">
                    Confidence: {result.confidence}%
                  </span>
                </div>
                {/* Submitted URL rendered strictly as non-clickable text */}
                <p className="rounded-xl border border-slate-800 bg-navy-950 px-3.5 py-2 font-mono text-xs text-cyan-200 break-all">
                  {result.submittedUrl}
                </p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {result.securityExplanation}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-navy-950/90 px-5 py-3 text-right shrink-0">
                <p className="text-xs uppercase tracking-wider text-slate-400">Risk Score</p>
                <p className={`text-3xl font-extrabold ${riskStyle.text}`}>
                  {result.riskScore}
                  <span className="text-sm font-medium text-slate-500">/100</span>
                </p>
              </div>
            </div>

            {/* Domain Metadata Grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5">
                <p className="text-[11px] text-slate-400">Hostname</p>
                <p className="mt-1 font-mono text-xs font-semibold text-white break-all">
                  {result.domainInfo?.hostname || "N/A"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5">
                <p className="text-[11px] text-slate-400">Transport (Signal Only)</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
                  {result.domainInfo?.usesHttps ? (
                    <>
                      <Lock className="h-3.5 w-3.5 text-cyan-400" /> HTTPS (Encrypted, not proof of trust)
                    </>
                  ) : (
                    <>
                      <Unlock className="h-3.5 w-3.5 text-rose-400" /> Plain HTTP (Unencrypted)
                    </>
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5">
                <p className="text-[11px] text-slate-400">Subdomain Depth</p>
                <p className="mt-1 text-xs font-semibold text-white">
                  {result.domainInfo?.subdomainDepth ?? 0} level(s)
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5">
                <p className="text-[11px] text-slate-400">SSRF Policy Status</p>
                <p className="mt-1 text-xs font-semibold text-white">
                  {result.domainInfo?.isSsrfBlocked
                    ? "Blocked Internal/Private Target"
                    : "Public Network Syntax"}
                </p>
              </div>
            </div>

            {result.reputation?.summary && (
              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 text-xs text-slate-300">
                <strong className="text-cyan-300">Threat Intelligence Check:</strong>{" "}
                {result.reputation.summary}
              </div>
            )}

            {result.uncertaintyNote && (
              <p className="text-xs text-slate-400 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
                {result.uncertaintyNote}
              </p>
            )}
          </div>

          {result.indicators?.length > 0 && (
            <div className="cyber-card p-6 space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-400" />
                Detected URL Indicators ({result.indicators.length})
              </h3>
              <div className="space-y-2.5">
                {result.indicators.map((ind, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{ind.category}</p>
                      <p className="mt-1 text-xs text-slate-300">{ind.detail}</p>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                      {ind.severity} (+{ind.points})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <ExplainablePanel panel={result.explanationPanel} />

          {result.recommendedActions?.length > 0 && (
            <div className="cyber-card p-6 space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                Recommended Safety Actions
              </h3>
              <ul className="space-y-2 text-sm text-slate-200">
                {result.recommendedActions.map((act, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
