"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    Users,
    Briefcase,
    Clock,
    AlertTriangle,
    IndianRupee,
    Send,
    CheckCircle2,
    Lock,
    History,
    RefreshCw,
    X,
    ShieldAlert
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";

export default function AdminDashboard() {
    const [isPublished, setIsPublished] = useState(false);
    const [publishTime, setPublishTime] = useState<string | null>(null);
    const [showPublishModal, setShowPublishModal] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [recentLogs, setRecentLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [authLoading, setAuthLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (!session) {
                    router.replace("/login");
                    return;
                }

                const user = session.user;
                const email = user.email || '';

                // 1. Check if Admin
                const { data: admin } = await supabase
                    .from('admins')
                    .select('email')
                    .or(`email.ilike.${email},id.eq.${user.id}`)
                    .maybeSingle();

                if (admin) {
                    // Valid Admin
                    setAuthLoading(false);
                    return;
                }

                // 2. Not Admin -> Check if Spectator
                const { data: spectator } = await supabase
                    .from('spectators')
                    .select('email')
                    .ilike('email', email)
                    .maybeSingle();

                if (spectator) {
                    router.replace("/spectator");
                    return;
                }

                // 3. Default to Participant Dashboard
                router.replace("/");

            } catch (err) {
                console.error("Admin check failed:", err);
                router.replace("/login");
            }
        };
        checkAdmin();
    }, [router]);

    const fetchDashboardData = async () => {
        if (authLoading) return;
        setLoading(true);
        try {
            const [statsRes, logsRes] = await Promise.all([
                fetch('/api/admin/stats'),
                fetch('/api/admin/submissions?status=All')
            ]);

            const statsData = await statsRes.json();
            const logsData = await logsRes.json();

            if (!statsData.error) {
                setStats(statsData);
                setIsPublished(statsData.isLeaderboardVisible);
            }
            if (!logsData.error) setRecentLogs(logsData.slice(0, 5));
        } catch (err) {
            console.error("Failed to fetch dashboard data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!authLoading) {
            fetchDashboardData();
        }
    }, [authLoading]);

    const handlePublish = () => {
        setShowPublishModal(true);
    };

    const confirmPublish = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/admin/publish-all', { method: 'POST' });
            const data = await res.json();

            if (data.success) {
                setIsPublished(true);
                setPublishTime(new Date().toLocaleTimeString());
                setShowPublishModal(false);
                fetchDashboardData();
            } else {
                alert(data.error || "Failed to publish deals");
            }
        } catch (err) {
            console.error("Publish error:", err);
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-10 h-10 border-t-2 border-accent-red rounded-full animate-spin" />
            </div>
        );
    }

    const displayStats = [
        { name: "Total Teams", value: stats?.totalTeams || "0", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
        { name: "Deals Created", value: stats?.dealsCreated || "0", icon: Briefcase, color: "text-purple-500", bg: "bg-purple-500/10" },
        { name: "Flagged", value: stats?.flagged?.toString().padStart(2, '0') || "00", icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10" },
        { name: "Total Revenue", value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, icon: IndianRupee, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    ];

    return (
        <div className="p-4 md:p-10 pb-20 lg:pb-10">
            <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start gap-6 md:gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full md:w-auto"
                >
                    <div className="flex items-center gap-3 mb-3 md:mb-4">
                        <div className="w-8 md:w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Strategic Hub</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-tight text-white">
                        Command <span className="text-accent-red italic">Overview</span>
                    </h1>
                    <p className="text-slate-500 mt-2 md:mt-4 font-medium max-w-md italic text-xs md:text-base leading-relaxed">Global system status and mission-critical metrics.</p>
                </motion.div>

                <div className="flex items-center justify-between md:justify-end gap-4 md:gap-6 w-full md:w-auto border-t border-white/5 pt-6 md:pt-0 md:border-none">
                    <div className="text-left md:text-right">
                        <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">System Pulse</span>
                        <div className="flex items-center gap-2 text-emerald-500 font-bold text-[10px] md:text-xs">
                            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                            <span className="truncate">All Nodes Synchronized</span>
                        </div>
                    </div>
                    <button
                        onClick={fetchDashboardData}
                        className={`p-3 md:p-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 shrink-0 transition-all active:scale-95 ${loading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={18} className="md:w-5 md:h-5" />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
                {displayStats.map((stat, idx) => (
                    <motion.div
                        key={stat.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="glass p-5 md:p-8 rounded-[28px] md:rounded-[40px] border border-white/5 hover:border-white/10 transition-all group relative overflow-hidden"
                    >
                        <div className={`absolute -right-4 -top-4 w-20 md:w-24 h-20 md:h-24 blur-3xl opacity-10 group-hover:opacity-20 transition-opacity ${stat.bg}`} />
                        <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl ${stat.bg} flex items-center justify-center ${stat.color} mb-4 md:mb-6`}>
                            <stat.icon size={20} className="md:w-6 md:h-6" />
                        </div>
                        <p className="text-slate-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-1">{stat.name}</p>
                        <h3 className="text-xl md:text-3xl font-black text-white italic tracking-tight">{stat.value}</h3>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-stretch">
                <div className="col-span-12 lg:col-span-7 flex">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass p-6 md:p-10 rounded-[28px] md:rounded-[48px] border border-white/5 relative overflow-hidden w-full"
                    >
                        <div className="flex flex-col sm:flex-row justify-between items-start mb-6 md:mb-8 gap-4">
                            <div>
                                <h2 className="text-lg md:text-2xl font-black text-white uppercase tracking-tight mb-1 md:mb-2">Deal Pipeline Control</h2>
                                <p className="text-slate-500 text-[9px] md:text-[10px] font-bold uppercase tracking-widest">Global procurement manifest publication</p>
                            </div>
                            <div className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl border text-[8px] md:text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shrink-0 ${isPublished
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                }`}>
                                <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${isPublished ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`} />
                                {isPublished ? "Published" : "Not Published"}
                            </div>
                        </div>

                        <div className="flex flex-col xl:flex-row items-center gap-6 md:gap-8 bg-white/5 border border-white/5 rounded-[20px] md:rounded-[32px] p-5 md:p-8">
                            <div className="flex-1 text-center xl:text-left">
                                <h4 className="text-white font-bold mb-2 text-sm md:text-base">Publish All Active Deals</h4>
                                <p className="text-slate-500 text-[10px] md:text-xs leading-relaxed max-w-sm mx-auto xl:mx-0">
                                    {isPublished
                                        ? "Manifests are currently live and visible to all teams. Global ledger is locked for editing."
                                        : "Once published, all teams will have immediate access to negotiate and execute their specific vendor manifests."
                                    }
                                </p>
                            </div>
                            <button
                                onClick={handlePublish}
                                disabled={isPublished}
                                className={`w-full xl:w-auto px-6 md:px-10 py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all shadow-2xl flex items-center justify-center gap-3 shrink-0 ${isPublished
                                    ? "bg-emerald-500/10 text-emerald-500 cursor-not-allowed border border-emerald-500/30"
                                    : "bg-accent-red text-white hover:bg-white hover:text-accent-red shadow-accent-red/20 active:scale-95"
                                    }`}
                            >
                                {isPublished ? <Lock size={14} className="md:w-4 md:h-4" /> : <Send size={14} className="md:w-4 md:h-4" />}
                                {isPublished ? "System Locked" : "Publish All Deals"}
                            </button>
                        </div>
                    </motion.div>
                </div>

                <div className="col-span-12 lg:col-span-5 flex">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass p-6 md:p-10 rounded-[28px] md:rounded-[48px] border border-white/5 w-full flex flex-col"
                    >
                        <div className="flex justify-between items-center mb-6 md:mb-10">
                            <h2 className="text-lg md:text-2xl font-black text-white uppercase tracking-tight">Recent Activity</h2>
                            <History className="text-slate-700 w-5 h-5 md:w-6 md:h-6" />
                        </div>

                        <div className="space-y-4 md:space-y-6 flex-1">
                            {(recentLogs || []).length === 0 ? (
                                <div className="h-40 flex items-center justify-center">
                                    <p className="text-center text-slate-600 font-bold uppercase tracking-widest text-[9px] md:text-[10px]">No recent activity detected</p>
                                </div>
                            ) : recentLogs.map((log, i) => (
                                <div key={log.id} className="flex items-start gap-3 md:gap-5 group">
                                    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center text-[9px] md:text-[10px] font-black shrink-0 ${log.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                                        log.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                                            'bg-red-500/10 text-red-500'
                                        }`}>
                                        {log.status === 'approved' ? 'OK' : log.status === 'pending' ? '??' : '!!'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between mb-0.5 md:mb-1 gap-2">
                                            <span className="text-[11px] md:text-sm font-black text-white truncate">
                                                {log.status === 'approved' ? 'Submission Approved' : log.status === 'pending' ? 'New Submission' : 'Submission Flagged'}
                                            </span>
                                            <span className="text-[9px] font-mono text-slate-600 italic shrink-0">
                                                {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <p className="text-[8px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate">
                                            Team: {log.leaders?.team_name || 'Unknown'} <span className="mx-1 opacity-20">|</span> Value: ₹{log.claimed_amount.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Link href="/admin/submissions" className="w-full mt-8 md:mt-12 py-3.5 md:py-5 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all block text-center active:scale-[0.98]">
                            View Full Manifest
                        </Link>
                    </motion.div>
                </div>
            </div>

            <AnimatePresence>
                {showPublishModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowPublishModal(false)}
                            className="fixed inset-0 bg-black/90 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-lg glass p-6 md:p-10 rounded-[28px] md:rounded-[48px] border border-white/10 shadow-3xl text-center"
                        >
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl bg-accent-red/20 flex items-center justify-center text-accent-red mx-auto mb-6 md:mb-8 shadow-[0_0_30px_rgba(255,65,65,0.2)]">
                                <ShieldAlert size={32} className="md:w-10 md:h-10" />
                            </div>

                            <h2 className="text-xl md:text-3xl font-black text-white uppercase tracking-tighter mb-3 md:mb-4">Final System Authorization</h2>
                            <p className="text-slate-400 mb-6 md:mb-10 leading-relaxed font-medium text-xs md:text-base px-2 md:px-0">
                                You are about to <span className="text-white font-bold">Publish All Deals</span>. This will immediately activate the global leaderboard and make vendor manifests live for all teams.
                                <br /><br />
                                <span className="text-accent-red font-black uppercase tracking-widest text-[9px] md:text-[xs] italic">This action cannot be undone.</span>
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                                <button
                                    onClick={() => setShowPublishModal(false)}
                                    className="order-2 sm:order-1 py-3.5 md:py-5 rounded-xl md:rounded-2xl bg-white/5 text-slate-400 font-bold uppercase tracking-widest text-[9px] md:text-xs hover:bg-white/10 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmPublish}
                                    className="order-1 sm:order-2 py-3.5 md:py-5 rounded-xl md:rounded-2xl bg-accent-red text-white font-black uppercase tracking-widest text-[9px] md:text-xs shadow-lg shadow-accent-red/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                >
                                    Execute Publish
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>

    );
}
