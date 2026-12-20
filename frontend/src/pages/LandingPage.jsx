import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Globe2,
  Link2,
  Lock,
  LogIn,
  LogOut,
  MailWarning,
  MessageSquareWarning,
  Shield,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeControls from "../components/common/ThemeControls";

const FEATURES = [
  {
    icon: MessageSquareWarning,
    title: "AI Phishing Message Detector",
    desc: "Inspect suspicious SMS, WhatsApp, or social messages with highlighted risk phrases and clear explanations.",
  },
  {
    icon: Link2,
    title: "Smart SSRF-Safe URL Analyzer",
    desc: "Detect lookalike brand domains, URL shorteners, IP literals, and unsafe redirects without ever opening the link.",
  },
  {
    icon: MailWarning,
    title: "AI Scam Email Detector",
    desc: "Spot fake bank alerts, fraudulent internship/job offers, and risky attachment lures without sharing email passwords.",
  },
  {
    icon: Globe2,
    title: "Multilingual Detection (EN / TA / HI)",
    desc: "Submit threats and receive full explainable safety guidance directly in English, Tamil, or Hindi.",
  },
  {
    icon: Sparkles,
    title: "Explainable AI & Beginner Mode",
    desc: "See exactly which phrase triggered a warning, why scammers use it, and a one-click Beginner analogy.",
  },
  {
    icon: Users,
    title: "Community Threat Reporting",
    desc: "Anonymize and report emerging scams while viewing community trends—with spam and verification safeguards.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Paste Suspicious Content",
    desc: "Drop in a suspicious SMS, email, or link—no private account passwords or inbox access required.",
  },
  {
    step: "02",
    title: "Hybrid AI + Security Analysis",
    desc: "CYBERGUARD evaluates structural URL risks, social engineering lures, and multilingual context server-side.",
  },
  {
    step: "03",
    title: "Explainable Action Plan",
    desc: "Review color-coded phrase highlights, risk scores, uncertainty notes, and step-by-step safety advice.",
  },
];

const DEMO_STATS = [
  { label: "Phishing Indicators Cataloged", value: "12,400+", note: "Demo benchmark telemetry" },
  { label: "Supported Languages", value: "3", note: "English, Tamil, Hindi" },
  { label: "Avg. Explainable Scan Time", value: "< 1.5s", note: "Heuristic & AI pipeline" },
  { label: "Zero Unsafe Link Visits", value: "100%", note: "Strict SSRF & no-auto-open policy" },
];

export default function LandingPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-navy-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 shadow-cyber">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">CYBERGUARD</span>
              <span className="hidden sm:block text-[10px] tracking-widest uppercase text-cyan-400">
                Your Digital World. Our Intelligent Protection.
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-cyan-300 transition">Features</a>
            <a href="#how-it-works" className="hover:text-cyan-300 transition">How It Works</a>
            <a href="#why-cyberguard" className="hover:text-cyan-300 transition">Why CYBERGUARD</a>
            <Link to="/about" className="hover:text-cyan-300 transition">About</Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <ThemeControls />
            {user ? (
              <>
                <Link to="/dashboard" className="cyber-btn-primary px-3.5 py-2 text-xs sm:text-sm">
                  Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cyber-btn-secondary px-3 py-2 text-xs sm:text-sm hover:border-rose-500/50 hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" className="cyber-btn-secondary px-3.5 py-2 text-xs sm:text-sm">
                  <LogIn className="h-4 w-4" /> Log In
                </Link>
                <Link to="/auth?mode=register" className="cyber-btn-primary px-3.5 py-2 text-xs sm:text-sm">
                  <span className="hidden sm:inline">Start Scanning</span>
                  <span className="sm:hidden">Sign Up</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
              <ShieldCheck className="h-4 w-4" />
              AI-Powered Phishing, Scam & URL Threat Platform
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Stay Ahead of Digital Threats with{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-sky-400 bg-clip-text text-transparent">
                AI-Powered Protection.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Detect phishing, identify suspicious links, understand fraudulent messages, and
              protect yourself from online scams with intelligent cybersecurity analysis.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={user ? "/dashboard/message-scanner" : "/auth"}
                className="cyber-btn-primary px-6 py-3.5 text-base"
              >
                Start Scanning <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#features" className="cyber-btn-secondary px-6 py-3.5 text-base">
                Explore Features
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-400" /> English, Tamil & Hindi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-cyan-400" /> Privacy-First Redaction
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bot className="h-4 w-4 text-cyan-400" /> Explainable AI Insights
              </span>
            </div>
          </div>

          {/* Animated Cybersecurity Threat-Network Illustration */}
          <div className="relative">
            <div className="cyber-card relative overflow-hidden p-6 sm:p-8 border-cyan-500/25 shadow-cyber">
              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />
              <div className="absolute -left-16 -bottom-16 h-48 w-48 rounded-full bg-blue-600/20 blur-3xl" />

              <svg
                viewBox="0 0 440 300"
                className="w-full h-auto"
                aria-label="CYBERGUARD threat detection network illustration"
              >
                <defs>
                  <linearGradient id="cgLine" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                {/* Network edges */}
                <g stroke="url(#cgLine)" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.7">
                  <line x1="220" y1="150" x2="75" y2="65" />
                  <line x1="220" y1="150" x2="365" y2="65" />
                  <line x1="220" y1="150" x2="70" y2="235" />
                  <line x1="220" y1="150" x2="370" y2="235" />
                  <line x1="75" y1="65" x2="365" y2="65" opacity="0.35" />
                  <line x1="70" y1="235" x2="370" y2="235" opacity="0.35" />
                </g>

                {/* Pulse rings around shield core */}
                <circle cx="220" cy="150" r="64" fill="none" stroke="#06b6d4" strokeOpacity="0.22" strokeWidth="1.5">
                  <animate attributeName="r" values="52;74;52" dur="4s" repeatCount="indefinite" />
                  <animate attributeName="stroke-opacity" values="0.45;0.08;0.45" dur="4s" repeatCount="indefinite" />
                </circle>
                <circle cx="220" cy="150" r="44" fill="#0f1c3d" stroke="#38bdf8" strokeWidth="2" />
                <text x="220" y="146" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
                  CYBERGUARD
                </text>
                <text x="220" y="164" textAnchor="middle" fill="#38bdf8" fontSize="10">
                  AI SHIELD CORE
                </text>

                {/* Outer threat nodes */}
                <g>
                  <rect x="20" y="42" width="110" height="44" rx="10" fill="#0a142d" stroke="#f43f5e" strokeOpacity="0.7" />
                  <text x="75" y="61" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="700">PHISHING SMS</text>
                  <text x="75" y="75" textAnchor="middle" fill="#94a3b8" fontSize="9">Urgency Flagged</text>
                </g>
                <g>
                  <rect x="310" y="42" width="110" height="44" rx="10" fill="#0a142d" stroke="#f59e0b" strokeOpacity="0.7" />
                  <text x="365" y="61" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="700">SPOOFED URL</text>
                  <text x="365" y="75" textAnchor="middle" fill="#94a3b8" fontSize="9">paypa1-verify.xyz</text>
                </g>
                <g>
                  <rect x="18" y="212" width="112" height="44" rx="10" fill="#0a142d" stroke="#38bdf8" strokeOpacity="0.7" />
                  <text x="74" y="231" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">MULTILINGUAL</text>
                  <text x="74" y="245" textAnchor="middle" fill="#94a3b8" fontSize="9">EN • தமிழ் • हिन्दी</text>
                </g>
                <g>
                  <rect x="310" y="212" width="112" height="44" rx="10" fill="#0a142d" stroke="#10b981" strokeOpacity="0.7" />
                  <text x="366" y="231" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">EXPLAINABLE AI</text>
                  <text x="366" y="245" textAnchor="middle" fill="#94a3b8" fontSize="9">Clear Safety Steps</text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Demonstration Stats Banner */}
      <section className="border-y border-slate-800/80 bg-navy-900/50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Platform Telemetry Snapshot (Demonstration Metrics)
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_STATS.map((item) => (
              <div key={item.label} className="cyber-card p-5">
                <p className="text-2xl font-extrabold text-white">{item.value}</p>
                <p className="mt-1 text-sm font-semibold text-cyan-300">{item.label}</p>
                <p className="mt-1 text-xs text-slate-400">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Intelligent Defense Suite
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-white">
              Built to Detect, Explain, and Educate
            </h2>
            <p className="mt-3 text-slate-400">
              CYBERGUARD goes beyond binary "safe or unsafe" labels—explaining every suspicious
              phrase, link structure, and impersonation tactic in plain language.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="cyber-card p-6 hover:border-cyan-500/40 transition group"
              >
                <div className="mb-4 inline-flex rounded-xl bg-blue-600/15 p-3 text-cyan-400 group-hover:bg-cyan-500/20 transition">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-800/70 bg-navy-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-white">How CYBERGUARD Works</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-slate-400">
            Three secure steps from suspicious message to confident defensive action.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="cyber-card p-6">
                <span className="font-mono text-xs font-bold text-cyan-400">STEP {item.step}</span>
                <h3 className="mt-2 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose CYBERGUARD */}
      <section id="why-cyberguard" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="cyber-card p-8 sm:p-10 grid gap-8 lg:grid-cols-2 items-center border-cyan-500/25">
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                Why Choose CYBERGUARD
              </p>
              <h2 className="text-3xl font-extrabold text-white">
                Honest Security Guidance—Never False Guarantees
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Unlike generic chatbots, CYBERGUARD treats submitted content strictly as untrusted
                data, blocks SSRF/internal-IP URL attacks, scrubs accidental OTP/password secrets
                before saving history, and never claims a link is "100% safe" just because it uses
                HTTPS.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-navy-950/80 p-4">
                <Award className="h-5 w-5 text-cyan-400" />
                <h4 className="mt-2 text-sm font-bold text-white">Digital Safety Score</h4>
                <p className="mt-1 text-xs text-slate-400">
                  Track your personal cybersecurity awareness across 6 practical categories.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-navy-950/80 p-4">
                <Bot className="h-5 w-5 text-cyan-400" />
                <h4 className="mt-2 text-sm font-bold text-white">Defensive AI Assistant</h4>
                <p className="mt-1 text-xs text-slate-400">
                  Get instant answers on OTP safety, job scams, and post-click recovery.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-navy-950 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-cyan-400" />
            <div>
              <span className="text-sm font-bold text-white">CYBERGUARD</span>
              <span className="block text-xs text-slate-400">
                Your Digital World. Our Intelligent Protection.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
            <Link to="/about" className="hover:text-cyan-300 transition">About</Link>
            <a href="#features" className="hover:text-cyan-300 transition">Features</a>
            <Link to="/privacy" className="hover:text-cyan-300 transition">Privacy</Link>
            <Link to="/contact" className="hover:text-cyan-300 transition">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
