import React from "react";

const SEVERITY_HIGHLIGHT = {
  Critical: "bg-rose-500/25 border-b-2 border-rose-400 text-rose-100 hover:bg-rose-500/35",
  High: "bg-orange-500/25 border-b-2 border-orange-400 text-orange-100 hover:bg-orange-500/35",
  Medium: "bg-amber-400/20 border-b-2 border-amber-400 text-amber-100 hover:bg-amber-400/30",
  Low: "bg-cyan-500/20 border-b-2 border-cyan-400 text-cyan-100 hover:bg-cyan-500/30",
};

export default function HighlightedText({ text, findings = [], activeIndex, onSelectFinding }) {
  if (!text) return null;
  if (!findings.length) {
    return (
      <div className="rounded-xl border border-slate-800 bg-navy-950/80 p-4 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap break-words">
        {text}
      </div>
    );
  }

  // Locate non-overlapping spans safely using plain string indices (no HTML injection)
  const lowerText = text.toLowerCase();
  const spans = [];
  findings.forEach((finding, idx) => {
    const snippet = (finding.highlightedText || "").trim();
    if (!snippet) return;
    const pos = lowerText.indexOf(snippet.toLowerCase());
    if (pos === -1) return;
    const end = pos + snippet.length;
    const overlaps = spans.some((s) => !(end <= s.start || pos >= s.end));
    if (!overlaps) {
      spans.push({ start: pos, end, finding, idx });
    }
  });

  spans.sort((a, b) => a.start - b.start);

  const segments = [];
  let cursor = 0;
  spans.forEach((sp) => {
    if (sp.start > cursor) {
      segments.push({ type: "plain", value: text.slice(cursor, sp.start) });
    }
    segments.push({
      type: "highlight",
      value: text.slice(sp.start, sp.end),
      finding: sp.finding,
      idx: sp.idx,
    });
    cursor = sp.end;
  });
  if (cursor < text.length) {
    segments.push({ type: "plain", value: text.slice(cursor) });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>Click any highlighted phrase to inspect its risk contribution:</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Critical
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-400" /> High
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Medium
          </span>
        </div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-navy-950/90 p-4 text-sm leading-7 text-slate-200 whitespace-pre-wrap break-words">
        {segments.map((seg, i) => {
          if (seg.type === "plain") {
            return <React.Fragment key={i}>{seg.value}</React.Fragment>;
          }
          const cls = SEVERITY_HIGHLIGHT[seg.finding.severity] || SEVERITY_HIGHLIGHT.Medium;
          const isActive = activeIndex === seg.idx;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectFinding && onSelectFinding(seg.idx)}
              className={`inline rounded px-1 py-0.5 text-left font-medium transition ${cls} ${
                isActive ? "ring-2 ring-white/70" : ""
              }`}
              title={`${seg.finding.threatCategory}: ${seg.finding.explanation}`}
            >
              {seg.value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
