import React from "react";
import { Link } from "react-router-dom";
import { LogIn, LogOut, Menu, ShieldCheck } from "lucide-react";
import NotificationBell from "./NotificationBell";
import ThemeControls from "../common/ThemeControls";
import { useAuth } from "../../context/AuthContext";

export default function TopBar({ onOpenMobile, title }) {
  const { user, systemStatus, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-navy-950/80 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-xl border border-slate-800 bg-navy-900 p-2 text-slate-300 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-bold text-white">{title}</h1>
          <p className="hidden sm:block text-xs text-slate-400">
            CYBERGUARD Protection Console
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <span
          className={`hidden xl:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
            systemStatus.demoMode
              ? "border-amber-500/35 bg-amber-500/10 text-amber-300"
              : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {systemStatus.demoMode ? "Demo Mode Active" : "Live Cloud Mode"}
        </span>
        <ThemeControls />
        <NotificationBell />
        {user ? (
          <>
            <div className="hidden md:flex items-center gap-2 rounded-xl border border-slate-800 bg-navy-900 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-bold text-white">
                {(user?.name || "U")[0].toUpperCase()}
              </div>
              <span className="text-xs font-medium text-slate-200 max-w-[120px] truncate">
                {user?.name || "User"}
              </span>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-navy-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:text-rose-300 transition"
              title="Log Out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </>
        ) : (
          <Link to="/auth" className="cyber-btn-primary px-3 py-2 text-xs">
            <LogIn className="h-4 w-4" /> Log In
          </Link>
        )}
      </div>
    </header>
  );
}
