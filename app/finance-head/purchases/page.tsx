"use client";

import { useEffect, useState } from "react";
import {
    ShoppingCart,
    Search,
    Clock,
    CheckCircle,
    XCircle,
    Package,
    Loader2,
    AlertCircle,
} from "lucide-react";

type ToastState = { message: string; type: "success" | "error" } | null;

type PurchaseItem = {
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
};

export default function PurchasesPage() {
    const [data, setData] = useState<PurchaseItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [toast, setToast] = useState<ToastState>(null);
    const [processing, setProcessing] = useState<number | null>(null);
    const [rejectId, setRejectId] = useState<number | null>(null);
    const [rejectReason, setRejectReason] = useState("");

    function showToast(message: string, type: "success" | "error") {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    }

    async function loadData() {
        setLoading(true);
        try {
            const res = await fetch("/api/finance-head/purchases");
            if (res.ok) setData(await res.json());
        } catch {
            console.error("Failed to load");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    async function handleAction(id: number, action: "approved" | "rejected", reason?: string) {
        setProcessing(id);
        try {
            const res = await fetch("/api/finance-head/purchases", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, action, rejectionReason: reason }),
            });
            if (res.ok) {
                showToast(
                    `Purchase request ${action === "approved" ? "approved" : "rejected"} successfully!`,
                    "success"
                );
                await loadData();
                setRejectId(null);
                setRejectReason("");
            } else {
                showToast("Action failed. Please try again.", "error");
            }
        } catch {
            showToast("Network error — please try again.", "error");
        } finally {
            setProcessing(null);
        }
    }

    const filtered = data.filter((item) => {
        const matchesSearch =
            item.itemName.toLowerCase().includes(search.toLowerCase()) ||
            item.category.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === "all" || item.status === filter;
        return matchesSearch && matchesFilter;
    });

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
            {/* Toast */}
            {toast && (
                <div className={`toast ${toast.type === "success" ? "toast-success" : "toast-error"}`}>
                    <span className="flex items-center gap-2">
                        {toast.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        {toast.message}
                    </span>
                </div>
            )}

            {/* Reject Modal */}
            {rejectId !== null && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center animate-fade">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-[440px] mx-4 animate-fade-scale">
                        <h3 className="text-[18px] font-bold text-[#0c2d48] mb-1">Reject Purchase Request</h3>
                        <p className="text-[13px] text-[#64748b] mb-4">Please provide a reason for rejection.</p>
                        <textarea
                            className="input w-full min-h-[80px] resize-none mb-4"
                            placeholder="Reason for rejection…"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                        />
                        <div className="flex gap-2 justify-end">
                            <button
                                className="btn btn-ghost"
                                onClick={() => { setRejectId(null); setRejectReason(""); }}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn bg-[#ef4444] text-white hover:bg-[#dc2626] border-none shadow-[0_4px_14px_rgba(239,68,68,.25)]"
                                disabled={processing !== null}
                                onClick={() => handleAction(rejectId, "rejected", rejectReason)}
                            >
                                {processing === rejectId ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <XCircle size={16} />
                                )}
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                        <ShoppingCart size={22} color="#fff" />
                    </div>
                    Purchase Request Approval
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    Approve or reject purchase requests from the laboratory inventory.
                </p>
            </div>

            {/* Search + Filter */}
            <div className="animate-fade flex gap-3 mb-5 items-center" style={{ animationDelay: ".05s" }}>
                <div className="relative flex-1 max-w-[400px]">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                    <input
                        className="input pl-[42px]"
                        placeholder="Search by item or category…"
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
            <div className="card animate-fade-scale overflow-hidden" style={{ animationDelay: ".1s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="py-[60px] text-center text-[#94a3b8]">
                            <Loader2 size={32} className="animate-spin mx-auto mb-3" />
                            <div>Loading purchase requests…</div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="py-[60px] text-center text-[#94a3b8]">
                            <Package size={40} className="mx-auto mb-3 opacity-40" />
                            <div className="text-[16px] font-semibold">No matching purchase requests.</div>
                        </div>
                    ) : (
                        <table className="w-full border-collapse text-[14px]">
                            <thead>
                                <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                    {["Item", "Category", "Qty", "Total Cost", "Urgency", "Requester", "Status", "Actions"].map((h) => (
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

                                    return (
                                        <tr
                                            key={item.id}
                                            className="border-b border-[#f1f5f9] hover:bg-[#f8fffe] transition-colors"
                                            style={{ animation: `fadeIn .35s ease ${idx * 0.03}s both` }}
                                        >
                                            <td className="py-3.5 px-4">
                                                <div className="font-semibold text-[#0c2d48]">{item.itemName}</div>
                                                <div className="text-[11px] text-[#94a3b8]">{item.notes}</div>
                                            </td>
                                            <td className="py-3.5 px-4 text-[#64748b]">{item.category}</td>
                                            <td className="py-3.5 px-4 font-medium text-[#0c2d48]">{item.quantity}</td>
                                            <td className="py-3.5 px-4 font-bold text-[#0c2d48]">${item.totalCost.toFixed(2)}</td>
                                            <td className="py-3.5 px-4">
                                                <span className="badge capitalize" style={{ background: uc.bg, color: uc.color }}>
                                                    {item.urgency}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4 text-[#64748b] text-[13px]">{item.requestedBy}</td>
                                            <td className="py-3.5 px-4">
                                                <span className="badge inline-flex items-center gap-1 capitalize" style={{ background: sc.bg, color: sc.color }}>
                                                    <StatusIcon size={13} />
                                                    {sc.label}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                {item.status === "pending" ? (
                                                    <div className="flex gap-2">
                                                        <button
                                                            className="btn btn-sm bg-[#10b981] text-white hover:bg-[#059669] border-none shadow-sm"
                                                            disabled={processing !== null}
                                                            onClick={() => handleAction(item.id, "approved")}
                                                        >
                                                            {processing === item.id ? (
                                                                <Loader2 size={14} className="animate-spin" />
                                                            ) : (
                                                                <CheckCircle size={14} />
                                                            )}
                                                            Approve
                                                        </button>
                                                        <button
                                                            className="btn btn-sm bg-[#ef4444] text-white hover:bg-[#dc2626] border-none shadow-sm"
                                                            disabled={processing !== null}
                                                            onClick={() => setRejectId(item.id)}
                                                        >
                                                            <XCircle size={14} />
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-[12px] text-[#94a3b8]">—</span>
                                                )}
                                            </td>
                                        </tr>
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
