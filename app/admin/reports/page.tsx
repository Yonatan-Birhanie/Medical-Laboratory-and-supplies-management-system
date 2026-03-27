"use client";

import { useEffect, useState } from "react";
import {
    FileBarChart,
    Loader2,
    TrendingUp,
    Users,
    DollarSign,
    FlaskConical,
    Activity,
    Calendar,
    Download,
    PieChart,
    BarChart3,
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

export default function OperationalReportsPage() {
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("/api/admin/reports");
                if (res.ok) setReport(await res.json());
            } catch {
                console.error("Failed to load report");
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

    if (!report) return <div>Error loading report.</div>;

    const sections = [
        {
            title: "Financial Statistics",
            icon: DollarSign,
            color: "#0d9488",
            bg: "#f0fdfa",
            stats: [
                { label: "Total Revenue", value: `$${report.customers.totalRevenue.toLocaleString()}`, details: "Gross clinical income" },
                { label: "Total Payments", value: report.payments.total, details: "Across all status" },
                { label: "Paid Requests", value: report.payments.paid, details: `${Math.round((report.payments.paid / report.payments.total) * 100)}% conversion` },
                { label: "Free Services", value: report.payments.free, details: "Waived or exempted" }
            ]
        },
        {
            title: "Performance Metrics",
            icon: Activity,
            color: "#0284c7",
            bg: "#f0f9ff",
            stats: [
                { label: "Total Customers", value: report.customers.total, details: "Registered patient base" },
                { label: "Test Catalog", value: report.tests.totalTypes, details: "Active test procedures" },
                { label: "Activity Logs", value: report.activity.totalLogs, details: "System events recorded" },
                { label: "Pending Tests", value: report.payments.pending, details: "Awaiting processing" }
            ]
        }
    ];

    return (
        <>
            {/* Header */}
            <div className="animate-fade mb-7 flex items-center justify-between">
                <div>
                    <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                        <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#7c3aed,#6d28d9)] flex items-center justify-center">
                            <FileBarChart size={22} color="#fff" />
                        </div>
                        Operational Reports
                    </h1>
                    <p className="text-[#64748b] text-[15px] mt-1.5 flex items-center gap-2">
                        <Calendar size={14} />
                        Generated on {new Date(report.generatedAt).toLocaleString()}
                    </p>
                </div>
                <button className="btn btn-primary btn-md gap-2 shadow-lg shadow-[#7c3aed]/20">
                    <Download size={18} />
                    Download PDF Report
                </button>
            </div>

            {/* Quick Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { label: "Revenue", value: `$${report.customers.totalRevenue.toFixed(2)}`, icon: DollarSign, trend: "+12%", color: "teal" },
                    { label: "Patients", value: report.customers.total, icon: Users, trend: "+5%", color: "blue" },
                    { label: "Test Volume", value: report.payments.total, icon: FlaskConical, trend: "+8%", color: "purple" },
                    { label: "Efficiency", value: "94%", icon: TrendingUp, trend: "+2%", color: "amber" }
                ].map((s, i) => (
                    <div key={i} className="card animate-fade p-5" style={{ animationDelay: `${i * 0.05}s` }}>
                        <div className="flex items-center justify-between mb-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${s.color}-50 text-${s.color}-600`}>
                                <s.icon size={20} />
                            </div>
                            <span className="text-[12px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">{s.trend}</span>
                        </div>
                        <div className="text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wider">{s.label}</div>
                        <div className="text-[24px] font-extrabold text-[#1a0a2e] mt-0.5">{s.value}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Detailed Sections */}
                <div className="lg:col-span-2 space-y-6">
                    {sections.map((sec, i) => (
                        <div key={i} className="card animate-fade overflow-hidden" style={{ animationDelay: ".15s" }}>
                            <div className="h-1" style={{ background: sec.color }} />
                            <div className="p-6">
                                <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-6 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <sec.icon size={18} style={{ color: sec.color }} />
                                        {sec.title}
                                    </div>
                                    <button className="text-[12px] font-bold uppercase tracking-wider text-[#94a3b8] hover:text-[#1a0a2e]">View Details</button>
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {sec.stats.map((stat, si) => (
                                        <div key={si} className="p-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] hover:border-[#cbd5e1] transition-colors">
                                            <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-1">{stat.label}</div>
                                            <div className="text-[20px] font-black text-[#1a0a2e]">{stat.value}</div>
                                            <div className="text-[12px] text-[#64748b] mt-1">{stat.details}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Popular Tests Chart-like list */}
                    <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".2s" }}>
                        <div className="h-1 bg-[linear-gradient(90deg,#7c3aed,#a855f7)]" />
                        <div className="p-6">
                            <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-6 flex items-center gap-2">
                                <BarChart3 size={18} className="text-[#7c3aed]" />
                                Top 10 Most Requested Tests
                            </h2>
                            <div className="space-y-4">
                                {report.tests.popularTests.map((test, i) => {
                                    const maxCount = report.tests.popularTests[0]?.count || 1;
                                    const percentage = (test.count / maxCount) * 100;
                                    return (
                                        <div key={i} className="space-y-1.5">
                                            <div className="flex justify-between text-[13px] font-semibold">
                                                <span className="text-[#1a0a2e]">{test.name}</span>
                                                <span className="text-[#64748b]">{test.count} orders</span>
                                            </div>
                                            <div className="h-2 w-full bg-[#f1f5f9] rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-[linear-gradient(90deg,#7c3aed,#a855f7)] rounded-full transition-all duration-1000"
                                                    style={{ width: `${percentage}%`, transitionDelay: `${i * 0.1}s` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Metrics */}
                <div className="space-y-6">
                    {/* Payment breakdown Pie Chart style */}
                    <div className="card animate-fade p-6" style={{ animationDelay: ".25s" }}>
                        <h2 className="text-[15px] font-bold text-[#1a0a2e] mb-5 flex items-center gap-2">
                            <PieChart size={18} className="text-amber-500" />
                            Payment Methods
                        </h2>
                        <div className="space-y-3">
                            {[
                                { label: "Cash", count: report.payments.byCash, color: "#10b981" },
                                { label: "Mobile Banking", count: report.payments.byMobile, color: "#3b82f6" },
                                { label: "Insurance", count: report.payments.byInsurance, color: "#7c3aed" },
                                { label: "Free", count: report.payments.byFree, color: "#f59e0b" }
                            ].map((p, i) => {
                                const total = report.payments.byCash + report.payments.byMobile + report.payments.byInsurance + report.payments.byFree || 1;
                                const pct = Math.round((p.count / total) * 100);
                                return (
                                    <div key={i}>
                                        <div className="flex justify-between text-[12px] mb-1">
                                            <span className="font-semibold text-[#64748b]">{p.label}</span>
                                            <span className="font-bold text-[#1a0a2e]">{pct}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-[#f8fafc] rounded-full overflow-hidden border border-[#f1f5f9]">
                                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: p.color }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Role Breakdown */}
                    <div className="card animate-fade p-6" style={{ animationDelay: ".3s" }}>
                        <h2 className="text-[15px] font-bold text-[#1a0a2e] mb-5 flex items-center gap-2">
                            <Users size={18} className="text-blue-500" />
                            Workforce Composition
                        </h2>
                        <div className="space-y-4">
                            {Object.entries(report.users.roleBreakdown).map(([role, count], i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-[#f8fafc] border border-[#f1f5f9]">
                                    <span className="text-[13px] font-semibold text-[#64748b] capitalize">{role.replace("_", " ")}</span>
                                    <span className="w-8 h-8 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[13px] font-black text-[#1a0a2e] shadow-sm">
                                        {count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* User Status */}
                    <div className="card animate-fade p-6 bg-[linear-gradient(135deg,#0c2d48,#071e32)] text-white border-none shadow-xl" style={{ animationDelay: ".35s" }}>
                        <h3 className="text-[14px] font-bold mb-4">Total Accounts: {report.users.total}</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-[11px] mb-1.5 uppercase tracking-wider font-bold text-[rgba(255,255,255,.5)]">
                                    <span>Active Members</span>
                                    <span>{report.users.active} users</span>
                                </div>
                                <div className="h-2 w-full bg-[rgba(255,255,255,.1)] rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-[#4ade80]" 
                                        style={{ width: `${(report.users.active / report.users.total) * 100}%` }} 
                                    />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-[11px] mb-1.5 uppercase tracking-wider font-bold text-[rgba(255,255,255,.5)]">
                                    <span>Inactive Accounts</span>
                                    <span>{report.users.inactive} users</span>
                                </div>
                                <div className="h-2 w-full bg-[rgba(255,255,255,.1)] rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-[#f87171]" 
                                        style={{ width: `${(report.users.inactive / report.users.total) * 100}%` }} 
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
