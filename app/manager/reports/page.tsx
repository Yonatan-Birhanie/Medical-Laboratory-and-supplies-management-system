"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
    BarChart3,
    DollarSign,
    TrendingUp,
    CheckCircle,
    Clock,
    XCircle,
    Gift,
    Loader2,
    ChevronDown,
    ChevronUp,
    FileText,
    Calendar,
    Users,
    Download,
} from "lucide-react";

type ReportSummary = {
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

type ManagerReport = {
    id: number;
    submittedAt: string;
    period: string;
    summary: ReportSummary;
    reportRows: ReportRow[];
};

type FinancialSummary = {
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

export default function FinancialReportsPage() {
    const [financial, setFinancial] = useState<FinancialSummary | null>(null);
    const [reports, setReports] = useState<ManagerReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [filterPeriod, setFilterPeriod] = useState<string>("all");

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("/api/manager/reports");
                if (res.ok) {
                    const data = await res.json();
                    setFinancial(data.financialSummary);
                    setReports(data.managerReports || []);
                }
            } catch {
                console.error("Failed to load reports");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const filteredReports = reports
        .filter((r) => filterPeriod === "all" || r.period === filterPeriod)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

    // ── Export to Excel ──
    function exportToExcel() {
        const wb = XLSX.utils.book_new();

        // Sheet 1: Financial Summary
        if (financial) {
            const summaryData = [
                ["MedLab — Financial Summary Report"],
                [""],
                ["Metric", "Value"],
                ["Total Revenue", `$${financial.totalRevenue.toFixed(2)}`],
                ["Total Transactions", financial.totalTransactions],
                ["Total Paid", financial.totalPaid],
                ["Total Pending", financial.totalPending],
                ["Total Rejected", financial.totalRejected],
                ["Total Free/Exempt", financial.totalFree],
                [""],
                ["Payment Method", "Count"],
                ["Cash", financial.byCash],
                ["Mobile Banking", financial.byMobile],
                ["Insurance", financial.byInsurance],
                ["Free", financial.byFree],
            ];
            const ws = XLSX.utils.aoa_to_sheet(summaryData);
            ws["!cols"] = [{ wch: 22 }, { wch: 18 }];
            XLSX.utils.book_append_sheet(wb, ws, "Financial Summary");
        }

        // Sheet 2: All submitted reports overview
        if (filteredReports.length > 0) {
            const overviewRows = filteredReports.map((r) => ({
                "Date Submitted": new Date(r.submittedAt).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", year: "numeric",
                }),
                Period: r.period,
                Revenue: r.summary.totalRevenue,
                Transactions: r.summary.totalTransactions,
                Paid: r.summary.totalPaid,
                Pending: r.summary.totalPending,
                Rejected: r.summary.totalRejected,
                Free: r.summary.totalFree,
                Cash: r.summary.byCash,
                Mobile: r.summary.byMobile,
                Insurance: r.summary.byInsurance,
            }));
            const ws2 = XLSX.utils.json_to_sheet(overviewRows);
            ws2["!cols"] = [
                { wch: 18 }, { wch: 10 }, { wch: 12 }, { wch: 14 },
                { wch: 8 }, { wch: 10 }, { wch: 10 }, { wch: 8 },
                { wch: 8 }, { wch: 10 }, { wch: 12 },
            ];
            XLSX.utils.book_append_sheet(wb, ws2, "Reports Overview");
        }

        // Sheet 3+: Detailed breakdown per report
        filteredReports.forEach((r, i) => {
            if (r.reportRows && r.reportRows.length > 0) {
                const detailRows = r.reportRows.map((row) => ({
                    Date: row.date,
                    Revenue: row.totalRevenue,
                    Transactions: row.totalTransactions,
                    Paid: row.paid,
                    Pending: row.pending,
                    Rejected: row.rejected,
                    Free: row.free,
                    Cash: row.byCash,
                    Mobile: row.byMobile,
                    Insurance: row.byInsurance,
                }));
                const wsDetail = XLSX.utils.json_to_sheet(detailRows);
                const sheetName = `${r.period}_${new Date(r.submittedAt).toISOString().split("T")[0]}_${i + 1}`.slice(0, 31);
                XLSX.utils.book_append_sheet(wb, wsDetail, sheetName);
            }
        });

        // Download
        const now = new Date().toISOString().split("T")[0];
        XLSX.writeFile(wb, `MedLab_Financial_Report_${now}.xlsx`);
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-[#8b5cf6]" />
            </div>
        );
    }

    return (
        <>
            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#8b5cf6,#7c3aed)] flex items-center justify-center">
                        <BarChart3 size={22} color="#fff" />
                    </div>
                    Financial Reports
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    View financial summaries and reports submitted by the accountant desk.
                </p>
            </div>

            {/* Financial summary cards */}
            <div
                className="animate-fade grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
                style={{ animationDelay: ".05s" }}
            >
                {[
                    {
                        label: "Total Revenue",
                        value: `$${(financial?.totalRevenue || 0).toFixed(2)}`,
                        gradient: "linear-gradient(135deg, #10b981, #059669)",
                        icon: DollarSign,
                    },
                    {
                        label: "Paid",
                        value: financial?.totalPaid || 0,
                        gradient: "linear-gradient(135deg, #10b981, #059669)",
                        icon: CheckCircle,
                    },
                    {
                        label: "Pending",
                        value: financial?.totalPending || 0,
                        gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
                        icon: Clock,
                    },
                    {
                        label: "Total Transactions",
                        value: financial?.totalTransactions || 0,
                        gradient: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
                        icon: TrendingUp,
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
                            <div className="text-[24px] font-extrabold text-[#1a0a2e]">
                                {s.value}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Detailed breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                {/* Status breakdown */}
                <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".1s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#a78bfa,#c4b5fd)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <Users size={18} className="text-[#8b5cf6]" />
                            Payment Status Overview
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { label: "Paid", value: financial?.totalPaid || 0, color: "#10b981", bg: "#dcfce7", icon: CheckCircle },
                                { label: "Pending", value: financial?.totalPending || 0, color: "#f59e0b", bg: "#fef3c7", icon: Clock },
                                { label: "Rejected", value: financial?.totalRejected || 0, color: "#ef4444", bg: "#fee2e2", icon: XCircle },
                                { label: "Free/Exempt", value: financial?.totalFree || 0, color: "#0ea5e9", bg: "#f0f9ff", icon: Gift },
                            ].map((item, i) => {
                                const Icon = item.icon;
                                return (
                                    <div key={i} className="rounded-xl p-4 flex items-center gap-3" style={{ backgroundColor: item.bg }}>
                                        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}20` }}>
                                            <Icon size={20} style={{ color: item.color }} />
                                        </div>
                                        <div>
                                            <div className="text-[22px] font-black" style={{ color: item.color }}>
                                                {item.value}
                                            </div>
                                            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: item.color, opacity: 0.7 }}>
                                                {item.label}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Payment methods */}
                <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".15s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#10b981,#34d399,#6ee7b7)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <DollarSign size={18} className="text-[#10b981]" />
                            Payment Methods
                        </h2>
                        <div className="space-y-3">
                            {[
                                { label: "Cash Payments", value: financial?.byCash || 0, emoji: "💵", color: "#10b981" },
                                { label: "Mobile Banking", value: financial?.byMobile || 0, emoji: "📱", color: "#8b5cf6" },
                                { label: "Insurance", value: financial?.byInsurance || 0, emoji: "🏥", color: "#2563eb" },
                                { label: "Free/Exempted", value: financial?.byFree || 0, emoji: "🎁", color: "#f59e0b" },
                            ].map((m, i) => {
                                const total = financial?.totalTransactions || 1;
                                const pct = Math.round((m.value / total) * 100);
                                return (
                                    <div key={i} className="flex items-center gap-3">
                                        <span className="text-xl w-8 text-center">{m.emoji}</span>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[13px] font-semibold text-[#1a0a2e]">{m.label}</span>
                                                <span className="text-[13px] font-bold" style={{ color: m.color }}>
                                                    {m.value} ({pct}%)
                                                </span>
                                            </div>
                                            <div className="h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-700"
                                                    style={{ width: `${pct}%`, backgroundColor: m.color }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Submitted reports table */}
            <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".2s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#a78bfa,#c4b5fd)]" />

                <div className="p-4 border-b border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[16px] font-bold text-[#1a0a2e] flex items-center gap-2">
                        <FileText size={18} className="text-[#8b5cf6]" />
                        Submitted Accountant Reports ({filteredReports.length})
                    </h2>
                    <div className="flex items-center gap-2">
                        <div className="flex gap-1.5">
                            {["all", "daily", "monthly"].map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    className={`btn btn-sm capitalize ${filterPeriod === p ? "btn-primary" : "btn-ghost"}`}
                                    onClick={() => setFilterPeriod(p)}
                                >
                                    {p === "all" ? "All" : p}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={exportToExcel}
                            disabled={filteredReports.length === 0 && !financial}
                            className="btn btn-sm btn-success"
                        >
                            <Download size={15} className="mr-1.5" />
                            Export to Excel
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {filteredReports.length === 0 ? (
                        <div className="py-[60px] text-center text-[#94a3b8]">
                            <FileText size={40} className="mx-auto mb-3 opacity-30" />
                            <div className="text-[16px] font-semibold">No reports found.</div>
                            <div className="text-[13px] mt-1">
                                Reports submitted by the accountant will appear here.
                            </div>
                        </div>
                    ) : (
                        <table className="w-full border-collapse text-[14px]">
                            <thead>
                                <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                    {["Date Submitted", "Period", "Revenue", "Transactions", "Paid", "Pending", "Rejected", "Free", ""].map((h) => (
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
                                {filteredReports.map((r, idx) => {
                                    const isExpanded = expandedId === r.id;
                                    return (
                                        <>
                                            <tr
                                                key={r.id}
                                                className="hover:bg-[#faf5ff] transition-colors cursor-pointer"
                                                style={{
                                                    borderBottom: isExpanded ? "none" : "1px solid #f1f5f9",
                                                    animation: `fadeIn .35s ease ${idx * 0.03}s both`,
                                                }}
                                                onClick={() => setExpandedId(isExpanded ? null : r.id)}
                                            >
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={14} className="text-[#94a3b8]" />
                                                        <span className="font-medium text-[#1a0a2e]">
                                                            {new Date(r.submittedAt).toLocaleDateString("en-US", {
                                                                month: "short",
                                                                day: "numeric",
                                                                year: "numeric",
                                                            })}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span
                                                        className="badge capitalize"
                                                        style={{
                                                            background: r.period === "daily" ? "#ede9fe" : "#dbeafe",
                                                            color: r.period === "daily" ? "#7c3aed" : "#2563eb",
                                                        }}
                                                    >
                                                        {r.period}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 font-bold text-[#10b981] text-[15px]">
                                                    ${r.summary.totalRevenue.toFixed(2)}
                                                </td>
                                                <td className="py-3.5 px-4 font-semibold text-[#1a0a2e]">
                                                    {r.summary.totalTransactions}
                                                </td>
                                                <td className="py-3.5 px-4 text-[#166534] font-medium">{r.summary.totalPaid}</td>
                                                <td className="py-3.5 px-4 text-[#92400e] font-medium">{r.summary.totalPending}</td>
                                                <td className="py-3.5 px-4 text-[#991b1b] font-medium">{r.summary.totalRejected}</td>
                                                <td className="py-3.5 px-4 text-[#0c4a6e] font-medium">{r.summary.totalFree}</td>
                                                <td className="py-3.5 px-4">
                                                    {isExpanded ? (
                                                        <ChevronUp size={16} className="text-[#94a3b8]" />
                                                    ) : (
                                                        <ChevronDown size={16} className="text-[#94a3b8]" />
                                                    )}
                                                </td>
                                            </tr>

                                            {/* Expanded detail */}
                                            {isExpanded && (
                                                <tr key={`${r.id}-detail`} className="bg-[#faf5ff]">
                                                    <td colSpan={9} className="px-4 pb-4 border-b border-[#f1f5f9]">
                                                        <div className="animate-fade p-4 px-5 bg-white rounded-[12px] border border-[#e2e8f0] mt-1">
                                                            <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                                                <BarChart3 size={13} />
                                                                {r.period === "daily" ? "Daily" : "Monthly"} Breakdown
                                                            </div>

                                                            {/* Payment method summary */}
                                                            <div className="grid grid-cols-4 gap-3 mb-4">
                                                                {[
                                                                    { label: "Cash", value: r.summary.byCash, emoji: "💵" },
                                                                    { label: "Mobile", value: r.summary.byMobile, emoji: "📱" },
                                                                    { label: "Insurance", value: r.summary.byInsurance, emoji: "🏥" },
                                                                    { label: "Free", value: r.summary.byFree, emoji: "🎁" },
                                                                ].map((m, mi) => (
                                                                    <div key={mi} className="flex items-center gap-2 bg-[#f8fafc] rounded-lg p-2.5 border border-[#e2e8f0]">
                                                                        <span className="text-sm">{m.emoji}</span>
                                                                        <div>
                                                                            <div className="text-[10px] text-[#94a3b8] font-semibold uppercase">{m.label}</div>
                                                                            <div className="text-[15px] font-bold text-[#1a0a2e]">{m.value}</div>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>

                                                            {/* Row breakdown table */}
                                                            <table className="w-full text-[13px] border-collapse">
                                                                <thead>
                                                                    <tr className="border-b border-[#e2e8f0]">
                                                                        {["Date", "Revenue", "Transactions", "Paid", "Pending", "Rejected", "Free"].map((h) => (
                                                                            <th key={h} className="py-2 px-3 text-left text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">
                                                                                {h}
                                                                            </th>
                                                                        ))}
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {r.reportRows.map((row, ri) => (
                                                                        <tr
                                                                            key={ri}
                                                                            className="border-b border-[#f1f5f9] last:border-0"
                                                                            style={{ animation: `fadeIn .3s ease ${ri * 0.03}s both` }}
                                                                        >
                                                                            <td className="py-2 px-3 font-medium text-[#1a0a2e]">{row.date}</td>
                                                                            <td className="py-2 px-3 font-bold text-[#10b981]">${row.totalRevenue.toFixed(2)}</td>
                                                                            <td className="py-2 px-3 text-[#1a0a2e]">{row.totalTransactions}</td>
                                                                            <td className="py-2 px-3 text-[#166534]">{row.paid}</td>
                                                                            <td className="py-2 px-3 text-[#92400e]">{row.pending}</td>
                                                                            <td className="py-2 px-3 text-[#991b1b]">{row.rejected}</td>
                                                                            <td className="py-2 px-3 text-[#0c4a6e]">{row.free}</td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </>
    );
}
