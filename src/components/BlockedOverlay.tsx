"use client";

import { useDeal } from "@/context/DealContext";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, LogOut, Lock } from "lucide-react";
import { supabase } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

export function BlockedOverlay() {
    const { isBlocked } = useDeal();
    const pathname = usePathname();

    const isExcludedPage = pathname?.startsWith("/admin") || pathname?.startsWith("/spectator");

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = "/login";
    };

    return (
        <AnimatePresence>
            {(isBlocked && !isExcludedPage) && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-[#0a0b0f]/95 backdrop-blur-2xl"
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        className="relative w-full max-w-lg bg-[#0d0e12] border border-red-500/20 rounded-[48px] p-12 text-center shadow-[0_0_100px_rgba(239,68,68,0.1)]"
                    >
                        {/* Status Glow */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]" />

                        <div className="flex flex-col items-center">
                            <div className="relative mb-10">
                                <div className="absolute inset-0 bg-red-500/10 blur-3xl rounded-full animate-pulse" />
                                <div className="relative w-24 h-24 rounded-[32px] bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                                    <ShieldAlert className="w-12 h-12 text-red-500" />
                                </div>
                                <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-[#0d0e12] border border-red-500/20 flex items-center justify-center shadow-xl">
                                    <Lock className="w-4 h-4 text-red-500" />
                                </div>
                            </div>

                            <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-6">
                                Dashboard <span className="text-red-500">Locked</span>
                            </h2>

                            <p className="text-slate-500 font-medium leading-relaxed max-w-sm mb-12">
                                Your account has been flagged or administratively suspended. Access to the SalesQuest terminal is currently inhibited.
                            </p>

                            <div className="w-full space-y-4">
                                <div className="p-6 rounded-3xl bg-red-500/5 border border-red-500/10 text-[10px] font-black uppercase tracking-[0.2em] text-red-400">
                                    Protocol Alpha: Administrative Hold
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleLogout}
                                    className="w-full flex items-center justify-center gap-3 py-5 rounded-[24px] bg-white text-[#0a0b0f] font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all shadow-xl"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Terminate Session
                                </motion.button>
                            </div>

                            <p className="mt-8 text-[9px] font-bold text-slate-700 uppercase tracking-widest">
                                Contact High-Command for clearance
                            </p>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
