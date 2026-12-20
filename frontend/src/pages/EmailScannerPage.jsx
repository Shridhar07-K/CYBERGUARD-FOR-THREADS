import React, { useState } from "react";
import { ClipboardPaste, Eraser, Globe2, Lock, MailWarning, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import { LANGUAGE_OPTIONS, SAMPLE_EMAILS } from "../data/sampleInputs";
import AnalysisResultCard from "../components/analysis/AnalysisResultCard";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function EmailScannerPage() {
  const { user, refreshNotifications } = useAuth();
  const { addToast } = useToast();

  const [content, setContent] = useState("");
  const [language, setLanguage] = useState(user?.preferredLanguage || "en");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [analyzedText, setAnalyzedText] = useState("");

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setContent(clip);
        addToast("Pasted email content from clipboard.", "info");
      }
    } catch {
      addToast("Please paste manually using Ctrl+V.", "info");
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      addToast("Please paste email subject/body text to scan.", "error");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const data = await api.analyzeEmail(content, language);
      setResult(data);
      setAnalyzedText(content);
      await refreshNotifications();
      addToast(`Email scan complete (${data.riskLevel}).`, "success");
    } catch (err) {
      addToast(err.message || "Email scan failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="cyber-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-blue-600/20 p-3 text-cyan-400">
              <MailWarning className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">AI Scam Email Detector</h2>
              <p className="mt-1 text-sm text-slate-400">
                Paste suspicious email headers, subjects, or body text to detect impersonation, fake job offers, and risky attachments.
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

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-navy-950/80 px-4 py-2.5 text-xs text-slate-300">
          <Lock className="h-4 w-4 text-cyan-400 shrink-0" />
          <span>
            Privacy Notice: CYBERGUARD never requests your email account password or inbox login. Only paste the email text you want inspected.
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_EMAILS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setContent(s.text);
                setResult(null);
              }}
              className="rounded-lg border border-slate-700/80 bg-navy-950/90 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-500/50 hover:text-cyan-300 transition"
            >
              {s.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <textarea
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste sender address, subject line, and email body here..."
            className="cyber-input leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2.5">
              <button type="button" onClick={handlePaste} className="cyber-btn-secondary">
                <ClipboardPaste className="h-4 w-4" /> Paste Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setContent("");
                  setResult(null);
                }}
                className="cyber-btn-secondary"
              >
                <Eraser className="h-4 w-4" /> Clear
              </button>
            </div>
            <button type="submit" disabled={loading} className="cyber-btn-primary px-6">
              <Search className="h-4 w-4" />
              {loading ? "Scanning Email..." : "Analyze Email"}
            </button>
          </div>
        </form>
      </div>

      {loading && <LoadingSpinner label="Analyzing email impersonation & fraud indicators..." />}
      {!loading && result && <AnalysisResultCard result={result} originalText={analyzedText} />}
    </div>
  );
}
