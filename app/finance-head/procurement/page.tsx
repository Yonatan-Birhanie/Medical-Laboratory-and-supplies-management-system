"use client";

import { useEffect, useState } from "react";
import {
    ClipboardList,
    Search,
    Clock,
    CheckCircle,
    XCircle,
    Package,
    Loader2,
    ChevronDown,
    ChevronUp,
} from "lucide-react";

type ProcurementItem = {
    id: number;
    itemName: string;
    category: string;
    quantity: number;
    unitPrice: number;
    totalCost: number;
    requestedBy: string;
    requestedAt: string;
    urgency: string;
    status: string;
    notes: string;
    approvedAt?: string;
    rejectedAt?: string;
    rejectionReason?: string;
};

export default function ProcurementPage() {
    const [data, setData] = useState<ProcurementItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [expandedId, setExpandedId] = useState<number | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("/api/finance-head/procurement");
                if (res.ok) setData(await res.json());
            } catch {
                console.error("Failed to load procurement data");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const filtered = data.filter((item) => {
        const matchesSearch =
            item.itemName.toLowerCase().includes(search.toLowerCase()) ||
            item.category.toLowerCase().includes(search.toLowerCase()) ||
            item.requestedBy.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === "all" || item.status === filter;
        return matchesSearch && matchesFilter;
    });

    const stats = {
        total: data.length,
        pending: data.filter((p) => p.status === "pending").length,
        approved: data.filter((p) => p.status === "approved").length,
        rejected: data.filter((p) => p.status === "rejected").length,
        totalCost: data.reduce((s, p) => s + p.totalCost, 0),
    };

    const urgencyColor: Record<string, { bg: string; color: string }> = {
        high: { bg: "#fee2e2", color: "#991b1b" },
        medium: { bg: "#fef3c7", color: "#92400e" },
        low: { bg: "#dcfce7", color: "#166534" },
    };

    const statusConfig: Record<string, { label: string; bg: string; color: string; icon: React.ElementType }> = {
        pending: { label: "Pending", bg: "#fef3c7", color: "#92400e", icon: Clock },
        approved: { label: "Approved", bg: "#dcfce7", color: "#166534", icon: CheckCircle },
        rejected: { label: "Rejected", bg: "#fee2e2", color: "#991b1b", icon: XCircle },
    };

    return (
        <>
            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                        <ClipboardList size={22} color="#fff" />
                    </div>
                    Inventory Procurement Requests
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    View and track all inventory procurement requests from the laboratory.
                </p>
            </div>

            {/* Stats */}
            <div
                className="animate-fade grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
                style={{ animationDelay: ".05s" }}
            >
                {[
                    { label: "Total Requests", value: stats.total, gradient: "linear-gradient(135deg, #1e3a5f, #0c2d48)", icon: Package },
                    { label: "Approved", value: stats.approved, gradient: "linear-gradient(135deg, #10b981, #059669)", icon: CheckCircle },
                    { label: "Pending", value: stats.pending, gradient: "linear-gradient(135deg, #f59e0b, #d97706)", icon: Clock },
                    { label: "Total Cost", value: `$${stats.totalCost.toFixed(2)}`, gradient: "linear-gradient(135deg, #0d9488, #06b6d4)", icon: ClipboardList },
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

            {/* Search + Filter */}
            <div className="animate-fade flex gap-3 mb-5 items-center" style={{ animationDelay: ".1s" }}>
                <div className="relative flex-1 max-w-[400px]">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                    <input
                        className="input pl-[42px]"
                        placeholder="Search by item, category, or requester…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-1.5">
                    {["all", "pending", "approved", "rejected"].map((f) => (
                        <button
                            key={f}
                            type="button"
                            className={`btn btn-sm capitalize ${filter === f ? "btn-primary" : "btn-ghost"}`}
                            onClick={() => setFilter(f)}
                        >
                            {f === "all" ? "All" : f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="card animate-fade-scale overflow-hidden" style={{ animationDelay: ".15s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="py-[60px] text-center text-[#94a3b8]">
                            <Loader2 size={32} className="animate-spin mx-auto mb-3" />
                            <div>Loading procurement requests…</div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="py-[60px] text-center text-[#94a3b8]">
                            <Package size={40} className="mx-auto mb-3 opacity-40" />
                            <div className="text-[16px] font-semibold">No matching procurement requests.</div>
                        </div>
                    ) : (
                        <table className="w-full border-collapse text-[14px]">
                            <thead>
                                <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                    {["Item", "Category", "Qty", "Unit Price", "Total", "Urgency", "Status", "Requested By"].map((h) => (
                                        <th key={h} className="py-3.5 px-4 text-left text-[11px] font-bold text-[#64748b] uppercase tracking-[.06em]">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((item, idx) => {
                                    const sc = statusConfig[item.status] || statusConfig.pending;
                                    const StatusIcon = sc.icon;
                                    const uc = urgencyColor[item.urgency] || urgencyColor.medium;
                                    const isExpanded = expandedId === item.id;

                                    return (
                                        <>
                                            <tr
                                                key={item.id}
                                                className="transition-colors cursor-pointer hover:bg-[#f8fffe]"
                                                style={{
                                                    borderBottom: isExpanded ? "none" : "1px solid #f1f5f9",
                                                    animation: `fadeIn .35s ease ${idx * 0.03}s both`,
                                                }}
                                                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                            >
                                                <td className="py-3.5 px-4 font-semibold text-[#0c2d48]">{item.itemName}</td>
                                                <td className="py-3.5 px-4 text-[#64748b]">{item.category}</td>
                                                <td className="py-3.5 px-4 font-medium text-[#0c2d48]">{item.quantity}</td>
                                                <td className="py-3.5 px-4 text-[#64748b]">${item.unitPrice.toFixed(2)}</td>
                                                <td className="py-3.5 px-4 font-bold text-[#0c2d48]">${item.totalCost.toFixed(2)}</td>
                                                <td className="py-3.5 px-4">
                                                    <span className="badge capitalize" style={{ background: uc.bg, color: uc.color }}>
                                                        {item.urgency}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="badge inline-flex items-center gap-1 capitalize" style={{ background: sc.bg, color: sc.color }}>
                                                        <StatusIcon size={13} />
                                                        {sc.label}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-[#64748b] text-[13px]">{item.requestedBy}</span>
                                                        {isExpanded ? <ChevronUp size={16} color="#94a3b8" /> : <ChevronDown size={16} color="#94a3b8" />}
                                                    </div>
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr key={`${item.id}-detail`} className="bg-[#f8fffe]">
                                                    <td colSpan={8} className="px-4 pb-4 border-b border-[#f1f5f9]">
                                                        <div className="animate-fade p-4 px-5 bg-white rounded-[12px] border border-[#e2e8f0]">
                                                            <div className="flex flex-wrap gap-6 text-[13px]">
                                                                <div>
                                                                    <span className="text-[#94a3b8]">Notes: </span>
                                                                    <span className="text-[#475569]">{item.notes || "—"}</span>
                                                                </div>
                                                                <div>
                                                                    <span className="text-[#94a3b8]">Requested: </span>
                                                                    <span className="text-[#475569]">
                                                                        {new Date(item.requestedAt).toLocaleString()}
                                                                    </span>
                                                                </div>
                                                                {item.approvedAt && (
                                                                    <div>
                                                                        <span className="text-[#94a3b8]">Approved: </span>
                                                                        <span className="text-[#166534]">{new Date(item.approvedAt).toLocaleString()}</span>
                                                                    </div>
                                                                )}
                                                                {item.rejectedAt && (
                                                                    <div>
                                                                        <span className="text-[#94a3b8]">Rejected: </span>
                                                                        <span className="text-[#991b1b]">{new Date(item.rejectedAt).toLocaleString()}</span>
                                                                    </div>
                                                                )}
                                                                {item.rejectionReason && (
                                                                    <div>
                                                                        <span className="text-[#94a3b8]">Reason: </span>
                                                                        <span className="text-[#991b1b]">{item.rejectionReason}</span>
                                                                    </div>
                                                                )}
                                                            </div>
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
