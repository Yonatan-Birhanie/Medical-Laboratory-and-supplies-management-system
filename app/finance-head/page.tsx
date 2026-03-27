"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    DollarSign,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    ClipboardList,
    ShoppingCart,
    BarChart3,
    FileText,
    ArrowRight,
    Loader2,
    Package,
} from "lucide-react";

type ProcurementItem = {
    id: number;
    itemName: string;
    category: string;
    quantity: number;
    totalCost: number;
    status: string;
    urgency: string;
    requestedAt: string;
};

type FinancialSummary = {
    totalRevenue: number;
    totalTransactions: number;
    totalPaid: number;
    totalPending: number;
    totalRejected: number;
    totalFree: number;
};

export default function FinanceHeadDashboard() {
    const [procurement, setProcurement] = useState<ProcurementItem[]>([]);
    const [financial, setFinancial] = useState<FinancialSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const [procRes, repRes] = await Promise.all([
                    fetch("/api/finance-head/procurement"),
                    fetch("/api/finance-head/reports"),
                ]);
                if (procRes.ok) setProcurement(await procRes.json());
                if (repRes.ok) {
                    const data = await repRes.json();
                    setFinancial(data.financialSummary);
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
                <Loader2 size={40} className="animate-spin text-[#0d9488]" />
            </div>
        );
    }

    const procStats = {
        total: procurement.length,
        pending: procurement.filter((p) => p.status === "pending").length,
        approved: procurement.filter((p) => p.status === "approved").length,
        rejected: procurement.filter((p) => p.status === "rejected").length,
        totalCost: procurement.reduce((s, p) => s + p.totalCost, 0),
    };

    const statCards = [
        {
            label: "Total Revenue",
            value: `$${(financial?.totalRevenue || 0).toFixed(2)}`,
            gradient: "linear-gradient(135deg, #0d9488, #06b6d4)",
            icon: DollarSign,
        },
        {
            label: "Paid Transactions",
            value: financial?.totalPaid || 0,
            gradient: "linear-gradient(135deg, #10b981, #059669)",
            icon: CheckCircle,
        },
        {
            label: "Pending Payments",
            value: financial?.totalPending || 0,
            gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
            icon: Clock,
        },
        {
            label: "Procurement Requests",
            value: procStats.total,
            gradient: "linear-gradient(135deg, #1e3a5f, #0c2d48)",
            icon: Package,
        },
    ];

    const urgencyColor: Record<string, { bg: string; color: string }> = {
        high: { bg: "#fee2e2", color: "#991b1b" },
        medium: { bg: "#fef3c7", color: "#92400e" },
        low: { bg: "#dcfce7", color: "#166534" },
    };

    const statusConfig: Record<string, { bg: string; color: string; icon: React.ElementType }> = {
        pending: { bg: "#fef3c7", color: "#92400e", icon: Clock },
        approved: { bg: "#dcfce7", color: "#166534", icon: CheckCircle },
        rejected: { bg: "#fee2e2", color: "#991b1b", icon: XCircle },
    };

    return (
        <>
            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                        <LayoutDashboard size={22} color="#fff" />
                    </div>
                    Finance Head Dashboard
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    Overview of procurement, financial transactions, and department summaries.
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
                            <div className="text-[24px] font-extrabold text-[#0c2d48]">
                                {s.value}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Procurement overview + Quick actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                {/* Procurement breakdown */}
                <div className="card animate-fade lg:col-span-2 overflow-hidden" style={{ animationDelay: ".1s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                            <ClipboardList size={18} className="text-[#0d9488]" />
                            Procurement Overview
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[
                                { label: "Approved", value: procStats.approved, color: "#10b981", bg: "#dcfce7" },
                                { label: "Pending", value: procStats.pending, color: "#f59e0b", bg: "#fef3c7" },
                                { label: "Rejected", value: procStats.rejected, color: "#ef4444", bg: "#fee2e2" },
                                { label: "Total Cost", value: `$${procStats.totalCost.toFixed(2)}`, color: "#0d9488", bg: "#f0fdfa" },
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
                    </div>
                </div>

                {/* Quick actions */}
                <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".15s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                            <LayoutDashboard size={18} className="text-[#0d9488]" />
                            Quick Actions
                        </h2>
                        <div className="flex flex-col gap-3">
                            <Link
                                href="/finance-head/procurement"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#f0fdfa,#ccfbf1)] border border-[#99f6e4] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#0d9488,#0f766e)] flex items-center justify-center">
                                        <ClipboardList size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#0c2d48]">Procurement</div>
                                        <div className="text-[12px] text-[#64748b]">View inventory requests</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#0d9488] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/finance-head/purchases"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#ecfdf5,#d1fae5)] border border-[#a7f3d0] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#10b981,#059669)] flex items-center justify-center">
                                        <ShoppingCart size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#0c2d48]">Approve Purchases</div>
                                        <div className="text-[12px] text-[#64748b]">Review & approve requests</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#10b981] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/finance-head/reports"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#e0f2fe,#bae6fd)] border border-[#7dd3fc] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#0ea5e9,#0284c7)] flex items-center justify-center">
                                        <BarChart3 size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#0c2d48]">Financial Reports</div>
                                        <div className="text-[12px] text-[#64748b]">View accountant reports</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#0ea5e9] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/finance-head/summaries"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#f0fdfa,#ccfbf1)] border border-[#99f6e4] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#14b8a6,#06b6d4)] flex items-center justify-center">
                                        <FileText size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#0c2d48]">Submit Summary</div>
                                        <div className="text-[12px] text-[#64748b]">Send to Manager</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#14b8a6] group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent procurement requests */}
            <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".2s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-[16px] font-bold text-[#0c2d48] flex items-center gap-2">
                            <TrendingUp size={18} className="text-[#0d9488]" />
                            Recent Procurement Requests
                        </h2>
                        <Link
                            href="/finance-head/procurement"
                            className="btn btn-sm btn-ghost text-[13px] text-[#0d9488] hover:text-[#0f766e]"
                        >
                            View All <ArrowRight size={14} className="ml-1" />
                        </Link>
                    </div>

                    {procurement.length === 0 ? (
                        <div className="text-center py-10 text-[#94a3b8]">
                            <Package size={40} className="mx-auto mb-3 opacity-30" />
                            <div className="text-[15px] font-semibold">No procurement requests yet.</div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-[14px]">
                                <thead>
                                    <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                        {["Item", "Category", "Qty", "Cost", "Urgency", "Status", "Date"].map((h) => (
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
                                    {procurement.slice(0, 5).map((item, idx) => {
                                        const sc = statusConfig[item.status] || statusConfig.pending;
                                        const StatusIcon = sc.icon;
                                        const uc = urgencyColor[item.urgency] || urgencyColor.medium;
                                        return (
                                            <tr
                                                key={item.id}
                                                className="border-b border-[#f1f5f9] hover:bg-[#f8fffe] transition-colors"
                                                style={{ animation: `fadeIn .35s ease ${idx * 0.03}s both` }}
                                            >
                                                <td className="py-3 px-4 font-semibold text-[#0c2d48]">{item.itemName}</td>
                                                <td className="py-3 px-4 text-[#64748b]">{item.category}</td>
                                                <td className="py-3 px-4 font-medium text-[#0c2d48]">{item.quantity}</td>
                                                <td className="py-3 px-4 font-bold text-[#0c2d48]">${item.totalCost.toFixed(2)}</td>
                                                <td className="py-3 px-4">
                                                    <span
                                                        className="badge capitalize"
                                                        style={{ background: uc.bg, color: uc.color }}
                                                    >
                                                        {item.urgency}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span
                                                        className="badge inline-flex items-center gap-1 capitalize"
                                                        style={{ background: sc.bg, color: sc.color }}
                                                    >
                                                        <StatusIcon size={13} />
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-[#64748b] text-[13px]">
                                                    {new Date(item.requestedAt).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                    })}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
