"use client";

import { useDeal } from "@/context/DealContext";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X, ChevronRight, Bell, Megaphone, Info } from "lucide-react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

export function WarningPopup() {
    const { warningMessage, globalAnnouncement } = useDeal();
    const pathname = usePathname();

    // UI states
    const [isWarningVisible, setIsWarningVisible] = useState(false);
    const [isGlobalVisible, setIsGlobalVisible] = useState(false);

    // Dismissal states (session-based)
    const [hasDismissedWarning, setHasDismissedWarning] = useState(false);
    const [hasDismissedGlobal, setHasDismissedGlobal] = useState(false);

    useEffect(() => {
        // Only show if there's a message AND it's different from the last one "seen" in localStorage
        const lastReadWarning = typeof window !== "undefined" ? localStorage.getItem("last_read_warning") : null;
        const lastReadGlobal = typeof window !== "undefined" ? localStorage.getItem("last_read_global") : null;

        // Warning logic (Priority 1)
        if (warningMessage && warningMessage !== "null" && warningMessage !== lastReadWarning && !hasDismissedWarning) {
            setIsWarningVisible(true);
        } else {
            setIsWarningVisible(false);
        }

        // Global logic (Priority 2)
        const isGlobalReal = globalAnnouncement && globalAnnouncement !== "null" && globalAnnouncement !== "";

        if (isGlobalReal && globalAnnouncement !== lastReadGlobal && !hasDismissedGlobal && (!warningMessage || warningMessage === lastReadWarning || hasDismissedWarning)) {
            setIsGlobalVisible(true);
        } else {
            setIsGlobalVisible(false);
        }
    }, [warningMessage, globalAnnouncement, hasDismissedWarning, hasDismissedGlobal]);

    const handleDismissWarning = () => {
        if (warningMessage) localStorage.setItem("last_read_warning", warningMessage);
        setIsWarningVisible(false);
        setHasDismissedWarning(true);
    };

    const handleDismissGlobal = () => {
        if (globalAnnouncement) localStorage.setItem("last_read_global", globalAnnouncement);
        setIsGlobalVisible(false);
        setHasDismissedGlobal(true);
    };

    // Do not show on admin or spectator pages - check inside render to maintain consistent component structure
    const isExcludedPage = pathname?.startsWith("/admin") || pathname?.startsWith("/spectator");

    return (
        <AnimatePresence mode="wait">
            {!isExcludedPage && (
                <>
                    {/* 1. LOCAL WARNING POPUP */}
                    {isWarningVisible && (
                        <div key="warning" className="fixed inset-0 z-[9998] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                            <motion.div
                                initial={{ scale: 0.9, y: 20, opacity: 0 }}
                                animate={{ scale: 1, y: 0, opacity: 1 }}
                                exit={{ scale: 0.9, y: 20, opacity: 0 }}
                                className="relative w-full max-w-md bg-[#0d0e12] border border-amber-500/30 rounded-[40px] p-8 shadow-[0_20px_50px_rgba(245,158,11,0.15)]"
                            >
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-amber-500 rounded-full" />

                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                                            <Bell className="w-5 h-5 text-amber-500" />
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500/80">Direct Dispatch</span>
                                            <h3 className="text-xl font-black text-white uppercase tracking-tight">System Notice</h3>
                                        </div>
                                    </div>
                                    <button onClick={handleDismissWarning} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-all">
                                        <X size={18} />
                                    </button>
                                </div>

                                <div className="p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 mb-8">
                                    <p className="text-sm font-medium text-slate-300 leading-relaxed italic">"{warningMessage}"</p>
                                </div>

                                <button onClick={handleDismissWarning} className="w-full py-4 rounded-2xl bg-amber-500 text-black font-black text-xs uppercase tracking-widest hover:bg-amber-400 transition-all shadow-[0_10px_20px_rgba(245,158,11,0.2)] flex items-center justify-center gap-2 group">
                                    Acknowledge Receipt
                                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </motion.div>
                        </div>
                    )}

                    {/* 2. GLOBAL ANNOUNCEMENT POPUP */}
                    {isGlobalVisible && (
                        <div key="global" className="fixed inset-0 z-[9997] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                            <motion.div
                                initial={{ scale: 0.9, y: 20, opacity: 0 }}
                                animate={{ scale: 1, y: 0, opacity: 1 }}
                                exit={{ scale: 0.9, y: 20, opacity: 0 }}
                                className="relative w-full max-w-md bg-[#0d0e12] border border-blue-500/30 rounded-[40px] p-8 shadow-[0_20px_50px_rgba(59,130,246,0.15)]"
                            >
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]" />

                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                            <Megaphone className="w-5 h-5 text-blue-500" />
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500/80">Broadcasting</span>
                                            <h3 className="text-xl font-black text-white uppercase tracking-tight">Global Intel</h3>
                                        </div>
                                    </div>
                                    <button onClick={handleDismissGlobal} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-all">
                                        <X size={18} />
                                    </button>
                                </div>

                                <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10 mb-8">
                                    <p className="text-sm font-semibold text-blue-100 leading-relaxed">
                                        {globalAnnouncement}
                                    </p>
                                </div>

                                <button onClick={handleDismissGlobal} className="w-full py-4 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-widest hover:bg-blue-500 transition-all shadow-[0_10px_20px_rgba(59,130,246,0.2)] flex items-center justify-center gap-2 group">
                                    Dismiss Intel
                                    <Info size={14} className="group-hover:rotate-12 transition-transform" />
                                </button>
                            </motion.div>
                        </div>
                    )}
                </>
            )}
        </AnimatePresence>
    );
}
