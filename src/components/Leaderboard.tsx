"use client";

import { Zap, ChevronRight, TrendingUp, TrendingDown, Minus, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useDeal } from "@/context/DealContext";
import { useEffect, useState } from "react";

export function Leaderboard({ ignoreVisibility = false }: { ignoreVisibility?: boolean }) {
    const { leaderId } = useDeal();
    const [leaders, setLeaders] = useState<any[]>([]);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                // 1. Check Visibility
                const settingsRes = await fetch('/api/settings?key=leaderboard_visible');
                const settings = await settingsRes.json().catch(() => null);

                if (!settingsRes.ok) {
                    console.error(`Leaderboard Settings fetch failed (${settingsRes.status}):`, settings);
                    throw new Error(`Settings fetch failed (${settingsRes.status})`);
                }

                const val = Array.isArray(settings) ? settings[0]?.value : null;
                const visible = val === true || val === "true";
                setIsVisible(visible || ignoreVisibility);

                // 2. Fetch Rankings
                const res = await fetch('/api/leaderboard?limit=5');
                if (!res.ok) throw new Error("Leaderboard fetch failed");
                const data = await res.json();

                if (Array.isArray(data)) {
                    const formatted = data.map((l: any, idx: number) => {
                        const isCurrentUser = l.leader_id === leaderId;
                        const profit = l.profit || 0;
                        const displayValue = profit;
                        const absValue = Math.abs(displayValue);
                        const formattedScore = absValue >= 100000
                            ? `${(absValue / 100000).toFixed(1)}L`
                            : `${(absValue / 1000).toFixed(1)}k`;

                        const sign = displayValue < 0 ? "-" : displayValue > 0 ? "+" : "";

                        return {
                            pos: `#${idx + 1}`,
                            name: l.team_name,
                            score: `₹${sign}${formattedScore}`,
                            img: l.team_name,
                            active: isCurrentUser,
                            trend: profit > 0 ? "up" : profit < 0 ? "down" : "flat",
                            id: l.team_name,
                            isNegative: displayValue < 0,
                            isPositive: displayValue > 0,
                            leaderId: l.leader_id
                        };
                    });

                    // Show all (UI handles blur)
                    setLeaders(formatted);
                }
            } catch (err) {
                console.error("Leaderboard fetch error:", err);
            }
        };

        fetchLeaderboard();
        const interval = setInterval(fetchLeaderboard, 15000);
        return () => clearInterval(interval);
    }, [leaderId]);

    return (
        <div className="glass p-6 rounded-[24px] flex flex-col h-full relative overflow-hidden">
            <div className={`flex flex-col h-full transition-all duration-700 ${!isVisible ? 'blur-md grayscale opacity-40 pointer-events-none' : ''}`}>
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-lg font-semibold">Leaderboard Snapshot</h2>
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-600">
                        <Zap className="w-4 h-4 fill-current opacity-30" />
                    </div>
                </div>

                <div className="flex flex-col gap-2 flex-grow">
                    {/* Header Row */}
                    <div className="grid grid-cols-[40px_1fr_90px] px-2 mb-2 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                        <span>Pos</span>
                        <span>Team</span>
                        <span className="text-right">Profit/Loss</span>
                    </div>

                    {leaders.length === 0 ? (
                        <div className="text-center py-10 text-slate-500 text-xs italic">
                            No active standings yet.
                        </div>
                    ) : (
                        leaders.map((leader) => (
                            <div
                                key={leader.id}
                                className={`grid grid-cols-[40px_1fr_90px] items-center p-2 rounded-xl transition-colors ${leader.active ? "bg-accent-pink/10 shadow-[inset_0_0_15px_rgba(255,0,127,0.05)] border border-accent-pink/20" : "hover:bg-white/5"
                                    }`}
                            >
                                <div className="flex flex-col items-center justify-center gap-0.5">
                                    <span className={`text-[10px] font-black ${leader.active ? "text-accent-pink" : "text-slate-400"}`}>
                                        {leader.pos}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3 overflow-hidden py-4">
                                    <img
                                        src={`https://api.dicebear.com/7.x/identicon/svg?seed=${leader.img}`}
                                        alt={leader.name}
                                        className="w-8 h-8 rounded-full flex-shrink-0 bg-white/5"
                                    />
                                    <div className="overflow-hidden">
                                        <span className="block text-sm font-semibold truncate">{leader.name}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end">
                                    <span className={`text-sm font-bold ${leader.active ? "text-accent-pink" : leader.isPositive ? "text-emerald-400" : leader.isNegative ? "text-red-400" : "text-white"
                                        }`}>
                                        {leader.score}
                                    </span>
                                    {leader.trend === "up" && <TrendingUp className="w-3 h-3 text-emerald-500/50" />}
                                    {leader.trend === "down" && <TrendingDown className="w-3 h-3 text-red-500/50" />}
                                    {leader.trend === "flat" && <Minus className="w-3 h-3 text-slate-500/50" />}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <Link
                    href="/leaderboard"
                    className="mt-8 w-full py-4 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all group"
                >
                    <span>View Full Leaderboard</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>

            {/* Lock Overlay */}
            <AnimatePresence>
                {!isVisible && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center"
                    >
                        <div className="w-14 h-14 rounded-3xl bg-[#0d0e12]/80 border border-white/10 flex items-center justify-center mb-4 shadow-2xl">
                            <Lock className="w-6 h-6 text-accent-pink" />
                        </div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2">Deals Not Published</h3>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed max-w-[140px]">Global rankings are currently restricted.</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
