import React, { useState } from "react";
import {
  CheckCircle2,
  Globe2,
  LogOut,
  Moon,
  Palette,
  Save,
  Server,
  Settings as SettingsIcon,
  Shield,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BACKGROUND_STYLES, WEBSITE_THEMES, useTheme } from "../context/ThemeContext";
import { LANGUAGE_OPTIONS } from "../data/sampleInputs";

export default function SettingsPage() {
  const { user, systemStatus, updateSettings, logout } = useAuth();
  const {
    mode,
    setMode,
    websiteTheme,
    setWebsiteTheme,
    backgroundStyle,
    setBackgroundStyle,
  } = useTheme();
  const { addToast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || "en");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      addToast("Display name must be at least 2 characters.", "error");
      return;
    }
    setSaving(true);
    try {
      await updateSettings({ name: name.trim(), preferredLanguage });
      addToast("Profile and language preferences saved.", "success");
    } catch (err) {
      addToast(err.message || "Could not save settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="cyber-card p-6 flex items-center gap-3">
        <div className="rounded-xl bg-blue-600/20 p-3 text-cyan-400">
          <SettingsIcon className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Account & Security Settings</h2>
          <p className="text-sm text-slate-400">
            Manage your profile, default analysis language, and backend integration status.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="cyber-card p-6 space-y-5">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <User className="h-4 w-4 text-cyan-400" /> Profile & Multilingual Preferences
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="cyber-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="cyber-input opacity-60 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Globe2 className="h-4 w-4 text-cyan-400" /> Default Explanation Language
          </label>
          <select
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value)}
            className="cyber-input max-w-sm"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label} ({opt.native})
              </option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={saving} className="cyber-btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Preferences"}
        </button>
      </form>

      {/* Appearance, Theme & Background Customization */}
      <div className="cyber-card p-6 space-y-5">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Palette className="h-4 w-4 text-cyan-400" /> Appearance, Website Theme & Background
        </h3>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-300">Display Mode</p>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            <button
              type="button"
              onClick={() => {
                setMode("dark");
                addToast("Switched to Dark Mode.", "info");
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                mode === "dark"
                  ? "border-cyan-400 bg-cyan-500/15 text-white"
                  : "border-slate-800 bg-navy-950/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              <Moon className="h-4 w-4 text-cyan-400" /> Dark Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("light");
                addToast("Switched to Light Mode.", "info");
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                mode === "light"
                  ? "border-cyan-400 bg-cyan-500/15 text-white"
                  : "border-slate-800 bg-navy-950/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              <Sun className="h-4 w-4 text-amber-400" /> Light Mode
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-300">Website Color Theme</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {WEBSITE_THEMES.map((t) => {
              const active = websiteTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setWebsiteTheme(t.id);
                    addToast(`Applied ${t.name} theme.`, "info");
                  }}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                    active
                      ? "border-cyan-400 bg-cyan-500/15"
                      : "border-slate-800 bg-navy-950/70 hover:border-slate-700"
                  }`}
                >
                  <span className={`h-8 w-8 rounded-lg bg-gradient-to-br ${t.swatch} shrink-0`} />
                  <div>
                    <p className="text-xs font-bold text-white">{t.name}</p>
                    <p className="text-[11px] text-slate-400">{t.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-300">Background Style</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {BACKGROUND_STYLES.map((bg) => {
              const active = backgroundStyle === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    setBackgroundStyle(bg.id);
                    addToast(`Background set to ${bg.name}.`, "info");
                  }}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    active
                      ? "border-cyan-400 bg-cyan-500/15"
                      : "border-slate-800 bg-navy-950/70 hover:border-slate-700"
                  }`}
                >
                  <p className="text-xs font-bold text-white">{bg.name}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{bg.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Integration Status Card */}
      <div className="cyber-card p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Server className="h-4 w-4 text-cyan-400" /> Cloud & AI Integration Status
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-4">
            <p className="text-xs text-slate-400">Google Gemini AI</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
              <CheckCircle2
                className={`h-4 w-4 ${
                  systemStatus.geminiLive ? "text-emerald-400" : "text-amber-400"
                }`}
              />
              {systemStatus.geminiLive ? "Connected (Live Gemini)" : "Heuristic Demo Fallback"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-4">
            <p className="text-xs text-slate-400">Firebase Auth & Firestore</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
              <Shield
                className={`h-4 w-4 ${
                  systemStatus.firebaseLive ? "text-emerald-400" : "text-amber-400"
                }`}
              />
              {systemStatus.firebaseLive ? "Connected (Live Firestore)" : "Local Demo Store Active"}
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-400">
          To switch from Demo Mode to live cloud services, populate <code className="text-cyan-300">GEMINI_API_KEY</code> and Firebase credentials in <code className="text-cyan-300">backend/.env</code> and <code className="text-cyan-300">frontend/.env</code>.
        </p>
      </div>

      <div className="cyber-card p-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Session Control</h3>
          <p className="text-xs text-slate-400">Sign out of your current CYBERGUARD session.</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );
}
