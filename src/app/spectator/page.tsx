"use client";

import { SpectatorNavbar } from "@/components/SpectatorNavbar";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import { motion } from "framer-motion";
import { TrendingUp, Wallet, Package, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useDeal } from "@/context/DealContext";
import { SpectatorDashboard } from "@/components/SpectatorDashboard";

export default function SpectatorPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const { userEmail } = useDeal();
    const [stats, setStats] = useState({
        totalTeams: 0,
        totalRevenue: 0,
        topTeam: "",
        itemsSold: 0
    });
    const [globalInventory, setGlobalInventory] = useState<{ name: string, quantity: number }[]>([]);

    useEffect(() => {
        // ... (Auth check logic remains same)
        const checkUser = async () => {
            // ... Auth Logic ...
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (!session) { router.replace("/spectator/login"); return; }
                const user = session.user;
                const email = user.email || '';

                const { data: admin } = await supabase.from('admins').select('email').or(`email.ilike.${email},id.eq.${user.id}`).maybeSingle();
                if (admin) { router.replace("/admin"); return; }
                const { data: leader } = await supabase.from('leaders').select('email').or(`email.ilike.${email},id.eq.${user.id}`).maybeSingle();
                if (leader) { router.replace("/"); return; }
                const { data: spectator } = await supabase.from('spectators').select('email').ilike('email', email).maybeSingle();
                if (!spectator) { await supabase.auth.signOut(); router.replace("/spectator/login?error=unauthorized"); return; }
                setLoading(false);
            } catch (err) {
                console.error("Auth check failed:", err);
                router.replace("/spectator/login");
            }
        };
        checkUser();
        fetchStats();
        // Poll for updates
        const interval = setInterval(fetchStats, 15000);
        return () => clearInterval(interval);
    }, [router]);

    const fetchStats = async () => {
        try {
            // Reusing existing admin APIs for data aggregation
            const res = await fetch('/api/admin/teams');
            if (res.ok) {
                const teams = await res.json();
                const totalRev = teams.reduce((acc: number, t: any) => acc + (t.performance?.profit || 0), 0);
                const sorted = [...teams].sort((a, b) => (b.performance?.profit || 0) - (a.performance?.profit || 0));

                // Aggregate Inventory
                const inventoryMap = new Map<string, number>();
                teams.forEach((t: any) => {
                    if (t.deal?.products) {
                        t.deal.products.forEach((p: any) => {
                            const current = inventoryMap.get(p.product_name) || 0;
                            inventoryMap.set(p.product_name, current + (p.quantity || 0));
                        });
                    }
                });

                const inventoryArray = Array.from(inventoryMap.entries()).map(([name, quantity]) => ({ name, quantity }));
                // Sort by quantity desc
                inventoryArray.sort((a, b) => b.quantity - a.quantity);

                setGlobalInventory(inventoryArray);
                setStats({
                    totalTeams: teams.length,
                    totalRevenue: totalRev,
                    topTeam: sorted[0]?.team_name || "N/A",
                    itemsSold: inventoryArray.reduce((acc, item) => acc + item.quantity, 0)
                });
            }
        } catch (e) { console.error(e); }
    };


    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-10 h-10 border-t-2 border-accent-pink rounded-full animate-spin" />
            </div>
        );
    }

    const displayName = userEmail ? userEmail.split('@')[0] : 'Spectator';

    // Quick action/summary cards
    const summaryCards = [
        { title: "Active Teams", value: stats.totalTeams, icon: Wallet, href: "/spectator/inventory", color: "text-blue-400", bg: "bg-blue-400/10" },
        { title: "Top Performer", value: stats.topTeam, icon: TrendingUp, href: "/spectator/leaderboard", color: "text-emerald-400", bg: "bg-emerald-400/10" },
        // Add more if needed
    ];

    return (
        <div className="p-4 md:p-8 min-h-screen bg-[#0a0b0f] text-white">
            <SpectatorNavbar />

            <main className="max-w-7xl mx-auto">
                <header className="mb-8 md:mb-12 mt-6 md:mt-8 px-2 md:px-0">
                    <h1 className="text-3xl md:text-5xl font-light tracking-wide text-slate-300">
                        Hello, <span className="text-accent-pink font-bold italic drop-shadow-[0_0_15px_rgba(200,90,110,0.3)]">{displayName}</span>
                    </h1>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-2 md:px-0 mb-10">
                    <Link href="/spectator/inventory">
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="glass p-6 rounded-[24px] flex flex-col gap-4 cursor-pointer hover:bg-white/[0.05] transition-all border border-white/5 h-full"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-blue-400/10 text-blue-400 flex items-center justify-center">
                                <Wallet className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Active Teams</h3>
                                <span className="text-2xl font-black text-white">{stats.totalTeams}</span>
                            </div>
                        </motion.div>
                    </Link>

                    <Link href="/spectator/leaderboard">
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="glass p-6 rounded-[24px] flex flex-col gap-4 cursor-pointer hover:bg-white/[0.05] transition-all border border-white/5 h-full"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-emerald-400/10 text-emerald-400 flex items-center justify-center">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Top Performer</h3>
                                <span className="text-xl font-black text-white truncate max-w-[150px] block" title={typeof stats.topTeam === 'string' ? stats.topTeam : ''}>
                                    {stats.topTeam || "N/A"}
                                </span>
                            </div>
                        </motion.div>
                    </Link>

                    <Link href="/spectator/inventory" className="col-span-1 md:col-span-2">
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="glass p-6 rounded-[24px] flex items-center justify-between hover:bg-white/[0.05] transition-all border border-white/5 group h-full cursor-pointer"
                        >
                            <div className="flex flex-col gap-2">
                                <h3 className="text-lg font-bold text-white">View Full Inventory</h3>
                                <p className="text-xs text-slate-400">Inspect deals and assets across all teams.</p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-accent-pink group-hover:text-white transition-colors">
                                <Package className="w-6 h-6" />
                            </div>
                        </motion.div>
                    </Link>
                </div>

                <div className="px-2 md:px-0">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5 text-accent-pink" />
                        Global Inventory Snapshot
                    </h2>

                    {/* Aggregated Inventory Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {globalInventory.length === 0 ? (
                            <div className="col-span-full glass p-8 rounded-[24px] text-center text-slate-500 italic">
                                No inventory data available yet.
                            </div>
                        ) : (
                            globalInventory.map((item, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="glass p-4 rounded-xl border border-white/5 hover:bg-white/[0.05] transition-colors flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                            <Package className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-white truncate max-w-[120px]" title={item.name}>{item.name}</h3>
                                            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Product</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-xl font-black text-white">{item.quantity}</span>
                                        <span className="text-[10px] text-slate-500">Total Units</span>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
