import React from "react";
import { AlertOctagon, AlertTriangle, Info, ShieldAlert } from "lucide-react";

const RISK_STYLES = {
  "Critical Risk": {
    badge: "border-rose-500/50 bg-rose-500/15 text-rose-300",
    bar: "from-rose-500 to-red-600",
    text: "text-rose-400",
    Icon: AlertOctagon,
  },
  "High Risk": {
    badge: "border-orange-500/50 bg-orange-500/15 text-orange-300",
    bar: "from-orange-500 to-amber-500",
    text: "text-orange-400",
    Icon: ShieldAlert,
  },
  "Medium Risk": {
    badge: "border-amber-400/50 bg-amber-400/15 text-amber-300",
    bar: "from-amber-400 to-yellow-500",
    text: "text-amber-300",
    Icon: AlertTriangle,
  },
  "Low Risk": {
    badge: "border-cyan-500/50 bg-cyan-500/15 text-cyan-300",
    bar: "from-cyan-400 to-blue-500",
    text: "text-cyan-300",
    Icon: Info,
  },
};

export function getRiskStyle(level) {
  return RISK_STYLES[level] || RISK_STYLES["Low Risk"];
}

export default function RiskBadge({ level }) {
  const style = getRiskStyle(level);
  const { Icon } = style;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${style.badge}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {level || "Low Risk"}
    </span>
  );
}
