import React, { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, ShieldAlert, Users, Activity } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function NotificationBell() {
  const { notifications, unreadCount, markNotificationsRead } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const getCategoryIcon = (cat) => {
    if (cat === "security_alert") return <ShieldAlert className="h-4 w-4 text-rose-400" />;
    if (cat === "community_update") return <Users className="h-4 w-4 text-cyan-400" />;
    return <Activity className="h-4 w-4 text-blue-400" />;
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="relative rounded-xl border border-slate-800 bg-navy-900 p-2.5 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-300 transition"
        aria-label="Open notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-cyan-500 px-1 text-[11px] font-bold text-navy-950">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-700/80 bg-navy-900/95 p-4 shadow-2xl backdrop-blur-xl z-40">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-sm font-bold text-white">Notification Center</h4>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markNotificationsRead(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="mt-3 max-h-80 overflow-y-auto space-y-2.5">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No notifications yet. Scans and security alerts appear here.
              </p>
            ) : (
              notifications.slice(0, 10).map((n) => (
                <button
                  key={n.notificationId}
                  type="button"
                  onClick={() => !n.read && markNotificationsRead(n.notificationId)}
                  className={`w-full text-left rounded-xl border p-3 transition ${
                    n.read
                      ? "border-slate-800/70 bg-navy-950/50 opacity-75"
                      : "border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/15"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">{getCategoryIcon(n.category)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-cyan-400 shrink-0" />}
                      </div>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed">{n.message}</p>
                      <p className="mt-1.5 text-[10px] text-slate-500">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
