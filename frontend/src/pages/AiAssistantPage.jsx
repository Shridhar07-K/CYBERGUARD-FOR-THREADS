import React, { useState } from "react";
import { Bot, Globe2, Send, Sparkles, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import { LANGUAGE_OPTIONS } from "../data/sampleInputs";

const SUGGESTED_QUESTIONS = [
  "How do I identify phishing messages?",
  "How can I verify a suspicious job offer?",
  "Why should I never share my OTP?",
  "What should I do if I clicked a suspicious link?",
  "How can I secure my online accounts?",
];

export default function AiAssistantPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [language, setLanguage] = useState(user?.preferredLanguage || "en");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I am the CYBERGUARD AI Security Assistant. Ask me anything about spotting phishing messages, verifying job offers, OTP safety, or recovering after clicking a suspicious link.",
      mode: "intro",
    },
  ]);

  const sendQuestion = async (text) => {
    const trimmed = text.trim();
    if (trimmed.length < 2 || loading) return;

    const nextHistory = [...messages, { role: "user", content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await api.sendChat(trimmed, nextHistory, language);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply,
          mode: res.mode,
          isSimulated: res.isSimulated,
        },
      ]);
    } catch (err) {
      addToast(err.message || "Assistant could not respond.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="cyber-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-2.5 text-cyan-400">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">AI Cybersecurity Assistant</h2>
            <p className="text-xs text-slate-400">
              Beginner-friendly defensive guidance only—no offensive hacking instructions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-cyan-400" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-1.5 text-xs font-medium text-white"
              aria-label="Assistant language"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.native})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setMessages(messages.slice(0, 1))}
            className="cyber-btn-secondary py-1.5 px-3 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Chat
          </button>
        </div>
      </div>

      {/* Suggested Question Buttons */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-navy-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            {q}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="cyber-card flex flex-col h-[480px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white"
                    : "border border-slate-800 bg-navy-950/90 text-slate-200"
                }`}
              >
                {m.content}
                {m.isSimulated && (
                  <span className="mt-2 block text-[10px] text-amber-300/90">
                    Demo Defensive Assistant (Configure GEMINI_API_KEY for live Gemini replies)
                  </span>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-slate-800 bg-navy-950 px-4 py-3 text-xs text-cyan-300">
                Thinking securely...
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="border-t border-slate-800 p-4 flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a defensive cybersecurity question..."
            className="cyber-input flex-1"
          />
          <button type="submit" disabled={loading || !input.trim()} className="cyber-btn-primary px-5">
            <Send className="h-4 w-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
