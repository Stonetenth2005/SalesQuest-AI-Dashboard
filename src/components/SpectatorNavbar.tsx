"use client";

import { LogOut, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

export function SpectatorNavbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = "/spectator/login";
    };

    const navLinks = [
        { name: "Dashboard", href: "/spectator" },
        { name: "Inventory", href: "/spectator/inventory" },
        { name: "Leaderboard", href: "/spectator/leaderboard" },
    ];

    return (
        <nav className="flex items-center justify-between px-4 lg:px-6 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mt-4 lg:mt-0 mb-8 mx-auto max-w-7xl relative z-50">
            <div className="flex items-center gap-4">
                <Link href="/spectator" className="font-bold text-lg lg:text-xl">
                    <span className="drop-shadow-[0_0_8px_rgba(255,255,255,0.15)] text-white">Sales<span className="text-accent-pink/80 drop-shadow-[0_0_12px_rgba(255,0,127,0.25)]">Quest</span> <span className="text-xs font-normal text-slate-400 ml-2 border border-slate-700 rounded-full px-2 py-0.5">Spectator</span></span>
                </Link>

                {/* Desktop Links */}
                <div className="hidden lg:flex items-center gap-2 ml-8">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={`text-sm font-medium px-4 py-2 rounded-full transition-all ${isActive
                                    ? "bg-accent-pink/10 text-accent-pink border border-accent-pink/20 shadow-[0_0_10px_rgba(255,0,127,0.15)]"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                {link.name}
                            </Link>
                        );
                    })}
                </div>
            </div>

            <div className="flex items-center gap-2 lg:gap-4 relative">
                <motion.div
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="w-9 h-9 lg:w-10 lg:h-10 rounded-full border-2 border-accent-pink/40 overflow-hidden cursor-pointer shadow-[0_0_12px_rgba(255,0,127,0.15)] hover:shadow-[0_0_16px_rgba(255,0,127,0.25)] transition-all flex items-center justify-center bg-black/40"
                >
                    <User className="w-5 h-5 text-white/80" />
                </motion.div>

                <AnimatePresence>
                    {isMenuOpen && (
                        <>
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setIsMenuOpen(false)}
                            />

                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 top-14 w-56 bg-[#0d0e12] border border-white/10 rounded-2xl shadow-2xl z-20 overflow-hidden"
                            >
                                <div className="p-2 space-y-1">
                                    {/* Mobile Navigation Links */}
                                    <div className="lg:hidden">
                                        {navLinks.map((link) => {
                                            const isActive = pathname === link.href;
                                            return (
                                                <Link
                                                    key={link.name}
                                                    href={link.href}
                                                    onClick={() => setIsMenuOpen(false)}
                                                    className={`block px-4 py-3 text-sm font-bold rounded-xl transition-all mb-1 ${isActive
                                                            ? "bg-accent-pink/10 text-accent-pink"
                                                            : "text-slate-400 hover:text-white hover:bg-white/5"
                                                        }`}
                                                >
                                                    {link.name}
                                                </Link>
                                            );
                                        })}
                                        <div className="h-px bg-white/5 my-2 mx-2" />
                                    </div>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest text-red-400/80 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-all"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout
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
