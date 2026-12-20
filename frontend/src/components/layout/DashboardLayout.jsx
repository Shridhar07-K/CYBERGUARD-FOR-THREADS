import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar, { SIDEBAR_ITEMS } from "./Sidebar";
import TopBar from "./TopBar";

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const activeItem =
    SIDEBAR_ITEMS.find((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to)
    ) || SIDEBAR_ITEMS[0];

  return (
    <div className="flex min-h-screen text-slate-100">
      <Sidebar openMobile={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex flex-1 flex-col min-w-0">
        <TopBar onOpenMobile={() => setMobileOpen(true)} title={activeItem.label} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
