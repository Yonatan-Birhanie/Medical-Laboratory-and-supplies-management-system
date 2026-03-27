"use client";

import { useEffect, useState } from "react";
import {
    ScrollText,
    Loader2,
    Search,
    Filter,
    Calendar,
    User,
    ArrowRight,
    RefreshCw,
    Download,
    Zap,
} from "lucide-react";

type LogEntry = {
    id: string;
    action: string;
    performedBy: string;
    targetUser: string | null;
    details: string;
    timestamp: string;
};

export default function ActivityLogsPage() {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [actionFilter, setActionFilter] = useState("all");
    const [refreshing, setRefreshing] = useState(false);

    const fetchLogs = async () => {
        setRefreshing(true);
        try {
            const res = await fetch("/api/admin/logs");
            if (res.ok) setLogs(await res.json());
        } catch {
            console.error("Failed to fetch logs");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchLogs(); }, []);

    const filtered = logs.filter((l) => {
        const matchSearch =
            l.details.toLowerCase().includes(search.toLowerCase()) ||
            l.performedBy.toLowerCase().includes(search.toLowerCase());
        const matchAction = actionFilter === "all" || l.action === actionFilter;
        return matchSearch && matchAction;
    });

    const uniqueActions = ["all", ...new Set(logs.map(l => l.action))];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-[#0d9488]" />
            </div>
        );
    }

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
            <div className="animate-fade mb-7 flex items-center justify-between">
                <div>
                    <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                        <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0284c7,#0369a1)] flex items-center justify-center">
                            <ScrollText size={22} color="#fff" />
                        </div>
                        Activity Logs
                    </h1>
                    <p className="text-[#64748b] text-[15px] mt-1.5">
                        Audit trail of all administrative actions and system events.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button 
                        className="btn btn-ghost btn-md gap-2 text-[#64748b]"
                        onClick={fetchLogs}
                        disabled={refreshing}
                    >
                        <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
                        Refresh
                    </button>
                    <button className="btn btn-ghost btn-md gap-2 text-[#64748b]">
                        <Download size={18} />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Toolbar */}
            <div className="card animate-fade p-4 mb-6 flex flex-wrap items-center gap-3" style={{ animationDelay: ".05s" }}>
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                    <input
                        className="input pl-9"
                        placeholder="Search logs by details or user..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={16} className="text-[#94a3b8]" />
                    <select
                        className="input w-auto min-w-[150px]"
                        value={actionFilter}
                        onChange={(e) => setActionFilter(e.target.value)}
                    >
                        {uniqueActions.map((a) => (
                            <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[13px] text-[#64748b]">
                    <Calendar size={14} />
                    <span>Last 30 Days</span>
                </div>
            </div>

            {/* Logs list */}
            <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".1s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0284c7,#38bdf8)]" />
                <div className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-[#f8fafc] border-b border-[#e2e8f0]">
                                    <th className="py-4 px-6 text-left text-[11px] font-bold text-[#94a3b8] uppercase tracking-[.08em]">Event Details</th>
                                    <th className="py-4 px-6 text-left text-[11px] font-bold text-[#94a3b8] uppercase tracking-[.08em]">Action</th>
                                    <th className="py-4 px-6 text-left text-[11px] font-bold text-[#94a3b8] uppercase tracking-[.08em]">Performed By</th>
                                    <th className="py-4 px-6 text-left text-[11px] font-bold text-[#94a3b8] uppercase tracking-[.08em]">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#f1f5f9]">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="text-center py-20">
                                            <div className="flex flex-col items-center opacity-40">
                                                <ScrollText size={48} className="text-[#94a3b8] mb-4" />
                                                <div className="text-[16px] font-bold text-[#1a0a2e]">No logs found</div>
                                                <div className="text-[14px] text-[#64748b]">Try adjusting your search or filters</div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((log, idx) => {
                                        const colors = actionColorMap[log.action] || { bg: "#f1f5f9", color: "#475569" };
                                        return (
                                            <tr 
                                                key={log.id} 
                                                className="hover:bg-[#f0f9ff] transition-colors"
                                                style={{ animation: `fadeIn .35s ease ${idx * 0.02}s both` }}
                                            >
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#f0f9ff,#e0f2fe)] flex items-center justify-center text-[#0284c7]">
                                                            <Zap size={18} />
                                                        </div>
                                                        <div>
                                                            <div className="text-[14px] font-bold text-[#1a0a2e]">
                                                                {log.details}
                                                            </div>
                                                            {log.targetUser && (
                                                                <div className="text-[12px] text-[#64748b] flex items-center gap-1 mt-0.5">
                                                                    <User size={12} />
                                                                    Target: <span className="font-medium text-[#1a0a2e]">{log.targetUser}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span 
                                                        className="badge text-[11px] font-bold"
                                                        style={{ background: colors.bg, color: colors.color }}
                                                    >
                                                        {log.action}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-2 text-[13px] text-[#475569]">
                                                        <div className="w-6 h-6 rounded-full bg-[#e2e8f0] flex items-center justify-center text-[10px] font-black text-[#64748b]">
                                                            {log.performedBy ? log.performedBy.charAt(0).toUpperCase() : "?"}
                                                        </div>
                                                        <span className="font-semibold">{log.performedBy}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="text-[13px] font-medium text-[#1a0a2e]">
                                                        {new Date(log.timestamp).toLocaleDateString("en-US", {
                                                            month: "short",
                                                            day: "numeric",
                                                            year: "numeric"
                                                        })}
                                                    </div>
                                                    <div className="text-[11px] text-[#94a3b8]">
                                                        {new Date(log.timestamp).toLocaleTimeString("en-US", {
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            second: "2-digit",
                                                            hour12: true
                                                        })}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer with summary */}
                <div className="p-4 bg-[#f8fafc] border-t border-[#e2e8f0] flex items-center justify-between text-[12px] text-[#64748b]">
                    <div>
                        Showing <span className="font-bold text-[#1a0a2e]">{filtered.length}</span> of <span className="font-bold text-[#1a0a2e]">{logs.length}</span> entries
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="px-3 py-1 rounded-lg border border-[#e2e8f0] bg-white hover:bg-[#f1f5f9] disabled:opacity-50">Previous</button>
                        <div className="flex items-center gap-1 px-2">
                            <span className="w-6 h-6 rounded-lg bg-[#0284c7] text-white flex items-center justify-center font-bold">1</span>
                        </div>
                        <button className="px-3 py-1 rounded-lg border border-[#e2e8f0] bg-white hover:bg-[#f1f5f9] disabled:opacity-50">Next</button>
                    </div>
                </div>
            </div>
        </>
    );
}
