"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    FlaskConical,
    DollarSign,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    Gift,
    Users,
    BarChart3,
    ArrowRight,
    Loader2,
    FileText,
    Beaker,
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

type PopularTest = {
    id: string;
    name: string;
    count: number;
};

type RecentTransaction = {
    id: number;
    customerName: string;
    total: number;
    timestamp: string;
    status: string;
    paymentMethod: string | null;
};

export default function ManagerDashboard() {
    const [financial, setFinancial] = useState<FinancialSummary | null>(null);
    const [reports, setReports] = useState<ManagerReport[]>([]);
    const [popularTests, setPopularTests] = useState<PopularTest[]>([]);
    const [recentTx, setRecentTx] = useState<RecentTransaction[]>([]);
    const [totalTests, setTotalTests] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const [repRes, testsRes] = await Promise.all([
                    fetch("/api/manager/reports"),
                    fetch("/api/manager/tests"),
                ]);
                if (repRes.ok) {
                    const data = await repRes.json();
                    setFinancial(data.financialSummary);
                    setReports(data.managerReports || []);
                    setPopularTests(data.popularTests || []);
                    setRecentTx(data.recentTransactions || []);
                }
                if (testsRes.ok) {
                    const tests = await testsRes.json();
                    setTotalTests(tests.length);
                }
            } catch {
                console.error("Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-[#8b5cf6]" />
            </div>
        );
    }

    const statCards = [
        {
            label: "Total Lab Tests",
            value: totalTests,
            gradient: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
            icon: FlaskConical,
        },
        {
            label: "Total Revenue",
            value: `$${(financial?.totalRevenue || 0).toFixed(2)}`,
            gradient: "linear-gradient(135deg, #10b981, #059669)",
            icon: DollarSign,
        },
        {
            label: "Total Transactions",
            value: financial?.totalTransactions || 0,
            gradient: "linear-gradient(135deg, #1e3a5f, #0c2d48)",
            icon: TrendingUp,
        },
        {
            label: "Pending Payments",
            value: financial?.totalPending || 0,
            gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
            icon: Clock,
        },
    ];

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
                <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#8b5cf6,#7c3aed)] flex items-center justify-center">
                        <LayoutDashboard size={22} color="#fff" />
                    </div>
                    Manager Dashboard
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    Overview of laboratory performance, financial summaries, and administrative controls.
                </p>
            </div>

            {/* Stat cards */}
            <div
                className="animate-fade grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
                style={{ animationDelay: ".05s" }}
            >
                {statCards.map((s, i) => (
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

            {/* Payment method breakdown + Quick actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                {/* Payment Breakdown */}
                <div className="card animate-fade lg:col-span-2 overflow-hidden" style={{ animationDelay: ".1s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#a78bfa,#c4b5fd)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <BarChart3 size={18} className="text-[#8b5cf6]" />
                            Payment Breakdown
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[
                                { label: "Paid", value: financial?.totalPaid || 0, color: "#10b981", bg: "#dcfce7" },
                                { label: "Pending", value: financial?.totalPending || 0, color: "#f59e0b", bg: "#fef3c7" },
                                { label: "Rejected", value: financial?.totalRejected || 0, color: "#ef4444", bg: "#fee2e2" },
                                { label: "Free/Exempt", value: financial?.totalFree || 0, color: "#0ea5e9", bg: "#f0f9ff" },
                            ].map((item, i) => (
                                <div key={i} className="rounded-xl p-4 text-center" style={{ backgroundColor: item.bg }}>
                                    <div className="text-[28px] font-black" style={{ color: item.color }}>
                                        {item.value}
                                    </div>
                                    <div className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: item.color, opacity: 0.7 }}>
                                        {item.label}
                                    </div>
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
                                        <div className="text-[18px] font-extrabold text-[#1a0a2e]">{m.value}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick actions */}
                <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".15s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#a78bfa,#c4b5fd)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <LayoutDashboard size={18} className="text-[#8b5cf6]" />
                            Quick Actions
                        </h2>
                        <div className="flex flex-col gap-3">
                            <Link
                                href="/manager/tests"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#f5f3ff,#ede9fe)] border border-[#ddd6fe] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#8b5cf6,#7c3aed)] flex items-center justify-center">
                                        <FlaskConical size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Manage Tests</div>
                                        <div className="text-[12px] text-[#64748b]">Create, edit & price tests</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#8b5cf6] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/manager/reports"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#ecfdf5,#d1fae5)] border border-[#a7f3d0] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#10b981,#059669)] flex items-center justify-center">
                                        <BarChart3 size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Financial Reports</div>
                                        <div className="text-[12px] text-[#64748b]">View submitted reports</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#10b981] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/accountant"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#f0fdfa,#ccfbf1)] border border-[#99f6e4] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                                        <FileText size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Accountant Desk</div>
                                        <div className="text-[12px] text-[#64748b]">View payment processing</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#0d9488] group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Popular tests + Recent transactions row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                {/* Popular tests */}
                <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".2s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#a78bfa,#c4b5fd)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <Beaker size={18} className="text-[#8b5cf6]" />
                            Most Requested Tests
                        </h2>
                        {popularTests.length === 0 ? (
                            <div className="text-center py-8 text-[#94a3b8]">No data yet.</div>
                        ) : (
                            <div className="space-y-2">
                                {popularTests.slice(0, 6).map((t, i) => (
                                    <div
                                        key={t.id}
                                        className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-[#f5f3ff] transition-colors"
                                        style={{ animation: `fadeIn .35s ease ${i * 0.04}s both` }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-full bg-[#ede9fe] flex items-center justify-center text-[12px] font-bold text-[#7c3aed]">
                                                {i + 1}
                                            </div>
                                            <span className="text-[14px] font-medium text-[#1a0a2e]">{t.name}</span>
                                        </div>
                                        <span className="badge" style={{ background: "#f5f3ff", color: "#7c3aed", borderColor: "#ddd6fe" }}>
                                            {t.count} orders
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent transactions */}
                <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".25s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#10b981,#34d399,#6ee7b7)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <Users size={18} className="text-[#10b981]" />
                            Recent Transactions
                        </h2>
                        {recentTx.length === 0 ? (
                            <div className="text-center py-8 text-[#94a3b8]">No transactions yet.</div>
                        ) : (
                            <div className="space-y-1.5">
                                {recentTx.slice(0, 6).map((tx, i) => {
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
                                                    <div className="text-[13px] font-semibold text-[#1a0a2e] capitalize">
                                                        {tx.customerName}
                                                    </div>
                                                    <div className="text-[11px] text-[#94a3b8]">
                                                        {tx.timestamp
                                                            ? new Date(tx.timestamp).toLocaleDateString("en-US", {
                                                                month: "short",
                                                                day: "numeric",
                                                            })
                                                            : "—"}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[14px] font-bold text-[#1a0a2e]">
                                                    ${tx.total.toFixed(2)}
                                                </span>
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
            </div>

            {/* Submitted reports */}
            <div className="card animate-fade overflow-hidden mb-6" style={{ animationDelay: ".3s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#a78bfa,#c4b5fd)]" />
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] flex items-center gap-2">
                            <FileText size={18} className="text-[#8b5cf6]" />
                            Submitted Accountant Reports
                        </h2>
                        <Link
                            href="/manager/reports"
                            className="btn btn-sm btn-ghost text-[13px] text-[#8b5cf6] hover:text-[#7c3aed]"
                        >
                            View All <ArrowRight size={14} className="ml-1" />
                        </Link>
                    </div>

                    {reports.length === 0 ? (
                        <div className="text-center py-10 text-[#94a3b8]">
                            <FileText size={40} className="mx-auto mb-3 opacity-30" />
                            <div className="text-[15px] font-semibold">No reports submitted yet.</div>
                            <div className="text-[13px] mt-1">
                                Reports submitted by the accountant will appear here.
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-[14px]">
                                <thead>
                                    <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                        {["Date Submitted", "Period", "Revenue", "Transactions", "Paid", "Pending", "Rejected"].map((h) => (
                                            <th
                                                key={h}
                                                className="py-3 px-4 text-left text-[11px] font-bold text-[#64748b] uppercase tracking-[.06em]"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports
                                        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
                                        .slice(0, 5)
                                        .map((r, idx) => (
                                            <tr
                                                key={r.id}
                                                className="hover:bg-[#f5f3ff] transition-colors border-b border-[#f1f5f9]"
                                                style={{ animation: `fadeIn .35s ease ${idx * 0.03}s both` }}
                                            >
                                                <td className="py-3 px-4 text-[#1a0a2e] font-medium">
                                                    {new Date(r.submittedAt).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                        year: "numeric",
                                                    })}
                                                </td>
                                                <td className="py-3 px-4">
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
                                                <td className="py-3 px-4 font-bold text-[#10b981]">
                                                    ${r.summary.totalRevenue.toFixed(2)}
                                                </td>
                                                <td className="py-3 px-4 font-semibold text-[#1a0a2e]">
                                                    {r.summary.totalTransactions}
                                                </td>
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
