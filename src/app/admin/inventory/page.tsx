"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    Package,
    AlertTriangle,
    TrendingUp,
    Database,
    Zap,
    Search,
    Activity,
    RefreshCw,
    Users,
    ArrowUpRight,
    Filter,
    Layers,
    ChevronDown,
    ShieldAlert
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";

export default function InventoryMonitorPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [globalInventory, setGlobalInventory] = useState<any[]>([]);
    const [teamInventory, setTeamInventory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'global' | 'teams'>('global');

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/admin/inventory');
            const data = await response.json();
            if (data && !data.error) {
                setGlobalInventory(data.global || []);
                setTeamInventory(data.teams || []);
            }
        } catch (err) {
            console.error("Failed to fetch inventory:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    // Group team inventory by team
    const groupedTeams = useMemo(() => {
        const groups: Record<string, any> = {};
        teamInventory.forEach(item => {
            if (!groups[item.leader_id]) {
                groups[item.leader_id] = {
                    leader_id: item.leader_id,
                    team_name: item.team_name,
                    products: []
                };
            }
            groups[item.leader_id].products.push({
                name: item.product_name,
                remaining: item.remaining_quantity,
                original: item.original_quantity
            });
        });
        return Object.values(groups);
    }, [teamInventory]);

    // Calculate Global Metrics
    const totalCapacity = globalInventory.reduce((acc, item) => acc + (item.committed || 0), 0);
    const totalSold = globalInventory.reduce((acc, item) => acc + (item.sold || 0), 0);
    const totalPending = globalInventory.reduce((acc, item) => acc + (item.pending || 0), 0);
    const burnRate = totalCapacity > 0 ? Math.round(((totalSold + totalPending) / totalCapacity) * 100) : 0;
    const oversellCount = globalInventory.filter(item => (item.committed - (item.sold + item.pending)) < 0).length;

    const filteredGlobal = globalInventory.filter(item =>
        item.product?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredTeams = groupedTeams.filter((team: any) =>
        team.team_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 md:p-10 min-h-screen pb-20 lg:pb-10">
            <header className="mb-8 md:mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full lg:w-auto"
                >
                    <div className="flex items-center gap-3 mb-3 md:mb-4">
                        <div className="w-8 md:w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Strategic Hub Oversight</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-none text-white">Market <span className="text-accent-red italic">Registry</span></h1>
                    <p className="text-slate-500 mt-2 md:mt-4 font-medium max-w-md italic text-xs md:text-base text-white/40">Depletion metrics, team-wise allocation, and global asset standing.</p>
                </motion.div>

                <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto border-t border-white/5 pt-6 lg:pt-0 lg:border-none">
                    <div className="bg-white/5 border border-white/10 rounded-xl md:rounded-2xl p-1 flex gap-1 w-full sm:w-auto">
                        <button
                            onClick={() => setActiveTab('global')}
                            className={`flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'global' ? 'bg-accent-red text-white shadow-lg shadow-accent-red/20' : 'text-slate-500 hover:text-white'}`}
                        >
                            <Layers size={12} className="md:w-[14px] md:h-[14px]" /> Global
                        </button>
                        <button
                            onClick={() => setActiveTab('teams')}
                            className={`flex-1 sm:flex-none px-4 md:px-6 py-2.5 md:py-3 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'teams' ? 'bg-accent-red text-white shadow-lg shadow-accent-red/20' : 'text-slate-500 hover:text-white'}`}
                        >
                            <Users size={12} className="md:w-[14px] md:h-[14px]" /> Teams
                        </button>
                    </div>

                    <div className="relative flex-1 lg:w-80 w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 md:w-4 md:h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder={activeTab === 'global' ? "Search Asset Node..." : "Locate Strategic Team..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl py-3.5 md:py-4 pl-10 md:pl-12 pr-4 text-[13px] md:text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-accent-red/50 transition-all shadow-xl"
                        />
                    </div>
                    <button
                        onClick={fetchInventory}
                        className={`p-3.5 md:p-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 transition-all active:scale-95 shrink-0 ${loading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={16} className="md:w-[18px] md:h-[18px]" />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass p-6 md:p-8 rounded-[28px] md:rounded-[40px] border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all"
                >
                    <div className="absolute -top-4 -right-4 w-24 md:w-32 h-24 md:h-32 bg-blue-500/5 blur-3xl rounded-full" />
                    <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Total System Capacity</p>
                    <h3 className="text-2xl md:text-4xl font-black text-white italic tracking-tighter">{totalCapacity.toLocaleString()} <span className="text-[10px] md:text-sm font-normal text-slate-700 not-italic uppercase">Units</span></h3>
                    <div className="mt-4 flex items-center gap-2 text-[9px] md:text-[10px] font-black text-blue-500 uppercase">
                        <Database size={12} /> Global Ledger Consistent
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass p-6 md:p-8 rounded-[28px] md:rounded-[40px] border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all shadow-[0_20px_50px_rgba(255,65,65,0.05)]"
                >
                    <div className={`absolute -top-4 -right-4 w-24 md:w-32 h-24 md:h-32 ${oversellCount > 0 ? "bg-red-500/10 blur-3xl animate-pulse" : "bg-emerald-500/5 blur-3xl"} rounded-full`} />
                    <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Deficit Thresholds</p>
                    <h3 className={`text-2xl md:text-4xl font-black italic tracking-tighter ${oversellCount > 0 ? "text-accent-red" : "text-emerald-500"}`}>
                        {oversellCount.toString().padStart(2, '0')} <span className="text-[10px] md:text-sm font-normal text-slate-700 not-italic uppercase">Collisions</span>
                    </h3>
                    <div className={`mt-4 flex items-center gap-2 text-[9px] md:text-[10px] font-black uppercase ${oversellCount > 0 ? "text-accent-red animate-pulse" : "text-emerald-500"}`}>
                        <AlertTriangle size={12} /> {oversellCount > 0 ? "Oversell Risk: CRITICAL" : "Supply Lines: NOMINAL"}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass p-6 md:p-8 rounded-[28px] md:rounded-[40px] border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all"
                >
                    <div className="absolute -top-4 -right-4 w-24 md:w-32 h-24 md:h-32 bg-amber-500/5 blur-3xl rounded-full" />
                    <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Asset Market Velocity</p>
                    <h3 className="text-2xl md:text-4xl font-black text-white italic tracking-tighter">{burnRate}% <span className="text-[10px] md:text-sm font-normal text-slate-700 not-italic uppercase">Depletion</span></h3>
                    <div className="mt-4 flex items-center gap-2 text-[9px] md:text-[10px] font-black text-amber-500 uppercase">
                        <Activity size={12} /> {burnRate > 75 ? "High Liquid Velocity" : "Controlled Movement"}
                    </div>
                </motion.div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'global' ? (
                    <motion.div
                        key="global"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="glass rounded-[28px] md:rounded-[40px] border border-white/5 overflow-hidden shadow-2xl bg-[#0a0b0f]/60 backdrop-blur-xl"
                    >
                        <div className="overflow-x-auto custom-scrollbar">
                            <table className="w-full text-left min-w-[800px] md:min-w-0">
                                <thead>
                                    <tr className="bg-white/[0.02] border-b border-white/5">
                                        <th className="py-5 md:py-6 px-6 md:px-10 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-600">Product Node</th>
                                        <th className="py-5 md:py-6 px-4 md:px-8 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-600">Global Allocation</th>
                                        <th className="py-5 md:py-6 px-4 md:px-8 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-600">Verified Burn</th>
                                        <th className="py-5 md:py-6 px-4 md:px-8 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-600">System Standing</th>
                                        <th className="py-5 md:py-6 px-6 md:px-10 text-right text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-600">Remaining Delta</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredGlobal.map((item, idx) => {
                                        const totalSold = (item.sold || 0) + (item.pending || 0);
                                        const remaining = (item.committed || 0) - totalSold;
                                        const isOversold = remaining < 0;

                                        return (
                                            <tr key={item.product || idx} className={`group transition-all duration-300 ${isOversold ? "bg-red-500/[0.03]" : "hover:bg-white/[0.01]"}`}>
                                                <td className="py-6 md:py-8 px-6 md:px-10">
                                                    <div className="flex items-center gap-3 md:gap-5">
                                                        <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center transition-all border ${isOversold ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-white/5 border-white/5 text-slate-500 group-hover:text-white"}`}>
                                                            <Package size={20} className="md:w-6 md:h-6" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm md:text-base font-black text-white tracking-tight truncate max-w-[150px] md:max-w-none">{item.product}</p>
                                                            <span className="text-[8px] md:text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] block truncate">{item.category}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-6 md:py-8 px-4 md:px-8">
                                                    <span className="text-[13px] md:text-sm font-black text-white">{item.committed.toLocaleString()} <span className="text-[8px] md:text-[10px] font-normal text-slate-500 uppercase">Units</span></span>
                                                </td>
                                                <td className="py-6 md:py-8 px-4 md:px-8">
                                                    <div className="flex flex-col gap-1 w-20 md:w-24">
                                                        <span className="text-[13px] md:text-sm font-black text-white">{totalSold.toLocaleString()} <span className="text-[8px] md:text-[10px] font-normal text-slate-500 uppercase">Units</span></span>
                                                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${isOversold ? 'bg-red-500' : 'bg-accent-red'}`}
                                                                style={{ width: `${Math.min((totalSold / item.committed) * 100, 100)}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-[8px] md:text-[9px] font-bold text-slate-600 uppercase tracking-tighter italic">V: {item.sold} • P: {item.pending}</span>
                                                    </div>
                                                </td>
                                                <td className="py-6 md:py-8 px-4 md:px-8">
                                                    <div className={`inline-flex items-center gap-1.5 px-3 md:px-4 py-1.5 rounded-full border text-[8px] md:text-[9px] font-black uppercase tracking-widest shrink-0 ${isOversold
                                                        ? "bg-red-500/10 border-red-500/30 text-red-500 animate-pulse font-black"
                                                        : remaining < 10
                                                            ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                                            : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                                        }`}>
                                                        <Zap size={10} />
                                                        <span className="truncate">{isOversold ? "DEFICIT ALERT" : remaining < 10 ? "CRITICAL LOW" : "NOMINAL"}</span>
                                                    </div>
                                                </td>
                                                <td className="py-6 md:py-8 px-6 md:px-10 text-right">
                                                    <span className={`text-xl md:text-3xl font-black italic tracking-tighter ${isOversold ? "text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]" : "text-white"}`}>
                                                        {remaining}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="teams"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
                    >
                        {filteredTeams.map((team: any, idx) => {
                            const hasCollision = team.products.some((p: any) => p.remaining < 0);

                            return (
                                <motion.div
                                    key={team.leader_id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className={`glass p-6 md:p-8 rounded-[28px] md:rounded-[40px] border relative overflow-hidden group transition-all duration-500 bg-[#0a0b0f]/60 backdrop-blur-xl ${hasCollision ? 'border-red-500/30 shadow-[0_20px_40px_rgba(239,68,68,0.1)]' : 'border-white/5 hover:border-accent-red/30'}`}
                                >
                                    <div className="flex justify-between items-start mb-6 md:mb-8">
                                        <div className="flex items-center gap-3 md:gap-4">
                                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl border border-white/10 bg-white/5 overflow-hidden group-hover:scale-110 transition-transform flex-shrink-0">
                                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${team.team_name}`} alt={team.team_name} />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="text-sm md:text-base font-black text-white tracking-tight uppercase truncate max-w-[120px] md:max-w-[150px]">{team.team_name}</h4>
                                                <span className="text-[8px] md:text-[9px] font-bold text-slate-600 uppercase tracking-widest truncate block">Node: {team.leader_id.slice(0, 8)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 md:space-y-4 max-h-[200px] md:max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                                        {team.products.map((prod: any, i: number) => (
                                            <div key={i} className="flex justify-between items-center py-2 md:py-3 border-b border-white/5 last:border-0">
                                                <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest truncate max-w-[100px] md:max-w-[120px]">{prod.name}</span>
                                                <span className={`text-[15px] md:text-xl font-black italic tracking-tighter ${prod.remaining < 0 ? 'text-red-500' : 'text-white'}`}>
                                                    {prod.remaining}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-6 md:mt-8 flex items-center justify-between gap-2 overflow-hidden">
                                        {hasCollision ? (
                                            <div className="flex items-center gap-1.5 text-accent-red px-2.5 md:px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-[8px] md:text-[9px] font-black uppercase tracking-tighter animate-pulse shrink-0">
                                                <ShieldAlert size={10} /> Collided
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1.5 text-emerald-500 px-2.5 md:px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[8px] md:text-[9px] font-black uppercase tracking-tighter shrink-0">
                                                <Zap size={10} /> Stable
                                            </div>
                                        )}
                                        <span className="text-[8px] md:text-[9px] font-bold text-slate-600 uppercase truncate">Strategic Surplus Mapping</span>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 md:mt-12 p-6 md:p-10 rounded-[28px] md:rounded-[48px] border border-red-500/20 bg-gradient-to-r from-red-500/[0.03] to-transparent flex flex-col sm:flex-row items-center gap-4 md:gap-8 shadow-2xl overflow-hidden relative"
            >
                <div className="absolute inset-0 bg-red-500/[0.02] pointer-events-none" />
                <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-[32px] bg-red-500/10 flex items-center justify-center text-red-500 shadow-xl border border-red-500/20 shrink-0">
                    <ShieldAlert size={28} className="md:w-10 md:h-10" />
                </div>
                <div className="text-center sm:text-left relative z-10">
                    <div className="flex flex-col sm:flex-row items-center gap-2 md:gap-3 mb-1 md:mb-2">
                        <h4 className="text-sm md:text-xl font-black text-white uppercase tracking-widest italic">Protocol Alpha: Inventory Hard-Caps</h4>
                        <div className="px-2 py-0.5 bg-red-500 text-white text-[7px] md:text-[9px] font-black uppercase tracking-[0.2em] rounded-md animate-pulse">Critical Shield</div>
                    </div>
                    <p className="text-[10px] md:text-[11px] font-bold text-slate-600 max-w-2xl leading-relaxed uppercase tracking-tighter">
                        Oversell detection is active. Teams identified with "Collided" status have exceeded their allocated node capacity. System-wide blocks are pending audit verification.
                    </p>
                </div>
            </motion.div>

            <div className="fixed bottom-0 right-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-accent-red/5 blur-[100px] md:blur-[150px] rounded-full pointer-events-none -z-10" />
        </div>
    );
}
