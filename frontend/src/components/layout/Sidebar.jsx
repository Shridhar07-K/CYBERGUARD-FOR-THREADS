import React from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Award,
  Bot,
  GraduationCap,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  MailWarning,
  MessageSquareWarning,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const SIDEBAR_ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/message-scanner", label: "Message Scanner", icon: MessageSquareWarning },
  { to: "/dashboard/url-analyzer", label: "URL Analyzer", icon: Link2 },
  { to: "/dashboard/email-scanner", label: "Email Scanner", icon: MailWarning },
  { to: "/dashboard/assistant", label: "AI Security Assistant", icon: Bot },
  { to: "/dashboard/community", label: "Community Reports", icon: Users },
  { to: "/dashboard/safety-score", label: "Digital Safety Score", icon: Award },
  { to: "/dashboard/quiz", label: "Awareness Quiz", icon: GraduationCap },
  { to: "/dashboard/history", label: "Scan History", icon: History },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ openMobile, onCloseMobile }) {
  const { user, logout, systemStatus } = useAuth();

  return (
    <>
      {openMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800/80 bg-navy-900/95 backdrop-blur-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          openMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 shadow-cyber">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-white">
                CYBERGUARD
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-cyan-400">
                Threat Intelligence
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {SIDEBAR_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600/25 to-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                    : "text-slate-300 hover:bg-navy-850 hover:text-white border border-transparent"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800/80 p-4 space-y-3">
          <div className="rounded-xl border border-slate-800 bg-navy-950/80 px-3 py-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Engine Mode</span>
              <span
                className={`font-semibold ${
                  systemStatus.geminiLive ? "text-emerald-400" : "text-amber-300"
                }`}
              >
                {systemStatus.geminiLive ? "Gemini Live" : "Heuristic Demo"}
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-white truncate">
              {user?.name || "User"}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-navy-950/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
