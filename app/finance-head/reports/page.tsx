"use client";

import { useEffect, useState } from "react";
import {
    BarChart3,
    DollarSign,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    Gift,
    Loader2,
    Users,
} from "lucide-react";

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

type ManagerReport = {
    id: number;
    submittedAt: string;
    period: string;
    summary: FinancialSummary;
};

type RecentTransaction = {
    id: number;
    customerName: string;
    total: number;
    timestamp: string;
    status: string;
    paymentMethod: string | null;
};

export default function FinanceReportsPage() {
    const [financial, setFinancial] = useState<FinancialSummary | null>(null);
    const [reports, setReports] = useState<ManagerReport[]>([]);
    const [recentTx, setRecentTx] = useState<RecentTransaction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("/api/finance-head/reports");
                if (res.ok) {
                    const data = await res.json();
                    setFinancial(data.financialSummary);
                    setReports(data.managerReports || []);
                    setRecentTx(data.recentTransactions || []);
                }
            } catch {
                console.error("Failed to load reports");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-[#0d9488]" />
            </div>
        );
    }

    const statusConfig: Record<string, { label: string; bg: string; color: string; icon: React.ElementType }> = {
        pending: { label: "Pending", bg: "#fef3c7", color: "#92400e", icon: Clock },
        paid: { label: "Paid", bg: "#dcfce7", color: "#166534", icon: CheckCircle },
        rejected: { label: "Rejected", bg: "#fee2e2", color: "#991b1b", icon: XCircle },
        free: { label: "Free", bg: "#f0f9ff", color: "#0c4a6e", icon: Gift },
    };

    return (
        <>
            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                        <BarChart3 size={22} color="#fff" />
                    </div>
                    Accountant Financial Reports
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    View financial reports and transaction data submitted by the accountant.
                </p>
            </div>

            {/* Summary cards */}
            <div
                className="animate-fade grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
                style={{ animationDelay: ".05s" }}
            >
                {[
                    { label: "Total Revenue", value: `$${(financial?.totalRevenue || 0).toFixed(2)}`, gradient: "linear-gradient(135deg, #0d9488, #06b6d4)", icon: TrendingUp },
                    { label: "Transactions", value: financial?.totalTransactions || 0, gradient: "linear-gradient(135deg, #1e3a5f, #0c2d48)", icon: DollarSign },
                    { label: "Paid", value: financial?.totalPaid || 0, gradient: "linear-gradient(135deg, #10b981, #059669)", icon: CheckCircle },
                    { label: "Pending", value: financial?.totalPending || 0, gradient: "linear-gradient(135deg, #f59e0b, #d97706)", icon: Clock },
                ].map((s, i) => (
                    <div key={i} className="card flex items-center gap-4 p-5 px-6">
                        <div
                            className="w-12 h-12 rounded-[12px] flex items-center justify-center flex-shrink-0"
                            style={{ background: s.gradient }}
                        >
                            <s.icon size={22} color="#fff" />
                        </div>
                        <div>
                            <div className="text-[12px] font-semibold text-[#94a3b8] uppercase tracking-[.04em]">{s.label}</div>
                            <div className="text-[24px] font-extrabold text-[#0c2d48]">{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Payment method breakdown */}
            <div className="card animate-fade overflow-hidden mb-6" style={{ animationDelay: ".1s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="p-6">
                    <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                        <BarChart3 size={18} className="text-[#0d9488]" />
                        Payment Method Breakdown
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                            { label: "Paid", value: financial?.totalPaid || 0, color: "#10b981", bg: "#dcfce7" },
                            { label: "Pending", value: financial?.totalPending || 0, color: "#f59e0b", bg: "#fef3c7" },
                            { label: "Rejected", value: financial?.totalRejected || 0, color: "#ef4444", bg: "#fee2e2" },
                            { label: "Free/Exempt", value: financial?.totalFree || 0, color: "#0ea5e9", bg: "#f0f9ff" },
                        ].map((item, i) => (
                            <div key={i} className="rounded-xl p-4 text-center" style={{ backgroundColor: item.bg }}>
                                <div className="text-[28px] font-black" style={{ color: item.color }}>{item.value}</div>
                                <div className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: item.color, opacity: 0.7 }}>{item.label}</div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { label: "Cash", value: financial?.byCash || 0, emoji: "💵" },
                            { label: "Mobile Banking", value: financial?.byMobile || 0, emoji: "📱" },
                            { label: "Insurance", value: financial?.byInsurance || 0, emoji: "🏥" },
                            { label: "Free", value: financial?.byFree || 0, emoji: "🎁" },
                        ].map((m, i) => (
                            <div key={i} className="flex items-center gap-2 rounded-lg bg-[#f8fafc] p-3 border border-[#e2e8f0]">
                                <span className="text-lg">{m.emoji}</span>
                                <div>
                                    <div className="text-[11px] text-[#94a3b8] font-semibold uppercase">{m.label}</div>
                                    <div className="text-[18px] font-extrabold text-[#0c2d48]">{m.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent transactions */}
            <div className="card animate-fade overflow-hidden mb-6" style={{ animationDelay: ".15s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#10b981,#34d399,#6ee7b7)]" />
                <div className="p-6">
                    <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                        <Users size={18} className="text-[#10b981]" />
                        Recent Transactions
                    </h2>
                    {recentTx.length === 0 ? (
                        <div className="text-center py-8 text-[#94a3b8]">No transactions yet.</div>
                    ) : (
                        <div className="space-y-1.5">
                            {recentTx.map((tx, i) => {
                                const sc = statusConfig[tx.status] || statusConfig.pending;
                                const StatusIcon = sc.icon;
                                return (
                                    <div
                                        key={tx.id}
                                        className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-[#f0fdf4] transition-colors"
                                        style={{ animation: `fadeIn .35s ease ${i * 0.04}s both` }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-[8px] bg-[linear-gradient(135deg,#e0f2fe,#cffafe)] flex items-center justify-center text-[13px] font-bold text-[#0d9488] flex-shrink-0">
                                                {tx.customerName.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-[13px] font-semibold text-[#0c2d48] capitalize">{tx.customerName}</div>
                                                <div className="text-[11px] text-[#94a3b8]">
                                                    {tx.timestamp
                                                        ? new Date(tx.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                                        : "—"}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[14px] font-bold text-[#0c2d48]">${tx.total.toFixed(2)}</span>
                                            <span
                                                className="badge inline-flex items-center gap-1 text-[11px]"
                                                style={{ background: sc.bg, color: sc.color }}
                                            >
                                                <StatusIcon size={12} />
                                                {sc.label}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Submitted accountant reports */}
            <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".2s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="p-6">
                    <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                        <BarChart3 size={18} className="text-[#0d9488]" />
                        Accountant Submitted Reports
                    </h2>
                    {reports.length === 0 ? (
                        <div className="text-center py-10 text-[#94a3b8]">
                            <BarChart3 size={40} className="mx-auto mb-3 opacity-30" />
                            <div className="text-[15px] font-semibold">No reports submitted yet.</div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-[14px]">
                                <thead>
                                    <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                        {["Date Submitted", "Period", "Revenue", "Transactions", "Paid", "Pending", "Rejected"].map((h) => (
                                            <th key={h} className="py-3 px-4 text-left text-[11px] font-bold text-[#64748b] uppercase tracking-[.06em]">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports
                                        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
                                        .map((r, idx) => (
                                            <tr
                                                key={r.id}
                                                className="hover:bg-[#f8fffe] transition-colors border-b border-[#f1f5f9]"
                                                style={{ animation: `fadeIn .35s ease ${idx * 0.03}s both` }}
                                            >
                                                <td className="py-3 px-4 text-[#0c2d48] font-medium">
                                                    {new Date(r.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span
                                                        className="badge capitalize"
                                                        style={{
                                                            background: r.period === "daily" ? "#f0fdfa" : "#e0f2fe",
                                                            color: r.period === "daily" ? "#0f766e" : "#0284c7",
                                                        }}
                                                    >
                                                        {r.period}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 font-bold text-[#10b981]">${r.summary.totalRevenue.toFixed(2)}</td>
                                                <td className="py-3 px-4 font-semibold text-[#0c2d48]">{r.summary.totalTransactions}</td>
                                                <td className="py-3 px-4 text-[#166534]">{r.summary.totalPaid}</td>
                                                <td className="py-3 px-4 text-[#92400e]">{r.summary.totalPending}</td>
                                                <td className="py-3 px-4 text-[#991b1b]">{r.summary.totalRejected}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
