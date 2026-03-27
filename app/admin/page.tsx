"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    Users,
    UserCheck,
    UserX,
    DollarSign,
    ScrollText,
    ArrowRight,
    Loader2,
    Settings,
    FileBarChart,
    FlaskConical,
} from "lucide-react";

type Report = {
    generatedAt: string;
    customers: { total: number; totalRevenue: number };
    payments: {
        total: number; paid: number; pending: number;
        rejected: number; free: number;
        byCash: number; byMobile: number; byInsurance: number; byFree: number;
    };
    users: {
        total: number; active: number; inactive: number;
        roleBreakdown: Record<string, number>;
    };
    activity: {
        totalLogs: number;
        actionBreakdown: Record<string, number>;
    };
    tests: {
        totalTypes: number;
        popularTests: { name: string; count: number }[];
    };
};

type LogEntry = {
    id: string;
    action: string;
    performedBy: string;
    targetUser: string | null;
    details: string;
    timestamp: string;
};

export default function AdminDashboard() {
    const [report, setReport] = useState<Report | null>(null);
    const [recentLogs, setRecentLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const [repRes, logRes] = await Promise.all([
                    fetch("/api/admin/reports"),
                    fetch("/api/admin/logs?limit=8"),
                ]);
                if (repRes.ok) setReport(await repRes.json());
                if (logRes.ok) setRecentLogs(await logRes.json());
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

    const statCards = [
        {
            label: "Total Users",
            value: report?.users.total || 0,
            gradient: "linear-gradient(135deg, #0d9488, #06b6d4)",
            icon: Users,
        },
        {
            label: "Active Users",
            value: report?.users.active || 0,
            gradient: "linear-gradient(135deg, #10b981, #059669)",
            icon: UserCheck,
        },
        {
            label: "Inactive Users",
            value: report?.users.inactive || 0,
            gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
            icon: UserX,
        },
        {
            label: "Total Revenue",
            value: `$${(report?.customers.totalRevenue || 0).toFixed(2)}`,
            gradient: "linear-gradient(135deg, #1e3a5f, #0c2d48)",
            icon: DollarSign,
        },
    ];

    const actionColorMap: Record<string, { bg: string; color: string }> = {
        "User Created": { bg: "#dcfce7", color: "#166534" },
        "User Updated": { bg: "#dbeafe", color: "#1e40af" },
        "User Deactivated": { bg: "#fef3c7", color: "#92400e" },
        "User Activated": { bg: "#d1fae5", color: "#065f46" },
        "User Deleted": { bg: "#fee2e2", color: "#991b1b" },
        "Role Changed": { bg: "#ede9fe", color: "#5b21b6" },
        "Settings Updated": { bg: "#e0f2fe", color: "#0c4a6e" },
    };

    return (
        <>
            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                        <LayoutDashboard size={22} color="#fff" />
                    </div>
                    Admin Dashboard
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    System-wide overview of users, activity, and operational metrics.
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

            {/* Role breakdown + Quick actions row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                {/* Role Breakdown */}
                <div className="card animate-fade lg:col-span-2 overflow-hidden" style={{ animationDelay: ".1s" }}>
                    <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <Users size={18} className="text-[#0d9488]" />
                            User Role Breakdown
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {Object.entries(report?.users.roleBreakdown || {}).map(([role, count]) => (
                                <div key={role} className="rounded-xl p-4 text-center bg-[#f0fdfa] border border-[#99f6e4]">
                                    <div className="text-[28px] font-black text-[#0d9488]">
                                        {count}
                                    </div>
                                    <div className="text-[12px] font-semibold uppercase tracking-wider text-[#0f766e] capitalize">
                                        {role.replace("_", " ")}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Additional system stats */}
                        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                                { label: "Customers", value: report?.customers.total || 0, emoji: "👥" },
                                { label: "Payments", value: report?.payments.total || 0, emoji: "💰" },
                                { label: "Test Types", value: report?.tests.totalTypes || 0, emoji: "🧪" },
                                { label: "Log Entries", value: report?.activity.totalLogs || 0, emoji: "📋" },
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
                    <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                    <div className="p-6">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                            <LayoutDashboard size={18} className="text-[#0d9488]" />
                            Quick Actions
                        </h2>
                        <div className="flex flex-col gap-3">
                            <Link
                                href="/admin/users"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#f0fdfa,#ccfbf1)] border border-[#99f6e4] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#0d9488,#0f766e)] flex items-center justify-center">
                                        <Users size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Manage Users</div>
                                        <div className="text-[12px] text-[#64748b]">Create, edit & assign roles</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#0d9488] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/admin/settings"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#ecfdf5,#d1fae5)] border border-[#a7f3d0] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#10b981,#059669)] flex items-center justify-center">
                                        <Settings size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">System Settings</div>
                                        <div className="text-[12px] text-[#64748b]">Configure system options</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#10b981] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/admin/logs"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#f0f9ff,#e0f2fe)] border border-[#bae6fd] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#0284c7,#0369a1)] flex items-center justify-center">
                                        <ScrollText size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Activity Logs</div>
                                        <div className="text-[12px] text-[#64748b]">View all system events</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#0284c7] group-hover:translate-x-1 transition-transform" />
                            </Link>

                            <Link
                                href="/admin/reports"
                                className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(135deg,#faf5ff,#f3e8ff)] border border-[#e9d5ff] hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[linear-gradient(135deg,#7c3aed,#6d28d9)] flex items-center justify-center">
                                        <FileBarChart size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Reports</div>
                                        <div className="text-[12px] text-[#64748b]">Operational analytics</div>
                                    </div>
                                </div>
                                <ArrowRight size={18} className="text-[#7c3aed] group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent activity logs */}
            <div className="card animate-fade overflow-hidden mb-6" style={{ animationDelay: ".2s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-[16px] font-bold text-[#1a0a2e] flex items-center gap-2">
                            <ScrollText size={18} className="text-[#0d9488]" />
                            Recent Activity
                        </h2>
                        <Link
                            href="/admin/logs"
                            className="btn btn-sm btn-ghost text-[13px] text-[#0d9488] hover:text-[#0f766e]"
                        >
                            View All <ArrowRight size={14} className="ml-1" />
                        </Link>
                    </div>

                    {recentLogs.length === 0 ? (
                        <div className="text-center py-10 text-[#94a3b8]">
                            <ScrollText size={40} className="mx-auto mb-3 opacity-30" />
                            <div className="text-[15px] font-semibold">No activity yet.</div>
                            <div className="text-[13px] mt-1">
                                Admin actions will appear here.
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-1.5">
                            {recentLogs.map((log, i) => {
                                const colors = actionColorMap[log.action] || { bg: "#f8fafc", color: "#475569" };
                                return (
                                    <div
                                        key={log.id}
                                        className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-[#f0fdfa] transition-colors"
                                        style={{ animation: `fadeIn .35s ease ${i * 0.04}s both` }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-[8px] bg-[linear-gradient(135deg,#e0f2fe,#ccfbf1)] flex items-center justify-center text-[13px] font-bold text-[#0d9488] flex-shrink-0">
                                                {log.performedBy.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-[13px] font-semibold text-[#1a0a2e]">
                                                    {log.details}
                                                </div>
                                                <div className="text-[11px] text-[#94a3b8]">
                                                    by {log.performedBy}
                                                    {log.targetUser && ` → ${log.targetUser}`}
                                                    {" · "}
                                                    {new Date(log.timestamp).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                        <span
                                            className="badge text-[11px]"
                                            style={{ background: colors.bg, color: colors.color }}
                                        >
                                            {log.action}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
