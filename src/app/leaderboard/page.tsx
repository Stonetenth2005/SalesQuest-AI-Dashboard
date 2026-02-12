"use client";

import { Navbar } from "@/components/Navbar";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Trophy, Medal, Crown, Search, Filter, RefreshCw, Lock } from "lucide-react";
import { useState, useEffect } from "react";
import { useDeal } from "@/context/DealContext";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";

export default function LeaderboardPage() {
    const { leaderId } = useDeal();
    const [searchTerm, setSearchTerm] = useState("");
    const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isVisible, setIsVisible] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push("/login");
            } else {
                setAuthLoading(false);
            }
        };
        checkUser();
    }, [router]);

    const fetchLeaderboard = async () => {
        setLoading(true);
        try {
            // 1. Check Visibility
            const settingsRes = await fetch('/api/settings?key=leaderboard_visible');
            const settings = await settingsRes.json().catch(() => null);

            if (!settingsRes.ok) {
                console.error(`Settings fetch failed (${settingsRes.status}):`, settings);
                throw new Error(`Settings fetch failed (${settingsRes.status})`);
            }

            const val = Array.isArray(settings) ? settings[0]?.value : null;
            const visible = val === true || val === "true";
            setIsVisible(visible);

            // 2. Fetch Rankings
            const response = await fetch('/api/leaderboard');
            if (!response.ok) throw new Error("Leaderboard fetch failed");
            const data = await response.json();
            if (data && !data.error) {
                const mapped = data.map((item: any, idx: number) => ({
                    rank: idx + 1,
                    leader_id: item.leader_id,
                    name: item.team_name,
                    value: item.profit,
                    trend: "same",
                    change: 0,
                    avatar: item.team_name,
                    isUser: item.leader_id === leaderId
                }));
                // Show all data but it will be blurred via UI
                setLeaderboardData(mapped);
            }
        } catch (err) {
            console.error("Failed to fetch leaderboard:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, [leaderId]);

    const filteredData = leaderboardData.filter((p: any) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (authLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-[#0a0b0f]">
                <div className="w-10 h-10 border-4 border-accent-pink border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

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
                            <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-pink/90">Campus Edition</span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-tight text-white">Valentine's Sales Quest Leaderboard</h1>
                        <p className="text-slate-500 mt-4 font-medium max-w-md mx-auto md:mx-0 italic text-white/60 text-sm md:text-base">
                            Competing for the title of the Ultimate Sales Champion. Track your campus performance and rise to the top.
                        </p>
                    </motion.div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        {isVisible && (
                            <div className="relative flex-1 md:w-80">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search Team..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-accent-pink/50 transition-all shadow-xl"
                                />
                            </div>
                        )}
                        <button
                            onClick={fetchLeaderboard}
                            className={`p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 transition-colors ${loading ? 'animate-spin' : ''}`}
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>
                    </div>
                </header>

                {!isVisible && !loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="p-8 md:p-12 rounded-[48px] bg-[#0d0e12]/80 border border-white/10 backdrop-blur-md shadow-2xl flex flex-col items-center text-center space-y-6 max-w-lg pointer-events-auto"
                        >
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-accent-pink/10 flex items-center justify-center">
                                <Lock className="w-8 h-8 md:w-10 md:h-10 text-accent-pink" />
                            </div>
                            <div>
                                <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">Leaderboard Locked</h2>
                                <p className="text-slate-500 mt-2 font-medium italic text-sm">All deals not published yet. Please wait for authorization.</p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {loading && leaderboardData.length === 0 ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-10 h-10 border-4 border-accent-pink border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className={`flex flex-col gap-8 relative ${!isVisible ? 'blur-[8px] pointer-events-none' : ''}`}>
                        {/* Top 3 Cards */}
                        {isVisible && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-4">
                                {filteredData.slice(0, 3).map((player, idx) => (
                                    <motion.div
                                        key={player.leader_id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className={`relative p-6 md:p-8 rounded-[40px] md:rounded-[48px] border overflow-hidden group hover:scale-[1.02] transition-transform duration-500 ${idx === 0
                                            ? "bg-gradient-to-br from-accent-pink/20 via-accent-pink/5 to-transparent border-accent-pink/30 shadow-[0_30px_60px_rgba(255,0,127,0.15)]"
                                            : "bg-white/[0.02] border-white/10 shadow-2xl"
                                            }`}
                                    >
                                        {idx === 0 && (
                                            <div className="absolute -top-4 -right-4 w-24 h-24 bg-accent-pink/20 blur-3xl rounded-full animate-pulse" />
                                        )}

                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-6">
                                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center ${idx === 0 ? "bg-accent-pink text-white shadow-[0_0_20px_rgba(255,0,127,0.4)]" : "bg-white/10 text-slate-400"
                                                    }`}>
                                                    {idx === 0 ? <Crown className="w-5 h-5 md:w-6 md:h-6" /> : idx === 1 ? <Medal className="w-5 h-5 md:w-6 md:h-6" /> : <Trophy className="w-5 h-5 md:w-6 md:h-6" />}
                                                </div>
                                                <div className={`text-4xl md:text-5xl font-black italic ${idx === 0 ? "text-accent-pink" : "text-white/20"}`}>
                                                    0{player.rank}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4 md:gap-6 mb-8">
                                                <div className="relative">
                                                    <div className={`absolute inset-0 rounded-[24px] md:rounded-[28px] blur-lg ${idx === 0 ? "bg-accent-pink/40" : "bg-white/10"}`} />
                                                    <img
                                                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.avatar}`}
                                                        className="w-16 h-16 md:w-20 md:h-20 rounded-[24px] md:rounded-[28px] bg-[#1a1b23] relative border border-white/10"
                                                        alt={player.name}
                                                    />
                                                </div>
                                                <div className="overflow-hidden">
                                                    <h3 className="text-lg md:text-xl font-black text-white leading-tight truncate">{player.name}</h3>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <span className="text-[9px] md:text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">Cumulative Profit</span>
                                                    <div className="text-xl md:text-2xl font-black text-white">
                                                        <span className="text-sm font-bold text-accent-pink mr-1">₹</span>
                                                        {player.value.toLocaleString('en-IN')}
                                                    </div>
                                                </div>
                                                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-tighter ${player.trend === 'up' ? "bg-emerald-500/10 text-emerald-500" : player.trend === 'down' ? "bg-red-500/10 text-red-500" : "bg-white/5 text-slate-500"
                                                    }`}>
                                                    {player.trend === 'up' ? <TrendingUp size={10} /> : player.trend === 'down' ? <TrendingDown size={10} /> : <Minus size={10} />}
                                                    {player.change > 0 ? `${player.change}` : "Stable"}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}

                        {/* Full Table */}
                        <div className="bg-white/[0.02] border border-white/10 rounded-[32px] md:rounded-[48px] overflow-hidden shadow-2xl">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[600px]">
                                    <thead>
                                        <tr className="border-b border-white/5 bg-white/[0.01]">
                                            <th className="px-6 md:px-10 py-6 text-left text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Rank</th>
                                            <th className="px-4 md:px-6 py-6 text-left text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Node Identifier</th>
                                            <th className="px-4 md:px-6 py-6 text-left text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Cumulative Profit</th>
                                            <th className="px-6 md:px-10 py-6 text-right text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Delta Shift</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filteredData.slice(3).map((player, idx) => (
                                            <motion.tr
                                                key={player.leader_id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: idx * 0.05 }}
                                                className={`group hover:bg-white/[0.03] transition-colors ${player.isUser ? "bg-accent-pink/5" : ""}`}
                                            >
                                                <td className="px-6 md:px-10 py-4 md:py-6">
                                                    <span className="text-xl font-black text-slate-700 group-hover:text-white transition-colors">
                                                        #{player.rank}
                                                    </span>
                                                </td>
                                                <td className="px-4 md:px-6 py-4 md:py-6">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.avatar}`}
                                                            className="w-8 h-8 rounded-lg bg-white/5 border border-white/10"
                                                            alt=""
                                                        />
                                                        <span className="text-sm font-bold text-white truncate max-w-[120px] md:max-w-none">{player.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 md:px-6 py-4 md:py-6">
                                                    <div className="text-sm font-black text-white">
                                                        <span className="text-accent-pink mr-1 italic">₹</span>
                                                        {player.value.toLocaleString('en-IN')}
                                                    </div>
                                                </td>
                                                <td className="px-6 md:px-10 py-4 md:py-6 text-right">
                                                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-[10px] font-black uppercase ${player.trend === 'up' ? "text-emerald-500 bg-emerald-500/10" : player.trend === 'down' ? "text-red-500 bg-red-500/10" : "text-slate-500 bg-white/5"
                                                        }`}>
                                                        {player.trend === 'up' ? <TrendingUp size={12} /> : player.trend === 'down' ? <TrendingDown size={12} /> : <Minus size={12} />}
                                                        {player.change > 0 ? player.change : "Stable"}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>

    );
}
