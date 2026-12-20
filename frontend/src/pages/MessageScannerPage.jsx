import React, { useState } from "react";
import { ClipboardPaste, Eraser, Globe2, MessageSquareWarning, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import { LANGUAGE_OPTIONS, SAMPLE_MESSAGES } from "../data/sampleInputs";
import AnalysisResultCard from "../components/analysis/AnalysisResultCard";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function MessageScannerPage() {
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
        addToast("Pasted message from clipboard.", "info");
      } else {
        addToast("Clipboard is empty.", "info");
      }
    } catch {
      addToast("Clipboard access blocked by browser—press Ctrl+V inside the text box.", "info");
    }
  };

  const handleClear = () => {
    setContent("");
    setResult(null);
    setAnalyzedText("");
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      addToast("Please paste or type at least 5 characters to analyze.", "error");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const data = await api.analyzeMessage(content, language);
      setResult(data);
      setAnalyzedText(content);
      await refreshNotifications();
      addToast(`Message analyzed (${data.riskLevel}).`, "success");
    } catch (err) {
      addToast(err.message || "Failed to analyze message.", "error");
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
              <MessageSquareWarning className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                AI Phishing & Multilingual Message Detector
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Paste suspicious SMS, WhatsApp, or social messages in English, Tamil, or Hindi for explainable threat detection.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-cyan-400" />
            <label htmlFor="msg-lang" className="text-xs font-semibold text-slate-300">
              Explanation Language:
            </label>
            <select
              id="msg-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-1.5 text-xs font-medium text-white focus:border-cyan-400 focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} ({opt.native})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sample Scam Presets */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Try Multilingual Samples:
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_MESSAGES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setContent(sample.text);
                  setLanguage(sample.language);
                  setResult(null);
                }}
                className="rounded-lg border border-slate-700/80 bg-navy-950/90 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-500/50 hover:text-cyan-300 transition"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <textarea
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste any suspicious SMS, WhatsApp, or Telegram message here (e.g., bank KYC warning, prize alert, job offer)..."
            className="cyber-input leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={handlePaste} className="cyber-btn-secondary">
                <ClipboardPaste className="h-4 w-4" /> Paste Message
              </button>
              <button type="button" onClick={handleClear} className="cyber-btn-secondary">
                <Eraser className="h-4 w-4" /> Clear
              </button>
            </div>

            <button type="submit" disabled={loading} className="cyber-btn-primary px-6">
              <Search className="h-4 w-4" />
              {loading ? "Analyzing..." : "Analyze Message"}
            </button>
          </div>
        </form>
      </div>

      {loading && <LoadingSpinner label="Running multilingual phishing & explainable AI analysis..." />}
      {!loading && result && <AnalysisResultCard result={result} originalText={analyzedText} />}
    </div>
  );
}
