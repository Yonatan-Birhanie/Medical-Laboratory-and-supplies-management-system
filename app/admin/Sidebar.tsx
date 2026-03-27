"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    Settings,
    ScrollText,
    FileBarChart,
    Microscope,
    FileText,
} from "lucide-react";

const links = [
    {
        href: "/admin",
        label: "Dashboard",
        icon: LayoutDashboard,
    },
    {
        href: "/admin/users",
        label: "User Management",
        icon: Users,
    },
    {
        href: "/admin/settings",
        label: "System Settings",
        icon: Settings,
    },
    {
        href: "/admin/logs",
        label: "Activity Logs",
        icon: ScrollText,
    },
    {
        href: "/admin/reports",
        label: "Operational Reports",
        icon: FileBarChart,
    },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="animate-slide-left flex-shrink-0 flex w-[272px] min-h-screen flex-col gap-2 px-4 py-7 bg-[linear-gradient(180deg,#0c2d48_0%,#0a2540_50%,#071e32_100%)]">
            {/* Brand */}
            <div className="flex items-center gap-3 py-2 px-3 mb-5">
                <div className="w-11 h-11 rounded-[12px] flex items-center justify-center bg-[linear-gradient(135deg,#0d9488,#06b6d4)] shadow-[0_4px_14px_rgba(13,148,136,0.4)]">
                    <Microscope size={24} color="#fff" strokeWidth={2.2} />
                </div>
                <div>
                    <h1 className="text-[18px] font-extrabold text-white tracking-[-0.02em] leading-[1.2]">
                        MedLab
                    </h1>
                    <span className="text-[11px] font-medium text-[#5eead4] tracking-[0.06em] uppercase">
                        System Admin
                    </span>
                </div>
            </div>

            {/* Divider */}
            <div className="h-[1px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.1),transparent)] mb-2" />

            {/* Nav label */}
            <span className="text-[10px] font-extrabold text-[rgba(255,255,255,.35)] tracking-[0.1em] uppercase px-3 pt-2 pb-1">
                Navigation
            </span>

            {/* Links */}
            <nav className="flex flex-col gap-1">
                {links.map((l) => {
                    const active = pathname === l.href;
                    const Icon = l.icon;
                    return (
                        <Link
                            key={l.href}
                            href={l.href}
                            className={`flex items-center gap-3 px-3 py-3 rounded-[10px] text-sm transition-all duration-200 relative ${active
                                ? "font-semibold text-white bg-[linear-gradient(135deg,#0d9488,#0f766e)] shadow-[0_4px_14px_rgba(13,148,136,0.35)]"
                                : "font-medium text-[rgba(255,255,255,.65)] hover:bg-[rgba(255,255,255,.07)] hover:text-[rgba(255,255,255,.9)]"
                                }`}
                        >
                            <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
                            {l.label}
                            {active && (
                                <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-md bg-[#5eead4]" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Quick links */}
            <div className="mt-4 px-3">
                <div className="h-[1px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.08),transparent)] mb-3" />
                <span className="text-[10px] font-extrabold text-[rgba(255,255,255,.3)] tracking-[0.1em] uppercase block mb-2">
                    Quick Links
                </span>
                <Link
                    href="/manager"
                    className="flex items-center gap-2 px-3 py-2 rounded-[10px] text-[13px] font-medium text-[rgba(255,255,255,.5)] transition-colors duration-150 hover:bg-[rgba(255,255,255,.05)] hover:text-[rgba(255,255,255,.8)]"
                >
                    <FileBarChart size={15} />
                    Manager Module
                </Link>
                <Link
                    href="/accountant"
                    className="flex items-center gap-2 px-3 py-2 rounded-[10px] text-[13px] font-medium text-[rgba(255,255,255,.5)] transition-colors duration-150 hover:bg-[rgba(255,255,255,.05)] hover:text-[rgba(255,255,255,.8)]"
                >
                    <FileText size={15} />
                    Accountant Module
                </Link>
                <Link
                    href="/reception/register"
                    className="flex items-center gap-2 px-3 py-2 rounded-[10px] text-[13px] font-medium text-[rgba(255,255,255,.5)] transition-colors duration-150 hover:bg-[rgba(255,255,255,.05)] hover:text-[rgba(255,255,255,.8)]"
                >
                    ← Reception Module
                </Link>
            </div>

            {/* Bottom section */}
            <div className="mt-auto px-3 py-4">
                <div className="h-[1px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.1),transparent)] mb-4" />
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-[10px] flex items-center justify-center bg-[linear-gradient(135deg,#14b8a6,#06b6d4)] text-white font-extrabold text-sm">
                        A
                    </div>
                    <div>
                        <div className="text-[13px] font-semibold text-white">
                            Administrator
                        </div>
                        <div className="text-[11px] text-[rgba(255,255,255,.45)]">
                            System Admin
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
