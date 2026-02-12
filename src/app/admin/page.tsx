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
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push("/login");
                return;
            }

            // Check if user is admin
            const { data: admin } = await supabase
                .from('admins')
                .select('email')
                .eq('email', session.user.email)
                .maybeSingle();

            if (!admin) {
                router.push("/");
                return;
            }

            setAuthLoading(false);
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
        <div className="p-10">
            {/* Header omitted for brevity in thought, but I'll write the full file */}
            <header className="mb-12 flex justify-between items-start">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Strategic Hub</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter uppercase leading-none text-white">Command <span className="text-accent-red italic">Overview</span></h1>
                    <p className="text-slate-500 mt-4 font-medium max-w-md italic">Global system status and mission-critical metrics.</p>
                </motion.div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchDashboardData}
                        className={`p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 ${loading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={18} />
                    </button>
                    <div className="text-right mr-4">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">System Pulse</span>
                        <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            All Nodes Synchronized
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {displayStats.map((stat, idx) => (
                    <motion.div
                        key={stat.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="glass p-8 rounded-[40px] border border-white/5 hover:border-white/10 transition-all group relative overflow-hidden"
                    >
                        <div className={`absolute -right-4 -top-4 w-24 h-24 blur-3xl opacity-10 group-hover:opacity-20 transition-opacity ${stat.bg}`} />
                        <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center ${stat.color} mb-6`}>
                            <stat.icon size={24} />
                        </div>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{stat.name}</p>
                        <h3 className="text-3xl font-black text-white italic">{stat.value}</h3>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-12 gap-10 items-start">
                <div className="col-span-12 lg:col-span-7">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass p-8 rounded-[48px] border border-white/5 relative overflow-hidden"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Deal Pipeline Control</h2>
                                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Global procurement manifest publication</p>
                            </div>
                            <div className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isPublished
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                }`}>
                                <div className={`w-2 h-2 rounded-full ${isPublished ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`} />
                                {isPublished ? "Published" : "Not Published"}
                            </div>
                        </div>

                        <div className="flex items-center gap-8 bg-white/5 border border-white/5 rounded-[32px] p-6">
                            <div className="flex-1">
                                <h4 className="text-white font-bold mb-2">Publish All Active Deals</h4>
                                <p className="text-slate-500 text-xs leading-relaxed">
                                    {isPublished
                                        ? "Manifests are currently live and visible to all teams. Global ledger is locked for editing."
                                        : "Once published, all teams will have immediate access to negotiate and execute their specific vendor manifests. This action is irreversible."
                                    }
                                </p>
                            </div>
                            <button
                                onClick={handlePublish}
                                disabled={isPublished}
                                className={`px-10 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-2xl flex items-center gap-3 ${isPublished
                                    ? "bg-emerald-500/10 text-emerald-500 cursor-not-allowed border border-emerald-500/30"
                                    : "bg-accent-red text-white hover:bg-white hover:text-accent-red shadow-accent-red/20 active:scale-95"
                                    }`}
                            >
                                {isPublished ? <Lock size={18} /> : <Send size={18} />}
                                {isPublished ? "System Locked" : "Publish All Deals"}
                            </button>
                        </div>
                    </motion.div>
                </div>

                <div className="col-span-12 lg:col-span-5">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass p-8 rounded-[48px] border border-white/5"
                    >
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Recent Activity</h2>
                            <History className="text-slate-700" size={24} />
                        </div>

                        <div className="space-y-6">
                            {(recentLogs || []).length === 0 ? (
                                <p className="text-center py-10 text-slate-600 font-bold uppercase tracking-widest text-[10px]">No recent activity detected</p>
                            ) : recentLogs.map((log, i) => (
                                <div key={log.id} className="flex items-start gap-5 group">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black ${log.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                                        log.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                                            'bg-red-500/10 text-red-500'
                                        }`}>
                                        {log.status === 'approved' ? 'OK' : log.status === 'pending' ? '??' : '!!'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm font-black text-white truncate mr-2">
                                                {log.status === 'approved' ? 'Submission Approved' : log.status === 'pending' ? 'New Submission' : 'Submission Flagged'}
                                            </span>
                                            <span className="text-[10px] font-mono text-slate-600 italic shrink-0">
                                                {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate">
                                            Team: {log.leaders?.team_name || 'Unknown'} <span className="mx-2 opacity-20">|</span> Value: ₹{log.claimed_amount.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Link href="/admin/submissions" className="w-full mt-12 py-5 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all block text-center">
                            View Full Submissions Manifest
                        </Link>
                    </motion.div>
                </div>
            </div>

            <AnimatePresence>
                {showPublishModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowPublishModal(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-lg glass p-10 rounded-[48px] border border-white/10 shadow-3xl text-center"
                        >
                            <div className="w-20 h-20 rounded-3xl bg-accent-red/20 flex items-center justify-center text-accent-red mx-auto mb-8 shadow-[0_0_30px_rgba(255,65,65,0.2)]">
                                <ShieldAlert size={40} />
                            </div>

                            <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Final System Authorization</h2>
                            <p className="text-slate-400 mb-10 leading-relaxed font-medium">
                                You are about to <span className="text-white font-bold">Publish All Deals</span>. This will immediately activate the global leaderboard and make vendor manifests live for all teams.
                                <br /><br />
                                <span className="text-accent-red font-black uppercase tracking-widest text-xs italic">This action cannot be undone.</span>
                            </p>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setShowPublishModal(false)}
                                    className="py-5 rounded-2xl bg-white/5 text-slate-400 font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmPublish}
                                    className="py-5 rounded-2xl bg-accent-red text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-accent-red/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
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
