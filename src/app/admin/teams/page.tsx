"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    Users,
    Mail,
    ShieldCheck,
    ShieldAlert,
    Ban,
    UserCheck,
    Search,
    AlertTriangle,
    RefreshCw,
    Settings,
    Activity,
    TrendingUp,
    Package,
    CreditCard,
    ChevronRight,
    X,
    Save,
    PieChart,
    ArrowUpRight,
    Lock,
    PlusCircle,
    Trash2
} from "lucide-react";
import { useState, useEffect } from "react";

export default function TeamsManagementPage() {
    const [teams, setTeams] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [selectedTeam, setSelectedTeam] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Edit State
    const [editProducts, setEditProducts] = useState<any[]>([]);

    const fetchTeams = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/admin/teams');
            const data = await response.json();
            if (data && !data.error) {
                setTeams(data);
            }
        } catch (err) {
            console.error("Failed to fetch teams:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    const toggleBlock = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === "verified" ? "blocked" : "verified";
        try {
            const response = await fetch('/api/admin/teams', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            });
            const data = await response.json();
            if (data && !data.error) {
                setTeams(teams.map(t => t.id === id ? { ...t, status: newStatus } : t));
                if (selectedTeam?.id === id) setSelectedTeam({ ...selectedTeam, status: newStatus });
            }
        } catch (err) {
            console.error("Failed to update team status:", err);
        }
    };

    const handleEditDeal = (team: any) => {
        const deal = team.deal || {};
        const products = deal.products || [];
        setEditProducts(products.length > 0 ? products.map((p: any) => ({
            name: p.product_name,
            qty: p.quantity,
            cost: p.cost
        })) : [{ name: "", qty: 0, cost: 0 }]);
        setIsEditing(true);
    };

    const addProduct = () => {
        setEditProducts([...editProducts, { name: "", qty: 0, cost: 0 }]);
    };

    const removeProduct = (idx: number) => {
        setEditProducts(editProducts.filter((_, i) => i !== idx));
    };

    const updateProduct = (idx: number, field: string, val: any) => {
        const newProds = [...editProducts];
        newProds[idx][field] = val;
        setEditProducts(newProds);
    };

    const saveDeal = async () => {
        if (!selectedTeam) return;
        setSaving(true);
        try {
            const response = await fetch('/api/admin/deals/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    leader_id: selectedTeam.id,
                    products: editProducts
                })
            });
            const data = await response.json();
            if (data.success) {
                fetchTeams(); // Refresh all
                setSelectedTeam({ ...selectedTeam, deal: data.deal });
                setIsEditing(false);
            }
        } catch (err) {
            console.error("Save deal error:", err);
        } finally {
            setSaving(false);
        }
    };

    const filteredTeams = teams.filter(t =>
        t.team_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 md:p-10 min-h-screen relative pb-20 lg:pb-10">
            <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full md:w-auto"
                >
                    <div className="flex items-center gap-3 mb-3 md:mb-4">
                        <div className="w-8 md:w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Strategic Node Registry</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-none text-white">Authority <span className="text-accent-red italic">Control</span></h1>
                    <p className="text-slate-500 mt-2 md:mt-4 font-medium max-w-md italic text-xs md:text-base leading-relaxed">Manage participant resources, inventory allocation, and administrative standing.</p>
                </motion.div>

                <div className="flex items-center gap-4 w-full md:w-auto border-t border-white/5 pt-6 md:pt-0 md:border-none">
                    <div className="relative flex-1 md:w-80 w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Locate team or directive leader..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl py-3.5 md:py-4 pl-12 pr-4 text-xs md:text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-accent-red/50 transition-all shadow-xl"
                        />
                    </div>
                    <button
                        onClick={fetchTeams}
                        className={`p-3.5 md:p-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 transition-all active:scale-95 shrink-0 ${loading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={16} className="md:w-[18px] md:h-[18px]" />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-12 gap-6 md:gap-8 lg:gap-10">
                {/* Main List */}
                <div className={`${selectedTeam ? 'col-span-12 lg:col-span-7' : 'col-span-12'} transition-all duration-500 overflow-x-auto custom-scrollbar`}>
                    <div className="glass rounded-[28px] md:rounded-[48px] border border-white/5 overflow-hidden shadow-2xl bg-[#0a0b0f]/40 backdrop-blur-xl min-w-[700px] md:min-w-0">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-white/[0.02] border-b border-white/5">
                                    <th className="py-5 md:py-6 px-6 md:px-8 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">ID / Authority Name</th>
                                    <th className="py-5 md:py-6 px-4 md:px-8 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Inventory Standing</th>
                                    <th className="py-5 md:py-6 px-4 md:px-8 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Performance</th>
                                    {!selectedTeam && <th className="py-5 md:py-6 px-4 md:px-8 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Status</th>}
                                    <th className="py-5 md:py-6 px-6 md:px-8 text-right text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {loading && teams.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-24 md:py-32 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-accent-red border-t-transparent rounded-full animate-spin" />
                                                <span className="text-slate-500 font-black uppercase tracking-widest text-[9px] md:text-[10px]">Accessing registry database...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredTeams.map((team, idx) => (
                                    <motion.tr
                                        key={team.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        onClick={() => setSelectedTeam(team)}
                                        className={`group cursor-pointer transition-all duration-300 ${selectedTeam?.id === team.id ? 'bg-accent-red/10 border-l-4 border-l-accent-red' : 'hover:bg-white/[0.02]'}`}
                                    >
                                        <td className="py-5 md:py-6 px-6 md:px-8">
                                            <div className="flex items-center gap-4 md:gap-5 min-w-0">
                                                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl border border-white/10 overflow-hidden bg-white/5 shrink-0 group-hover:scale-110 transition-transform">
                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${team.team_name}`} alt={team.team_name} />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="text-sm font-black text-white uppercase truncate">{team.team_name}</h4>
                                                    <span className="text-[8px] md:text-[9px] font-bold text-slate-600 uppercase tracking-widest block truncate">{team.id.slice(0, 8)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-5 md:py-6 px-4 md:px-8">
                                            <div className="flex flex-wrap gap-2 max-w-[150px] md:max-w-[200px]">
                                                {team.inventory?.length > 0 ? team.inventory.slice(0, 3).map((item: any, i: number) => (
                                                    <div key={i} className="flex flex-col min-w-[40px]">
                                                        <span className="text-[7px] font-black text-slate-500 uppercase tracking-tighter truncate max-w-[40px]">{item.product_name}</span>
                                                        <span className={`text-[10px] font-black tabular-nums ${item.remaining_quantity < 0 ? 'text-red-500' : 'text-white'}`}>{item.remaining_quantity}</span>
                                                    </div>
                                                )) : <span className="text-[9px] font-bold text-slate-700 uppercase italic">No Data</span>}
                                                {team.inventory?.length > 3 && <span className="text-[7px] md:text-[8px] font-black text-slate-600 self-end">+{team.inventory.length - 3}</span>}
                                            </div>
                                        </td>
                                        <td className="py-5 md:py-6 px-4 md:px-8">
                                            <div className="flex items-center gap-2 min-w-[120px]">
                                                <span className="text-xs font-black text-emerald-500 tabular-nums">₹{team.performance.profit.toLocaleString()}</span>
                                                <div className="w-6 md:w-8 h-[1px] bg-white/10" />
                                                <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Profit</span>
                                            </div>
                                        </td>
                                        {!selectedTeam && (
                                            <td className="py-5 md:py-6 px-4 md:px-8">
                                                <div className={`inline-flex items-center gap-1.5 px-2.5 md:px-3 py-1 rounded-full border text-[8px] md:text-[9px] font-black uppercase tracking-tighter shrink-0 ${team.status === "verified"
                                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                                    : "bg-red-500/10 border-red-500/20 text-red-500"
                                                    }`}>
                                                    {team.status === "verified" ? <ShieldCheck size={10} /> : <ShieldAlert size={10} />}
                                                    <span className="truncate">{team.status}</span>
                                                </div>
                                            </td>
                                        )}
                                        <td className="py-5 md:py-6 px-6 md:px-8 text-right">
                                            <div className="p-2 rounded-xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center">
                                                <ChevronRight size={14} className="text-slate-500" />
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Inspection & Management Side Panel */}
                <AnimatePresence mode="wait">
                    {selectedTeam && (
                        <motion.div
                            key="inspector"
                            initial={{ opacity: 0, x: 50, y: 20 }}
                            animate={{ opacity: 1, x: 0, y: 0 }}
                            exit={{ opacity: 0, x: 50, y: 20 }}
                            className="col-span-12 lg:col-span-5 space-y-6 md:space-y-8"
                        >
                            {/* Panel Header */}
                            <div className="glass p-6 md:p-8 rounded-[28px] md:rounded-[40px] border border-white/10 relative overflow-hidden bg-[#0a0b0f]/80 backdrop-blur-xl">
                                <button
                                    onClick={() => { setSelectedTeam(null); setIsEditing(false); }}
                                    className="absolute top-4 right-4 md:top-6 md:right-6 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-all active:scale-90"
                                >
                                    <X size={18} className="md:w-5 md:h-5" />
                                </button>

                                <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-6 mb-6 md:mb-8 text-center sm:text-left">
                                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl border border-white/10 overflow-hidden bg-white/5 shrink-0 shadow-2xl">
                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedTeam.team_name}`} alt={selectedTeam.team_name} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                                            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight uppercase truncate max-w-[150px] md:max-w-none">{selectedTeam.team_name}</h2>
                                            {selectedTeam.status === 'verified' && <ShieldCheck size={16} className="text-emerald-500 shrink-0 md:w-[18px] md:h-[18px]" />}
                                        </div>
                                        <p className="text-[10px] md:text-xs font-bold text-slate-500 flex items-center justify-center sm:justify-start gap-2 uppercase tracking-widest truncate">
                                            <Mail size={10} className="text-accent-red md:w-[12px] md:h-[12px]" /> {selectedTeam.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="p-4 md:p-5 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5">
                                        <span className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1 md:mb-2">Authority Standing</span>
                                        <div className="flex items-center justify-between">
                                            <span className={`text-[10px] md:text-xs font-black uppercase ${selectedTeam.status === 'verified' ? 'text-emerald-500' : 'text-red-500'}`}>
                                                {selectedTeam.status}
                                            </span>
                                            <button
                                                onClick={() => toggleBlock(selectedTeam.id, selectedTeam.status)}
                                                className={`p-2 rounded-lg transition-all active:scale-90 ${selectedTeam.status === 'verified' ? 'text-red-500 hover:bg-red-500/10' : 'text-emerald-500 hover:bg-emerald-500/10'}`}
                                            >
                                                {selectedTeam.status === 'verified' ? <Ban size={14} className="md:w-4 md:h-4" /> : <UserCheck size={14} className="md:w-4 md:h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-4 md:p-5 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5">
                                        <span className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1 md:mb-2">Deal Publication</span>
                                        <div className="flex items-center gap-2">
                                            {selectedTeam.deal?.published ? (
                                                <div className="flex items-center gap-2 text-emerald-500">
                                                    <ShieldCheck size={14} className="md:w-4 md:h-4" />
                                                    <span className="text-[10px] md:text-xs font-black uppercase">Live & Public</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-amber-500">
                                                    <Lock size={14} className="md:w-4 md:h-4" />
                                                    <span className="text-[10px] md:text-xs font-black uppercase">Draft State</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Performance Overview */}
                            <div className="glass p-6 md:p-8 rounded-[28px] md:rounded-[40px] border border-white/10 bg-gradient-to-br from-white/[0.03] to-transparent shadow-2xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <Activity size={16} className="text-accent-red md:w-[18px] md:h-[18px]" />
                                    <h3 className="text-[11px] md:text-sm font-black text-white uppercase tracking-widest">Performance Metrics</h3>
                                </div>
                                <div className="space-y-4 md:space-y-6">
                                    <div className="flex justify-between items-end border-b border-white/5 pb-3 md:pb-4">
                                        <div className="space-y-1">
                                            <span className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest">Total Approved Revenue</span>
                                            <h4 className="text-lg md:text-xl font-black text-white tabular-nums">₹{selectedTeam.performance.total_approved_revenue.toLocaleString()}</h4>
                                        </div>
                                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                            <TrendingUp size={14} className="md:w-[18px] md:h-[18px]" />
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end border-b border-white/5 pb-3 md:pb-4">
                                        <div className="space-y-1">
                                            <span className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest">Committed Procurement Cost</span>
                                            <h4 className="text-lg md:text-xl font-black text-white text-slate-400 tabular-nums">₹{selectedTeam.performance.committed_cost.toLocaleString()}</h4>
                                        </div>
                                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
                                            <CreditCard size={14} className="md:w-[18px] md:h-[18px]" />
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end pt-2">
                                        <div className="space-y-1">
                                            <span className="text-[8px] md:text-[9px] font-black text-accent-red uppercase tracking-widest">Global Net Profit</span>
                                            <h4 className="text-2xl md:text-3xl font-black text-white tabular-nums">₹{selectedTeam.performance.profit.toLocaleString()}</h4>
                                        </div>
                                        <div className="px-3 md:px-4 py-1.5 md:py-2 rounded-xl md:rounded-2xl bg-accent-red/10 text-accent-red text-[9px] md:text-[10px] font-black uppercase tracking-tighter shrink-0">
                                            SECURED
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Resource Allocation Control */}
                            <div className="glass p-6 md:p-8 rounded-[28px] md:rounded-[40px] border border-white/10 shadow-2xl">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8">
                                    <div className="flex items-center gap-3">
                                        <Package size={16} className="text-accent-red md:w-[18px] md:h-[18px]" />
                                        <h3 className="text-[11px] md:text-sm font-black text-white uppercase tracking-widest">Resource Allocation</h3>
                                    </div>
                                    {!isEditing ? (
                                        <button
                                            onClick={() => handleEditDeal(selectedTeam)}
                                            className="w-full sm:w-auto px-4 py-2.5 md:py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all border border-white/5 active:scale-95"
                                        >
                                            Adjust Inventory
                                        </button>
                                    ) : (
                                        <div className="flex gap-2 w-full sm:w-auto">
                                            <button
                                                onClick={() => setIsEditing(false)}
                                                className="flex-1 sm:flex-none p-2.5 md:p-2 rounded-xl bg-white/5 text-slate-500 hover:text-white transition-all active:scale-95"
                                            >
                                                <X size={16} className="mx-auto" />
                                            </button>
                                            <button
                                                disabled={saving}
                                                onClick={saveDeal}
                                                className="flex-[3] sm:flex-none px-4 py-2.5 md:py-2 rounded-xl bg-accent-red text-white text-[9px] md:text-[10px] font-black uppercase tracking-widest shadow-lg shadow-accent-red/20 disabled:opacity-50 active:scale-95"
                                            >
                                                {saving ? "Saving..." : "Save Config"}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className={`space-y-4 ${isEditing ? 'max-h-[300px] md:max-h-[400px] overflow-y-auto pr-2 custom-scrollbar' : ''}`}>
                                    {(isEditing ? editProducts : (selectedTeam.deal?.products || [])).map((prod: any, idx: number) => (
                                        <div key={idx} className="p-4 md:p-5 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5 group hover:border-white/10 transition-all relative">
                                            {isEditing && (
                                                <button
                                                    onClick={() => removeProduct(idx)}
                                                    className="absolute top-4 right-4 text-slate-700 hover:text-red-500 transition-colors p-1"
                                                >
                                                    <Trash2 size={12} className="md:w-3.5 md:h-3.5" />
                                                </button>
                                            )}
                                            <div className="flex justify-between items-center mb-3 md:mb-4">
                                                {isEditing ? (
                                                    <input
                                                        type="text"
                                                        placeholder="Product Name"
                                                        value={prod.name}
                                                        onChange={(e) => updateProduct(idx, 'name', e.target.value)}
                                                        className="bg-transparent border-none p-0 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-accent-red focus:ring-0 placeholder:text-slate-700 w-full"
                                                    />
                                                ) : (
                                                    <span className={`text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-accent-red truncate max-w-[150px]`}>{prod.product_name}</span>
                                                )}
                                                {!isEditing && <span className="text-[8px] md:text-[9px] font-bold text-slate-700 uppercase shrink-0">Product Node</span>}
                                            </div>
                                            <div className="flex gap-4 md:gap-6 items-end">
                                                <div className="flex-1 space-y-1">
                                                    <span className="text-[7px] md:text-[8px] font-black text-slate-600 uppercase tracking-widest">Quantity</span>
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            value={prod.qty}
                                                            onChange={(e) => updateProduct(idx, 'qty', parseInt(e.target.value) || 0)}
                                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs md:text-sm font-bold text-white focus:outline-none focus:ring-1 focus:ring-accent-red tabular-nums"
                                                        />
                                                    ) : (
                                                        <p className="text-lg md:text-xl font-black text-white tabular-nums">{prod.quantity || 0}</p>
                                                    )}
                                                </div>
                                                <div className="flex-1 space-y-1">
                                                    <span className="text-[7px] md:text-[8px] font-black text-slate-600 uppercase tracking-widest">Base Cost per Unit</span>
                                                    {isEditing ? (
                                                        <div className="relative">
                                                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] md:text-xs font-bold text-slate-600">₹</span>
                                                            <input
                                                                type="number"
                                                                value={prod.cost}
                                                                onChange={(e) => updateProduct(idx, 'cost', parseInt(e.target.value) || 0)}
                                                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-6 pr-3 py-2 text-xs md:text-sm font-bold text-white focus:outline-none focus:ring-1 focus:ring-accent-red tabular-nums"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <p className="text-lg md:text-xl font-black text-slate-500 tabular-nums">₹{prod.cost?.toLocaleString() || 0}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {isEditing && (
                                    <button
                                        onClick={addProduct}
                                        className="w-full py-4 mt-4 rounded-2xl md:rounded-3xl border-2 border-dashed border-white/5 text-slate-600 hover:border-white/10 hover:text-slate-400 transition-all flex items-center justify-center gap-2 text-[9px] md:text-[10px] font-black uppercase tracking-widest active:scale-[0.98]"
                                    >
                                        <PlusCircle size={14} /> Add Resource Node
                                    </button>
                                )}

                                <div className="mt-6 md:mt-8 p-4 md:p-6 rounded-2xl md:rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-white/5 flex items-center justify-center text-slate-500 shrink-0">
                                            <PieChart size={16} className="md:w-[18px] md:h-[18px]" />
                                        </div>
                                        <div className="min-w-0">
                                            <span className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest block truncate">Operational Liability</span>
                                            <p className="text-xs md:text-sm font-black text-white uppercase italic truncate">Managed Allocation</p>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <span className="text-[9px] md:text-[10px] font-black text-slate-500 block mb-0.5 md:mb-1 uppercase tracking-tighter">Total Committed</span>
                                        <p className="text-lg md:text-xl font-black text-white tabular-nums">
                                            <span className="text-[10px] md:text-xs font-bold text-accent-red italic mr-0.5">₹</span>
                                            {selectedTeam.performance.committed_cost.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Global Warning Advisory */}
            {!selectedTeam && (
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 md:mt-12 p-6 md:p-10 rounded-[28px] md:rounded-[48px] border border-red-500/20 bg-gradient-to-r from-red-500/[0.03] to-transparent flex flex-col sm:flex-row items-center gap-6 md:gap-8 shadow-2xl relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-red-500/[0.01] pointer-events-none" />
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-[32px] bg-red-500/10 flex items-center justify-center text-red-500 shadow-xl border border-red-500/20 shrink-0">
                        <ShieldAlert size={32} className="md:w-10 md:h-10" />
                    </div>
                    <div className="text-center sm:text-left relative z-10">
                        <div className="flex flex-col sm:flex-row items-center gap-2 md:gap-3 mb-2 md:mb-3">
                            <h4 className="text-lg md:text-xl font-black text-white uppercase tracking-tighter italic">Command Override Authority</h4>
                            <div className="px-2.5 py-0.5 bg-red-500 text-white text-[8px] md:text-[9px] font-black uppercase tracking-widest rounded-full animate-pulse">Level 4 Clearance</div>
                        </div>
                        <p className="text-[10px] md:text-xs font-bold text-slate-500 max-w-2xl leading-relaxed italic uppercase tracking-tighter">
                            Administrative actions here are immediate and impactful. Blocking a leader or altering inventory configs will propagate across the global ledger instantly. Exercise caution when modifying live manifests.
                        </p>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
