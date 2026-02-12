"use client";

import { Navbar } from "@/components/Navbar";
import { motion } from "framer-motion";
import { Box, Package, Cpu, Info, ShieldCheck, Database, Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { useDeal } from "@/context/DealContext";

export default function InventoryPage() {
    const { leaderId } = useDeal();
    const [myInventory, setMyInventory] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/inventory');
            const data = await response.json();

            if (data && !data.error) {
                if (data && data.length > 0) {
                    const items = data.filter((item: any) => item.leader_id === leaderId);

                    if (items.length > 0) {
                        const first = items[0];
                        const inventoryItems = items.map((item: any, idx: number) => ({
                            category: item.product_name,
                            left: item.remaining_quantity ?? 0,
                            label: "Custom Asset",
                            icon: idx % 3 === 0 ? Package : idx % 3 === 1 ? Box : Cpu,
                            color: idx % 3 === 0 ? "text-blue-400" : idx % 3 === 1 ? "text-accent-pink" : "text-amber-400",
                            bg: idx % 3 === 0 ? "bg-blue-500/10" : idx % 3 === 1 ? "bg-accent-pink/10" : "bg-amber-500/10"
                        }));

                        const total = items.reduce((acc: number, curr: any) => acc + (curr.remaining_quantity ?? 0), 0);

                        setMyInventory({
                            id: first.leader_id.slice(0, 8),
                            leader_id: first.leader_id,
                            name: first.team_name,
                            inventory: inventoryItems,
                            totalRemaining: total,
                            lastUpdated: "Real-time"
                        });
                    }
                }
            }
        } catch (err) {
            console.error("Failed to fetch inventory:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (leaderId) {
            fetchInventory();
        }
    }, [leaderId]);

    return (
        <div className="p-4 md:p-8">
            <Navbar />

            <main className="max-w-7xl mx-auto">
                <header className="mb-12 mt-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-[2px] bg-accent-pink shadow-[0_0_10px_rgba(255,0,127,0.5)]" />
                            <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-pink/90">Personal Manifest</span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-tight text-white">Stock Control</h1>
                        <p className="text-slate-500 mt-4 font-medium max-w-md italic text-sm md:text-base">
                            Live tracking of your committed assets. Monitor depletion rates and manage your remaining inventory.
                        </p>
                    </motion.div>
                </header>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-10 h-10 border-4 border-accent-pink border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : myInventory ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Main Status Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="col-span-1 lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[32px] md:rounded-[48px] p-6 md:p-10 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-96 h-96 bg-accent-pink/5 blur-[100px] rounded-full pointer-events-none" />

                            <div className="flex flex-col sm:flex-row justify-between items-start mb-12 relative z-10 gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-[#1a1b23] border border-white/10 flex items-center justify-center shrink-0">
                                        <Database className="w-6 h-6 md:w-8 md:h-8 text-slate-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Active Repository</h2>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Node ID: {myInventory.id}</p>
                                    </div>
                                </div>
                                <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 self-start sm:self-auto ${myInventory.totalRemaining > 10 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                                    myInventory.totalRemaining > 0 ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                                        "bg-red-500/10 border-red-500/20 text-red-500"
                                    }`}>
                                    <div className={`w-2 h-2 rounded-full animate-pulse ${myInventory.totalRemaining > 10 ? "bg-emerald-500" :
                                        myInventory.totalRemaining > 0 ? "bg-amber-500" : "bg-red-500"
                                        }`} />
                                    <span className="text-[9px] font-black uppercase tracking-widest">
                                        {myInventory.totalRemaining > 10 ? "Stock Healthy" :
                                            myInventory.totalRemaining > 0 ? "Low Stock Warning" : "Depleted"}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 relative z-10">
                                {myInventory.inventory.map((item: any, idx: number) => (
                                    <div key={idx} className="p-6 rounded-[28px] md:rounded-[32px] bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all group">
                                        <div className="flex justify-between items-start mb-8">
                                            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center ${item.bg} ${item.color}`}>
                                                <item.icon size={20} className="md:w-6 md:h-6" />
                                            </div>
                                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest truncate max-w-[100px]">{item.category}</span>
                                        </div>
                                        <div>
                                            <div className="text-3xl md:text-4xl font-black text-white mb-1 group-hover:scale-105 transition-transform origin-left">
                                                {item.left}
                                            </div>
                                            <span className="text-[10px] md:text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                                                Remaining Units
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Side Panel Info */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="col-span-12 lg:col-span-4 flex flex-col gap-6"
                        >
                            <div className="bg-[#0d0e12] border border-white/10 rounded-[32px] md:rounded-[40px] p-6 md:p-8 flex-1">
                                <h3 className="text-lg font-black text-white uppercase tracking-tight mb-6">Inventory Protocols</h3>
                                <div className="space-y-6">
                                    {[
                                        { id: "01", text: "Inventory is deducted automatically upon approved sales submission. Pending submissions do not reduce stock until verified." },
                                        { id: "02", text: "Overselling refers to selling more than your allocated stock. This may result in penalties or reversed transactions." },
                                        { id: "03", text: "Critical nodes have strict depletion limits. Ensure balanced sales across all asset categories for optimal metrics." }
                                    ].map((protocol) => (
                                        <div key={protocol.id} className="flex items-start gap-4">
                                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0 mt-0.5 border border-white/10">
                                                <span className="text-[10px] font-black text-white">{protocol.id}</span>
                                            </div>
                                            <p className="text-[11px] md:text-xs font-medium text-slate-400 leading-relaxed">
                                                {protocol.text}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-accent-pink/5 border border-accent-pink/20 rounded-[28px] p-5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Info className="text-accent-pink" size={18} />
                                    <span className="text-[10px] font-bold text-accent-pink uppercase tracking-wide">Sync Status</span>
                                </div>
                                <span className="text-[9px] font-black text-white bg-accent-pink px-2.5 py-1 rounded-lg shadow-[0_0_15px_rgba(255,0,127,0.3)]">LIVE</span>
                            </div>
                        </motion.div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-64 border border-dashed border-white/10 rounded-[40px] bg-white/[0.01] p-6 text-center">
                        <Zap className="w-10 h-10 text-slate-600 mb-4" />
                        <h3 className="text-lg font-bold text-slate-500 uppercase tracking-widest">No Inventory Found</h3>
                        <p className="text-slate-600 text-sm mt-2">Initialize your vendor deal to populate this view.</p>
                    </div>
                )}
            </main>
        </div>

    );
}
