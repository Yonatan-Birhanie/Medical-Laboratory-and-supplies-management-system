"use client";

import { useEffect, useMemo, useState } from "react";
import tests from "../../../lib/tests";
import type { LabTest } from "../../../lib/tests";
import {
  FlaskConical,
  CheckCircle,
  AlertCircle,
  Send,
  Loader2,
  Beaker,
  Stethoscope,
  Microscope,
  Pill,
  Syringe,
  ShieldCheck,
  DollarSign,
} from "lucide-react";

type Customer = { id: string; fullName: string; phone: string; email?: string };
type ToastState = { message: string; type: "success" | "error" } | null;

/* category meta for icons + colors */
const categoryMeta: Record<
  string,
  { icon: React.ElementType; color: string; bg: string }
> = {
  Hematology: { icon: Syringe, color: "#dc2626", bg: "#fef2f2" },
  Chemistry: { icon: Beaker, color: "#7c3aed", bg: "#f5f3ff" },
  Serology: { icon: ShieldCheck, color: "#0d9488", bg: "#f0fdfa" },
  Microbiology: { icon: Microscope, color: "#2563eb", bg: "#eff6ff" },
  Hormones: { icon: Pill, color: "#db2777", bg: "#fdf2f8" },
};

export default function TestsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/customers");
        if (res.ok) setCustomers(await res.json());
      } catch {
        console.error("Failed to load customers");
      }
    })();
  }, []);

  const categories = useMemo(() => {
    const map = new Map<string, LabTest[]>();
    tests.forEach((t) => {
      const arr = map.get(t.category) || [];
      arr.push(t);
      map.set(t.category, arr);
    });
    return Array.from(map.entries());
  }, []);

  const total = useMemo(
    () =>
      selectedTests.reduce(
        (s, id) => s + (tests.find((t) => t.id === id)?.price || 0),
        0,
      ),
    [selectedTests],
  );

  function toggle(id: string) {
    setSelectedTests((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id],
    );
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCustomer)
      return showToast("Please select a patient first.", "error");
    if (selectedTests.length === 0)
      return showToast("Please select at least one test.", "error");
    setLoading(true);
    try {
      const testsPayload = selectedTests
        .map((id) => tests.find((t) => t.id === id))
        .filter(Boolean);

      // Update customer with tests and total
      await fetch("/api/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedCustomer,
          data: { tests: testsPayload, total },
        }),
      });

      // Send notification to accountant
      await fetch("/api/reception", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: selectedCustomer,
          customerName: customers.find((c) => c.id === selectedCustomer)
            ?.fullName,
          tests: testsPayload,
          total,
          timestamp: new Date().toISOString(),
        }),
      });

      showToast(
        `Total fee of $${total.toFixed(2)} sent to the accountant!`,
        "success",
      );
      setSelectedTests([]);
    } catch {
      showToast("Failed to send — please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  const selectedTestObjects = selectedTests
    .map((id) => tests.find((t) => t.id === id))
    .filter(Boolean) as LabTest[];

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
      <div className="animate-fade mb-8">
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-sm">
            <FlaskConical size={24} className="text-primary-foreground" />
          </div>
          Lab Tests &amp; Billing
        </h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Select a patient, choose laboratory tests, and send the total fee to
          the accountant.
        </p>
      </div>

      <form onSubmit={handleSend}>
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* ── Left: test selection ── */}
          <div className="flex-1 w-full min-w-0 space-y-6">
            {/* Customer selector */}
            <div className="card animate-fade-scale p-6">
              <label className="label" htmlFor="patient-select">
                <span className="flex items-center gap-2">
                  <Stethoscope size={16} className="text-primary" /> Select Patient
                </span>
              </label>
              <select
                id="patient-select"
                className="input cursor-pointer h-12"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                aria-label="Select Patient"
              >
                <option value="">— Choose a registered patient —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} — {c.phone}
                  </option>
                ))}
              </select>
            </div>

            {/* Category tabs */}
            <div className="animate-fade flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className={`btn btn-sm ${!activeCategory ? "btn-primary" : "btn-ghost"}`}
              >
                All Tests
              </button>
              {categories.map(([cat]) => {
                const meta = categoryMeta[cat] || {
                  icon: FlaskConical,
                  color: "currentColor",
                  bg: "transparent",
                };
                const Icon = meta.icon;
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setActiveCategory(isActive ? null : cat)
                    }
                    className={`btn btn-sm ${isActive ? "bg-accent text-accent-foreground border-accent" : "btn-ghost"}`}
                    style={isActive ? { color: meta.color, borderColor: meta.color, backgroundColor: `${meta.color}10` } : {}}
                  >
                    <Icon size={14} />
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Test cards by category */}
            <div className="space-y-8">
              {categories
                .filter(([cat]) => !activeCategory || cat === activeCategory)
                .map(([cat, catTests], catIdx) => {
                  const meta = categoryMeta[cat] || {
                    icon: FlaskConical,
                    color: "currentColor",
                    bg: "transparent",
                  };
                  const Icon = meta.icon;
                  return (
                    <div
                      key={cat}
                      className="animate-fade"
                      style={{ animationDelay: `${catIdx * 0.05}s` }}
                    >
                      {/* Category header */}
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${meta.color}15` }}
                        >
                          <Icon size={18} style={{ color: meta.color }} />
                        </div>
                        <h2 className="text-lg font-bold text-foreground">
                          {cat}
                        </h2>
                        <span
                          className="badge text-[10px] uppercase tracking-wider"
                          style={{
                            backgroundColor: `${meta.color}10`,
                            color: meta.color,
                            borderColor: `${meta.color}20`,
                          }}
                        >
                          {catTests.length} tests
                        </span>
                      </div>

                      {/* Grid */}
                      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                        {catTests.map((t) => {
                          const checked = selectedTests.includes(t.id);
                          return (
                            <div
                              key={t.id}
                              className={`check-card ${checked ? "checked" : ""}`}
                              onClick={() => toggle(t.id)}
                            >
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                  <div
                                    className={`text-sm font-semibold leading-snug ${checked ? "text-primary" : "text-foreground"}`}
                                  >
                                    {t.name}
                                  </div>
                                </div>
                                <div
                                  className={`text-base font-bold whitespace-nowrap ${checked ? "text-primary" : "text-foreground"}`}
                                >
                                  ${t.price.toFixed(2)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* ── Right: billing summary (sticky) ── */}
          <div className="animate-slide-right w-full lg:w-[380px] flex-shrink-0 lg:sticky lg:top-8">
            <div className="card overflow-hidden shadow-lg border-primary/10">
              {/* Summary header */}
              <div className="bg-gradient-to-br from-primary-dark to-primary text-primary-foreground px-6 py-6 font-semibold">
                <div className="flex items-center gap-3 mb-1">
                  <DollarSign size={22} />
                  <span className="text-lg">Billing Summary</span>
                </div>
                <div className="text-xs text-primary-foreground/70 uppercase tracking-widest font-bold">
                  {selectedTests.length} test
                  {selectedTests.length !== 1 ? "s" : ""} selected
                </div>
              </div>

              <div className="px-6 py-6 space-y-6">
                {selectedTestObjects.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground bg-muted/30 rounded-lg border border-dashed border-muted-foreground/20">
                    <FlaskConical
                      size={40}
                      className="mx-auto mb-3 opacity-20"
                    />
                    <div className="text-sm">
                      No tests selected yet.
                      <br />
                      <span className="text-xs opacity-70">Click on tests to add them.</span>
                    </div>
                  </div>
                ) : (
                  <div className="max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar space-y-1">
                    {selectedTestObjects.map((t, i) => (
                      <div
                        key={t.id}
                        className={`flex justify-between items-center py-2.5 text-sm border-b border-border last:border-0`}
                        style={{
                          animation: `fadeIn 0.3s ease ${i * 0.02}s both`,
                        }}
                      >
                        <span className="text-foreground/80 flex-1 pr-4 truncate">
                          {t.name}
                        </span>
                        <span className="font-bold text-foreground whitespace-nowrap">
                          ${t.price.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Total */}
                <div className="flex justify-between items-center pt-6 border-t-2 border-border">
                  <span className="text-lg font-extrabold text-foreground">
                    Total Amount
                  </span>
                  <span className="text-3xl font-black text-primary">
                    ${total.toFixed(2)}
                  </span>
                </div>

                {/* Send button */}
                <button
                  type="submit"
                  disabled={
                    loading || selectedTests.length === 0 || !selectedCustomer
                  }
                  className="btn btn-primary btn-lg w-full h-14 text-lg shadow-md"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin mr-2" />
                      Processing…
                    </>
                  ) : (
                    <>
                      <Send size={20} className="mr-2" />
                      Submit to Accountant
                    </>
                  )}
                </button>

                {/* Patient hint */}
                {!selectedCustomer && selectedTests.length > 0 && (
                  <div className="px-4 py-3 rounded-lg bg-warning/10 border border-warning/20 text-xs text-warning-foreground font-medium flex items-start gap-2 animate-bounce">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>Please select a patient to enable submission.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
