"use client";

import { Navbar } from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import {
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    Filter,
    FileText,
    Calendar,
    IndianRupee,
    ShieldCheck,
    AlertCircle,
    RefreshCw
} from "lucide-react";
import { useDeal } from "@/context/DealContext";
import { useState, useEffect } from "react";

export default function SalesStatusPage() {
    const { leaderId } = useDeal();
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState<"all" | "approved" | "pending" | "rejected">("all");
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchSubmissions = async () => {
        if (!leaderId) return;
        setLoading(true);
        try {
            const response = await fetch(`/api/submissions?leader_id=${leaderId}`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setSubmissions(data);
            }
        } catch (err) {
            console.error("Failed to fetch submissions:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubmissions();
    }, [leaderId]);

    const filteredData = submissions.filter(item => {
        const matchesSearch = item.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === "all" || item.status === filter;
        return matchesSearch && matchesFilter;
    });

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "approved": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
            case "pending": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
            case "flagged": return "bg-red-500/10 text-red-500 border-red-500/20";
            case "rejected": return "bg-red-500/10 text-red-500 border-red-500/20";
            default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "approved": return <CheckCircle2 size={16} />;
            case "pending": return <Clock size={16} />;
            case "flagged": return <AlertCircle size={16} />;
            case "rejected": return <XCircle size={16} />;
            default: return null;
        }
    };

    return (
        <div className="p-4 md:p-8">
            <Navbar />

            <main className="max-w-7xl mx-auto">
                <header className="mb-12 mt-8 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 text-center md:text-left">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full lg:w-auto"
                    >
                        <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                            <div className="w-10 h-[2px] bg-accent-pink shadow-[0_0_10px_rgba(255,0,127,0.5)]" />
                            <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-pink/90">Settlement Ledger</span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-tight text-white">Sales Status</h1>
                        <p className="text-slate-500 mt-4 font-medium max-w-md mx-auto md:mx-0 italic text-sm md:text-base">
                            Verification audit of your submitted manifests. Track approval cycles and settlement clearance.
                        </p>
                    </motion.div>

                    <div className="flex flex-col md:flex-row items-center gap-4 w-full lg:w-auto">
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64 lg:w-80">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-accent-pink/50 transition-all shadow-xl"
                                />
                            </div>
                            <button
                                onClick={fetchSubmissions}
                                className={`p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 ${loading ? 'animate-spin' : ''}`}
                            >
                                <RefreshCw size={18} />
                            </button>
                        </div>
                        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1 w-full md:w-auto overflow-x-auto no-scrollbar">
                            {(["all", "approved", "pending", "rejected"] as const).map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`flex-1 md:flex-none px-4 py-3 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? "bg-accent-pink text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                                        }`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                {loading && submissions.length === 0 ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-10 h-10 border-4 border-accent-pink border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="space-y-4 md:space-y-6">
                        <AnimatePresence mode="popLayout">
                            {filteredData.map((txn, idx) => (
                                <motion.div
                                    key={txn.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.98, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className={`relative overflow-hidden group rounded-[24px] md:rounded-[32px] border bg-[#0d0e12] transition-all duration-500 hover:border-white/20 ${txn.status === "rejected" || txn.status === "flagged" ? "border-red-500/20" : "border-white/10"
                                        }`}
                                >
                                    <div className="p-6 md:p-8">
                                        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6 md:gap-8">
                                            <div className="flex items-center gap-4 md:gap-6 lg:w-[320px] shrink-0">
                                                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center border shrink-0 ${txn.status === "approved" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                                                    txn.status === "pending" ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                                                        "bg-red-500/10 border-red-500/20 text-red-500"
                                                    }`}>
                                                    {txn.status === "approved" ? <ShieldCheck size={24} className="md:w-7 md:h-7" /> :
                                                        txn.status === "pending" ? <Clock size={24} className="md:w-7 md:h-7" /> :
                                                            <AlertCircle size={24} className="md:w-7 md:h-7" />}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                                        <h3 className="text-lg md:text-xl font-black text-white tracking-tight truncate max-w-[120px] md:max-w-none">{txn.id.slice(0, 12)}...</h3>
                                                        <div className={`px-2.5 py-0.5 rounded-full border text-[8px] md:text-[9px] font-black uppercase tracking-tighter flex items-center gap-1.5 shrink-0 ${getStatusStyles(txn.status)}`}>
                                                            {getStatusIcon(txn.status)}
                                                            {txn.status}
                                                        </div>
                                                    </div>
                                                    <p className="text-[10px] md:text-[11px] font-bold text-slate-500 flex items-center gap-2">
                                                        <Calendar size={10} className="text-slate-600" />
                                                        {new Date(txn.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-6 md:gap-12">
                                                <div className="min-w-0">
                                                    <span className="text-[9px] md:text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">Method</span>
                                                    <span className="text-xs md:text-sm font-bold text-slate-300 truncate block capitalize">{txn.payment_type}</span>
                                                </div>
                                                <div className="hidden sm:block min-w-0">
                                                    <span className="text-[9px] md:text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">Assets</span>
                                                    <div className="flex items-center gap-2 text-xs md:text-sm font-bold text-slate-400">
                                                        <FileText size={12} className="text-slate-600 shrink-0" />
                                                        <span className="truncate">{txn.screenshots.length} Linked</span>
                                                    </div>
                                                </div>
                                                <div className="text-right sm:text-left lg:text-right">
                                                    <span className="text-[9px] md:text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">Settlement Sum</span>
                                                    <div className="text-lg md:text-xl font-black text-white flex items-center justify-end sm:justify-start lg:justify-end gap-1">
                                                        <span className="text-xs md:text-sm font-bold text-accent-pink italic">₹</span>
                                                        {txn.claimed_amount.toLocaleString('en-IN')}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {(txn.admin_comment) && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                className={`mt-6 p-4 rounded-2xl border flex items-start gap-3 ${txn.admin_comment.includes('FRAUD') || txn.admin_comment.includes('AUTO-REJECTED')
                                                    ? "bg-red-500/10 border-red-500/30"
                                                    : "bg-white/5 border-white/10"
                                                    }`}
                                            >
                                                <AlertCircle className={txn.admin_comment.includes('FRAUD') ? "text-red-500 shrink-0" : "text-slate-500 shrink-0"} size={16} />
                                                <div className="min-w-0 flex-1">
                                                    <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${txn.admin_comment.includes('FRAUD') ? "text-red-500" : "text-slate-500"
                                                        }`}>
                                                        Feedback Received
                                                    </p>
                                                    <p className={`text-xs font-semibold leading-relaxed italic break-words ${txn.admin_comment.includes('FRAUD') ? "text-red-400" : "text-slate-400"
                                                        }`}>
                                                        "{txn.admin_comment}"
                                                    </p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>

                                    <div className="px-6 md:px-8 py-3 bg-white/[0.02] border-t border-white/5 flex justify-between items-center text-[8px] md:text-[9px] font-black uppercase tracking-widest text-slate-600">
                                        <div className="flex items-center gap-4">
                                            <span className="hidden sm:inline">Status Code: {txn.status}</span>
                                            {txn.status === "approved" && <span className="text-emerald-500/80">Validated in Ledger</span>}
                                        </div>
                                        <span>Node ID: {txn.id.slice(0, 8)}</span>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {filteredData.length === 0 && (
                            <div className="py-20 text-center px-6">
                                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
                                    <Search className="text-slate-700" size={24} />
                                </div>
                                <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-widest">No Records Found</h3>
                                <p className="text-slate-500 font-medium italic mt-2 text-sm">No transaction manifests match your search.</p>
                            </div>
                        )}
                    </div>
                )}
            </main >
        </div >

    );
}
