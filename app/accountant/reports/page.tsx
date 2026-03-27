"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Banknote,
  Smartphone,
  ShieldCheck,
  Gift,
  Calendar,
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
  Send,
  AlertCircle,
} from "lucide-react";

type ToastState = { message: string; type: "success" | "error" } | null;

type ReportRow = {
  date: string;
  totalRevenue: number;
  totalTransactions: number;
  paid: number;
  pending: number;
  rejected: number;
  free: number;
  byCash: number;
  byMobile: number;
  byInsurance: number;
  byFree: number;
};

type Summary = {
  totalRevenue: number;
  totalTransactions: number;
  totalPaid: number;
  totalPending: number;
  totalRejected: number;
  totalFree: number;
  byCash: number;
  byMobile: number;
  byInsurance: number;
  byFree: number;
};

type ReportData = {
  period: string;
  summary: Summary;
  report: ReportRow[];
};

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"daily" | "monthly">("daily");
  const [toast, setToast] = useState<ToastState>(null);
  const [submitting, setSubmitting] = useState(false);

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function handleSubmitToManager() {
    if (!data || !data.summary) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/accountant/manager-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          period,
          summary: data.summary,
          reportRows: data.report,
        }),
      });
      if (res.ok) {
        showToast(
          `${period === "daily" ? "Daily" : "Monthly"} report submitted to the manager successfully!`,
          "success",
        );
      } else {
        showToast("Failed to submit report.", "error");
      }
    } catch {
      showToast("Network error — please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function loadReport(p: "daily" | "monthly") {
    setLoading(true);
    try {
      const res = await fetch(`/api/accountant/reports?period=${p}`);
      if (res.ok) setData(await res.json());
    } catch {
      console.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport(period);
  }, [period]);

  const summary = data?.summary;
  const report = data?.report || [];

  return (
    <>
      {/* Toast */}
      {toast && (
        <div
          className={`toast ${toast.type === "success" ? "toast-success" : "toast-error"}`}
        >
          <span className="flex items-center gap-2">
            {toast.type === "success" ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {toast.message}
          </span>
        </div>
      )}

      {/* Header */}
      <div className="animate-fade mb-7">
        <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
          <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#8b5cf6,#6d28d9)] flex items-center justify-center">
            <BarChart3 size={22} color="#fff" />
          </div>
          Payment Reports
        </h1>
        <p className="text-[#64748b] text-[15px] mt-1.5">
          Generate and view daily or monthly payment summaries and breakdowns.
        </p>
      </div>

      {/* Period toggle + Submit to Manager */}
      <div
        className="animate-fade flex justify-between items-center flex-wrap gap-3 mb-6"
        style={{ animationDelay: ".05s" }}
      >
        <div className="inline-flex gap-1 bg-white p-1 rounded-[12px] border border-[#e2e8f0] shadow-sm">
          {(["daily", "monthly"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-[8px] text-[14px] border-none cursor-pointer transition-all duration-200 ${period === p
                ? "font-bold text-white bg-[linear-gradient(135deg,#0d9488,#0f766e)]"
                : "font-medium text-[#64748b] bg-transparent"
                }`}
            >
              <Calendar size={16} />
              {p === "daily" ? "Daily" : "Monthly"}
            </button>
          ))}
        </div>

        {/* Submit to Manager button */}
        <button
          className="btn btn-success px-6 py-3 text-[15px] shadow-[0_4px_14px_rgba(16,185,129,.25)]"
          disabled={submitting || loading || !data || report.length === 0}
          onClick={handleSubmitToManager}
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              <Send size={18} />
              Submit Report to Manager
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="py-[60px] text-center text-[#94a3b8]">
          <Loader2 size={32} className="animate-spin mx-auto mb-3" />
          <div>Generating report…</div>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div
            className="animate-fade grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6"
            style={{ animationDelay: ".1s" }}
          >
            {[
              {
                label: "Total Revenue",
                value: `$${(summary?.totalRevenue || 0).toFixed(2)}`,
                gradient: "linear-gradient(135deg, #0d9488, #06b6d4)",
                icon: TrendingUp,
              },
              {
                label: "Transactions",
                value: summary?.totalTransactions || 0,
                gradient: "linear-gradient(135deg, #1e3a5f, #0c2d48)",
                icon: DollarSign,
              },
              {
                label: "Paid",
                value: summary?.totalPaid || 0,
                gradient: "linear-gradient(135deg, #10b981, #059669)",
                icon: CheckCircle,
              },
              {
                label: "Pending",
                value: summary?.totalPending || 0,
                gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
                icon: Clock,
              },
            ].map((s, i) => (
              <div key={i} className="card flex items-center gap-4 p-5 px-6">
                <div
                  className="w-12 h-12 rounded-[12px] flex items-center justify-center flex-shrink-0"
                  style={{ background: s.gradient }}
                >
                  <s.icon size={22} color="#fff" />
                </div>
                <div>
                  <div className="text-[12px] font-semibold text-[#94a3b8] uppercase tracking-[.04em]">
                    {s.label}
                  </div>
                  <div className="text-[24px] font-extrabold text-[#0c2d48]">
                    {s.value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Payment method breakdown */}
          <div
            className="animate-fade grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6"
            style={{ animationDelay: ".15s" }}
          >
            {[
              {
                label: "Cash Payments",
                value: summary?.byCash || 0,
                icon: Banknote,
                color: "#10b981",
                bg: "#ecfdf5",
              },
              {
                label: "Mobile Banking",
                value: summary?.byMobile || 0,
                icon: Smartphone,
                color: "#06b6d4",
                bg: "#ecfeff",
              },
              {
                label: "Insurance",
                value: summary?.byInsurance || 0,
                icon: ShieldCheck,
                color: "#0d9488",
                bg: "#f0fdfa",
              },
              {
                label: "Free / Exempt",
                value: summary?.byFree || 0,
                icon: Gift,
                color: "#3b82f6",
                bg: "#eff6ff",
              },
            ].map((s, i) => (
              <div
                key={i}
                className="card flex items-center gap-3.5 p-[18px] px-5"
              >
                <div
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center flex-shrink-0"
                  style={{ background: s.bg }}
                >
                  <s.icon size={20} color={s.color} />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-[#94a3b8] uppercase tracking-[.04em]">
                    {s.label}
                  </div>
                  <div
                    className="text-[20px] font-extrabold"
                    style={{ color: s.color }}
                  >
                    {s.value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Report table */}
          <div
            className="card animate-fade-scale overflow-hidden"
            style={{ animationDelay: ".2s" }}
          >
            <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#6d28d9,#4c1d95)]" />

            <div className="overflow-x-auto">
              {report.length === 0 ? (
                <div className="py-[60px] text-center text-[#94a3b8]">
                  <BarChart3 size={40} className="mx-auto mb-3 opacity-40" />
                  <div className="text-[16px] font-semibold">
                    No report data available.
                  </div>
                  <div className="text-[13px] mt-1">
                    Payment data will appear here once transactions are processed.
                  </div>
                </div>
              ) : (
                <table className="w-full border-collapse text-[14px]">
                  <thead>
                    <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                      {[
                        period === "daily" ? "Date" : "Month",
                        "Transactions",
                        "Paid",
                        "Pending",
                        "Rejected",
                        "Free",
                        "Revenue",
                      ].map((h) => (
                        <th
                          key={h}
                          className="py-3.5 px-4 text-left text-[11px] font-bold text-[#64748b] uppercase tracking-[.06em]"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.map((row, idx) => (
                      <tr
                        key={row.date}
                        className="border-b border-[#f1f5f9] transition-colors hover:bg-[#f8fffe]"
                        style={{
                          animation: `fadeIn .35s ease ${idx * 0.04}s both`,
                        }}
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#0c2d48]">
                          {period === "monthly"
                            ? new Date(row.date + "-01").toLocaleDateString(
                              "en-US",
                              { month: "long", year: "numeric" },
                            )
                            : new Date(row.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                        </td>
                        <td className="py-3.5 px-4 text-[#475569]">
                          {row.totalTransactions}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className="badge"
                            style={{
                              background: "#dcfce7",
                              color: "#166534",
                            }}
                          >
                            {row.paid}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className="badge"
                            style={{
                              background: "#fef3c7",
                              color: "#92400e",
                            }}
                          >
                            {row.pending}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className="badge"
                            style={{
                              background:
                                row.rejected > 0 ? "#fee2e2" : "#f8fafc",
                              color: row.rejected > 0 ? "#991b1b" : "#94a3b8",
                            }}
                          >
                            {row.rejected}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className="badge"
                            style={{
                              background: row.free > 0 ? "#f0f9ff" : "#f8fafc",
                              color: row.free > 0 ? "#0c4a6e" : "#94a3b8",
                            }}
                          >
                            {row.free}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#0c2d48] text-[15px]">
                          ${row.totalRevenue.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#e2e8f0] bg-[#f8fafc]">
                      <td className="py-3.5 px-4 font-extrabold text-[#0c2d48] text-[14px]">
                        TOTAL
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#0c2d48]">
                        {summary?.totalTransactions || 0}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className="badge font-bold"
                          style={{
                            background: "#dcfce7",
                            color: "#166534",
                          }}
                        >
                          {summary?.totalPaid || 0}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className="badge font-bold"
                          style={{
                            background: "#fef3c7",
                            color: "#92400e",
                          }}
                        >
                          {summary?.totalPending || 0}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className="badge font-bold"
                          style={{
                            background: "#fee2e2",
                            color: "#991b1b",
                          }}
                        >
                          {summary?.totalRejected || 0}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className="badge font-bold"
                          style={{
                            background: "#f0f9ff",
                            color: "#0c4a6e",
                          }}
                        >
                          {summary?.totalFree || 0}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[16px]">
                        <span className="bg-[linear-gradient(135deg,#0d9488,#06b6d4)] bg-clip-text text-transparent">
                          ${(summary?.totalRevenue || 0).toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
