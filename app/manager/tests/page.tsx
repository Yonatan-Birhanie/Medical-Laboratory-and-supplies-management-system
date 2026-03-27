"use client";

import { useEffect, useState, useMemo } from "react";
import {
    FlaskConical,
    Search,
    Plus,
    Pencil,
    Loader2,
    CheckCircle,
    AlertCircle,
    X,
    DollarSign,
    Beaker,
    Syringe,
    ShieldCheck,
    Microscope,
    Pill,
    Save,
    Trash2,
} from "lucide-react";

type LabTest = {
    id: string;
    name: string;
    price: number;
    category: string;
};

type ToastState = { message: string; type: "success" | "error" } | null;

const categoryMeta: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
    Hematology: { icon: Syringe, color: "#dc2626", bg: "#fef2f2" },
    Chemistry: { icon: Beaker, color: "#7c3aed", bg: "#f5f3ff" },
    Serology: { icon: ShieldCheck, color: "#0d9488", bg: "#f0fdfa" },
    Microbiology: { icon: Microscope, color: "#2563eb", bg: "#eff6ff" },
    Hormones: { icon: Pill, color: "#db2777", bg: "#fdf2f8" },
};

const defaultCategories = ["Hematology", "Chemistry", "Serology", "Microbiology", "Hormones"];

export default function TestManagementPage() {
    const [tests, setTests] = useState<LabTest[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [toast, setToast] = useState<ToastState>(null);

    // Add-test form
    const [showAddForm, setShowAddForm] = useState(false);
    const [newName, setNewName] = useState("");
    const [newPrice, setNewPrice] = useState("");
    const [newCategory, setNewCategory] = useState("Hematology");
    const [saving, setSaving] = useState(false);

    // Edit modal
    const [editTest, setEditTest] = useState<LabTest | null>(null);
    const [editName, setEditName] = useState("");
    const [editPrice, setEditPrice] = useState("");
    const [editCategory, setEditCategory] = useState("");

    function showToast(message: string, type: "success" | "error") {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    }

    async function loadTests() {
        setLoading(true);
        try {
            const res = await fetch("/api/manager/tests");
            if (res.ok) setTests(await res.json());
        } catch {
            showToast("Failed to load tests", "error");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadTests();
    }, []);

    const filteredTests = useMemo(() => {
        return tests.filter((t) => {
            const matchSearch =
                t.name.toLowerCase().includes(search.toLowerCase()) ||
                t.id.toLowerCase().includes(search.toLowerCase());
            const matchCat = !activeCategory || t.category === activeCategory;
            return matchSearch && matchCat;
        });
    }, [tests, search, activeCategory]);

    const categories = useMemo(() => {
        const cats = new Map<string, LabTest[]>();
        filteredTests.forEach((t) => {
            const arr = cats.get(t.category) || [];
            arr.push(t);
            cats.set(t.category, arr);
        });
        return Array.from(cats.entries());
    }, [filteredTests]);

    // Create new test
    async function handleAddTest(e: React.FormEvent) {
        e.preventDefault();
        if (!newName.trim() || !newPrice.trim()) return showToast("Name and price are required", "error");
        setSaving(true);
        try {
            const res = await fetch("/api/manager/tests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newName.trim(), price: parseFloat(newPrice), category: newCategory }),
            });
            const data = await res.json();
            if (data.ok) {
                showToast(`"${newName.trim()}" added successfully!`, "success");
                setNewName("");
                setNewPrice("");
                setShowAddForm(false);
                loadTests();
            } else {
                showToast(data.error || "Error creating test", "error");
            }
        } catch {
            showToast("Failed to create test", "error");
        } finally {
            setSaving(false);
        }
    }

    // Update test
    async function handleUpdateTest(e: React.FormEvent) {
        e.preventDefault();
        if (!editTest) return;
        setSaving(true);
        try {
            const res = await fetch("/api/manager/tests", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editTest.id,
                    name: editName.trim() || undefined,
                    price: editPrice ? parseFloat(editPrice) : undefined,
                    category: editCategory || undefined,
                }),
            });
            const data = await res.json();
            if (data.ok) {
                showToast(`"${editName.trim()}" updated successfully!`, "success");
                setEditTest(null);
                loadTests();
            } else {
                showToast(data.error || "Error updating test", "error");
            }
        } catch {
            showToast("Failed to update test", "error");
        } finally {
            setSaving(false);
        }
    }

    // Delete test
    async function handleDeleteTest(id: string, name: string) {
        if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
        try {
            const res = await fetch(`/api/manager/tests?id=${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.ok) {
                showToast(`"${name}" deleted.`, "success");
                loadTests();
            } else {
                showToast(data.error || "Failed to delete", "error");
            }
        } catch {
            showToast("Failed to delete test", "error");
        }
    }

    function openEdit(t: LabTest) {
        setEditTest(t);
        setEditName(t.name);
        setEditPrice(t.price.toString());
        setEditCategory(t.category);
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

            {/* Edit modal */}
            {editTest && (
                <>
                    <div className="modal-overlay" onClick={() => setEditTest(null)} />
                    <div className="modal-content">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[18px] font-bold text-[#1a0a2e] flex items-center gap-2">
                                <Pencil size={18} className="text-[#8b5cf6]" />
                                Edit Test
                            </h3>
                            <button
                                onClick={() => setEditTest(null)}
                                className="w-8 h-8 rounded-lg hover:bg-[#f1f5f9] flex items-center justify-center transition-colors"
                            >
                                <X size={18} className="text-[#64748b]" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateTest} className="space-y-4">
                            <div>
                                <label className="label">Test Name</label>
                                <input
                                    className="input"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Price ($)</label>
                                    <input
                                        className="input"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={editPrice}
                                        onChange={(e) => setEditPrice(e.target.value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="label">Category</label>
                                    <select
                                        className="input cursor-pointer"
                                        value={editCategory}
                                        onChange={(e) => setEditCategory(e.target.value)}
                                    >
                                        {defaultCategories.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-2 pt-2">
                                <button type="submit" className="btn btn-primary btn-md flex-1" disabled={saving}>
                                    {saving ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />}
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger btn-md"
                                    onClick={() => {
                                        setEditTest(null);
                                        handleDeleteTest(editTest.id, editTest.name);
                                    }}
                                >
                                    <Trash2 size={16} className="mr-1" /> Delete
                                </button>
                            </div>
                        </form>
                    </div>
                </>
            )}

            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#8b5cf6,#7c3aed)] flex items-center justify-center">
                        <FlaskConical size={22} color="#fff" />
                    </div>
                    Test Management
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    Create new lab tests, view the full catalog, and set or update prices.
                </p>
            </div>

            {/* Stat summary */}
            <div className="animate-fade grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6" style={{ animationDelay: ".05s" }}>
                {[
                    {
                        label: "Total Tests",
                        value: tests.length,
                        gradient: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
                        icon: FlaskConical,
                    },
                    {
                        label: "Categories",
                        value: new Set(tests.map((t) => t.category)).size,
                        gradient: "linear-gradient(135deg, #0d9488, #06b6d4)",
                        icon: Beaker,
                    },
                    {
                        label: "Avg. Price",
                        value: tests.length ? `$${(tests.reduce((s, t) => s + t.price, 0) / tests.length).toFixed(2)}` : "$0.00",
                        gradient: "linear-gradient(135deg, #10b981, #059669)",
                        icon: DollarSign,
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
                            <div className="text-[12px] font-semibold text-[#94a3b8] uppercase tracking-[.04em]">{s.label}</div>
                            <div className="text-[24px] font-extrabold text-[#1a0a2e]">{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search + Category filter + Add button */}
            <div className="animate-fade flex flex-wrap gap-3 mb-5 items-center" style={{ animationDelay: ".1s" }}>
                <div className="relative flex-1 max-w-[400px]">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                    <input
                        className="input pl-[42px]"
                        placeholder="Search tests by name…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex gap-1.5 flex-wrap">
                    <button
                        type="button"
                        onClick={() => setActiveCategory(null)}
                        className={`btn btn-sm capitalize ${!activeCategory ? "btn-primary" : "btn-ghost"}`}
                    >
                        All
                    </button>
                    {defaultCategories.map((cat) => {
                        const meta = categoryMeta[cat] || { icon: FlaskConical, color: "currentColor" };
                        const Icon = meta.icon;
                        const isActive = activeCategory === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(isActive ? null : cat)}
                                className={`btn btn-sm ${isActive ? "bg-accent text-accent-foreground border-accent" : "btn-ghost"}`}
                                style={isActive ? { color: meta.color, borderColor: meta.color, backgroundColor: `${meta.color}10` } : {}}
                            >
                                <Icon size={14} className="mr-1" />
                                {cat}
                            </button>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="btn btn-primary btn-sm ml-auto"
                >
                    <Plus size={16} className="mr-1" />
                    Add New Test
                </button>
            </div>

            {/* Add Test Form (collapsible) */}
            {showAddForm && (
                <div className="card animate-fade-scale p-6 mb-5">
                    <h3 className="text-[16px] font-bold text-[#1a0a2e] mb-4 flex items-center gap-2">
                        <Plus size={18} className="text-[#8b5cf6]" />
                        Create New Lab Test
                    </h3>
                    <form onSubmit={handleAddTest} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                        <div>
                            <label className="label">Test Name</label>
                            <input
                                className="input"
                                placeholder="e.g. Vitamin D Test"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="label">Price ($)</label>
                            <input
                                className="input"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={newPrice}
                                onChange={(e) => setNewPrice(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="label">Category</label>
                            <select
                                className="input cursor-pointer"
                                value={newCategory}
                                onChange={(e) => setNewCategory(e.target.value)}
                            >
                                {defaultCategories.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className="btn btn-primary btn-md flex-1" disabled={saving}>
                                {saving ? <Loader2 size={16} className="animate-spin mr-1" /> : <Plus size={16} className="mr-1" />}
                                Create
                            </button>
                            <button type="button" className="btn btn-ghost btn-md" onClick={() => setShowAddForm(false)}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tests Table */}
            <div className="card animate-fade-scale overflow-hidden" style={{ animationDelay: ".15s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#8b5cf6,#a78bfa,#c4b5fd)]" />

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="py-[60px] text-center text-[#94a3b8]">
                            <Loader2 size={32} className="animate-spin mx-auto mb-3" />
                            <div>Loading lab tests…</div>
                        </div>
                    ) : filteredTests.length === 0 ? (
                        <div className="py-[60px] text-center text-[#94a3b8]">
                            <FlaskConical size={40} className="mx-auto mb-3 opacity-40" />
                            <div className="text-[16px] font-semibold">
                                {search || activeCategory ? "No matching tests found." : "No lab tests defined yet."}
                            </div>
                            <div className="text-[13px] mt-1">
                                Click &quot;Add New Test&quot; to create one.
                            </div>
                        </div>
                    ) : (
                        <table className="w-full border-collapse text-[14px]">
                            <thead>
                                <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                    {["Test Name", "Category", "Price", "Test ID", "Actions"].map((h) => (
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
                                {categories.map(([cat, catTests]) => {
                                    const meta = categoryMeta[cat] || { icon: FlaskConical, color: "#64748b", bg: "#f8fafc" };
                                    const Icon = meta.icon;

                                    return catTests.map((t, idx) => (
                                        <tr
                                            key={t.id}
                                            className="hover:bg-[#faf5ff] transition-colors border-b border-[#f1f5f9]"
                                            style={{ animation: `fadeIn .35s ease ${idx * 0.02}s both` }}
                                        >
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-2.5">
                                                    <div
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                                        style={{ backgroundColor: `${meta.color}15` }}
                                                    >
                                                        <Icon size={16} style={{ color: meta.color }} />
                                                    </div>
                                                    <span className="font-semibold text-[#1a0a2e]">{t.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <span
                                                    className="badge text-[11px]"
                                                    style={{ background: meta.bg, color: meta.color, borderColor: `${meta.color}30` }}
                                                >
                                                    {cat}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4 font-bold text-[#1a0a2e] text-[15px]">
                                                ${t.price.toFixed(2)}
                                            </td>
                                            <td className="py-3.5 px-4 text-[#94a3b8] text-[12px] font-mono">{t.id}</td>
                                            <td className="py-3.5 px-4">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-ghost text-[#8b5cf6] hover:text-[#7c3aed]"
                                                    onClick={() => openEdit(t)}
                                                >
                                                    <Pencil size={14} className="mr-1" /> Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ));
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </>
    );
}
