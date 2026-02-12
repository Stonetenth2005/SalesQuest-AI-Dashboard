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
        <div className="p-10 min-h-screen relative">
            <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Strategic Node Registry</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter uppercase leading-none text-white">Authority <span className="text-accent-red italic">Control</span></h1>
                    <p className="text-slate-500 mt-4 font-medium max-w-md italic">Manage participant resources, inventory allocation, and administrative standing.</p>
                </motion.div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Locate team or directive leader..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-accent-red/50 transition-all shadow-xl"
                        />
                    </div>
                    <button
                        onClick={fetchTeams}
                        className={`p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 ${loading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-12 gap-8">
                {/* Main List */}
                <div className={`${selectedTeam ? 'col-span-12 lg:col-span-7' : 'col-span-12'} transition-all duration-500`}>
                    <div className="glass rounded-[48px] border border-white/5 overflow-hidden shadow-2xl bg-[#0a0b0f]/40 backdrop-blur-xl">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-white/[0.02] border-b border-white/5">
                                    <th className="py-6 px-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">ID / Authority Name</th>
                                    <th className="py-6 px-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Inventory Standing</th>
                                    <th className="py-6 px-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Performance</th>
                                    {!selectedTeam && <th className="py-6 px-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Status</th>}
                                    <th className="py-6 px-8 text-right text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {loading && teams.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-32 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="w-12 h-12 border-4 border-accent-red border-t-transparent rounded-full animate-spin" />
                                                <span className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Accessing registry database...</span>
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
                                        <td className="py-6 px-8">
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-2xl border border-white/10 overflow-hidden bg-white/5 shrink-0 group-hover:scale-110 transition-transform">
                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${team.team_name}`} alt={team.team_name} />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="text-sm font-black text-white truncate">{team.team_name}</h4>
                                                    <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{team.id.slice(0, 8)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-6 px-8">
                                            <div className="flex flex-wrap gap-2 max-w-[200px]">
                                                {team.inventory?.length > 0 ? team.inventory.slice(0, 3).map((item: any, i: number) => (
                                                    <div key={i} className="flex flex-col">
                                                        <span className="text-[7px] font-black text-slate-500 uppercase tracking-tighter truncate max-w-[40px]">{item.product_name}</span>
                                                        <span className={`text-[10px] font-black ${item.remaining_quantity < 0 ? 'text-red-500' : 'text-white'}`}>{item.remaining_quantity}</span>
                                                    </div>
                                                )) : <span className="text-[10px] font-bold text-slate-700 uppercase italic">No Data</span>}
                                                {team.inventory?.length > 3 && <span className="text-[8px] font-black text-slate-600 self-end">+{team.inventory.length - 3}</span>}
                                            </div>
                                        </td>
                                        <td className="py-6 px-8">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-black text-emerald-500">₹{team.performance.profit.toLocaleString()}</span>
                                                <div className="w-8 h-px bg-white/10" />
                                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Net Profit</span>
                                            </div>
                                        </td>
                                        {!selectedTeam && (
                                            <td className="py-6 px-8">
                                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-tighter ${team.status === "verified"
                                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                                    : "bg-red-500/10 border-red-500/20 text-red-500"
                                                    }`}>
                                                    {team.status === "verified" ? <ShieldCheck size={10} /> : <ShieldAlert size={10} />}
                                                    {team.status}
                                                </div>
                                            </td>
                                        )}
                                        <td className="py-6 px-8 text-right">
                                            <div className="p-2 rounded-xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <ChevronRight size={16} className="text-slate-500" />
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Inspection & Management Side Panel */}
                <AnimatePresence>
                    {selectedTeam && (
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 50 }}
                            className="col-span-12 lg:col-span-5 space-y-8"
                        >
                            {/* Panel Header */}
                            <div className="glass p-8 rounded-[40px] border border-white/10 relative overflow-hidden">
                                <button
                                    onClick={() => { setSelectedTeam(null); setIsEditing(false); }}
                                    className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-all"
                                >
                                    <X size={20} />
                                </button>

                                <div className="flex items-center gap-6 mb-8">
                                    <div className="w-20 h-20 rounded-3xl border border-white/10 overflow-hidden bg-white/5 shrink-0">
                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedTeam.team_name}`} alt={selectedTeam.team_name} />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h2 className="text-2xl font-black text-white tracking-tight uppercase truncate">{selectedTeam.team_name}</h2>
                                            {selectedTeam.status === 'verified' && <ShieldCheck size={18} className="text-emerald-500 shrink-0" />}
                                        </div>
                                        <p className="text-xs font-bold text-slate-500 flex items-center gap-2 uppercase tracking-widest">
                                            <Mail size={12} className="text-accent-red" /> {selectedTeam.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-5 rounded-3xl bg-white/5 border border-white/5">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Authority Standing</span>
                                        <div className="flex items-center justify-between">
                                            <span className={`text-xs font-black uppercase ${selectedTeam.status === 'verified' ? 'text-emerald-500' : 'text-red-500'}`}>
                                                {selectedTeam.status}
                                            </span>
                                            <button
                                                onClick={() => toggleBlock(selectedTeam.id, selectedTeam.status)}
                                                className={`p-2 rounded-lg ${selectedTeam.status === 'verified' ? 'text-red-500 hover:bg-red-500/10' : 'text-emerald-500 hover:bg-emerald-500/10'}`}
                                            >
                                                {selectedTeam.status === 'verified' ? <Ban size={16} /> : <UserCheck size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-5 rounded-3xl bg-white/5 border border-white/5">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Deal Publication</span>
                                        <div className="flex items-center gap-2">
                                            {selectedTeam.deal?.published ? (
                                                <div className="flex items-center gap-2 text-emerald-500">
                                                    <ShieldCheck size={16} />
                                                    <span className="text-xs font-black uppercase">Live & Public</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-amber-500">
                                                    <Lock size={16} />
                                                    <span className="text-xs font-black uppercase">Draft State</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Performance Overview */}
                            <div className="glass p-8 rounded-[40px] border border-white/10 bg-gradient-to-br from-white/[0.03] to-transparent">
                                <div className="flex items-center gap-3 mb-6">
                                    <Activity size={18} className="text-accent-red" />
                                    <h3 className="text-sm font-black text-white uppercase tracking-widest">Performance Metrics</h3>
                                </div>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-end border-b border-white/5 pb-4">
                                        <div className="space-y-1">
                                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Total Approved Revenue</span>
                                            <h4 className="text-xl font-black text-white">₹{selectedTeam.performance.total_approved_revenue.toLocaleString()}</h4>
                                        </div>
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                            <TrendingUp size={18} />
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end border-b border-white/5 pb-4">
                                        <div className="space-y-1">
                                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Committed Procurement Cost</span>
                                            <h4 className="text-xl font-black text-white text-slate-400">₹{selectedTeam.performance.committed_cost.toLocaleString()}</h4>
                                        </div>
                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
                                            <CreditCard size={18} />
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div className="space-y-1">
                                            <span className="text-[9px] font-black text-accent-red uppercase tracking-widest">Global Net Profit</span>
                                            <h4 className="text-3xl font-black text-white">₹{selectedTeam.performance.profit.toLocaleString()}</h4>
                                        </div>
                                        <div className="px-4 py-2 rounded-2xl bg-accent-red/10 text-accent-red text-xs font-black uppercase tracking-tighter">
                                            SECURED
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Resource Allocation Control */}
                            <div className="glass p-8 rounded-[40px] border border-white/10">
                                <div className="flex justify-between items-center mb-8">
                                    <div className="flex items-center gap-3">
                                        <Package size={18} className="text-accent-red" />
                                        <h3 className="text-sm font-black text-white uppercase tracking-widest">Resource Allocation</h3>
                                    </div>
                                    {!isEditing ? (
                                        <button
                                            onClick={() => handleEditDeal(selectedTeam)}
                                            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all border border-white/5"
                                        >
                                            Adjust Inventory
                                        </button>
                                    ) : (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setIsEditing(false)}
                                                className="p-2 rounded-xl bg-white/5 text-slate-500 hover:text-white"
                                            >
                                                <X size={16} />
                                            </button>
                                            <button
                                                disabled={saving}
                                                onClick={saveDeal}
                                                className="px-4 py-2 rounded-xl bg-accent-red text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-accent-red/20 disabled:opacity-50"
                                            >
                                                {saving ? "Saving..." : "Save Config"}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className={`space-y-4 ${isEditing ? 'max-h-[400px] overflow-y-auto pr-2 custom-scrollbar' : ''}`}>
                                    {(isEditing ? editProducts : (selectedTeam.deal?.products || [])).map((prod: any, idx: number) => (
                                        <div key={idx} className="p-5 rounded-3xl bg-white/5 border border-white/5 group hover:border-white/10 transition-all relative">
                                            {isEditing && (
                                                <button
                                                    onClick={() => removeProduct(idx)}
                                                    className="absolute top-4 right-4 text-slate-700 hover:text-red-500 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                            <div className="flex justify-between items-center mb-4">
                                                {isEditing ? (
                                                    <input
                                                        type="text"
                                                        placeholder="Product Name"
                                                        value={prod.name}
                                                        onChange={(e) => updateProduct(idx, 'name', e.target.value)}
                                                        className="bg-transparent border-none p-0 text-[10px] font-black uppercase tracking-[0.2em] text-accent-red focus:ring-0 placeholder:text-slate-700"
                                                    />
                                                ) : (
                                                    <span className={`text-[10px] font-black uppercase tracking-[0.2em] text-accent-red`}>{prod.product_name}</span>
                                                )}
                                                {!isEditing && <span className="text-[9px] font-bold text-slate-700 uppercase">Product Node</span>}
                                            </div>
                                            <div className="flex gap-6 items-end">
                                                <div className="flex-1 space-y-1">
                                                    <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Quantity</span>
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            value={prod.qty}
                                                            onChange={(e) => updateProduct(idx, 'qty', parseInt(e.target.value) || 0)}
                                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-bold text-white focus:outline-none focus:ring-1 focus:ring-accent-red"
                                                        />
                                                    ) : (
                                                        <p className="text-xl font-black text-white">{prod.quantity || 0}</p>
                                                    )}
                                                </div>
                                                <div className="flex-1 space-y-1">
                                                    <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Base Cost per Unit</span>
                                                    {isEditing ? (
                                                        <div className="relative">
                                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-600">₹</span>
                                                            <input
                                                                type="number"
                                                                value={prod.cost}
                                                                onChange={(e) => updateProduct(idx, 'cost', parseInt(e.target.value) || 0)}
                                                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2 text-sm font-bold text-white focus:outline-none focus:ring-1 focus:ring-accent-red"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <p className="text-xl font-black text-slate-500">₹{prod.cost?.toLocaleString() || 0}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {isEditing && (
                                        <button
                                            onClick={addProduct}
                                            className="w-full py-4 rounded-3xl border-2 border-dashed border-white/5 text-slate-600 hover:border-white/10 hover:text-slate-400 transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest"
                                        >
                                            <PlusCircle size={14} /> Add Resource Node
                                        </button>
                                    )}
                                </div>

                                <div className="mt-8 p-6 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-500">
                                            <PieChart size={18} />
                                        </div>
                                        <div>
                                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Operational Liability</span>
                                            <p className="text-sm font-black text-white uppercase italic">Managed Allocation</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] font-black text-slate-500 block mb-1 uppercase tracking-tighter">Total Committed</span>
                                        <p className="text-xl font-black text-white">
                                            <span className="text-xs font-bold text-accent-red italic mr-1">₹</span>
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
                    className="mt-12 p-10 rounded-[48px] border border-red-500/20 bg-gradient-to-r from-red-500/[0.03] to-transparent flex items-center justify-between shadow-2xl"
                >
                    <div className="flex items-center gap-8">
                        <div className="w-20 h-20 rounded-[32px] bg-red-500/10 flex items-center justify-center text-red-500 shadow-xl border border-red-500/20">
                            <ShieldAlert size={40} />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h4 className="text-xl font-black text-white uppercase tracking-tighter">Command Override Authority</h4>
                                <div className="px-3 py-1 bg-red-500 text-white text-[9px] font-black uppercase tracking-widest rounded-full animate-pulse">Level 4 Clearance</div>
                            </div>
                            <p className="text-xs font-bold text-slate-500 max-w-2xl leading-relaxed italic">
                                Administrative actions here are immediate and impactful. Blocking a leader or altering inventory configs will propagate across the global ledger instantly. Exercise caution when modifying live manifests.
                            </p>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
