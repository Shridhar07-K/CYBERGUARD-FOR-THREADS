import React, { useState } from "react";
import { ArrowRight, CheckCircle2, GraduationCap, Lightbulb, RotateCcw, XCircle } from "lucide-react";
import { QUIZ_QUESTIONS } from "../data/quizData";

export default function AwarenessQuizPage() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const q = QUIZ_QUESTIONS[currentIdx];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === q.correctIndex;

  const handleSelect = (idx) => {
    if (hasAnswered) return;
    setSelectedOption(idx);
    setAnswers((prev) => [
      ...prev,
      {
        id: q.id,
        category: q.category,
        correct: idx === q.correctIndex,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((p) => p + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  if (finished) {
    const score = answers.filter((a) => a.correct).length;
    const total = QUIZ_QUESTIONS.length;
    const pct = Math.round((score / total) * 100);
    const weakTopics = answers.filter((a) => !a.correct).map((a) => a.category);

    return (
      <div className="cyber-card p-8 max-w-2xl mx-auto text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
          <GraduationCap className="h-9 w-9" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Awareness Quiz Complete
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-white">
            You Scored {score} / {total} ({pct}%)
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            {pct >= 80
              ? "Excellent phishing and scam defense instincts!"
              : "Good effort—review the topics below to sharpen your everyday scam detection."}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-navy-950/80 p-5 text-left space-y-2">
          <h3 className="text-sm font-bold text-white">Recommended Learning Topics</h3>
          {weakTopics.length === 0 ? (
            <p className="text-xs text-emerald-300">
              You answered every category correctly! Continue practicing with the CYBERGUARD Message & URL Scanners.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs text-amber-200">
              {[...new Set(weakTopics)].map((topic) => (
                <li key={topic}>• Review best practices for: {topic}</li>
              ))}
            </ul>
          )}
        </div>

        <button type="button" onClick={handleRestart} className="cyber-btn-primary">
          <RotateCcw className="h-4 w-4" /> Retake Awareness Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="cyber-card p-6 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-semibold text-cyan-300">
            {q.category}
          </span>
          <span className="text-slate-400">
            Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
            style={{ width: `${((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
          />
        </div>

        <h2 className="text-lg font-bold text-white leading-snug">{q.question}</h2>

        <div className="space-y-2.5 pt-2">
          {q.options.map((opt, idx) => {
            let cls = "border-slate-800 bg-navy-950/75 text-slate-200 hover:border-cyan-500/50";
            if (hasAnswered) {
              if (idx === q.correctIndex) {
                cls = "border-emerald-500/60 bg-emerald-500/15 text-emerald-100";
              } else if (idx === selectedOption) {
                cls = "border-rose-500/60 bg-rose-500/15 text-rose-100";
              } else {
                cls = "border-slate-800/60 bg-navy-950/40 text-slate-500";
              }
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm transition flex items-center justify-between gap-3 ${cls}`}
              >
                <span>{opt}</span>
                {hasAnswered && idx === q.correctIndex && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                )}
                {hasAnswered && idx === selectedOption && idx !== q.correctIndex && (
                  <XCircle className="h-5 w-5 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className="space-y-3 pt-2">
            <div
              className={`rounded-xl border p-4 text-sm ${
                isCorrect
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-100"
              }`}
            >
              <p className="font-bold">
                {isCorrect ? "Correct!" : "Not quite — here is why:"}
              </p>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed">{q.explanation}</p>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-xs text-cyan-100">
              <Lightbulb className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong>Security Tip:</strong> {q.tip}
              </span>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={handleNext} className="cyber-btn-primary">
                {currentIdx + 1 < QUIZ_QUESTIONS.length ? "Next Question" : "Finish Quiz"}{" "}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
