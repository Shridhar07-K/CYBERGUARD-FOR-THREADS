import React, { useEffect, useRef, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { BACKGROUND_STYLES, WEBSITE_THEMES, useTheme } from "../../context/ThemeContext";

export default function ThemeControls({ compact = false }) {
  const {
    mode,
    toggleMode,
    websiteTheme,
    setWebsiteTheme,
    backgroundStyle,
    setBackgroundStyle,
  } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div className="relative flex items-center gap-2" ref={containerRef}>
      {/* Light / Dark Mode Toggle */}
      <button
        type="button"
        onClick={toggleMode}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-navy-900 px-2.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition"
        title={mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        aria-label={mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {mode === "dark" ? (
          <>
            <Sun className="h-4 w-4 text-amber-400" />
            {!compact && <span className="hidden sm:inline">Light</span>}
          </>
        ) : (
          <>
            <Moon className="h-4 w-4 text-blue-500" />
            {!compact && <span className="hidden sm:inline">Dark</span>}
          </>
        )}
      </button>

      {/* Theme & Background Picker */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-navy-900 px-2.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition"
        title="Customize website theme and background"
        aria-label="Customize website theme and background"
      >
        <Palette className="h-4 w-4 text-cyan-400" />
        {!compact && <span className="hidden md:inline">Theme</span>}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-slate-700/80 bg-navy-900/95 p-4 shadow-2xl backdrop-blur-xl z-50 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Appearance & Background
            </span>
            <button
              type="button"
              onClick={toggleMode}
              className="text-[11px] font-semibold text-cyan-400 hover:underline"
            >
              {mode === "dark" ? "Use Light Mode" : "Use Dark Mode"}
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Website Color Theme
            </p>
            <div className="grid grid-cols-2 gap-2">
              {WEBSITE_THEMES.map((t) => {
                const active = websiteTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWebsiteTheme(t.id)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                      active
                        ? "border-cyan-400 bg-cyan-500/15 text-white font-semibold"
                        : "border-slate-800 bg-navy-950/70 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full bg-gradient-to-br ${t.swatch} shrink-0`} />
                    <span className="truncate flex-1">{t.name}</span>
                    {active && <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Background Style
            </p>
            <div className="space-y-1.5">
              {BACKGROUND_STYLES.map((bg) => {
                const active = backgroundStyle === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setBackgroundStyle(bg.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? "border-cyan-400 bg-cyan-500/15 text-white font-semibold"
                        : "border-slate-800 bg-navy-950/70 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span>{bg.name}</span>
                    {active && <Check className="h-3.5 w-3.5 text-cyan-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
