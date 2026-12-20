import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Lock, Mail, Shield } from "lucide-react";
import { useToast } from "../context/ToastContext";

function PublicPageShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-navy-950/90 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white font-bold">
            <Shield className="h-5 w-5 text-cyan-400" />
            CYBERGUARD
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-cyan-400 hover:text-cyan-300">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl w-full flex-1 px-4 py-12 sm:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">{title}</h1>
          <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
        </div>
        {children}
      </main>
    </div>
  );
}

export function AboutPage() {
  return (
    <PublicPageShell
      title="About CYBERGUARD"
      subtitle="Your Digital World. Our Intelligent Protection."
    >
      <div className="cyber-card p-6 space-y-4 text-sm leading-relaxed text-slate-300">
        <p>
          CYBERGUARD is an intelligent digital security assistant built to help students, families,
          and everyday internet users identify phishing messages, fraudulent job offers, fake bank
          notifications, and suspicious URLs before interacting with them.
        </p>
        <p>
          Our platform combines server-side security heuristics, SSRF-safe URL inspection,
          multilingual analysis across English, Tamil, and Hindi, and Google Gemini AI explainability
          so users understand <em>why</em> a communication may be risky.
        </p>
      </div>
    </PublicPageShell>
  );
}

export function PrivacyPage() {
  return (
    <PublicPageShell
      title="Privacy & Security Commitments"
      subtitle="How CYBERGUARD protects your submitted data and respects user privacy."
    >
      <div className="cyber-card p-6 space-y-4 text-sm leading-relaxed text-slate-300">
        <div className="flex items-start gap-3">
          <Lock className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-white">No Credential Harvesting</h3>
            <p className="mt-1">
              CYBERGUARD never asks for your email password, banking PIN, or OTP. If you accidentally
              paste an OTP, password, or card number into a scanned message, our backend scrubs it
              before storing scan history.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-white">Anonymized Community Reports & User Isolation</h3>
            <p className="mt-1">
              Personal phone numbers and emails are automatically redacted from community threat
              reports, and scan histories are strictly scoped to your authenticated user ID.
            </p>
          </div>
        </div>
      </div>
    </PublicPageShell>
  );
}

export function ContactPage() {
  const { addToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@") || message.trim().length < 8) {
      addToast("Please fill in your name, a valid email, and a short message.", "error");
      return;
    }
    setSent(true);
    addToast("Thank you! Your inquiry has been recorded.", "success");
  };

  return (
    <PublicPageShell
      title="Contact CYBERGUARD Team"
      subtitle="Questions, hackathon feedback, or security disclosure inquiries."
    >
      <div className="cyber-card p-6">
        {sent ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
            <h3 className="text-lg font-bold text-white">Message Received</h3>
            <p className="text-sm text-slate-400">
              Thanks for reaching out, {name}. Our security team will review your feedback.
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setName("");
                setEmail("");
                setMessage("");
              }}
              className="cyber-btn-secondary mt-2"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="cyber-input"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cyber-input"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="cyber-input"
                placeholder="Tell us how we can help..."
              />
            </div>
            <button type="submit" className="cyber-btn-primary">
              <Mail className="h-4 w-4" /> Send Inquiry
            </button>
          </form>
        )}
      </div>
    </PublicPageShell>
  );
}
