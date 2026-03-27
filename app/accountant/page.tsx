"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  Gift,
  Search,
  FlaskConical,
  Users,
  TrendingUp,
  Loader2,
  ChevronDown,
  ChevronUp,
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
  verifiedAt: string | null;
};

export default function AccountantDashboard() {
  const [data, setData] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    loadData();
  }, []);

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

  const filtered = data.filter((n) => {
    const name = n.payload.customerName || n.payload.customer?.fullName || "";
    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      n.id.toString().includes(search);
    const matchesFilter = filter === "all" || n.paymentStatus === filter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: data.length,
    paid: data.filter((n) => n.paymentStatus === "paid").length,
    pending: data.filter((n) => n.paymentStatus === "pending").length,
    rejected: data.filter((n) => n.paymentStatus === "rejected").length,
    free: data.filter((n) => n.paymentStatus === "free").length,
    revenue: data
      .filter((n) => n.paymentStatus === "paid")
      .reduce((s, n) => s + (n.payload.total || 0), 0),
  };

  const statusConfig: Record<
    string,
    { label: string; bg: string; color: string; icon: React.ElementType }
  > = {
    pending: {
      label: "Pending",
      bg: "#fef3c7",
      color: "#92400e",
      icon: Clock,
    },
    paid: {
      label: "Paid",
      bg: "#dcfce7",
      color: "#166534",
      icon: CheckCircle,
    },
    rejected: {
      label: "Rejected",
      bg: "#fee2e2",
      color: "#991b1b",
      icon: XCircle,
    },
    free: {
      label: "Free/Exempt",
      bg: "#f0f9ff",
      color: "#0c4a6e",
      icon: Gift,
    },
  };

  return (
    <>
      {/* Header */}
      <div className="animate-fade mb-7">
        <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
          <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
            <LayoutDashboard size={22} color="#fff" />
          </div>
          Accountant Dashboard
        </h1>
        <p className="text-[#64748b] text-[15px] mt-1.5">
          Overview of all laboratory test payment requests from the reception
          desk.
        </p>
      </div>

      {/* Stats row */}
      <div
        className="animate-fade grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6"
        style={{ animationDelay: ".05s" }}
      >
        {[
          {
            label: "Total Requests",
            value: stats.total,
            gradient: "linear-gradient(135deg, #1e3a5f, #0c2d48)",
            icon: Users,
          },
          {
            label: "Paid",
            value: stats.paid,
            gradient: "linear-gradient(135deg, #10b981, #059669)",
            icon: CheckCircle,
          },
          {
            label: "Pending",
            value: stats.pending,
            gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
            icon: Clock,
          },
          {
            label: "Total Revenue",
            value: `$${stats.revenue.toFixed(2)}`,
            gradient: "linear-gradient(135deg, #0d9488, #06b6d4)",
            icon: TrendingUp,
          },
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
      <div
        className="animate-fade flex gap-3 mb-5 items-center"
        style={{ animationDelay: ".1s" }}
      >
        <div className="relative flex-1 max-w-[400px]">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]"
          />
          <input
            className="input pl-[42px]"
            placeholder="Search by patient name or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {["all", "pending", "paid", "rejected", "free"].map((f) => (
            <button
              key={f}
              type="button"
              className={`btn btn-sm capitalize ${filter === f ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f === "free" ? "Free/Exempt" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div
        className="card animate-fade-scale overflow-hidden"
        style={{ animationDelay: ".15s" }}
      >
        <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#06b6d4,#0ea5e9)]" />

        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-[60px] text-center text-[#94a3b8]">
              <Loader2 size={32} className="animate-spin mx-auto mb-3" />
              <div>Loading payment requests…</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-[60px] text-center text-[#94a3b8]">
              <DollarSign size={40} className="mx-auto mb-3 opacity-40" />
              <div className="text-[16px] font-semibold">
                {search || filter !== "all"
                  ? "No matching payment requests."
                  : "No payment requests yet."}
              </div>
              <div className="text-[13px] mt-1">
                Payment requests will appear here when sent from the reception
                desk.
              </div>
            </div>
          ) : (
            <table className="w-full border-collapse text-[14px]">
              <thead>
                <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                  {["Patient", "Tests", "Amount", "Date", "Status", "Method"].map(
                    (h) => (
                      <th
                        key={h}
                        className="py-3.5 px-4 text-left text-[11px] font-bold text-[#64748b] uppercase tracking-[.06em]"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((n, idx) => {
                  const name =
                    n.payload.customerName ||
                    n.payload.customer?.fullName ||
                    "Unknown Patient";
                  const sc =
                    statusConfig[n.paymentStatus] || statusConfig.pending;
                  const StatusIcon = sc.icon;
                  const isExpanded = expandedId === n.id;

                  return (
                    <>
                      <tr
                        key={n.id}
                        className="transition-colors cursor-pointer hover:bg-[#f8fffe]"
                        style={{
                          borderBottom: isExpanded ? "none" : "1px solid #f1f5f9",
                          animation: `fadeIn .35s ease ${idx * 0.03}s both`,
                        }}
                        onClick={() => setExpandedId(isExpanded ? null : n.id)}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-[8px] bg-[linear-gradient(135deg,#e0f2fe,#cffafe)] flex items-center justify-center text-[14px] font-bold text-[#0d9488] flex-shrink-0">
                              {name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-[#0c2d48] capitalize">
                                {name}
                              </div>
                              <div className="text-[11px] text-[#94a3b8]">
                                ID: {n.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className="badge"
                            style={{
                              background: "#f0fdfa",
                              color: "#0f766e",
                            }}
                          >
                            <FlaskConical size={12} className="inline mr-1" />
                            {n.payload.tests?.length || 0} test
                            {(n.payload.tests?.length || 0) !== 1 ? "s" : ""}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#0c2d48] text-[15px]">
                          ${(n.payload.total || 0).toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-[#64748b] text-[13px]">
                          {n.payload.timestamp
                            ? new Date(n.payload.timestamp).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className="badge inline-flex items-center gap-1"
                            style={{
                              background: sc.bg,
                              color: sc.color,
                            }}
                          >
                            <StatusIcon size={13} />
                            {sc.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#64748b] text-[13px] capitalize">
                              {n.paymentMethod
                                ? n.paymentMethod.replace("_", " ")
                                : "—"}
                            </span>
                            {isExpanded ? (
                              <ChevronUp size={16} color="#94a3b8" />
                            ) : (
                              <ChevronDown size={16} color="#94a3b8" />
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expanded row */}
                      {isExpanded && (
                        <tr key={`${n.id}-detail`} className="bg-[#f8fffe]">
                          <td
                            colSpan={6}
                            className="px-4 pb-4 border-b border-[#f1f5f9]"
                          >
                            <div className="animate-fade p-4 px-5 bg-white rounded-[12px] border border-[#e2e8f0]">
                              <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                                <FlaskConical size={13} /> Ordered Tests
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {n.payload.tests?.map((t) => (
                                  <span
                                    key={t.id}
                                    className="badge"
                                    style={{
                                      background: "#f0fdfa",
                                      color: "#0f766e",
                                      border: "1px solid #99f6e4",
                                      padding: "6px 14px",
                                      fontSize: 13,
                                    }}
                                  >
                                    {t.name} — ${t.price.toFixed(2)}
                                  </span>
                                ))}
                              </div>
                              <div className="mt-3 flex gap-6 text-[13px]">
                                <div>
                                  <span className="text-[#94a3b8]">Total: </span>
                                  <strong className="text-[#0c2d48]">
                                    ${(n.payload.total || 0).toFixed(2)}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-[#94a3b8]">
                                    Requested:{" "}
                                  </span>
                                  <span className="text-[#475569]">
                                    {n.payload.timestamp
                                      ? new Date(
                                        n.payload.timestamp,
                                      ).toLocaleString()
                                      : "—"}
                                  </span>
                                </div>
                                {n.verifiedAt && (
                                  <div>
                                    <span className="text-[#94a3b8]">
                                      Verified:{" "}
                                    </span>
                                    <span className="text-[#475569]">
                                      {new Date(n.verifiedAt).toLocaleString()}
                                    </span>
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
