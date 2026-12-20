import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Award,
  Bot,
  Link2,
  MailWarning,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import RiskBadge from "../components/common/RiskBadge";
import DemoBanner from "../components/common/DemoBanner";
import LoadingSpinner from "../components/common/LoadingSpinner";

const PIE_COLORS = ["#06b6d4", "#f59e0b", "#f97316", "#f43f5e"];

export default function DashboardOverview() {
  const { user, systemStatus } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboardStats()
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading security telemetry..." />;

  const kpis = [
    {
      label: "Total Scans Performed",
      value: stats?.totalScans ?? 0,
      icon: Activity,
      accent: "text-cyan-400 bg-cyan-500/15",
    },
    {
      label: "Suspicious Messages Detected",
      value: stats?.suspiciousMessagesDetected ?? 0,
      icon: MessageSquareWarning,
      accent: "text-orange-400 bg-orange-500/15",
    },
    {
      label: "Suspicious URLs Identified",
      value: stats?.suspiciousUrlsIdentified ?? 0,
      icon: Link2,
      accent: "text-rose-400 bg-rose-500/15",
    },
    {
      label: "Digital Safety Score",
      value: stats?.digitalSafetyScore != null ? `${stats.digitalSafetyScore}/100` : "Not Taken",
      icon: Award,
      accent: "text-emerald-400 bg-emerald-500/15",
    },
  ];

  const quickTools = [
    {
      to: "/dashboard/message-scanner",
      label: "Message Scanner",
      desc: "SMS / WhatsApp / Multilingual",
      icon: MessageSquareWarning,
    },
    {
      to: "/dashboard/url-analyzer",
      label: "URL Analyzer",
      desc: "SSRF-safe link inspection",
      icon: Link2,
    },
    {
      to: "/dashboard/email-scanner",
      label: "Email Scanner",
      desc: "Impersonation & job scam check",
      icon: MailWarning,
    },
    {
      to: "/dashboard/assistant",
      label: "AI Security Assistant",
      desc: "Ask defensive security questions",
      icon: Bot,
    },
  ];

  return (
    <div className="space-y-6">
      <DemoBanner
        isSimulated={systemStatus.demoMode || stats?.isDemoData}
        modeNotice="Dashboard includes demonstration telemetry until live Firebase & Gemini credentials are configured."
      />

      {/* Welcome Banner */}
      <div className="cyber-card p-6 flex flex-wrap items-center justify-between gap-4 border-cyan-500/20">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Welcome back, {user?.name || "Defender"}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Analyze suspicious communications, verify links safely, and track your cybersecurity awareness.
          </p>
        </div>
        <Link to="/dashboard/message-scanner" className="cyber-btn-primary">
          <ShieldCheck className="h-4 w-4" /> New Threat Scan
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="cyber-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">{label}</p>
              <p className="mt-1.5 text-2xl font-extrabold text-white">{value}</p>
            </div>
            <div className={`rounded-xl p-3 ${accent}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Access Tools */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickTools.map(({ to, label, desc, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="cyber-card p-4 hover:border-cyan-500/50 transition flex items-start gap-3"
          >
            <div className="rounded-xl bg-blue-600/15 p-2.5 text-cyan-400 shrink-0">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{label}</h3>
              <p className="mt-0.5 text-xs text-slate-400">{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cyber-card p-6">
          <h3 className="text-base font-bold text-white mb-4">Threat Risk Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.threatDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {(stats?.threatDistribution || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a142d",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-slate-300">
            {(stats?.threatDistribution || []).map((item, idx) => (
              <span key={item.name} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                {item.name}: <strong>{item.value}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="cyber-card p-6">
          <h3 className="text-base font-bold text-white mb-4">Scans by Channel</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.scansByType || []}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a142d",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="count" fill="#06b6d4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Scans & Security Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cyber-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Scan History</h3>
            <Link to="/dashboard/history" className="text-xs font-semibold text-cyan-400 hover:underline">
              View All
            </Link>
          </div>
          {(stats?.recentScans || []).length === 0 ? (
            <p className="text-sm text-slate-400">No scans performed yet. Run your first scan above.</p>
          ) : (
            <div className="space-y-3">
              {stats.recentScans.map((scan) => (
                <div
                  key={scan.scanId}
                  className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase text-cyan-400">
                        {scan.scanType}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {new Date(scan.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-200 truncate">{scan.contentSummary}</p>
                  </div>
                  <div className="shrink-0 text-right space-y-1">
                    <RiskBadge level={scan.riskLevel} />
                    <p className="text-[11px] text-slate-400">Score: {scan.riskScore}/100</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cyber-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Security Alerts</h3>
            <Link to="/dashboard/community" className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> Community Trends
            </Link>
          </div>
          {(stats?.recentAlerts || []).length === 0 ? (
            <p className="text-sm text-slate-400">No active security alerts right now.</p>
          ) : (
            <div className="space-y-3">
              {stats.recentAlerts.map((alert) => (
                <div
                  key={alert.notificationId}
                  className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 flex items-start gap-3"
                >
                  <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">{alert.title}</p>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">{alert.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
