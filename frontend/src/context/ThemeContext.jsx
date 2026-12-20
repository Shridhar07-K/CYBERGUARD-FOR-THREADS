import React, { createContext, useContext, useEffect, useState } from "react";

export const WEBSITE_THEMES = [
  {
    id: "cyber-navy",
    name: "Cyber Navy",
    swatch: "from-blue-600 to-cyan-400",
    description: "Classic deep navy & electric cyan",
  },
  {
    id: "emerald-matrix",
    name: "Emerald Defense",
    swatch: "from-emerald-600 to-teal-400",
    description: "Clean emerald & teal security palette",
  },
  {
    id: "violet-sentinel",
    name: "Violet Sentinel",
    swatch: "from-indigo-600 to-violet-400",
    description: "Royal indigo & violet glow",
  },
  {
    id: "amber-obsidian",
    name: "Solar Amber",
    swatch: "from-amber-600 to-orange-400",
    description: "High-contrast obsidian & amber",
  },
];

export const BACKGROUND_STYLES = [
  { id: "aurora", name: "Aurora Glow", description: "Soft ambient dual-tone radial gradients" },
  { id: "grid", name: "Cyber Grid", description: "Subtle security matrix grid overlay" },
  { id: "minimal", name: "Clean Solid", description: "Distraction-free flat surface" },
];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem("cyberguard_mode") || "dark");
  const [websiteTheme, setWebsiteTheme] = useState(
    () => localStorage.getItem("cyberguard_theme") || "cyber-navy"
  );
  const [backgroundStyle, setBackgroundStyle] = useState(
    () => localStorage.getItem("cyberguard_bg") || "aurora"
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(mode);
    root.dataset.theme = websiteTheme;
    root.dataset.bg = backgroundStyle;

    localStorage.setItem("cyberguard_mode", mode);
    localStorage.setItem("cyberguard_theme", websiteTheme);
    localStorage.setItem("cyberguard_bg", backgroundStyle);
  }, [mode, websiteTheme, backgroundStyle]);

  const toggleMode = () => setMode((prev) => (prev === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        toggleMode,
        websiteTheme,
        setWebsiteTheme,
        backgroundStyle,
        setBackgroundStyle,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
