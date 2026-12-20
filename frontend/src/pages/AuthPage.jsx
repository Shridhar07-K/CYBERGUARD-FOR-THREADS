import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, FlaskConical, Lock, Mail, Shield, User, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { LANGUAGE_OPTIONS } from "../data/sampleInputs";
import { isFirebaseClientConfigured } from "../config/firebase";
import ThemeControls from "../components/common/ThemeControls";

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState(initialMode); // login | register | forgot
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [submitting, setSubmitting] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleName, setGoogleName] = useState("Priya Sharma");
  const [googleEmail, setGoogleEmail] = useState("priya.google.demo@gmail.com");

  const { login, register, demoQuickSignIn, signInWithGoogle, forgotPassword, systemStatus } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
        addToast("Signed in to CYBERGUARD.", "success");
        navigate("/dashboard");
      } else if (mode === "register") {
        await register(name, email, password, preferredLanguage);
        addToast("Account created! Welcome to CYBERGUARD.", "success");
        navigate("/dashboard");
      } else {
        const res = await forgotPassword(email);
        addToast(res.message || "Reset instructions sent.", "info", 6000);
        setMode("login");
      }
    } catch (err) {
      addToast(err.message || "Authentication failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    try {
      await demoQuickSignIn();
      addToast("Signed in with Demo Account.", "success");
      navigate("/dashboard");
    } catch (err) {
      addToast(err.message || "Demo sign-in failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    if (isFirebaseClientConfigured) {
      setSubmitting(true);
      try {
        await signInWithGoogle();
        addToast("Signed in with Google.", "success");
        navigate("/dashboard");
      } catch (err) {
        if (err?.code !== "auth/popup-closed-by-user") {
          addToast(err.message || "Google sign-in failed.", "error");
        }
      } finally {
        setSubmitting(false);
      }
    } else {
      setGoogleModalOpen(true);
    }
  };

  const handleGoogleDemoSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signInWithGoogle({ name: googleName, email: googleEmail });
      setGoogleModalOpen(false);
      addToast("Signed in with Google (Demo Mode).", "success");
      navigate("/dashboard");
    } catch (err) {
      addToast(err.message || "Google demo sign-in failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between gap-2">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 hidden sm:inline">
              {isFirebaseClientConfigured ? "Firebase Auth" : "Demo Auth"}
            </span>
            <ThemeControls compact />
          </div>
        </div>

        <div className="cyber-card p-7 space-y-6 border-slate-800">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-400 shadow-cyber">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">
              {mode === "login"
                ? "Sign In to CYBERGUARD"
                : mode === "register"
                ? "Create Your Security Account"
                : "Reset Password"}
            </h1>
            <p className="text-xs text-slate-400">
              Your Digital World. Our Intelligent Protection.
            </p>
          </div>

          {systemStatus?.backendOffline && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
              <span>
                Backend API is not reachable on <code className="text-rose-100">http://127.0.0.1:5000</code>. Start it with{" "}
                <code className="text-rose-100">backend\venv\Scripts\python.exe backend\app.py</code>.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="cyber-input pl-10"
                    placeholder="Alex Rivera"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cyber-input pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {mode !== "forgot" && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="cyber-input pl-10"
                    placeholder="Minimum 6 characters"
                  />
                </div>
              </div>
            )}

            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Preferred Explanation Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="cyber-input"
                >
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label} ({l.native})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="cyber-btn-primary w-full py-3"
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Account"
                : "Send Reset Link"}
            </button>
          </form>

          {mode !== "forgot" && (
            <div className="space-y-3">
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-800" />
                <span className="mx-3 shrink-0 text-[11px] uppercase tracking-wider text-slate-500">
                  or continue with
                </span>
                <div className="flex-grow border-t border-slate-800" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleClick}
                className="cyber-btn-secondary w-full py-2.5 font-semibold"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.15 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.03 14.02c-.25-.73-.39-1.51-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.56 0 9.04 0 11.7s.37 4.14 1.03 5.46l4-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.85 1.03 6.24l4 3.14c.98-2.94 3.73-4.63 6.97-4.63Z"
                  />
                </svg>
                Sign in with Google
              </button>
            </div>
          )}

          {!isFirebaseClientConfigured && (
            <div className="pt-2 border-t border-slate-800 space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={handleDemoLogin}
                className="cyber-btn-secondary w-full border-amber-500/35 text-amber-200 hover:border-amber-400"
              >
                <FlaskConical className="h-4 w-4 text-amber-400" />
                One-Click Demo Account Sign-In
              </button>
              <p className="text-[11px] text-center text-slate-400">
                Includes realistic sample scan history, safety score & community data (Demo Mode).
              </p>
              <p className="text-[11px] text-center text-slate-500 font-mono">
                Demo credentials: alex.demo@cyberguard.local / CyberGuard#2026
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            {mode === "login" ? (
              <>
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-cyan-400 hover:underline"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className="text-cyan-400 hover:underline"
                >
                  Need an account? Register
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-cyan-400 hover:underline mx-auto"
              >
                Already have an account? Sign In
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Demo Google Account Picker Modal */}
      {googleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="cyber-card max-w-md w-full p-6 space-y-5 border-slate-700">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">Sign in with Google (Demo Mode)</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Firebase OAuth keys are not configured. Choose or enter a Google demo profile to test Google Sign-In.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGoogleModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
                aria-label="Close Google sign-in modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleGoogleDemoSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Google Display Name
                </label>
                <input
                  type="text"
                  required
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  className="cyber-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Google Email
                </label>
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  className="cyber-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setGoogleModalOpen(false)}
                  className="cyber-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="cyber-btn-primary">
                  {submitting ? "Signing in..." : "Continue as Google User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
