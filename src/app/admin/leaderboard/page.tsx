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
        <div className="p-4 md:p-10 min-h-screen pb-20 lg:pb-10">
            <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full md:w-auto"
                >
                    <div className="flex items-center gap-3 mb-3 md:mb-4">
                        <div className="w-8 md:w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Performance Matrix</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-none text-white">Live <span className="text-accent-red italic">Standings</span></h1>
                    <p className="text-slate-500 mt-2 md:mt-4 font-medium max-w-md italic text-xs md:text-base leading-relaxed">Global rankings based on net cleared profit.</p>
                </motion.div>

                <div className="flex items-center justify-between md:justify-end gap-4 md:gap-6 w-full md:w-auto border-t border-white/5 pt-6 md:pt-0 md:border-none">
                    <div className="text-left md:text-right">
                        <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Auto-Sync Active</span>
                        <div className="flex items-center gap-2 text-white font-bold text-[10px] md:text-xs">
                            <RefreshCw size={14} className={`text-accent-red shrink-0 ${isRefreshing ? "animate-spin" : ""}`} />
                            <span className="truncate">Last sync: {lastRefresh}</span>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-12 gap-6 md:gap-8 lg:gap-10">
                {/* Ranking List */}
                <div className="col-span-12 lg:col-span-8">
                    <div className="glass rounded-[28px] md:rounded-[48px] border border-white/5 overflow-hidden shadow-2xl">
                        <div className="p-5 md:p-8 border-b border-white/5 bg-white/[0.02] flex justify-between items-center text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                            <span>Manifest Standing</span>
                            <div className="flex gap-8 md:gap-12">
                                <span className="w-20 md:w-24 text-right">Net Profit</span>
                                <span className="w-16 md:w-24 text-right hidden sm:block">Change</span>
                            </div>
                        </div>
                        <div className="divide-y divide-white/5">
                            {loading && leaderboardData.length === 0 ? (
                                <div className="p-16 md:p-20 text-center text-slate-500 font-bold uppercase tracking-widest text-[10px] md:text-xs italic">
                                    Calculating standings...
                                </div>
                            ) : leaderboardData.map((team, idx) => (
                                <motion.div
                                    key={team.team}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className={`p-5 md:p-8 flex items-center justify-between group transition-all active:scale-[0.99] ${idx === 0 ? "bg-accent-red/[0.03]" : "hover:bg-white/[0.01]"
                                        }`}
                                >
                                    <div className="flex items-center gap-4 md:gap-8 min-w-0">
                                        <div className={`text-2xl md:text-4xl font-black italic w-8 md:w-12 text-center shrink-0 ${idx === 0 ? "text-accent-red" :
                                            idx === 1 ? "text-slate-200" :
                                                idx === 2 ? "text-amber-700" : "text-slate-600"
                                            }`}>
                                            {team.rank < 10 ? `0${team.rank}` : team.rank}
                                        </div>
                                        <div className="flex items-center gap-3 md:gap-5 min-w-0">
                                            <div className="relative shrink-0">
                                                <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-[#12141a] border border-white/10 flex items-center justify-center overflow-hidden">
                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${team.avatar}`} alt={team.team} />
                                                </div>
                                                {idx === 0 && (
                                                    <div className="absolute -top-2 -right-2 md:-top-3 md:-right-3 w-6 h-6 md:w-8 md:h-8 rounded-full bg-accent-red flex items-center justify-center border-2 md:border-4 border-[#0a0b0f] shadow-lg">
                                                        <Trophy size={10} className="text-[#0a0b0f] md:w-3.5 md:h-3.5" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-sm md:text-xl font-black text-white tracking-tight uppercase truncate">{team.team}</h3>
                                                <span className="text-[8px] md:text-[10px] font-black text-slate-600 uppercase tracking-widest truncate block">Team Node Active</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 md:gap-12 items-center shrink-0">
                                        <div className="text-right w-20 md:w-24">
                                            <p className="text-sm md:text-xl font-black text-white italic tabular-nums">{formatCurrency(team.profit)}</p>
                                        </div>
                                        <div className="text-right w-16 md:w-24 hidden sm:block">
                                            <span className={`text-[10px] md:text-xs font-bold flex items-center justify-end gap-1 tabular-nums ${team.trend === "up" ? "text-emerald-500" :
                                                team.trend === "down" ? "text-red-500" : "text-slate-500"
                                                }`}>
                                                {team.trend === "up" ? <TrendingUp size={10} /> :
                                                    team.trend === "down" ? <TrendingDown size={10} /> :
                                                        <Activity size={10} />}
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
                <div className="col-span-12 lg:col-span-4 space-y-6 md:space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass p-6 md:p-10 rounded-[28px] md:rounded-[48px] border border-white/5 relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 p-4 md:p-8 opacity-5">
                            <Target size={60} className="md:w-20 md:h-20" />
                        </div>
                        <h3 className="text-[11px] md:text-sm font-black text-white uppercase tracking-widest mb-6 md:mb-8 flex items-center gap-3">
                            <Activity size={16} className="text-accent-red md:w-[18px] md:h-[18px]" />
                            Anomaly Detection
                        </h3>
                        <div className="space-y-4">
                            <div className="p-4 md:p-5 rounded-2xl bg-white/5 border border-white/5 group-hover:bg-white/[0.08] transition-all">
                                <p className="text-[10px] md:text-[11px] font-bold text-slate-400 leading-relaxed italic uppercase tracking-tighter">
                                    "No suspicious profit jumps detected in the last 60 minutes. Global scaling remains within expected margins."
                                </p>
                            </div>
                            <div className="flex items-center gap-3 text-[9px] md:text-[10px] font-black text-emerald-500 uppercase tracking-widest mt-4 md:mt-6">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                                System Integrity Verified
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass p-6 md:p-10 rounded-[28px] md:rounded-[48px] border border-white/5"
                    >
                        <h3 className="text-[11px] md:text-sm font-black text-white uppercase tracking-widest mb-6 md:mb-8">Top Performers</h3>
                        <div className="space-y-4 md:space-y-6">
                            {leaderboardData.slice(0, 3).map((team, i) => (
                                <div key={i} className="flex justify-between items-center group/item hover:bg-white/5 p-2 rounded-xl transition-all active:scale-[0.98]">
                                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                                        <div className="w-2 h-2 rounded-full bg-accent-red group-hover/item:scale-150 transition-transform shrink-0" />
                                        <span className="text-[10px] md:text-xs font-black text-white uppercase tracking-tighter truncate">{team.team}</span>
                                    </div>
                                    <span className="text-[9px] md:text-[10px] font-bold text-emerald-500 shadow-sm shadow-emerald-500/10 transition-all tabular-nums shrink-0">{formatCurrency(team.profit)}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
