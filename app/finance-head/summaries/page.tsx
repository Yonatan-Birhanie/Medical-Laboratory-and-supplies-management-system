"use client";

import { useEffect, useState } from "react";
import {
    FileText,
    Send,
    Loader2,
    CheckCircle,
    AlertCircle,
    DollarSign,
    Package,
    TrendingUp,
    Clock,
    Trash2,
} from "lucide-react";

type ToastState = { message: string; type: "success" | "error" } | null;

type Snapshot = {
    totalRevenue: number;
    totalTransactions: number;
    totalPaid: number;
    totalPending: number;
    totalRejected: number;
    totalFree: number;
    procurementTotal: number;
    procurementApproved: number;
    procurementPending: number;
    procurementRejected: number;
};

type SubmittedSummary = {
    id: number;
    title: string;
    notes: string;
    snapshot: Snapshot;
    submittedAt: string;
};

export default function SummariesPage() {
    const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
    const [summaries, setSummaries] = useState<SubmittedSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [title, setTitle] = useState("");
    const [notes, setNotes] = useState("");
    const [toast, setToast] = useState<ToastState>(null);

    function showToast(message: string, type: "success" | "error") {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    }

    async function loadData() {
        setLoading(true);
        try {
            const res = await fetch("/api/finance-head/summaries");
            if (res.ok) {
                const data = await res.json();
                setSnapshot(data.currentSnapshot);
                setSummaries(data.summaries || []);
            }
        } catch {
            console.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    async function handleSubmit() {
        if (!title.trim() || !snapshot) return;
        setSubmitting(true);
        try {
            const res = await fetch("/api/finance-head/summaries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: title.trim(), notes: notes.trim(), snapshot }),
            });
            if (res.ok) {
                showToast("Financial summary submitted to Manager successfully!", "success");
                setTitle("");
                setNotes("");
                await loadData();
            } else {
                showToast("Failed to submit summary.", "error");
            }
        } catch {
            showToast("Network error — please try again.", "error");
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-[#0d9488]" />
            </div>
        );
    }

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

            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                        <FileText size={22} color="#fff" />
                    </div>
                    Financial Summaries
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    Prepare and submit financial summaries to the Manager with current financial snapshot data.
                </p>
            </div>

            {/* Current snapshot */}
            <div className="card animate-fade overflow-hidden mb-6" style={{ animationDelay: ".05s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="p-6">
                    <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                        <TrendingUp size={18} className="text-[#0d9488]" />
                        Current Financial Snapshot
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
                        {[
                            { label: "Revenue", value: `$${(snapshot?.totalRevenue || 0).toFixed(2)}`, color: "#0d9488", bg: "#f0fdfa" },
                            { label: "Paid", value: snapshot?.totalPaid || 0, color: "#10b981", bg: "#dcfce7" },
                            { label: "Pending", value: snapshot?.totalPending || 0, color: "#f59e0b", bg: "#fef3c7" },
                            { label: "Rejected", value: snapshot?.totalRejected || 0, color: "#ef4444", bg: "#fee2e2" },
                            { label: "Free", value: snapshot?.totalFree || 0, color: "#0ea5e9", bg: "#f0f9ff" },
                        ].map((s, i) => (
                            <div key={i} className="rounded-xl p-4 text-center" style={{ backgroundColor: s.bg }}>
                                <div className="text-[24px] font-black" style={{ color: s.color }}>{s.value}</div>
                                <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: s.color, opacity: 0.7 }}>{s.label}</div>
                            </div>
                        ))}
                    </div>

                    <h3 className="text-[13px] font-bold text-[#94a3b8] uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Package size={14} /> Procurement Summary
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { label: "Total Procurement", value: `$${(snapshot?.procurementTotal || 0).toFixed(2)}`, color: "#0d9488", bg: "#f0fdfa" },
                            { label: "Approved", value: snapshot?.procurementApproved || 0, color: "#10b981", bg: "#dcfce7" },
                            { label: "Pending", value: snapshot?.procurementPending || 0, color: "#f59e0b", bg: "#fef3c7" },
                            { label: "Rejected", value: snapshot?.procurementRejected || 0, color: "#ef4444", bg: "#fee2e2" },
                        ].map((s, i) => (
                            <div key={i} className="flex items-center gap-2 rounded-lg p-3 border border-[#e2e8f0]" style={{ backgroundColor: s.bg }}>
                                <div>
                                    <div className="text-[11px] font-semibold uppercase" style={{ color: s.color, opacity: 0.7 }}>{s.label}</div>
                                    <div className="text-[18px] font-extrabold" style={{ color: s.color }}>{s.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Submit new summary form */}
            <div className="card animate-fade overflow-hidden mb-6" style={{ animationDelay: ".1s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#10b981,#34d399,#6ee7b7)]" />
                <div className="p-6">
                    <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                        <Send size={18} className="text-[#10b981]" />
                        Submit Summary to Manager
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-[12px] font-bold text-[#64748b] uppercase tracking-wider block mb-1.5">
                                Summary Title *
                            </label>
                            <input
                                className="input w-full"
                                placeholder="e.g. Weekly Financial Summary — March 2026"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-[12px] font-bold text-[#64748b] uppercase tracking-wider block mb-1.5">
                                Notes (Optional)
                            </label>
                            <textarea
                                className="input w-full min-h-[80px] resize-none"
                                placeholder="Additional comments or notes for the manager…"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                className="btn btn-success px-6 py-3 text-[15px] shadow-[0_4px_14px_rgba(16,185,129,.25)]"
                                disabled={submitting || !title.trim()}
                                onClick={handleSubmit}
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Submitting…
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Submit Financial Summary
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Previously submitted summaries */}
            <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".15s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="p-6">
                    <h2 className="text-[16px] font-bold text-[#0c2d48] mb-4 flex items-center gap-2">
                        <FileText size={18} className="text-[#0d9488]" />
                        Previously Submitted Summaries
                    </h2>
                    {summaries.length === 0 ? (
                        <div className="text-center py-10 text-[#94a3b8]">
                            <FileText size={40} className="mx-auto mb-3 opacity-30" />
                            <div className="text-[15px] font-semibold">No summaries submitted yet.</div>
                            <div className="text-[13px] mt-1">Use the form above to submit your first financial summary.</div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {summaries
                                .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
                                .map((s, idx) => (
                                    <div
                                        key={s.id}
                                        className="rounded-xl border border-[#e2e8f0] p-5 hover:shadow-md transition-all bg-[#f8fafc]"
                                        style={{ animation: `fadeIn .35s ease ${idx * 0.04}s both` }}
                                    >
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <div className="text-[15px] font-bold text-[#0c2d48]">{s.title}</div>
                                                <div className="text-[12px] text-[#94a3b8] mt-0.5">
                                                    Submitted {new Date(s.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                                    {" · "}
                                                    {new Date(s.submittedAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                                                </div>
                                            </div>
                                            <span className="badge" style={{ background: "#dcfce7", color: "#166534" }}>
                                                <CheckCircle size={12} className="inline mr-1" />
                                                Submitted
                                            </span>
                                        </div>
                                        {s.notes && (
                                            <p className="text-[13px] text-[#64748b] mb-3 italic">&quot;{s.notes}&quot;</p>
                                        )}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                            <div className="text-center rounded-lg bg-white p-2 border border-[#e2e8f0]">
                                                <div className="text-[14px] font-bold text-[#0d9488]">${s.snapshot.totalRevenue.toFixed(2)}</div>
                                                <div className="text-[10px] text-[#94a3b8] uppercase font-semibold">Revenue</div>
                                            </div>
                                            <div className="text-center rounded-lg bg-white p-2 border border-[#e2e8f0]">
                                                <div className="text-[14px] font-bold text-[#10b981]">{s.snapshot.totalPaid}</div>
                                                <div className="text-[10px] text-[#94a3b8] uppercase font-semibold">Paid</div>
                                            </div>
                                            <div className="text-center rounded-lg bg-white p-2 border border-[#e2e8f0]">
                                                <div className="text-[14px] font-bold text-[#f59e0b]">{s.snapshot.totalPending}</div>
                                                <div className="text-[10px] text-[#94a3b8] uppercase font-semibold">Pending</div>
                                            </div>
                                            <div className="text-center rounded-lg bg-white p-2 border border-[#e2e8f0]">
                                                <div className="text-[14px] font-bold text-[#0c2d48]">${s.snapshot.procurementTotal.toFixed(2)}</div>
                                                <div className="text-[10px] text-[#94a3b8] uppercase font-semibold">Procurement</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
