"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    Filter,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Eye,
    ArrowLeft,
    Image as ImageIcon,
    ShieldAlert,
    Scan,
    MessageSquare,
    IndianRupee,
    CreditCard,
    Banknote,
    RefreshCw
} from "lucide-react";
import { useState, useEffect } from "react";

export default function SubmissionsPage() {
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [selectedSub, setSelectedSub] = useState<any>(null);
    const [filterStatus, setFilterStatus] = useState("All");
    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState("");
    const [processing, setProcessing] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const fetchSubmissions = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/admin/submissions?status=${filterStatus}`);
            const data = await response.json();
            if (data && !data.error) {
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
    }, [filterStatus]);

    const handleReview = async (action: 'approve' | 'reject') => {
        if (!selectedSub) return;
        setProcessing(true);
        try {
            const response = await fetch('/api/admin/submission/review', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_id: "77777777-7777-7777-7777-777777777777", // Mock admin ID
                    submission_id: selectedSub.id,
                    action,
                    comment
                })
            });

            const result = await response.json();
            if (result && !result.error) {
                setSelectedSub(null);
                setComment("");
                fetchSubmissions();
            } else {
                alert(result.error);
            }
        } catch (err) {
            console.error("Review failed:", err);
        } finally {
            setProcessing(false);
        }
    };

    const handleSync = async () => {
        setSyncing(true);
        try {
            const res = await fetch('/api/admin/sync-pendings');
            const result = await res.json();
            if (result && !result.error) {
                fetchSubmissions();
            }
        } catch (err) {
            console.error("Sync failed:", err);
        } finally {
            setSyncing(false);
        }
    };

    return (
        <div className="p-4 md:p-10 min-h-screen">
            <AnimatePresence mode="wait">
                {!selectedSub ? (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <header className="mb-8 md:mb-12 flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6">
                            <div className="w-full xl:w-auto text-center md:text-left">
                                <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                                    <div className="w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                                    <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Verification Wing</span>
                                </div>
                                <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-tight text-white">Review <span className="text-accent-red italic">Queue</span></h1>
                            </div>

                            <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
                                <div className="flex items-center gap-3 w-full md:w-auto">
                                    <button
                                        onClick={fetchSubmissions}
                                        className={`p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 shrink-0 ${loading ? 'animate-spin' : ''}`}
                                    >
                                        <RefreshCw size={18} />
                                    </button>
                                    <button
                                        onClick={handleSync}
                                        disabled={syncing}
                                        className={`flex-1 md:flex-none px-6 py-4 rounded-2xl bg-accent-red/10 border border-accent-red/20 text-accent-red text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-accent-red hover:text-white transition-all ${syncing ? 'animate-pulse opacity-50' : ''}`}
                                    >
                                        <Scan size={16} />
                                        <span className="truncate">{syncing ? 'Syncing...' : 'Sync OCR Manifest'}</span>
                                    </button>
                                </div>
                                <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 w-full md:w-auto overflow-x-auto no-scrollbar">
                                    {["All", "Flagged", "Approved", "Rejected"].map((s) => (
                                        <button
                                            key={s}
                                            onClick={() => setFilterStatus(s)}
                                            className={`flex-1 md:flex-none px-4 md:px-6 py-3 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${filterStatus === s ? "bg-accent-red text-white" : "text-slate-500 hover:text-white"
                                                }`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </header>

                        <div className="glass rounded-[32px] md:rounded-[40px] border border-white/5 overflow-hidden shadow-2xl">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px]">
                                    <thead>
                                        <tr className="bg-white/[0.02] border-b border-white/5">
                                            <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-widest text-slate-600">Company / Team</th>
                                            <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-widest text-slate-600">Claimed (₹)</th>
                                            <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-widest text-slate-600">Payment</th>
                                            <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-widest text-slate-600">Time</th>
                                            <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-widest text-slate-600">Status</th>
                                            <th className="py-6 px-8 text-right text-[10px] font-black uppercase tracking-widest text-slate-600">Control</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {loading && submissions.length === 0 ? (
                                            <tr><td colSpan={6} className="py-20 text-center text-slate-500 font-bold uppercase tracking-widest">Awaiting Node Feed...</td></tr>
                                        ) : submissions.map((sub, idx) => (
                                            <motion.tr
                                                key={sub.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: idx * 0.01 }}
                                                className="group hover:bg-white/[0.01] transition-colors"
                                            >
                                                <td className="py-6 px-8">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-accent-red transition-colors shrink-0">
                                                            <ShieldAlert size={18} />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-black text-white truncate">{sub.leaders?.team_name || "Unknown Team"}</p>
                                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{sub.id.slice(0, 8)}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-6 px-8">
                                                    <span className="text-sm font-black text-white">₹{sub.claimed_amount.toLocaleString()}</span>
                                                </td>
                                                <td className="py-6 px-8">
                                                    <div className="flex items-center gap-2">
                                                        {sub.payment_type === "digital" ? <CreditCard size={14} className="text-blue-500" /> : <Banknote size={14} className="text-emerald-500" />}
                                                        <span className="text-xs font-bold text-slate-400 capitalize">{sub.payment_type}</span>
                                                    </div>
                                                </td>
                                                <td className="py-6 px-8">
                                                    <span className="text-xs font-bold text-slate-500 italic">{new Date(sub.created_at).toLocaleTimeString()}</span>
                                                </td>
                                                <td className="py-6 px-8">
                                                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-tighter ${sub.status === "flagged" ? "bg-red-500/10 border-red-500/20 text-red-500 animate-pulse" :
                                                        sub.status === "approved" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                                                            sub.status === "pending" ? "bg-blue-500/10 border-blue-500/20 text-blue-500 animate-pulse" :
                                                                "bg-slate-500/10 border-slate-500/20 text-slate-500"
                                                        }`}>
                                                        {sub.status === 'pending' ? 'Processing' : sub.status}
                                                    </div>
                                                </td>
                                                <td className="py-6 px-8 text-right">
                                                    <button
                                                        onClick={() => setSelectedSub(sub)}
                                                        className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-accent-red hover:text-white hover:border-accent-red transition-all whitespace-nowrap"
                                                    >
                                                        Audit Manifest
                                                    </button>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="detail"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="max-w-7xl mx-auto"
                    >
                        <button
                            onClick={() => setSelectedSub(null)}
                            className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors uppercase font-black text-[9px] md:text-[10px] tracking-widest mb-8 md:mb-10"
                        >
                            <ArrowLeft size={14} className="md:w-4 md:h-4" /> Return to Queue
                        </button>

                        <div className="grid grid-cols-12 gap-6 md:gap-10 items-stretch">
                            {/* Left Panel: Data */}
                            <div className="col-span-12 lg:col-span-7 space-y-6 md:space-y-8 flex flex-col">
                                <div className="glass p-6 md:p-10 rounded-[32px] md:rounded-[48px] border border-white/5 bg-[#0d0e12] flex-1">
                                    <div className="flex flex-col md:flex-row justify-between items-start mb-8 md:mb-12 gap-6">
                                        <div className="min-w-0">
                                            <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-tight mb-2 break-words">{selectedSub.leaders?.team_name}</h2>
                                            <span className="text-[9px] md:text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] md:tracking-[0.3em]">ID: {selectedSub.id.slice(0, 8)} <span className="mx-2 opacity-20">|</span> Verification Checkpoint</span>
                                        </div>
                                        <div className="text-left md:text-right shrink-0">
                                            <span className="text-[9px] md:text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-2 md:mb-0">Claimed Total</span>
                                            <span className="text-2xl md:text-4xl font-black text-white italic">₹{selectedSub.claimed_amount.toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-4 md:space-y-6">
                                        <div className="flex justify-between text-[9px] md:text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] border-b border-white/5 pb-4">
                                            <span>Asset Manifest</span>
                                            <span className="text-right">Valuation</span>
                                        </div>
                                        {selectedSub.submission_items.map((item: any, idx: number) => (
                                            <div key={idx} className="flex justify-between items-center group/item gap-4">
                                                <div className="flex items-center gap-3 md:gap-4 min-w-0">
                                                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 group-hover/item:text-accent-red transition-all font-black text-xs shrink-0">
                                                        {idx + 1}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="text-white text-sm font-bold truncate">Asset Type {item.product_type}</h4>
                                                        <p className="text-[9px] md:text-[10px] text-slate-500 uppercase font-black truncate">{item.quantity} Units × ₹{item.selling_price.toLocaleString()}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <p className="text-sm font-black text-white italic">₹{(item.quantity * item.selling_price).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {selectedSub.screenshots.some((s: any) => s.flag_reason) && (
                                    <div className="glass p-6 md:p-8 rounded-[32px] border border-white/5 bg-red-500/[0.02]">
                                        <div className="flex items-center gap-3 mb-6 text-red-500">
                                            <ShieldAlert size={18} />
                                            <h3 className="text-[10px] md:text-xs font-black uppercase tracking-widest">Automation Flags Detected</h3>
                                        </div>
                                        <div className="space-y-3 md:space-y-4">
                                            {selectedSub.screenshots.filter((s: any) => s.flag_reason).map((s: any, i: number) => (
                                                <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border text-[10px] md:text-[11px] font-bold ${s.flag_reason.includes('Duplicate') || s.flag_reason.includes('Fraud')
                                                    ? "bg-red-600/10 border-red-500/30 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                                                    : "bg-red-500/5 border-red-500/10 text-red-400"
                                                    }`}>
                                                    {s.flag_reason.includes('Duplicate') ? <ShieldAlert size={14} className="shrink-0 animate-pulse mt-0.5" /> : <AlertTriangle size={14} className="shrink-0 mt-0.5" />}
                                                    <span className="leading-relaxed">{s.flag_reason}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right Panel: Proof & Actions */}
                            <div className="col-span-12 lg:col-span-5 flex flex-col gap-6 md:gap-8">
                                <div className="glass p-6 md:p-10 rounded-[32px] md:rounded-[48px] border border-white/5 flex flex-col bg-[#0d0e12]">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-3 text-white">
                                            <ImageIcon size={18} className="text-accent-red" />
                                            <h3 className="text-[10px] md:text-xs font-black uppercase tracking-widest">Visual Proof Manifest</h3>
                                        </div>
                                    </div>

                                    <div className="space-y-4 mb-6">
                                        {selectedSub.screenshots.map((s: any, i: number) => (
                                            <div
                                                key={i}
                                                onClick={() => setZoomedImage(s.image_url)}
                                                className="w-full aspect-video md:aspect-[4/3] rounded-2xl md:rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center relative overflow-hidden group cursor-zoom-in hover:border-accent-red/50 transition-all shadow-2xl"
                                            >
                                                <img src={s.image_url} alt="Proof" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-all duration-500" />
                                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100">
                                                    <div className="p-3 md:p-4 rounded-xl md:rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
                                                        <Search size={22} className="text-white md:w-6 md:h-6" />
                                                    </div>
                                                </div>
                                                <button className="absolute bottom-4 right-4 md:bottom-6 md:right-6 p-2.5 rounded-lg bg-white/10 backdrop-blur-md opacity-100 group-hover:bg-accent-red text-white border border-white/10 transition-colors">
                                                    <Eye size={14} className="md:w-4 md:h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    {selectedSub.screenshots[0]?.ocr_amount && (
                                        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-between mt-auto">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                                    <Scan size={18} className="md:w-5 md:h-5" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-0.5">OCR Extracted Val</p>
                                                    <p className="text-xs md:text-sm font-black text-emerald-500">₹{selectedSub.screenshots[0].ocr_amount.toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="glass p-6 md:p-8 rounded-[32px] md:rounded-[40px] border border-white/10 shadow-2xl space-y-6 bg-[#0a0b0f]">
                                    {(selectedSub.status === 'approved' && selectedSub.admin_comment?.includes('Auto-Approved')) && (
                                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-500">
                                                <Scan size={14} />
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest leading-none mb-1">System Verified</p>
                                                <p className="text-[9px] font-bold text-slate-400">Authorized by Automation Engine.</p>
                                            </div>
                                        </div>
                                    )}

                                    {selectedSub.admin_comment && (
                                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Log Feed</p>
                                            <p className="text-[11px] font-bold text-white italic truncate">"{selectedSub.admin_comment}"</p>
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                                            <MessageSquare size={12} /> {selectedSub.status === 'approved' || selectedSub.status === 'rejected' ? 'Override Protocol' : 'Audit Feedback'}
                                        </label>
                                        <textarea
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            placeholder="Enter audit notes..."
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-accent-red/50 min-h-[120px] resize-none transition-all"
                                        />
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <button
                                            disabled={processing}
                                            onClick={() => handleReview('reject')}
                                            className={`flex-1 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 ${selectedSub.status === 'rejected'
                                                ? "bg-red-500 text-white shadow-lg shadow-red-500/20"
                                                : "bg-white/5 border border-white/10 text-slate-500 hover:bg-white/10"
                                                }`}
                                        >
                                            <XCircle size={18} /> {selectedSub.status === 'rejected' ? 'Rejected' : 'Reject'}
                                        </button>
                                        <button
                                            disabled={processing}
                                            onClick={() => handleReview('approve')}
                                            className={`flex-[2] py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 ${selectedSub.status === 'approved'
                                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                                : "bg-accent-red text-white shadow-xl shadow-accent-red/20 hover:scale-[1.02]"
                                                }`}
                                        >
                                            <CheckCircle2 size={18} /> {selectedSub.status === 'approved' ? 'Verified' : 'Authorize Claim'}
                                        </button>
                                    </div>
                                    <p className="text-[8px] font-mono text-center text-slate-700 uppercase tracking-tighter italic">Secured Audit Flow • Level 4 Clearance Required</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Premium Lightbox Modal */}
            <AnimatePresence>
                {zoomedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setZoomedImage(null)}
                        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-4 md:p-12 cursor-zoom-out"
                    >
                        <motion.button
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            className="absolute top-4 right-4 md:top-10 md:right-10 p-4 rounded-full bg-white/5 border border-white/10 text-white hover:bg-accent-red transition-all z-50"
                            onClick={(e) => {
                                e.stopPropagation();
                                setZoomedImage(null);
                            }}
                        >
                            <XCircle size={24} className="md:w-8 md:h-8" />
                        </motion.button>

                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative max-w-full max-h-full rounded-2xl md:rounded-[40px] overflow-hidden shadow-3xl border border-white/10"
                        >
                            <img
                                src={zoomedImage}
                                alt="Zoomed Proof"
                                className="w-auto h-auto max-w-full max-h-[80vh] object-contain select-none"
                            />
                            <div className="absolute bottom-0 inset-x-0 p-6 md:p-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />
                                        <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-white/60">Digital Signature Hash Verified</p>
                                    </div>
                                    <button
                                        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-black font-black text-[9px] md:text-[10px] uppercase tracking-widest hover:bg-accent-red hover:text-white transition-all shadow-2xl active:scale-95"
                                        onClick={() => window.open(zoomedImage, '_blank')}
                                    >
                                        Inspect Source
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

    );
}
