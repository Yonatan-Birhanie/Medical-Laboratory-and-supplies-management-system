"use client";

import { useState } from "react";
import {
  UserPlus,
  User,
  Phone,
  Mail,
  CheckCircle,
  AlertCircle,
  Loader2,
  Calendar,
  MapPin,
  Hash,
  Heart,
} from "lucide-react";

type ToastState = { message: string; type: "success" | "error" } | null;

export default function RegisterPage() {
  const [form, setForm] = useState({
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
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast("Patient registered successfully!", "success");
        setForm({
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
      } else {
        showToast("Failed to register patient.", "error");
      }
    } catch {
      showToast("Network error — please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex justify-center items-start min-h-[calc(100vh-64px)] pt-2">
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
      <div className="w-full max-w-[720px]">
        {/* Page header */}
        <div className="animate-fade mb-7">
          <h1 className="text-[28px] font-extrabold text-[#0c2d48] tracking-[-0.02em] flex items-center gap-3">
            <div className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center bg-[linear-gradient(135deg,#0d9488,#06b6d4)]">
              <UserPlus size={22} color="#fff" />
            </div>
            Register New Patient
          </h1>
          <p className="text-[15px] text-[#64748b] mt-1.5">
            Fill in all required patient details below to create a new record.
          </p>
        </div>

        {/* Card */}
        <div className="card animate-fade-scale p-[36px]">
          {/* Decorative top bar */}
          <div className="h-1 rounded-t-[16px] bg-[linear-gradient(90deg,#0d9488,#06b6d4,#0ea5e9)] -mt-9 -mx-9 mb-7" />

          <form onSubmit={handleSubmit} className="flex flex-col gap-[22px]">
            {/* ── Section: Personal Information ── */}
            <div className="text-[13px] font-bold text-[#0d9488] uppercase tracking-[0.06em] flex items-center gap-2.5 pb-1.5 border-b-[2px] border-[#f0fdfa]">
              <User size={15} />
              Personal Information
            </div>

            {/* Full Name */}
            <div>
              <label className="label">
                <span className="flex items-center gap-1.5">
                  <User size={14} /> Full Name{" "}
                  <span className="text-[#ef4444]">*</span>
                </span>
              </label>
              <input
                className="input"
                required
                placeholder="e.g. Abebe Kebede"
                value={form.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
              />
            </div>

            {/* Age + Sex + Date of Birth — 3 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Hash size={14} /> Age{" "}
                    <span className="text-[#ef4444]">*</span>
                  </span>
                </label>
                <input
                  className="input"
                  required
                  type="number"
                  min="0"
                  max="150"
                  placeholder="e.g. 32"
                  value={form.age}
                  onChange={(e) => updateField("age", e.target.value)}
                />
              </div>
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <User size={14} /> Sex{" "}
                    <span className="text-[#ef4444]">*</span>
                  </span>
                </label>
                <select
                  className="input cursor-pointer"
                  required
                  value={form.sex}
                  onChange={(e) => updateField("sex", e.target.value)}
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} /> Date of Birth
                  </span>
                </label>
                <input
                  className="input"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => updateField("dateOfBirth", e.target.value)}
                />
              </div>
            </div>

            {/* ── Section: Contact Information ── */}
            <div className="text-[13px] font-bold text-[#0d9488] uppercase tracking-[0.06em] flex items-center gap-2.5 pb-1.5 border-b-[2px] border-[#f0fdfa] mt-2">
              <Phone size={15} />
              Contact Information
            </div>

            {/* Phone + Email — 2 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} /> Phone Number{" "}
                    <span className="text-[#ef4444]">*</span>
                  </span>
                </label>
                <input
                  className="input"
                  required
                  placeholder="e.g. 0912345678"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </div>
              <div>
                <label className="label">
                  <span className="flex items-center gap-1.5">
                    <Mail size={14} /> Email{" "}
                    <span className="font-normal text-[#94a3b8]">
                      (optional)
                    </span>
                  </span>
                </label>
                <input
                  className="input"
                  type="email"
                  placeholder="e.g. patient@email.com"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="label">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} /> Address{" "}
                  <span className="text-[#ef4444]">*</span>
                </span>
              </label>
              <input
                className="input"
                required
                placeholder="e.g. Bole Sub-city, Addis Ababa"
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
              />
            </div>

            {/* Emergency Contact */}
            <div>
              <label className="label">
                <span className="flex items-center gap-1.5">
                  <Phone size={14} /> Emergency Contact
                  <span className="font-normal normal-case text-[#94a3b8]">
                    (name &amp; phone)
                  </span>
                </span>
              </label>
              <input
                className="input"
                placeholder="e.g. Kebede Alemu — 0911223344"
                value={form.emergencyContact}
                onChange={(e) =>
                  updateField("emergencyContact", e.target.value)
                }
              />
            </div>

            {/* ── Section: Medical ── */}
            <div className="text-[13px] font-bold text-[#0d9488] uppercase tracking-[.06em] flex items-center gap-2 pb-1.5 border-b-[2px] border-[#f0fdfa] mt-2">
              <Heart size={15} />
              Medical Notes
            </div>

            {/* Medical History / Notes */}
            <div>
              <label className="label">
                <span className="flex items-center gap-1.5">
                  <Heart size={14} /> Known Medical History / Allergies
                  <span className="font-normal normal-case text-[#94a3b8]">
                    (optional)
                  </span>
                </span>
              </label>
              <textarea
                className="input resize-y min-h-[80px]"
                rows={3}
                placeholder="e.g. Diabetes Type II, Penicillin allergy…"
                value={form.medicalHistory}
                onChange={(e) => updateField("medicalHistory", e.target.value)}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg mt-2 w-full"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Registering…
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Register Patient
                </>
              )}
            </button>
          </form>

          {/* Info box */}
          <div className="mt-6 p-3.5 px-[18px] rounded-[10px] bg-[linear-gradient(135deg,#f0fdfa,#ecfdf5)] border border-[#a7f3d0] flex items-start gap-2.5 text-[13px] text-[#065f46]">
            <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
            <span>
              After registration, navigate to{" "}
              <strong>Lab Tests &amp; Billing</strong> to assign laboratory
              tests and send the total fee to the accountant.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
