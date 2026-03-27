"use client";

import { useEffect, useState } from "react";
import {
    Settings,
    Save,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Info,
    ShieldCheck,
    Mail,
    Globe,
    Clock,
    Calendar,
    Phone,
    MapPin,
    Database,
    Zap,
} from "lucide-react";

type SystemSettings = {
    labName: string;
    address: string;
    phone: string;
    email: string;
    workingHoursStart: string;
    workingHoursEnd: string;
    workingDays: string[];
    currency: string;
    maintenanceMode: boolean;
    allowOnlineBooking: boolean;
    maxDailyCapacity: number;
    autoBackup: boolean;
    backupFrequency: string;
    updatedAt?: string;
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function SettingsPage() {
    const [settings, setSettings] = useState<SystemSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch("/api/admin/settings");
                if (res.ok) setSettings(await res.json());
            } catch {
                console.error("Failed to load settings");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleSave = async () => {
        if (!settings) return;
        setSaving(true);
        setMessage(null);
        try {
            const res = await fetch("/api/admin/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
            });
            if (res.ok) {
                setMessage({ type: "success", text: "Settings updated successfully!" });
                setTimeout(() => setMessage(null), 3000);
            } else {
                setMessage({ type: "error", text: "Failed to update settings." });
            }
        } catch {
            setMessage({ type: "error", text: "An error occurred while saving." });
        } finally {
            setSaving(false);
        }
    };

    const toggleDay = (day: string) => {
        if (!settings) return;
        const newDays = settings.workingDays.includes(day)
            ? settings.workingDays.filter(d => d !== day)
            : [...settings.workingDays, day];
        setSettings({ ...settings, workingDays: newDays });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-[#0d9488]" />
            </div>
        );
    }

    if (!settings) return <div>Error loading settings.</div>;

    return (
        <>
            {/* Header */}
            <div className="animate-fade mb-7">
                <h1 className="text-[28px] font-extrabold text-[#1a0a2e] tracking-[-0.02em] flex items-center gap-3">
                    <div className="w-[42px] h-[42px] rounded-[12px] bg-[linear-gradient(135deg,#10b981,#059669)] flex items-center justify-center">
                        <Settings size={22} color="#fff" />
                    </div>
                    System Settings
                </h1>
                <p className="text-[#64748b] text-[15px] mt-1.5">
                    Configure laboratory information, operational hours, and system-wide policies.
                </p>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 flex flex-col gap-6">
                    {/* General Settings */}
                    <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".05s" }}>
                        <div className="h-1 bg-[linear-gradient(90deg,#10b981,#34d399)]" />
                        <div className="p-6">
                            <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-5 flex items-center gap-2">
                                <Globe size={18} className="text-[#10b981]" />
                                Laboratory Information
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="sm:col-span-2">
                                    <label className="label">Laboratory Name</label>
                                    <input
                                        className="input"
                                        value={settings.labName}
                                        onChange={(e) => setSettings({ ...settings, labName: e.target.value })}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="label">Address</label>
                                    <div className="relative">
                                        <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                                        <input
                                            className="input pl-9"
                                            value={settings.address}
                                            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="label">Phone Number</label>
                                    <div className="relative">
                                        <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                                        <input
                                            className="input pl-9"
                                            value={settings.phone}
                                            onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="label">Public Email</label>
                                    <div className="relative">
                                        <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                                        <input
                                            className="input pl-9"
                                            value={settings.email}
                                            onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Operational Settings */}
                    <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".1s" }}>
                        <div className="h-1 bg-[linear-gradient(90deg,#0d9488,#14b8a6)]" />
                        <div className="p-6">
                            <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-5 flex items-center gap-2">
                                <Clock size={18} className="text-[#0d9488]" />
                                Operational Hours & Capacity
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                                <div>
                                    <label className="label">Opening Time</label>
                                    <input
                                        type="time"
                                        className="input"
                                        value={settings.workingHoursStart}
                                        onChange={(e) => setSettings({ ...settings, workingHoursStart: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="label">Closing Time</label>
                                    <input
                                        type="time"
                                        className="input"
                                        value={settings.workingHoursEnd}
                                        onChange={(e) => setSettings({ ...settings, workingHoursEnd: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="label">Max Daily Capacity</label>
                                    <input
                                        type="number"
                                        className="input"
                                        value={settings.maxDailyCapacity}
                                        onChange={(e) => setSettings({ ...settings, maxDailyCapacity: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                                <div>
                                    <label className="label">Currency</label>
                                    <input
                                        className="input"
                                        value={settings.currency}
                                        onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                                    />
                                </div>
                            </div>

                            <label className="label mb-3 flex items-center gap-2">
                                <Calendar size={16} className="text-[#0d9488]" />
                                Working Days
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {DAYS.map(day => (
                                    <button
                                        key={day}
                                        onClick={() => toggleDay(day)}
                                        className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-all ${
                                            settings.workingDays.includes(day)
                                            ? "bg-[linear-gradient(135deg,#0d9488,#0f766e)] text-white shadow-md shadow-[#0d9488]/20"
                                            : "bg-[#f8fafc] text-[#64748b] border border-[#e2e8f0] hover:bg-[#f1f5f9]"
                                        }`}
                                    >
                                        {day.slice(0, 3)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* System Policy Settings */}
                    <div className="card animate-fade overflow-hidden" style={{ animationDelay: ".15s" }}>
                        <div className="h-1 bg-[linear-gradient(90deg,#3b82f6,#60a5fa)]" />
                        <div className="p-6">
                            <h2 className="text-[16px] font-bold text-[#1a0a2e] mb-5 flex items-center gap-2">
                                <Zap size={18} className="text-[#3b82f6]" />
                                System Policies & Automation
                            </h2>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Maintenance Mode</div>
                                        <div className="text-[12px] text-[#64748b]">Disable user access except for administrators</div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={settings.maintenanceMode}
                                            onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#10b981]"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Allow Online Booking</div>
                                        <div className="text-[12px] text-[#64748b]">Permit customers to request tests via the public portal</div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={settings.allowOnlineBooking}
                                            onChange={(e) => setSettings({ ...settings, allowOnlineBooking: e.target.checked })}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#10b981]"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                                    <div>
                                        <div className="text-[14px] font-bold text-[#1a0a2e]">Automated Backups</div>
                                        <div className="text-[12px] text-[#64748b]">Automatically backup system data to target storage</div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={settings.autoBackup}
                                            onChange={(e) => setSettings({ ...settings, autoBackup: e.target.checked })}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3b82f6]"></div>
                                    </label>
                                </div>

                                <div className="p-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
                                    <label className="label mb-2 flex items-center gap-1 text-[13px]">
                                        <Database size={14} className="text-[#3b82f6]" />
                                        Backup Frequency
                                    </label>
                                    <select
                                        className="input bg-white"
                                        value={settings.backupFrequency}
                                        onChange={(e) => setSettings({ ...settings, backupFrequency: e.target.value })}
                                        disabled={!settings.autoBackup}
                                    >
                                        <option value="hourly">Every Hour</option>
                                        <option value="daily">Daily (3:00 AM)</option>
                                        <option value="weekly">Weekly (Sundays)</option>
                                        <option value="monthly">Monthly (1st of Month)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="flex flex-col gap-6">
                    {/* Status Card */}
                    <div className="card animate-fade p-6 bg-[linear-gradient(135deg,#0c2d48,#071e32)] text-white border-none shadow-xl" style={{ animationDelay: ".2s" }}>
                        <h3 className="text-[15px] font-bold mb-4 flex items-center gap-2">
                            <Info size={18} className="text-[#5eead4]" />
                            System Health
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-[13px]">
                                <span className="text-[rgba(255,255,255,.6)]">Version</span>
                                <span className="font-semibold">2.4.0-stable</span>
                            </div>
                            <div className="flex items-center justify-between text-[13px]">
                                <span className="text-[rgba(255,255,255,.6)]">Last Updated</span>
                                <span className="font-semibold">{settings.updatedAt ? new Date(settings.updatedAt).toLocaleDateString() : "Never"}</span>
                            </div>
                            <div className="flex items-center justify-between text-[13px]">
                                <span className="text-[rgba(255,255,255,.6)]">Database</span>
                                <span className="flex items-center gap-1.5 text-[#4ade80] font-bold">
                                    <div className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
                                    Healthy
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[13px]">
                                <span className="text-[rgba(255,255,255,.6)]">API Latency</span>
                                <span className="font-semibold text-[#5eead4]">18ms</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-[rgba(255,255,255,.1)]">
                            <button
                                className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition-all ${
                                    saving 
                                    ? "bg-[rgba(255,255,255,.1)] text-[rgba(255,255,255,.3)] cursor-not-allowed" 
                                    : "bg-[linear-gradient(135deg,#10b981,#059669)] hover:shadow-[0_4px_15px_rgba(16,185,129,0.4)] active:scale-95"
                                }`}
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Save Changes
                                    </>
                                )}
                            </button>
                            {message && (
                                <div className={`mt-3 py-2 px-3 rounded-lg flex items-center gap-2 text-[12px] font-semibold animate-bounce-short ${
                                    message.type === "success" 
                                    ? "bg-[#dcfce7] text-[#166534]" 
                                    : "bg-[#fee2e2] text-[#991b1b]"
                                }`}>
                                    {message.type === "success" ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                                    {message.text}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Help */}
                    <div className="card animate-fade p-6 bg-[#f0fdfa] border-[#99f6e4]" style={{ animationDelay: ".25s" }}>
                        <h3 className="text-[14px] font-bold text-[#0d9488] mb-3">Settings Guide</h3>
                        <p className="text-[12px] text-[#0f766e] leading-relaxed mb-4">
                            Changes made here affect the entire laboratory system immediately. Please ensure all values are correct before saving.
                        </p>
                        <ul className="space-y-2">
                            <li className="flex gap-2 text-[11px] text-[#0f766e]">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#14b8a6] mt-1 shrink-0" />
                                <span>Maintenance mode will sign out all non-admin users.</span>
                            </li>
                            <li className="flex gap-2 text-[11px] text-[#0f766e]">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#14b8a6] mt-1 shrink-0" />
                                <span>Backups are stored for 30 days by default.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
}
