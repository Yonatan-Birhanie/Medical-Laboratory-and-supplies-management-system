"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Edit3,
  Trash2,
  X,
  Save,
  User,
  Phone,
  Mail,
  CheckCircle,
  AlertCircle,
  FlaskConical,
  Loader2,
  MapPin,
  Hash,
  Calendar,
  Heart,
} from "lucide-react";

type Customer = {
  id: string;
  fullName: string;
  age?: string;
  sex?: string;
  dateOfBirth?: string;
  phone: string;
  email?: string;
  address?: string;
  emergencyContact?: string;
  medicalHistory?: string;
  createdAt?: string;
  tests?: { id: string; name: string; price: number }[];
  total?: number;
};

type ToastState = { message: string; type: "success" | "error" } | null;

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState>(null);

  // Edit modal
  const [editModal, setEditModal] = useState<Customer | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    age: "",
    sex: "",
    dateOfBirth: "",
    phone: "",
    email: "",
    address: "",
    emergencyContact: "",
    medicalHistory: "",
  });
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deleteModal, setDeleteModal] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Detail expand
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/customers");
      if (res.ok) setCustomers(await res.json());
    } catch {
      showToast("Failed to load patients.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openEdit(c: Customer) {
    setEditForm({
      fullName: c.fullName,
      age: c.age || "",
      sex: c.sex || "",
      dateOfBirth: c.dateOfBirth || "",
      phone: c.phone,
      email: c.email || "",
      address: c.address || "",
      emergencyContact: c.emergencyContact || "",
      medicalHistory: c.medicalHistory || "",
    });
    setEditModal(c);
  }

  async function saveEdit() {
    if (!editModal) return;
    setSaving(true);
    try {
      const res = await fetch("/api/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editModal.id, data: editForm }),
      });
      if (res.ok) {
        showToast("Patient updated successfully!", "success");
        setEditModal(null);
        load();
      } else {
        showToast("Failed to update patient.", "error");
      }
    } catch {
      showToast("Network error.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/customers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteModal.id }),
      });
      if (res.ok) {
        showToast("Patient deleted.", "success");
        setDeleteModal(null);
        load();
      } else {
        showToast("Failed to delete.", "error");
      }
    } catch {
      showToast("Network error.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const filtered = customers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.address || "").toLowerCase().includes(search.toLowerCase()),
  );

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
          <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#1e3a5f,#0c2d48)] flex items-center justify-center">
            <Users size={22} color="#fff" />
          </div>
          Patient Records
        </h1>
        <p className="text-[#64748b] text-[15px] mt-1.5">
          View, edit or delete registered patients. Click a row to see full
          details.
        </p>
      </div>

      {/* Stats row */}
      <div
        className="animate-fade grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6"
        style={{ animationDelay: ".05s" }}
      >
        {[
          {
            label: "Total Patients",
            value: customers.length,
            gradient: "linear-gradient(135deg, #0d9488, #06b6d4)",
            icon: Users,
          },
          {
            label: "With Tests Assigned",
            value: customers.filter((c) => c.tests && c.tests.length > 0)
              .length,
            gradient: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
            icon: FlaskConical,
          },
          {
            label: "Total Revenue",
            value: `$${customers.reduce((s, c) => s + (c.total || 0), 0).toFixed(2)}`,
            gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
            icon: CheckCircle,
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

      {/* Search */}
      <div className="animate-fade mb-5" style={{ animationDelay: ".1s" }}>
        <div className="relative max-w-[400px]">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]"
          />
          <input
            className="input pl-[42px]"
            placeholder="Search by name, phone, email or address…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div
        className="card animate-fade-scale overflow-hidden"
        style={{ animationDelay: ".15s" }}
      >
        <div className="h-1 bg-[linear-gradient(90deg,#1e3a5f,#0d9488,#06b6d4)]" />

        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-[60px] text-center text-[#94a3b8]">
              <Loader2 size={32} className="animate-spin mx-auto mb-3" />
              <div>Loading patients…</div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-[60px] text-center text-[#94a3b8]">
              <Users size={40} className="mx-auto mb-3 opacity-40" />
              <div className="text-[16px] font-semibold">
                {search
                  ? "No matching patients found."
                  : "No patients registered yet."}
              </div>
              <div className="text-[13px] mt-1">
                {search
                  ? "Try a different search term."
                  : "Go to Register Patient to add one."}
              </div>
            </div>
          ) : (
            <table className="w-full border-collapse text-[14px]">
              <thead>
                <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                  {[
                    "Patient",
                    "Age / Sex",
                    "Phone",
                    "Address",
                    "Tests",
                    "Total",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="py-3.5 px-4 text-left text-[11px] font-bold text-[#64748b] uppercase tracking-[.06em]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => (
                  <>
                    <tr
                      key={c.id}
                      className={`transition-colors cursor-pointer hover:bg-[#f8fffe] ${expandedId === c.id ? "" : "border-b border-[#f1f5f9]"
                        }`}
                      style={{
                        animation: `fadeIn .35s ease ${idx * 0.04}s both`,
                      }}
                      onClick={() =>
                        setExpandedId(expandedId === c.id ? null : c.id)
                      }
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[14px] font-bold flex-shrink-0"
                            style={{
                              background:
                                c.sex === "Female"
                                  ? "linear-gradient(135deg, #fce7f3, #fbcfe8)"
                                  : "linear-gradient(135deg, #e0f2fe, #cffafe)",
                              color: c.sex === "Female" ? "#db2777" : "#0d9488",
                            }}
                          >
                            {c.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-[#0c2d48]">
                              {c.fullName}
                            </div>
                            {c.email && (
                              <div className="text-[11px] text-[#94a3b8]">
                                {c.email}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#475569]">
                        {c.age ? `${c.age} yrs` : "—"} / {c.sex || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-[#475569]">{c.phone}</td>
                      <td className="py-3.5 px-4 text-[#64748b] max-w-[160px] overflow-hidden text-ellipsis whitespace-nowrap">
                        {c.address || <span className="text-[#cbd5e1]">—</span>}
                      </td>
                      <td className="py-3.5 px-4">
                        {c.tests && c.tests.length > 0 ? (
                          <span className="badge bg-[#ecfdf5] text-[#059669]">
                            {c.tests.length} test
                            {c.tests.length > 1 ? "s" : ""}
                          </span>
                        ) : (
                          <span className="badge bg-[#fef3c7] text-[#92400e]">
                            None
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#0c2d48]">
                        {c.total ? (
                          `$${c.total.toFixed(2)}`
                        ) : (
                          <span className="text-[#cbd5e1]">$0.00</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div
                          className="flex gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            className="btn btn-warning btn-sm"
                            onClick={() => openEdit(c)}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDeleteModal(c)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded detail row */}
                    {expandedId === c.id && (
                      <tr key={`${c.id}-detail`} className="bg-[#f8fffe]">
                        <td
                          colSpan={7}
                          className="px-4 pb-4 border-b border-[#f1f5f9]"
                        >
                          <div className="animate-fade grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4 px-5 bg-white rounded-[12px] border border-[#e2e8f0]">
                            <div>
                              <div className="text-[11px] font-bold text-[#94a3b8] uppercase mb-1">
                                Date of Birth
                              </div>
                              <div className="text-[13px] text-[#334155]">
                                {c.dateOfBirth || "Not provided"}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] font-bold text-[#94a3b8] uppercase mb-1">
                                Emergency Contact
                              </div>
                              <div className="text-[13px] text-[#334155]">
                                {c.emergencyContact || "Not provided"}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] font-bold text-[#94a3b8] uppercase mb-1">
                                Medical History
                              </div>
                              <div className="text-[13px] text-[#334155]">
                                {c.medicalHistory || "None recorded"}
                              </div>
                            </div>

                            {/* Tests list if any */}
                            {c.tests && c.tests.length > 0 && (
                              <div className="col-span-3">
                                <div className="text-[11px] font-bold text-[#94a3b8] uppercase mb-2 flex items-center gap-1.5">
                                  <FlaskConical size={13} /> Assigned Tests
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {c.tests.map((t) => (
                                    <span
                                      key={t.id}
                                      className="badge"
                                      style={{
                                        background: "#f0fdfa",
                                        color: "#0f766e",
                                        border: "1px solid #99f6e4",
                                        padding: "4px 12px",
                                      }}
                                    >
                                      {t.name} — ${t.price.toFixed(2)}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Edit Modal ── */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div
            className="modal-content max-w-[580px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 rounded-t-[20px] bg-[linear-gradient(90deg,#f59e0b,#d97706)] -mt-8 -mx-8 mb-6" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[20px] font-extrabold text-[#0c2d48]">
                Edit Patient
              </h2>
              <button
                onClick={() => setEditModal(null)}
                className="bg-transparent border-0 p-1 text-[#94a3b8] cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-1">
              {/* Full Name */}
              <div>
                <label className="label">
                  <span className="flex items-center gap-100">
                    <User size={14} /> Full Name
                  </span>
                </label>
                <input
                  className="input"
                  value={editForm.fullName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, fullName: e.target.value })
                  }
                />
              </div>

              {/* Age + Sex + DOB */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="label">
                    <span className="flex items-center gap-1.5">
                      <Hash size={14} /> Age
                    </span>
                  </label>
                  <input
                    className="input"
                    type="number"
                    value={editForm.age}
                    onChange={(e) =>
                      setEditForm({ ...editForm, age: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">
                    <span className="flex items-center gap-1.5">
                      <User size={14} /> Sex
                    </span>
                  </label>
                  <select
                    className="input"
                    value={editForm.sex}
                    onChange={(e) =>
                      setEditForm({ ...editForm, sex: e.target.value })
                    }
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="label">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} /> DOB
                    </span>
                  </label>
                  <input
                    className="input"
                    type="date"
                    value={editForm.dateOfBirth}
                    onChange={(e) =>
                      setEditForm({ ...editForm, dateOfBirth: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Phone + Email */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">
                    <span className="flex items-center gap-1.5">
                      <Phone size={14} /> Phone
                    </span>
                  </label>
                  <input
                    className="input"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">
                    <span className="flex items-center gap-1.5">
                      <Mail size={14} /> Email
                    </span>
                  </label>
                  <input
                    className="input"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} /> Address
                  </span>
                </label>
                <input
                  className="input"
                  value={editForm.address}
                  onChange={(e) =>
                    setEditForm({ ...editForm, address: e.target.value })
                  }
                />
              </div>

              {/* Emergency Contact */}
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} /> Emergency Contact
                  </span>
                </label>
                <input
                  className="input"
                  value={editForm.emergencyContact}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      emergencyContact: e.target.value,
                    })
                  }
                />
              </div>

              {/* Medical History */}
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Heart size={14} /> Medical History
                  </span>
                </label>
                <textarea
                  className="input resize-y"
                  rows={2}
                  value={editForm.medicalHistory}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      medicalHistory: e.target.value,
                    })
                  }
                />
              </div>

              {/* Tests summary */}
              {editModal.tests && editModal.tests.length > 0 && (
                <div className="p-3.5 px-[18px] rounded-[12px] bg-[#f0fdfa] border border-[#a7f3d0]">
                  <div className="text-[12px] font-bold text-[#064e3b] uppercase tracking-[.04em] mb-2.5 flex items-center gap-1.5">
                    <FlaskConical size={14} /> Assigned Lab Tests
                  </div>
                  {editModal.tests.map((t, i) => (
                    <div
                      key={i}
                      className="flex justify-between py-1.5 text-[13px] text-[#065f46]"
                      style={{
                        borderBottom:
                          i < (editModal.tests?.length || 0) - 1
                            ? "1px solid #d1fae5"
                            : "none",
                      }}
                    >
                      <span>{t.name}</span>
                      <span className="font-bold">${t.price.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between mt-2.5 pt-2.5 border-t-2 border-[#a7f3d0] font-extrabold text-[#064e3b] text-[15px]">
                    <span>Total Fee</span>
                    <span>${(editModal.total || 0).toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-2.5 mt-5">
              <button
                className="btn btn-primary flex-1"
                onClick={saveEdit}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => setEditModal(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(null)}>
          <div
            className="modal-content max-w-[420px] text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-[16px] bg-[linear-gradient(135deg,#fef2f2,#fee2e2)] flex items-center justify-center mx-auto mb-5">
              <Trash2 size={26} color="#ef4444" />
            </div>
            <h2 className="text-[20px] font-extrabold text-[#0c2d48] mb-2">
              Delete Patient?
            </h2>
            <p className="text-[#64748b] text-[14px] mb-7">
              Are you sure you want to delete{" "}
              <strong>{deleteModal.fullName}</strong>? This action cannot be
              undone.
            </p>
            <div className="flex gap-2.5 justify-center">
              <button
                className="btn btn-ghost"
                onClick={() => setDeleteModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                {deleting ? "Deleting…" : "Delete Patient"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
