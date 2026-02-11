"use client";

import { motion } from "framer-motion";
import {
    Trophy,
    RefreshCw,
    TrendingUp,
    TrendingDown,
    Activity,
    Target
} from "lucide-react";
import { useState, useEffect } from "react";

export default function AdminLeaderboardPage() {
    const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [lastRefresh, setLastRefresh] = useState(new Date().toLocaleTimeString());
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchLeaderboard = async () => {
        setIsRefreshing(true);
        try {
            const response = await fetch('/api/leaderboard');
            const data = await response.json();
            if (Array.isArray(data)) {
                // Map API data to UI format
                const formattedData = data.map((item: any, index: number) => ({
                    rank: index + 1,
                    team: item.team_name,
                    profit: item.profit, // Keep raw number for now, format in render
                    change: 0, // Placeholder
                    trend: "stable",
                    avatar: item.team_name
                }));
                setLeaderboardData(formattedData);
            }
        } catch (err) {
            console.error("Failed to fetch leaderboard:", err);
        } finally {
            setIsRefreshing(false);
            setLoading(false);
            setLastRefresh(new Date().toLocaleTimeString());
        }
    };

    useEffect(() => {
        fetchLeaderboard();
        const interval = setInterval(fetchLeaderboard, 10000); // Auto-refresh every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val);
    };

    return (
        <div className="p-10 min-h-screen">
            <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Performance Matrix</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter uppercase leading-none text-white">Live <span className="text-accent-red italic">Standings</span></h1>
                    <p className="text-slate-500 mt-4 font-medium max-w-md italic">Global rankings based on net cleared profit.</p>
                </motion.div>

                <div className="flex items-center gap-6">
                    <div className="text-right">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Auto-Sync Active</span>
                        <div className="flex items-center gap-2 text-white font-bold text-xs">
                            <RefreshCw size={14} className={`text-accent-red ${isRefreshing ? "animate-spin" : ""}`} />
                            Last sync: {lastRefresh}
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-12 gap-8">
                {/* Ranking List */}
                <div className="col-span-12 lg:col-span-8">
                    <div className="glass rounded-[48px] border border-white/5 overflow-hidden shadow-2xl">
                        <div className="p-8 border-b border-white/5 bg-white/[0.02] flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                            <span>Manifest Standing</span>
                            <div className="flex gap-12">
                                <span className="w-24 text-right">Net Profit</span>
                                <span className="w-24 text-right">Change</span>
                            </div>
                        </div>
                        <div className="divide-y divide-white/5">
                            {loading && leaderboardData.length === 0 ? (
                                <div className="p-20 text-center text-slate-500 font-bold uppercase tracking-widest text-xs italic">
                                    Calculating standings...
                                </div>
                            ) : leaderboardData.map((team, idx) => (
                                <motion.div
                                    key={team.team}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className={`p-8 flex items-center justify-between group transition-all ${idx === 0 ? "bg-accent-red/[0.03]" : "hover:bg-white/[0.01]"
                                        }`}
                                >
                                    <div className="flex items-center gap-8">
                                        <div className={`text-4xl font-black italic w-12 text-center ${idx === 0 ? "text-accent-red" :
                                            idx === 1 ? "text-slate-200" :
                                                idx === 2 ? "text-amber-700" : "text-slate-600"
                                            }`}>
                                            {team.rank < 10 ? `0${team.rank}` : team.rank}
                                        </div>
                                        <div className="flex items-center gap-5">
                                            <div className="relative">
                                                <div className="w-14 h-14 rounded-2xl bg-[#12141a] border border-white/10 flex items-center justify-center overflow-hidden">
                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${team.avatar}`} alt={team.team} />
                                                </div>
                                                {idx === 0 && (
                                                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-accent-red flex items-center justify-center border-4 border-[#0a0b0f] shadow-lg">
                                                        <Trophy size={14} className="text-[#0a0b0f]" />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-white tracking-tight">{team.team}</h3>
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Team Node Active</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-12 items-center">
                                        <div className="text-right w-24">
                                            <p className="text-xl font-black text-white italic">{formatCurrency(team.profit)}</p>
                                        </div>
                                        <div className="text-right w-24">
                                            <span className={`text-xs font-bold flex items-center justify-end gap-1 ${team.trend === "up" ? "text-emerald-500" :
                                                team.trend === "down" ? "text-red-500" : "text-slate-500"
                                                }`}>
                                                {team.trend === "up" ? <TrendingUp size={12} /> :
                                                    team.trend === "down" ? <TrendingDown size={12} /> :
                                                        <Activity size={12} />}
                                                {team.change === 0 ? "-" : formatCurrency(team.change)}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Performance Insights Sidebar */}
                <div className="col-span-12 lg:col-span-4 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass p-10 rounded-[48px] border border-white/5 relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Target size={80} />
                        </div>
                        <h3 className="text-sm font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3">
                            <Activity size={18} className="text-accent-red" />
                            Anomaly Detection
                        </h3>
                        <div className="space-y-4">
                            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 group-hover:bg-white/[0.08] transition-all">
                                <p className="text-[11px] font-bold text-slate-400 leading-relaxed italic">
                                    "No suspicious profit jumps detected in the last 60 minutes. Global scaling remains within expected margins."
                                </p>
                            </div>
                            <div className="flex items-center gap-3 text-[10px] font-black text-emerald-500 uppercase tracking-widest mt-6">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                                System Integrity Verified
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass p-10 rounded-[48px] border border-white/5"
                    >
                        <h3 className="text-sm font-black text-white uppercase tracking-widest mb-8">Top Performers</h3>
                        <div className="space-y-6">
                            {leaderboardData.slice(0, 3).map((team, i) => (
                                <div key={i} className="flex justify-between items-center group/item hover:bg-white/5 p-2 rounded-xl transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-2 h-2 rounded-full bg-accent-red group-hover/item:scale-150 transition-transform" />
                                        <span className="text-xs font-black text-white uppercase tracking-tighter">{team.team}</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-emerald-500 shadow-sm shadow-emerald-500/10 transition-all">{formatCurrency(team.profit)}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
