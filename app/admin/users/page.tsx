"use client";

import { useEffect, useState } from "react";
import {
    Users,
    Plus,
    Pencil,
    Trash2,
    Shield,
    ShieldOff,
    X,
    Loader2,
    Search,
    UserCheck,
    UserX,
} from "lucide-react";

type User = {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
    status: string;
    createdAt: string;
    lastLogin: string | null;
};

const ROLES = ["admin", "manager", "accountant", "receptionist", "lab_technician"];

export default function UserManagementPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [toast, setToast] = useState<{ type: string; msg: string } | null>(null);

    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [editUser, setEditUser] = useState<User | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);

    // Form fields
    const [formName, setFormName] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formPhone, setFormPhone] = useState("");
    const [formRole, setFormRole] = useState("receptionist");

    const fetchUsers = async () => {
        try {
            const res = await fetch("/api/admin/users");
            if (res.ok) setUsers(await res.json());
        } catch {
            console.error("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    const showToast = (type: string, msg: string) => {
        setToast({ type, msg });
        setTimeout(() => setToast(null), 3000);
    };

    const resetForm = () => {
        setFormName("");
        setFormEmail("");
        setFormPhone("");
        setFormRole("receptionist");
    };

    const handleAdd = async () => {
        if (!formName || !formEmail) return;
        try {
            const res = await fetch("/api/admin/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fullName: formName, email: formEmail, phone: formPhone, role: formRole }),
            });
            if (res.ok) {
                showToast("success", `User "${formName}" created successfully`);
                setShowAddModal(false);
                resetForm();
                fetchUsers();
            }
        } catch { showToast("error", "Failed to create user"); }
    };

    const handleEdit = async () => {
        if (!editUser) return;
        try {
            const res = await fetch("/api/admin/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editUser.id,
                    fullName: formName,
                    email: formEmail,
                    phone: formPhone,
                    role: formRole,
                }),
            });
            if (res.ok) {
                showToast("success", `User "${formName}" updated`);
                setEditUser(null);
                resetForm();
                fetchUsers();
            }
        } catch { showToast("error", "Failed to update user"); }
    };

    const handleToggleStatus = async (user: User) => {
        const newStatus = user.status === "active" ? "inactive" : "active";
        try {
            const res = await fetch("/api/admin/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: user.id, status: newStatus }),
            });
            if (res.ok) {
                showToast("success", `User "${user.fullName}" ${newStatus === "active" ? "activated" : "deactivated"}`);
                fetchUsers();
            }
        } catch { showToast("error", "Failed to update status"); }
    };

    const handleDelete = async () => {
        if (!deleteConfirm) return;
        try {
            const res = await fetch(`/api/admin/users?id=${deleteConfirm.id}`, { method: "DELETE" });
            if (res.ok) {
                showToast("success", `User "${deleteConfirm.fullName}" deleted`);
                setDeleteConfirm(null);
                fetchUsers();
            }
        } catch { showToast("error", "Failed to delete user"); }
    };

    const openEdit = (user: User) => {
        setEditUser(user);
        setFormName(user.fullName);
        setFormEmail(user.email);
        setFormPhone(user.phone);
        setFormRole(user.role);
    };

    const filtered = users.filter((u) => {
        const matchSearch =
            u.fullName.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter === "all" || u.role === roleFilter;
        const matchStatus = statusFilter === "all" || u.status === statusFilter;
        return matchSearch && matchRole && matchStatus;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-[#0d9488]" />
            </div>
        );
    }

    const roleColors: Record<string, { bg: string; color: string }> = {
        admin: { bg: "#fee2e2", color: "#991b1b" },
        manager: { bg: "#ede9fe", color: "#5b21b6" },
        accountant: { bg: "#dbeafe", color: "#1e40af" },
        receptionist: { bg: "#dcfce7", color: "#166534" },
        lab_technician: { bg: "#fef3c7", color: "#92400e" },
    };

    return (
        <>
            {/* Toast */}
            {toast && (
                <div className={`toast ${toast.type === "success" ? "toast-success" : "toast-error"}`}>
                    <span className="text-[14px] font-medium">{toast.msg}</span>
                    <button onClick={() => setToast(null)}><X size={18} /></button>
                </div>
            )}

            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#0d9488,#06b6d4)] flex items-center justify-center">
                        <Users size={22} color="#fff" />
                    </div>
                    User Management
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    Create, update, deactivate, and delete user accounts. Assign and revoke roles.
                </p>
            </div>

            {/* Toolbar */}
            <div className="card animate-fade p-4 mb-6 flex flex-wrap items-center gap-3" style={{ animationDelay: ".05s" }}>
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                    <input
                        className="input pl-9"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="input w-auto"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                >
                    <option value="all">All Roles</option>
                    {ROLES.map((r) => (
                        <option key={r} value={r}>{r.replace("_", " ")}</option>
                    ))}
                </select>
                <select
                    className="input w-auto"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
                <button
                    className="btn btn-primary btn-md gap-2"
                    onClick={() => { resetForm(); setShowAddModal(true); }}
                >
                    <Plus size={18} /> Add User
                </button>
            </div>

            {/* Users table */}
            <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".1s" }}>
                <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6,#5eead4)]" />
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-[14px]">
                        <thead>
                            <tr className="bg-[#f8fafc] border-b-2 border-[#e2e8f0]">
                                {["Name", "Email", "Phone", "Role", "Status", "Last Login", "Actions"].map((h) => (
                                    <th
                                        key={h}
                                        className="py-3 px-4 text-left text-[11px] font-bold text-[#64748b] uppercase tracking-[.06em]"
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-10 text-[#94a3b8]">
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((user, idx) => {
                                    const rc = roleColors[user.role] || { bg: "#f8fafc", color: "#475569" };
                                    return (
                                        <tr
                                            key={user.id}
                                            className="hover:bg-[#f0fdfa] transition-colors border-b border-[#f1f5f9]"
                                            style={{ animation: `fadeIn .35s ease ${idx * 0.03}s both` }}
                                        >
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-[8px] bg-[linear-gradient(135deg,#e0f2fe,#ccfbf1)] flex items-center justify-center text-[13px] font-bold text-[#0d9488] flex-shrink-0">
                                                        {user.fullName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="font-semibold text-[#1a0a2e] capitalize">{user.fullName}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-[#475569]">{user.email}</td>
                                            <td className="py-3 px-4 text-[#475569]">{user.phone || "—"}</td>
                                            <td className="py-3 px-4">
                                                <span
                                                    className="badge capitalize text-[11px]"
                                                    style={{ background: rc.bg, color: rc.color }}
                                                >
                                                    {user.role.replace("_", " ")}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span
                                                    className="badge text-[11px] inline-flex items-center gap-1"
                                                    style={{
                                                        background: user.status === "active" ? "#dcfce7" : "#fef3c7",
                                                        color: user.status === "active" ? "#166534" : "#92400e",
                                                    }}
                                                >
                                                    {user.status === "active" ? <UserCheck size={12} /> : <UserX size={12} />}
                                                    {user.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-[#94a3b8] text-[13px]">
                                                {user.lastLogin
                                                    ? new Date(user.lastLogin).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })
                                                    : "Never"}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        className="p-2 rounded-lg hover:bg-[#e0f2fe] transition-colors text-[#0284c7]"
                                                        title="Edit"
                                                        onClick={() => openEdit(user)}
                                                    >
                                                        <Pencil size={15} />
                                                    </button>
                                                    <button
                                                        className={`p-2 rounded-lg transition-colors ${user.status === "active"
                                                            ? "hover:bg-[#fef3c7] text-[#d97706]"
                                                            : "hover:bg-[#dcfce7] text-[#16a34a]"
                                                            }`}
                                                        title={user.status === "active" ? "Deactivate" : "Activate"}
                                                        onClick={() => handleToggleStatus(user)}
                                                    >
                                                        {user.status === "active" ? <ShieldOff size={15} /> : <Shield size={15} />}
                                                    </button>
                                                    <button
                                                        className="p-2 rounded-lg hover:bg-[#fee2e2] transition-colors text-[#dc2626]"
                                                        title="Delete"
                                                        onClick={() => setDeleteConfirm(user)}
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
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

            {/* Add/Edit Modal */}
            {(showAddModal || editUser) && (
                <>
                    <div
                        className="modal-overlay"
                        onClick={() => { setShowAddModal(false); setEditUser(null); resetForm(); }}
                    />
                    <div className="modal-content">
                        <h2 className="text-[20px] font-extrabold text-[#1a0a2e] flex items-center gap-2">
                            {editUser ? <Pencil size={20} className="text-[#0d9488]" /> : <Plus size={20} className="text-[#0d9488]" />}
                            {editUser ? "Edit User" : "Add New User"}
                        </h2>
                        <div className="space-y-4 mt-2">
                            <div>
                                <label className="label">Full Name</label>
                                <input className="input" placeholder="Enter full name" value={formName} onChange={(e) => setFormName(e.target.value)} />
                            </div>
                            <div>
                                <label className="label">Email</label>
                                <input className="input" type="email" placeholder="Enter email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
                            </div>
                            <div>
                                <label className="label">Phone</label>
                                <input className="input" placeholder="Enter phone" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} />
                            </div>
                            <div>
                                <label className="label">Role</label>
                                <select className="input" value={formRole} onChange={(e) => setFormRole(e.target.value)}>
                                    {ROLES.map((r) => (
                                        <option key={r} value={r}>{r.replace("_", " ")}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6 justify-end">
                            <button
                                className="btn btn-ghost btn-md"
                                onClick={() => { setShowAddModal(false); setEditUser(null); resetForm(); }}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary btn-md gap-2"
                                onClick={editUser ? handleEdit : handleAdd}
                            >
                                {editUser ? "Save Changes" : "Create User"}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <>
                    <div className="modal-overlay" onClick={() => setDeleteConfirm(null)} />
                    <div className="modal-content">
                        <h2 className="text-[20px] font-extrabold text-[#991b1b] flex items-center gap-2">
                            <Trash2 size={20} />
                            Delete User
                        </h2>
                        <p className="text-[#475569] text-[15px] mt-2">
                            Are you sure you want to permanently delete <strong className="capitalize">{deleteConfirm.fullName}</strong>?
                            This action cannot be undone.
                        </p>
                        <div className="flex gap-3 mt-6 justify-end">
                            <button className="btn btn-ghost btn-md" onClick={() => setDeleteConfirm(null)}>
                                Cancel
                            </button>
                            <button className="btn btn-danger btn-md gap-2" onClick={handleDelete}>
                                <Trash2 size={16} /> Delete
                            </button>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
