"use client";

import { Zap, LogOut, Settings, User, Bell, Megaphone, Trash2, Menu, X as CloseIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDeal } from "@/context/DealContext";
import { supabase } from "@/utils/supabase/client";

interface NavbarProps {
    onVendorDealClick?: () => void;
}

export function Navbar({ onVendorDealClick }: NavbarProps) {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotifyOpen, setIsNotifyOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { warningMessage, globalAnnouncement } = useDeal();
    const [hasUnread, setHasUnread] = useState(false);

    const navLinks = [
        { name: "Dashboard", href: "/" },
        { name: "Vendor Deal", href: "/vendor-deals" },
        { name: "Inventory", href: "/inventory" },
        { name: "Leaderboard", href: "/leaderboard" },
        { name: "Sales Status", href: "/sales-status" }
    ];

    // Track read status via localStorage
    useEffect(() => {
        const lastReadWarning = localStorage.getItem("last_read_warning");
        const lastReadGlobal = localStorage.getItem("last_read_global");

        const isNewWarning = warningMessage && warningMessage !== lastReadWarning;
        const isNewGlobal = globalAnnouncement && globalAnnouncement !== lastReadGlobal;

        setHasUnread(!!(isNewWarning || isNewGlobal));
    }, [warningMessage, globalAnnouncement]);

    // Mark as read when opened
    useEffect(() => {
        if (isNotifyOpen) {
            if (warningMessage) localStorage.setItem("last_read_warning", warningMessage);
            if (globalAnnouncement) localStorage.setItem("last_read_global", globalAnnouncement);
            setHasUnread(false);
        }
    }, [isNotifyOpen, warningMessage, globalAnnouncement]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = "/login";
    };

    return (
        <>
            <nav className="flex items-center justify-between px-4 lg:px-6 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mt-4 lg:mt-0 mb-8 mx-auto max-w-7xl relative z-50">
                <div className="flex items-center gap-4">
                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="lg:hidden w-8 h-8 flex items-center justify-center text-slate-400"
                    >
                        {isMobileMenuOpen ? <CloseIcon size={20} /> : <Menu size={20} />}
                    </button>

                    <Link href="/" className="font-bold text-lg lg:text-xl">
                        <span className="drop-shadow-[0_0_8px_rgba(255,255,255,0.15)] text-white">Sales<span className="text-accent-pink/80 drop-shadow-[0_0_12px_rgba(255,0,127,0.25)]">Quest</span></span>
                    </Link>
                </div>

                {/* Desktop Links */}
                <div className="hidden lg:flex items-center gap-6">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (link.href &&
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

                <div className="flex items-center gap-2 lg:gap-4 relative">
                    {/* Notification Bell */}
                    <div className="relative">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsNotifyOpen(!isNotifyOpen)}
                            className={`w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center transition-all border ${isNotifyOpen ? "bg-white/10 border-white/20" : "border-white/10 hover:bg-white/5"}`}
                        >
                            <Bell className={`w-4 h-4 lg:w-5 lg:h-5 ${hasUnread ? "text-accent-pink animate-pulse" : "text-slate-400"}`} />
                            {hasUnread && (
                                <span className="absolute top-2 right-2 w-1.5 h-1.5 lg:w-2 lg:h-2 bg-accent-pink rounded-full shadow-[0_0_8px_rgba(255,0,127,0.8)]" />
                            )}
                        </motion.button>

                        <AnimatePresence>
                            {isNotifyOpen && (
                                <>
                                    <div className="fixed inset-0 z-10" onClick={() => setIsNotifyOpen(false)} />
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute right-0 top-14 w-72 lg:w-80 bg-[#0d0e12] border border-white/10 rounded-3xl shadow-2xl z-20 overflow-hidden"
                                    >
                                        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Comms Center</h4>
                                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${hasUnread ? "bg-accent-pink/10 text-accent-pink" : "bg-slate-800 text-slate-500"}`}>
                                                {hasUnread ? "Active Intel" : "Clean Slate"}
                                            </span>
                                        </div>
                                        <div className="max-h-64 overflow-y-auto">
                                            {(!warningMessage && !globalAnnouncement) ? (
                                                <div className="p-8 text-center">
                                                    <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center mx-auto mb-3">
                                                        <Zap className="w-5 h-5 text-slate-700" />
                                                    </div>
                                                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">No Active Logs</p>
                                                </div>
                                            ) : (
                                                <div className="p-2 space-y-1">
                                                    {globalAnnouncement && (
                                                        <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 group transition-all">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Megaphone className="w-3.5 h-3.5 text-blue-400" />
                                                                <span className="text-[9px] font-black uppercase tracking-widest text-blue-400/80">Global Intel</span>
                                                            </div>
                                                            <p className="text-xs font-semibold text-blue-100/90 leading-relaxed">
                                                                {globalAnnouncement}
                                                            </p>
                                                        </div>
                                                    )}
                                                    {warningMessage && (
                                                        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 group transition-all">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Bell className="w-3.5 h-3.5 text-amber-500" />
                                                                <span className="text-[9px] font-black uppercase tracking-widest text-amber-500/80">Personal Notice</span>
                                                            </div>
                                                            <p className="text-xs font-semibold text-amber-100/90 leading-relaxed italic">
                                                                "{warningMessage}"
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>

                    <motion.div
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="w-9 h-9 lg:w-10 lg:h-10 rounded-full border-2 border-accent-pink/40 overflow-hidden cursor-pointer shadow-[0_0_12px_rgba(255,0,127,0.15)] hover:shadow-[0_0_16px_rgba(255,0,127,0.25)] transition-all"
                    >
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Tushar" alt="Avatar" />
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

            {/* Mobile Navigation Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden mx-auto max-w-7xl overflow-hidden mb-6 px-4"
                    >
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-4 flex flex-col gap-2">
                            {navLinks.map((link) => {
                                const isActive = pathname === link.href;
                                return (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`px-4 py-3 rounded-2xl text-sm font-bold uppercase tracking-wider transition-all ${isActive ? "bg-accent-pink/20 text-white" : "text-slate-400"}`}
                                    >
                                        {link.name}
                                    </Link>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
