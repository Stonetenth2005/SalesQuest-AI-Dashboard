"use client";

import { useEffect, useState } from "react";

import { Package, TrendingUp, TrendingDown, Minus, Wallet, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";

interface TeamData {
    id: string;
    team_name: string;
    email: string;
    status: string;
    created_at: string;
    deal: {
        id: string;
        products: Array<{ product_name: string; quantity: number; cost: number }>;
        creative_notes: string;
        committed_cost: number;
    } | null;
    currentInventory?: Array<{ item_id: string; quantity: number }>; // Assuming structure
    performance: {
        leader_id: string;
        total_approved_revenue: number;
        committed_cost: number;
        profit: number;
    } | null;
}

export function SpectatorDashboard() {
    const [teams, setTeams] = useState<TeamData[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTeams = async () => {
        try {
            const res = await fetch('/api/admin/teams');
            if (res.ok) {
                const data = await res.json();
                setTeams(data);
            }
        } catch (error) {
            console.error("Failed to fetch teams:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeams();
        const interval = setInterval(fetchTeams, 15000); // Poll every 15s
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="w-8 h-8 border-t-2 border-accent-pink rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {teams.map((team, idx) => (
                <TeamCard key={team.id} team={team} index={idx} />
            ))}
        </div>
    );
}

function TeamCard({ team, index }: { team: TeamData; index: number }) {
    const profit = team.performance?.profit || 0;
    const isPositive = profit > 0;
    const isNegative = profit < 0;

    const formatCurrency = (val: number) => {
        if (val === 0) return "₹0";
        const absVal = Math.abs(val);
        const formatted = absVal >= 100000
            ? `${(absVal / 100000).toFixed(1)}L`
            : absVal >= 1000
                ? `${(absVal / 1000).toFixed(1)}k`
                : `${absVal}`;

        return `₹${val < 0 ? "-" : ""}${formatted}`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`glass p-6 rounded-[24px] flex flex-col gap-4 border ${team.status === 'blocked' ? 'border-red-500/20 bg-red-500/5' : 'border-white/5'
                }`}
        >
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <img
                        src={`https://api.dicebear.com/7.x/identicon/svg?seed=${team.team_name}`}
                        alt={team.team_name}
                        className="w-10 h-10 rounded-full bg-white/5"
                    />
                    <div>
                        <h3 className="font-bold text-lg leading-tight">{team.team_name}</h3>
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${team.status === 'blocked' ? 'text-red-400' : 'text-slate-500'
                            }`}>
                            {team.status === 'blocked' ? 'Account Blocked' : 'Active Team'}
                        </span>
                    </div>
                </div>

                <div className={`flex flex-col items-end ${isPositive ? 'text-emerald-400' : isNegative ? 'text-red-400' : 'text-slate-400'
                    }`}>
                    <span className="text-lg font-black">{formatCurrency(profit)}</span>
                    <div className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider opacity-80">
                        {isPositive ? <TrendingUp size={12} /> : isNegative ? <TrendingDown size={12} /> : <Minus size={12} />}
                        <span>Profit</span>
                    </div>
                </div>
            </div>

            <div className="h-px bg-white/5 w-full" />

            {/* Inventory / Deal Info */}
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                    <div className="flex items-center gap-1.5">
                        <Wallet size={14} />
                        <span>Investment</span>
                    </div>
                    <span className="text-white">{formatCurrency(team.deal?.committed_cost || 0)}</span>
                </div>

                {team.deal?.products && team.deal.products.length > 0 ? (
                    <div className="flex flex-col gap-2 mt-2">
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-1">
                            <Package size={14} />
                            <span>Inventory</span>
                        </div>
                        <div className="grid gap-2 max-h-[120px] overflow-y-auto pr-1 custom-scrollbar">
                            {team.deal.products.map((prod, i) => (
                                <div key={i} className="flex items-center justify-between bg-white/5 p-2 rounded-lg text-xs">
                                    <span className="text-white/80 truncate max-w-[120px]" title={prod.product_name}>{prod.product_name}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="text-slate-400">x{prod.quantity}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-white/5 rounded-xl p-4 text-center mt-2">
                        <ShoppingCart className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                        <span className="text-xs text-slate-500 font-medium">No active inventory</span>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
