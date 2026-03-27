"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Banknote,
  Smartphone,
  ShieldCheck,
  Gift,
  CheckCircle,
  AlertCircle,
  XCircle,
  Clock,
  X,
  Loader2,
  FlaskConical,
  Search,
} from "lucide-react";

type Notification = {
  id: number;
  payload: {
    customerName?: string;
    customer?: { fullName?: string };
    customerId?: string;
    tests: { id: string; name: string; price: number; category?: string }[];
    total: number;
    timestamp: string;
  };
  paymentStatus: string;
  paymentMethod: string | null;
  paymentDetails: any;
  verifiedAt: string | null;
};

type ModalType =
  | "cash"
  | "mobile_banking"
  | "insurance"
  | "free"
  | "reject"
  | null;

type ToastState = { message: string; type: "success" | "error" } | null;

export default function PaymentsPage() {
  const [data, setData] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [toast, setToast] = useState<ToastState>(null);

  // Modal
  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalTarget, setModalTarget] = useState<Notification | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields for modals
  const [txRef, setTxRef] = useState("");
  const [insuranceProvider, setInsuranceProvider] = useState("");
  const [policyNumber, setPolicyNumber] = useState("");
  const [freeReason, setFreeReason] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/accountant");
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

  function openModal(n: Notification, type: ModalType) {
    setModalTarget(n);
    setModalType(type);
    setTxRef("");
    setInsuranceProvider("");
    setPolicyNumber("");
    setFreeReason("");
    setRejectReason("");
  }

  function closeModal() {
    setModalTarget(null);
    setModalType(null);
  }

  async function handleConfirm() {
    if (!modalTarget || !modalType) return;
    setSaving(true);

    let status = "paid";
    let paymentMethod = modalType;
    let details: any = {};

    if (modalType === "cash") {
      details = { confirmedAt: new Date().toISOString() };
    } else if (modalType === "mobile_banking") {
      if (!txRef.trim()) {
        showToast("Please enter a transaction reference.", "error");
        setSaving(false);
        return;
      }
      details = { transactionRef: txRef.trim() };
    } else if (modalType === "insurance") {
      if (!insuranceProvider.trim() || !policyNumber.trim()) {
        showToast("Please fill in all insurance fields.", "error");
        setSaving(false);
        return;
      }
      details = {
        provider: insuranceProvider.trim(),
        policyNumber: policyNumber.trim(),
      };
    } else if (modalType === "free") {
      status = "free";
      paymentMethod = "free";
      details = { reason: freeReason.trim() || "Exempted" };
    } else if (modalType === "reject") {
      status = "rejected";
      paymentMethod = "none";
      details = { reason: rejectReason.trim() || "Rejected" };
    }

    try {
      const res = await fetch("/api/accountant", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notificationId: modalTarget.id,
          status,
          paymentMethod,
          details,
        }),
      });
      if (res.ok) {
        showToast(
          status === "rejected"
            ? "Payment rejected."
            : status === "free"
              ? "Service marked as free/exempt."
              : "Payment confirmed successfully!",
          "success",
        );
        closeModal();
        loadData();
      } else {
        showToast("Failed to update payment.", "error");
      }
    } catch {
      showToast("Network error.", "error");
    } finally {
      setSaving(false);
    }
  }

  const filtered = data.filter((n) => {
    const name = n.payload.customerName || n.payload.customer?.fullName || "";
    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      n.id.toString().includes(search);
    const matchesFilter = filter === "all" || n.paymentStatus === filter;
    return matchesSearch && matchesFilter;
  });

  const statusConfig: Record<
    string,
    { label: string; bg: string; color: string; icon: React.ElementType }
  > = {
    pending: { label: "Pending", bg: "#fef3c7", color: "#92400e", icon: Clock },
    paid: { label: "Paid", bg: "#dcfce7", color: "#166534", icon: CheckCircle },
    rejected: {
      label: "Rejected",
      bg: "#fee2e2",
      color: "#991b1b",
      icon: XCircle,
    },
    free: { label: "Free/Exempt", bg: "#f0f9ff", color: "#0c4a6e", icon: Gift },
  };

  return (
    <>
      {/* Toast */}
      {toast && (
        <div
          className={`toast ${toast.type === "success" ? "toast-success" : "toast-error"}`}
        >
          <span className="flex items-center gap-2">
            {toast.type === "success" ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {toast.message}
          </span>
        </div>
      )}

      {/* Header */}
      <div className="animate-fade mb-7">
        <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
          <div className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center bg-[linear-gradient(135deg,#10b981,#059669)]">
            <CreditCard size={22} color="#fff" />
          </div>
          Payment Management
        </h1>
        <p className="text-[15px] text-[#64748b] mt-1.5">
          Confirm cash, mobile banking, insurance, or free/exempt payments.
          Update payment status for each request.
        </p>
      </div>

      {/* Search + Filter */}
      <div
        className="animate-fade flex gap-3 mb-5 items-center flex-wrap"
        style={{ animationDelay: ".05s" }}
      >
        <div className="relative flex-1 max-w-[400px]">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]"
          />
          <input
            className="input pl-[42px]"
            placeholder="Search by patient name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {["all", "pending", "paid", "rejected", "free"].map((f) => (
            <button
              key={f}
              type="button"
              className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"} capitalize`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f === "free" ? "Free/Exempt" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Payment cards */}
      {loading ? (
        <div className="p-[60px] text-center text-[#94a3b8]">
          <Loader2 size={32} className="animate-spin mx-auto mb-3" />
          <div>Loading payment requests…</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-[60px] text-center text-[#94a3b8]">
          <CreditCard size={40} className="mx-auto mb-3 opacity-40" />
          <div className="text-[16px] font-semibold">
            No payment requests found.
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((n, idx) => {
            const name =
              n.payload.customerName ||
              n.payload.customer?.fullName ||
              "Unknown Patient";
            const sc = statusConfig[n.paymentStatus] || statusConfig.pending;
            const StatusIcon = sc.icon;
            const isPending = n.paymentStatus === "pending";

            return (
              <div
                key={n.id}
                className="card animate-fade p-[20px] px-[24px]"
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  {/* Left: Patient info */}
                  <div className="flex items-center gap-4 flex-1 min-w-[200px]">
                    <div className="w-[42px] h-[42px] rounded-[10px] flex items-center justify-center bg-[linear-gradient(135deg,#e0f2fe,#cffafe)] text-[16px] font-bold text-[#0d9488] flex-shrink-0">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-[#0c2d48] text-[15px] capitalize">
                        {name}
                      </div>
                      <div className="text-[12px] text-[#94a3b8] flex items-center gap-2 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <FlaskConical size={11} />
                          {n.payload.tests?.length || 0} tests
                        </span>
                        <span>•</span>
                        <span>
                          {n.payload.timestamp
                            ? new Date(n.payload.timestamp).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )
                            : "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Amount + Status */}
                  <div className="flex items-center gap-5">
                    <div className="text-[22px] font-extrabold bg-[linear-gradient(135deg,#0d9488,#06b6d4)] bg-clip-text text-transparent">
                      ${(n.payload.total || 0).toFixed(2)}
                    </div>
                    <span
                      className="badge inline-flex items-center gap-1 px-3 py-1"
                      style={{ background: sc.bg, color: sc.color }}
                    >
                      <StatusIcon size={13} />
                      {sc.label}
                    </span>
                  </div>

                  {/* Right: Action buttons */}
                  <div className="flex gap-1.5 flex-wrap">
                    {isPending ? (
                      <>
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => openModal(n, "cash")}
                        >
                          <Banknote size={14} /> Cash
                        </button>
                        <button
                          className="btn btn-sm btn-accent"
                          onClick={() => openModal(n, "mobile_banking")}
                        >
                          <Smartphone size={14} /> Mobile
                        </button>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => openModal(n, "insurance")}
                        >
                          <ShieldCheck size={14} /> Insurance
                        </button>
                        <button
                          className="btn btn-sm btn-ghost text-[#0c4a6e]"
                          onClick={() => openModal(n, "free")}
                        >
                          <Gift size={14} /> Free
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => openModal(n, "reject")}
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </>
                    ) : (
                      <div className="text-[13px] text-[#64748b]">
                        {n.paymentMethod && n.paymentMethod !== "none" && (
                          <span className="capitalize">
                            via {n.paymentMethod.replace("_", " ")}
                          </span>
                        )}
                        {n.verifiedAt && (
                          <span className="ml-2 text-[#94a3b8]">
                            • {new Date(n.verifiedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Tests list */}
                {n.payload.tests && n.payload.tests.length > 0 && (
                  <div className="mt-3.5 pt-3.5 border-t border-[#f1f5f9] flex flex-wrap gap-1.5">
                    {n.payload.tests.map((t) => (
                      <span
                        key={t.id}
                        className="badge text-[12px]"
                        style={{
                          background: "#f8fafc",
                          color: "#475569",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        {t.name} — ${t.price.toFixed(2)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Modal ── */}
      {modalTarget && modalType && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-content max-w-[480px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top bar */}
            <div
              className="h-1 rounded-t-[20px] -mt-8 -mx-8 mb-6"
              style={{
                background:
                  modalType === "cash"
                    ? "linear-gradient(90deg, #10b981, #059669)"
                    : modalType === "mobile_banking"
                      ? "linear-gradient(90deg, #06b6d4, #0891b2)"
                      : modalType === "insurance"
                        ? "linear-gradient(90deg, #0d9488, #0f766e)"
                        : modalType === "free"
                          ? "linear-gradient(90deg, #3b82f6, #2563eb)"
                          : "linear-gradient(90deg, #ef4444, #dc2626)",
              }}
            />

            <div className="flex justify-between items-center mb-5">
              <h2 className="text-[20px] font-extrabold text-[#0c2d48] flex items-center gap-2.5">
                {modalType === "cash" && (
                  <>
                    <Banknote size={22} color="#10b981" /> Confirm Cash Payment
                  </>
                )}
                {modalType === "mobile_banking" && (
                  <>
                    <Smartphone size={22} color="#06b6d4" /> Mobile Banking
                  </>
                )}
                {modalType === "insurance" && (
                  <>
                    <ShieldCheck size={22} color="#0d9488" /> Verify Insurance
                  </>
                )}
                {modalType === "free" && (
                  <>
                    <Gift size={22} color="#3b82f6" /> Free / Exempted
                  </>
                )}
                {modalType === "reject" && (
                  <>
                    <XCircle size={22} color="#ef4444" /> Reject Payment
                  </>
                )}
              </h2>
              <button
                onClick={closeModal}
                className="bg-transparent border-0 p-1 text-[#94a3b8] cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            {/* Patient + Amount summary */}
            <div className="p-[14px] px-[18px] rounded-[10px] bg-[#f8fafc] border border-[#e2e8f0] mb-5">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-[11px] font-bold text-[#94a3b8] uppercase mb-0.5">
                    Patient
                  </div>
                  <div className="text-[15px] font-bold text-[#0c2d48] capitalize">
                    {modalTarget.payload.customerName ||
                      modalTarget.payload.customer?.fullName ||
                      "Unknown"}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold text-[#94a3b8] uppercase mb-0.5">
                    Amount
                  </div>
                  <div className="text-[22px] font-extrabold bg-[linear-gradient(135deg,#0d9488,#06b6d4)] bg-clip-text text-transparent">
                    ${(modalTarget.payload.total || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal-specific fields */}
            {modalType === "cash" && (
              <div className="p-[16px] px-[18px] rounded-[10px] bg-[#ecfdf5] border border-[#a7f3d0] text-[14px] text-[#065f46] flex items-center gap-2.5 mb-5">
                <CheckCircle size={18} />
                Confirm that ${(modalTarget.payload.total || 0).toFixed(2)} has
                been received in cash from the patient.
              </div>
            )}

            {modalType === "mobile_banking" && (
              <div className="mb-5">
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Smartphone size={14} /> Transaction Reference{" "}
                    <span className="text-[#ef4444]">*</span>
                  </span>
                </label>
                <input
                  className="input"
                  placeholder="e.g. TXN-2026022400123"
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                />
              </div>
            )}

            {modalType === "insurance" && (
              <div className="flex flex-col gap-3.5 mb-5">
                <div>
                  <label className="label">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck size={14} /> Insurance Provider{" "}
                      <span className="text-[#ef4444]">*</span>
                    </span>
                  </label>
                  <input
                    className="input"
                    placeholder="e.g. Ethiopian Insurance Corporation"
                    value={insuranceProvider}
                    onChange={(e) => setInsuranceProvider(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">
                    <span className="flex items-center gap-1.5">
                      <CreditCard size={14} /> Policy Number{" "}
                      <span className="text-[#ef4444]">*</span>
                    </span>
                  </label>
                  <input
                    className="input"
                    placeholder="e.g. POL-000123456"
                    value={policyNumber}
                    onChange={(e) => setPolicyNumber(e.target.value)}
                  />
                </div>
              </div>
            )}

            {modalType === "free" && (
              <div className="mb-5">
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Gift size={14} /> Reason for Exemption
                  </span>
                </label>
                <textarea
                  className="input resize-y min-h-[70px]"
                  rows={3}
                  placeholder="e.g. Government-sponsored program, charity case…"
                  value={freeReason}
                  onChange={(e) => setFreeReason(e.target.value)}
                />
              </div>
            )}

            {modalType === "reject" && (
              <div className="mb-5">
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <XCircle size={14} /> Reason for Rejection
                  </span>
                </label>
                <textarea
                  className="input resize-y min-h-[70px]"
                  rows={3}
                  placeholder="e.g. Insufficient funds, invalid transaction…"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2.5">
              <button className="btn btn-ghost flex-1" onClick={closeModal}>
                Cancel
              </button>
              <button
                className={`btn ${modalType === "reject" ? "btn-danger" : modalType === "free" ? "btn-primary" : "btn-success"} btn-lg flex-1`}
                disabled={saving}
                onClick={handleConfirm}
              >
                {saving ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin inline-block mr-2"
                    />
                    Processing…
                  </>
                ) : modalType === "reject" ? (
                  <>
                    <XCircle size={18} /> Reject
                  </>
                ) : modalType === "free" ? (
                  <>
                    <Gift size={18} /> Mark as Free
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} /> Confirm Payment
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
