import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Flag, Lock, ShieldAlert, Users } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import LoadingSpinner from "../components/common/LoadingSpinner";

const REPORT_TYPES = [
  { value: "suspicious_url", label: "Suspicious URL" },
  { value: "scam_message", label: "Scam Message" },
  { value: "fraud_job", label: "Fraudulent Job Offer" },
  { value: "fake_payment", label: "Fake Payment Notification" },
  { value: "impersonation", label: "Impersonation Attempt" },
];

const STATUS_BADGE = {
  pending_review: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  community_flagged_unverified: "border-orange-500/40 bg-orange-500/10 text-orange-300",
  reviewed_warning: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  dismissed: "border-slate-600 bg-slate-800/70 text-slate-400",
};

export default function CommunityReportsPage() {
  const { user, refreshNotifications } = useAuth();
  const { addToast } = useToast();

  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [disclaimer, setDisclaimer] = useState("");
  const [loading, setLoading] = useState(true);

  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  // Submission form state
  const [reportType, setReportType] = useState("suspicious_url");
  const [content, setContent] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      const data = await api.getCommunityReports({ type: filterType, status: filterStatus });
      setReports(data.reports || []);
      setStats(data.stats || null);
      setDisclaimer(data.disclaimer || "");
    } catch (err) {
      addToast(err.message || "Could not load community reports.", "error");
    } finally {
      setLoading(false);
    }
  }, [filterType, filterStatus, addToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (content.trim().length < 6) {
      addToast("Please enter at least 6 characters describing the suspicious URL or scam.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitCommunityReport({ reportType, content, description });
      addToast(res.message || "Report submitted.", "success");
      setContent("");
      setDescription("");
      await loadReports();
      await refreshNotifications();
    } catch (err) {
      addToast(err.message || "Could not submit report.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (reportId, newStatus) => {
    try {
      await api.moderateCommunityReport(reportId, newStatus);
      addToast(`Report status updated to ${newStatus.replace(/_/g, " ")}.`, "success");
      await loadReports();
    } catch (err) {
      addToast(err.message || "Moderation failed.", "error");
    }
  };

  const chartData = REPORT_TYPES.map((t) => ({
    name: t.label.replace("Suspicious ", "").replace(" Attempt", "").replace(" Notification", ""),
    reports: stats?.byCategory?.[t.value] || 0,
  }));

  const canModerate = user?.role === "moderator" || user?.userId?.startsWith("demo-") || user?.userId?.startsWith("user-");

  return (
    <div className="space-y-6">
      {/* Header & Privacy Note */}
      <div className="cyber-card p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600/20 p-3 text-cyan-400">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Community Threat Reporting</h2>
              <p className="text-sm text-slate-400">
                Report emerging scams safely. Personal details are anonymized automatically before publishing.
              </p>
            </div>
          </div>
          {stats && (
            <div className="flex gap-4">
              <div className="rounded-xl border border-slate-800 bg-navy-950 px-4 py-2 text-center">
                <p className="text-[11px] text-slate-400">Unique Threats</p>
                <p className="text-lg font-extrabold text-white">{stats.uniqueReports}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-navy-950 px-4 py-2 text-center">
                <p className="text-[11px] text-slate-400">Total Reports</p>
                <p className="text-lg font-extrabold text-cyan-300">{stats.totalSubmissions}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-navy-950/80 px-4 py-2.5 text-xs text-slate-300">
          <Lock className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
          <span>
            {disclaimer ||
              "Reports are anonymized and never automatically declare a URL malicious until moderated."}
          </span>
        </div>
      </div>

      {/* Form + Trends Chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="cyber-card p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Flag className="h-4 w-4 text-cyan-400" /> Submit Anonymized Threat Report
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Threat Category
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="cyber-input"
            >
              {REPORT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Suspicious URL or Scam Snippet (emails/phones/OTPs auto-redacted)
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="e.g., https://fake-bank-reward.xyz or scam message summary..."
              className="cyber-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Optional Context / How You Received It
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Received via SMS claiming points expire tonight"
              className="cyber-input"
            />
          </div>

          <button type="submit" disabled={submitting} className="cyber-btn-primary w-full">
            {submitting ? "Anonymizing & Submitting..." : "Submit Threat Report"}
          </button>
        </form>

        <div className="cyber-card p-6 flex flex-col">
          <h3 className="text-base font-bold text-white mb-4">Community Threat Trends</h3>
          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a142d",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="reports" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Community Feed & Moderation Controls */}
      <div className="cyber-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-white">Recent Anonymized Reports</h3>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-1.5 text-xs text-slate-200"
              aria-label="Filter by threat category"
            >
              <option value="all">All Categories</option>
              {REPORT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-1.5 text-xs text-slate-200"
              aria-label="Filter by moderation status"
            >
              <option value="all">All Statuses</option>
              <option value="pending_review">Pending Review</option>
              <option value="community_flagged_unverified">Community Flagged (Unverified)</option>
              <option value="reviewed_warning">Reviewed Warning</option>
              <option value="dismissed">Dismissed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading community threat feed..." />
        ) : reports.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No community reports match the current filters.
          </p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.reportId}
                className="rounded-xl border border-slate-800 bg-navy-950/75 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                      {REPORT_TYPES.find((t) => t.value === rep.reportType)?.label || rep.reportType}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[rep.status] || STATUS_BADGE.pending_review
                      }`}
                    >
                      {rep.status.replace(/_/g, " ")}
                    </span>
                    {rep.isSampleDemo && (
                      <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                        Sample Demo Data
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {rep.reportCount} report{rep.reportCount === 1 ? "" : "s"} •{" "}
                    {new Date(rep.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="font-mono text-xs text-slate-200 break-words bg-navy-900 rounded-lg px-3 py-2">
                  {rep.anonymizedContent}
                </p>

                {rep.description && (
                  <p className="text-xs text-slate-400">{rep.description}</p>
                )}

                {canModerate && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/70">
                    <span className="text-[11px] text-slate-500 mr-1">Moderation:</span>
                    <button
                      type="button"
                      onClick={() => handleModerate(rep.reportId, "reviewed_warning")}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-500/20"
                    >
                      <ShieldAlert className="h-3 w-3" /> Confirm Warning
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerate(rep.reportId, "community_flagged_unverified")}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-300 hover:bg-amber-500/20"
                    >
                      <AlertCircle className="h-3 w-3" /> Flag Unverified
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerate(rep.reportId, "dismissed")}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
