"use client";

import { Zap, LogOut, ShieldCheck, LayoutDashboard, CheckSquare, Users, Package } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function AdminNavbar() {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        window.location.href = "/login";
    };

    const links = [
        { name: "Overview", href: "/admin", icon: LayoutDashboard },
        { name: "Approvals", href: "/admin/approvals", icon: CheckSquare },
        { name: "Users", href: "/admin/users", icon: Users },
        { name: "Inventory", href: "/admin/inventory", icon: Package },
    ];

    return (
        <nav className="flex items-center justify-between px-4 md:px-6 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mb-8 mx-auto max-w-7xl relative z-50">
            <Link href="/admin" className="flex items-center gap-2 font-bold text-lg md:text-xl text-accent-red shrink-0">
                <ShieldCheck className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                <span className="tracking-tighter hidden sm:block">AdminPortal</span>
            </Link>

            <div className="flex items-center gap-1 md:gap-2 overflow-x-auto no-scrollbar scroll-smooth px-2">
                {links.map((link) => {
                    const isActive = pathname === link.href;
                    const Icon = link.icon;
                    return (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap active:scale-95 ${isActive
                                ? "bg-accent-red text-white shadow-[0_0_15px_rgba(255,65,65,0.3)]"
                                : "text-slate-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <Icon size={12} className={`md:w-[14px] md:h-[14px] ${isActive ? "animate-pulse" : ""}`} />
                            <span className={link.name === "Overview" ? "" : "hidden lg:block"}>{link.name}</span>
                        </Link>
                    );
                })}
            </div>

            <div className="flex items-center gap-3 md:gap-4 relative shrink-0">
                <div className="hidden sm:flex flex-col items-end mr-1 md:mr-2">
                    <span className="text-[9px] md:text-[10px] font-black text-white uppercase tracking-widest leading-none">Admin Node</span>
                    <span className="text-[7px] md:text-[8px] font-bold text-accent-red uppercase tracking-tighter mt-0.5">Level 4 Clearance</span>
                </div>
                <motion.div
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="w-9 h-9 md:w-10 md:h-10 rounded-full border-2 border-accent-red overflow-hidden cursor-pointer shadow-[0_0_15px_rgba(255,65,65,0.2)] hover:shadow-[0_0_20px_rgba(255,65,65,0.4)] transition-all"
                >
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="Admin Avatar" className="w-full h-full object-cover" />
                </motion.div>

                <AnimatePresence>
                    {isMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 top-14 w-48 bg-[#0d0e12] border border-white/10 rounded-2xl shadow-2xl z-20 overflow-hidden"
                            >
                                <div className="p-2">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout Session
                                    </button>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>
        </nav>
    );
}
