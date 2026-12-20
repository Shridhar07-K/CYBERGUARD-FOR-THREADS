import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Info, RefreshCw, TrendingUp } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { ASSESSMENT_CATEGORIES } from "../data/assessmentData";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function DigitalSafetyScorePage() {
  const { refreshNotifications } = useAuth();
  const { addToast } = useToast();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [takingAssessment, setTakingAssessment] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadHistory = async () => {
    try {
      const data = await api.getAssessmentHistory();
      setHistory(data.assessments || []);
      if (!data.assessments?.length) {
        setTakingAssessment(true);
      }
    } catch (err) {
      addToast(err.message || "Failed to load safety assessments.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const missing = ASSESSMENT_CATEGORIES.filter((c) => answers[c.key] == null);
    if (missing.length > 0) {
      addToast("Please answer all 6 awareness questions before submitting.", "error");
      return;
    }
    setSubmitting(true);
    try {
      await api.submitAssessment(answers);
      await loadHistory();
      await refreshNotifications();
      setTakingAssessment(false);
      addToast("Digital Safety Score updated!", "success");
    } catch (err) {
      addToast(err.message || "Submission failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading Digital Safety Score..." />;

  const latest = history[0] || null;
  const previous = history[1] || null;
  const delta = latest && previous ? latest.score - previous.score : null;

  const radarData = latest
    ? ASSESSMENT_CATEGORIES.map((cat) => ({
        subject: cat.label,
        score: latest.categoryScores?.[cat.key] ?? 0,
      }))
    : [];

  return (
    <div className="space-y-6">
      <div className="cyber-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-500/15 p-3 text-emerald-400">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Personalized Digital Safety Score</h2>
            <p className="mt-1 text-sm text-slate-400">
              Measures your cybersecurity awareness habits across 6 essential categories (0–100).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setAnswers({});
            setTakingAssessment((prev) => !prev);
          }}
          className="cyber-btn-secondary"
        >
          <RefreshCw className="h-4 w-4" />
          {takingAssessment ? "View Current Score" : "Retake Assessment"}
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-navy-900/70 px-4 py-3 text-xs text-slate-300">
        <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
        <span>
          This score reflects your self-assessed cybersecurity awareness and habits—not a hardware or OS audit of your entire device.
        </span>
      </div>

      {takingAssessment ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {ASSESSMENT_CATEGORIES.map((cat, idx) => (
            <div key={cat.key} className="cyber-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  {idx + 1}. {cat.label}
                </span>
              </div>
              <p className="text-sm font-medium text-white">{cat.question}</p>
              <div className="space-y-2">
                {cat.options.map((opt) => {
                  const selected = answers[cat.key] === opt.score;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [cat.key]: opt.score }))}
                      className={`w-full text-left rounded-xl border px-4 py-3 text-xs sm:text-sm transition ${
                        selected
                          ? "border-cyan-400 bg-cyan-500/15 text-white"
                          : "border-slate-800 bg-navy-950/70 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <button type="submit" disabled={submitting} className="cyber-btn-primary px-8 py-3">
            {submitting ? "Calculating Score..." : "Calculate & Save Digital Safety Score"}
          </button>
        </form>
      ) : (
        latest && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="cyber-card p-6 flex flex-col justify-between space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400">
                      Overall Awareness Score
                    </p>
                    <p className="mt-1 text-5xl font-extrabold text-cyan-300">
                      {latest.score}
                      <span className="text-lg text-slate-500">/100</span>
                    </p>
                  </div>
                  {delta !== null && (
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                        delta >= 0
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      <TrendingUp className="h-4 w-4" />
                      {delta >= 0 ? `+${delta}` : delta} vs previous ({previous.score})
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {ASSESSMENT_CATEGORIES.map((cat) => {
                    const val = latest.categoryScores?.[cat.key] ?? 0;
                    return (
                      <div key={cat.key} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">{cat.label}</span>
                          <span className="font-semibold text-white">{val}/100</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="cyber-card p-6">
                <h3 className="text-base font-bold text-white mb-2">Category Radar Breakdown</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#1e293b" />
                      <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={10} />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#06b6d4"
                        fill="#06b6d4"
                        fillOpacity={0.3}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0a142d",
                          borderColor: "#1e293b",
                          borderRadius: "12px",
                          color: "#f8fafc",
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="cyber-card p-6 space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                Improvement Recommendations
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                {(latest.recommendations || []).map((rec, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )
      )}
    </div>
  );
}
