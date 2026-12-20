import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpDown, Eye, History, Search, Trash2, X } from "lucide-react";
import { api } from "../services/api";
import { useToast } from "../context/ToastContext";
import RiskBadge from "../components/common/RiskBadge";
import ConfirmDialog from "../components/common/ConfirmDialog";
import EmptyState from "../components/common/EmptyState";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ExplainablePanel from "../components/analysis/ExplainablePanel";

export default function ScanHistoryPage() {
  const { addToast } = useToast();

  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");

  const [selectedScan, setSelectedScan] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchScans = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getScanHistory({
        type: typeFilter,
        q: search,
        sort: sortOrder,
      });
      setScans(data.scans || []);
    } catch (err) {
      addToast(err.message || "Failed to load scan history.", "error");
    } finally {
      setLoading(false);
    }
  }, [typeFilter, search, sortOrder, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchScans();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchScans]);

  const handleOpenDetail = async (scanId) => {
    try {
      const { scan } = await api.getScanDetail(scanId);
      setSelectedScan(scan);
    } catch (err) {
      addToast(err.message || "Could not load scan report.", "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteScan(deleteTarget.scanId);
      setScans((prev) => prev.filter((s) => s.scanId !== deleteTarget.scanId));
      if (selectedScan?.scanId === deleteTarget.scanId) setSelectedScan(null);
      addToast("Scan record deleted.", "success");
    } catch (err) {
      addToast(err.message || "Could not delete scan record.", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search, Filter, Sort Controls */}
      <div className="cyber-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scan summaries, domains, or risk levels..."
            className="cyber-input pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-2.5 text-xs font-medium text-slate-200"
            aria-label="Filter by scan type"
          >
            <option value="all">All Categories</option>
            <option value="message">Messages</option>
            <option value="url">URLs</option>
            <option value="email">Emails</option>
          </select>

          <button
            type="button"
            onClick={() => setSortOrder((s) => (s === "desc" ? "asc" : "desc"))}
            className="cyber-btn-secondary py-2.5 text-xs"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortOrder === "desc" ? "Newest First" : "Oldest First"}
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your personal scan history..." />
      ) : scans.length === 0 ? (
        <EmptyState
          icon={History}
          title="No Scan Records Found"
          description="Your scan records are private to your account. Try scanning a message, URL, or email, or clear your search filters."
        />
      ) : (
        <div className="cyber-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-navy-950/80 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Content Summary</th>
                  <th className="px-5 py-3.5">Risk</th>
                  <th className="px-5 py-3.5">Score</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {scans.map((scan) => (
                  <tr key={scan.scanId} className="hover:bg-navy-850/40 transition">
                    <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(scan.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-xs font-semibold uppercase text-cyan-300">
                        {scan.scanType}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs truncate text-xs text-slate-200">
                      {scan.contentSummary}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <RiskBadge level={scan.riskLevel} />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-white">
                      {scan.riskScore}/100
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-300 whitespace-nowrap">
                      {scan.isSimulated ? "Demo Heuristic" : "Live Verified"}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(scan.scanId)}
                          className="rounded-lg border border-slate-700 bg-navy-950 p-1.5 text-cyan-300 hover:border-cyan-400"
                          title="View detailed report"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(scan)}
                          className="rounded-lg border border-slate-700 bg-navy-950 p-1.5 text-rose-400 hover:border-rose-400"
                          title="Delete scan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detailed Scan Report Modal */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="cyber-card max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-5 border-slate-700">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <RiskBadge level={selectedScan.riskLevel} />
                  <span className="text-xs font-mono text-slate-400">
                    Score: {selectedScan.riskScore}/100
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">Detailed Scan Report</h3>
                <p className="text-xs text-slate-400">
                  {new Date(selectedScan.createdAt).toLocaleString()} • Mode:{" "}
                  {selectedScan.analysisMode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white"
                aria-label="Close report"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-navy-950 p-4 text-xs font-mono text-slate-200 break-words">
              {selectedScan.contentSummary}
            </div>

            <p className="text-sm text-slate-200">{selectedScan.explanation}</p>

            {selectedScan.findings?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-white">Detected Indicators</h4>
                {selectedScan.findings.map((f, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-800 bg-navy-950/70 p-3 text-xs space-y-1"
                  >
                    <p className="font-semibold text-cyan-300">
                      {f.threatCategory} ({f.severity})
                    </p>
                    <p className="text-slate-300">{f.explanation}</p>
                  </div>
                ))}
              </div>
            )}

            {selectedScan.details?.explanationPanel && (
              <ExplainablePanel panel={selectedScan.details.explanationPanel} />
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        danger
        title="Delete Scan Record?"
        message="This removes the selected scan permanently from your history. Other users never had access to it."
        confirmLabel="Delete Record"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
