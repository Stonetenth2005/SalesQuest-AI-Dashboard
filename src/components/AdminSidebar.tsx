"use client";

import {
    LayoutDashboard,
    CheckSquare,
    Package,
    Trophy,
    Users,
    History,
    LogOut,
    ShieldCheck,
    ChevronRight,
    Radio,
    X
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { supabase } from "@/utils/supabase/client";

const links = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Submissions", href: "/admin/submissions", icon: CheckSquare },
    { name: "Inventory", href: "/admin/inventory", icon: Package },
    { name: "Leaderboard", href: "/admin/leaderboard", icon: Trophy },
    { name: "Teams", href: "/admin/teams", icon: Users },
    { name: "Comms", href: "/admin/comms", icon: Radio },
    { name: "Audit Log", href: "/admin/audit-log", icon: History },
];

interface AdminSidebarProps {
    isOpen?: boolean;
    setIsOpen?: (open: boolean) => void;
}

export function AdminSidebar({ isOpen, setIsOpen }: AdminSidebarProps) {
    const pathname = usePathname();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = "/login";
    };

    const sidebarContent = (
        <aside className={`w-72 h-screen fixed left-0 top-0 bg-[#0a0b0f] border-r border-white/5 flex flex-col z-[70] shadow-2xl lg:shadow-none transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
            <div className="p-6 lg:p-8 flex flex-col h-full overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between mb-8 lg:mb-12">
                    <Link href="/admin" className="font-black text-2xl text-white tracking-tighter uppercase block">
                        <span className="drop-shadow-[0_0_8px_rgba(255,255,255,0.15)]">Sales<span className="text-accent-red/80 drop-shadow-[0_0_12px_rgba(255,65,65,0.25)]">Quest</span></span>
                    </Link>
                    {setIsOpen && (
                        <button
                            onClick={() => setIsOpen(false)}
                            className="lg:hidden p-2 text-slate-500 hover:text-white transition-colors"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                <nav className="space-y-1.5 lg:space-y-2 flex-grow">
                    {links.map((link) => {
                        const isActive = pathname === link.href;
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setIsOpen?.(false)}
                                className={`flex items-center justify-between px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all group ${isActive
                                    ? "bg-accent-red/20 text-white shadow-[0_0_20px_rgba(255,65,65,0.15)] border border-accent-red/30"
                                    : "text-slate-500 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <Icon size={18} className={isActive ? "" : "group-hover:scale-110 transition-transform"} />
                                    {link.name}
                                </div>
                                {isActive && <ChevronRight size={14} />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-8 pt-8 border-t border-white/5 text-slate-400">
                    <div className="flex items-center gap-4 mb-8 px-2">
                        <div className="w-10 h-10 rounded-full border-2 border-accent-red/40 overflow-hidden shadow-[0_0_12px_rgba(255,65,65,0.2)]">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="Admin" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none">Admin Node</span>
                            <span className="text-[8px] font-bold text-accent-red/70 uppercase tracking-tighter mt-1">Clearance Lvl 4</span>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-6 py-4 text-[10px] font-black uppercase tracking-widest text-red-400/80 hover:bg-red-500/10 hover:text-red-400 rounded-2xl transition-all"
                    >
                        <LogOut size={18} />
                        Terminate Session
                    </button>
                </div>
            </div>
        </aside>
    );

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen?.(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[65] lg:hidden"
                    />
                )}
            </AnimatePresence>
            {sidebarContent}
        </>
    );
}
