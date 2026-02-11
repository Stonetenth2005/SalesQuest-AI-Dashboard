"use client";

import { Zap, LogOut, Settings, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
    onVendorDealClick?: () => void;
}

import { supabase } from "@/utils/supabase/client";

export function Navbar({ onVendorDealClick }: NavbarProps) {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = "/login";
    };

    return (
        <nav className="flex items-center justify-between px-6 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mb-8 mx-auto max-w-7xl relative z-50">
            <Link href="/" className="font-bold text-xl">
                <span className="drop-shadow-[0_0_8px_rgba(255,255,255,0.15)] text-white">Sales<span className="text-accent-pink/80 drop-shadow-[0_0_12px_rgba(255,0,127,0.25)]">Quest</span></span>
            </Link>

            <div className="flex items-center gap-6">
                {[
                    { name: "Dashboard", href: "/" },
                    { name: "Vendor Deal", href: "/vendor-deals" },
                    { name: "Inventory", href: "/inventory" },
                    { name: "Leaderboard", href: "/leaderboard" },
                    { name: "Sales Status", href: "/sales-status" }
                ].map((link) => {
                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`text-sm font-medium transition-colors ${isActive ? "text-white" : "text-slate-400 hover:text-white"
                                }`}
                        >
                            {link.name}
                        </Link>
                    );
                })}
            </div>

            <div className="flex items-center gap-4 relative">
                <motion.div
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="w-10 h-10 rounded-full border-2 border-accent-pink/40 overflow-hidden cursor-pointer shadow-[0_0_12px_rgba(255,0,127,0.15)] hover:shadow-[0_0_16px_rgba(255,0,127,0.25)] transition-all"
                >
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Tushar" alt="Avatar" />
                </motion.div>

                <AnimatePresence>
                    {isMenuOpen && (
                        <>
                            {/* Invisible backdrop to close menu */}
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setIsMenuOpen(false)}
                            />

                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 top-14 w-40 bg-[#0d0e12] border border-white/10 rounded-2xl shadow-2xl z-20 overflow-hidden"
                            >
                                <div className="p-2">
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
