"use client";

import { motion } from "framer-motion";
import { Megaphone, Bell, Send, Trash2, ShieldAlert, CheckCircle, Search, Terminal, Radio } from "lucide-react";
import { useState, useEffect } from "react";

interface Leader {
    id: string;
    team_name: string;
    email: string;
    warning_message: string | null;
    status: string;
}

export default function CommsCenter() {
    const [leaders, setLeaders] = useState<Leader[]>([]);
    const [globalAnnouncement, setGlobalAnnouncement] = useState("");
    const [originalGlobal, setOriginalGlobal] = useState("");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            const res = await fetch("/api/admin/comms");
            const data = await res.json();
            if (!data.error) {
                setLeaders(data.leaders);
                // Clean up stringified JSON if it exists
                const gMsg = typeof data.globalAnnouncement === 'string' && data.globalAnnouncement.startsWith('"')
                    ? JSON.parse(data.globalAnnouncement)
                    : data.globalAnnouncement;
                setGlobalAnnouncement(gMsg || "");
                setOriginalGlobal(gMsg || "");
            }
        } catch (err) {
            console.error("Fetch failed", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const updateGlobal = async () => {
        setUpdating("global");
        try {
            await fetch("/api/admin/comms", {
                method: "POST",
                body: JSON.stringify({ type: "global", message: globalAnnouncement }),
            });
            setOriginalGlobal(globalAnnouncement);
        } finally {
            setUpdating(null);
        }
    };

    const updateLocal = async (id: string, msg: string) => {
        setUpdating(id);
        try {
            await fetch("/api/admin/comms", {
                method: "POST",
                body: JSON.stringify({ type: "local", target_id: id, message: msg }),
            });
            setLeaders(prev => prev.map(l => l.id === id ? { ...l, warning_message: msg } : l));
        } finally {
            setUpdating(null);
        }
    };

    const filteredLeaders = leaders.filter(l =>
        l.team_name.toLowerCase().includes(search.toLowerCase()) ||
        l.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="p-8">
            <header className="mb-12">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-[2px] bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                    <span className="text-[12px] font-black uppercase tracking-[0.4em] text-blue-500/90">HQ Dispatch</span>
                </div>
                <h1 className="text-5xl font-black tracking-tighter uppercase leading-none text-white">Comms <span className="text-blue-500">Center</span></h1>
                <p className="text-slate-500 mt-4 font-medium max-w-md italic">
                    One-way administrative broadcasting. Issue global directives or individual warnings to specific teams.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Global Dispatch */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-blue-500/5 border border-blue-500/20 rounded-[40px] p-8 relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-10">
                            <Megaphone size={80} className="text-blue-500" />
                        </div>

                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                <Radio className="w-5 h-5 text-blue-500 animate-pulse" />
                            </div>
                            <h2 className="text-xl font-black text-white uppercase tracking-tight">Global Broadcast</h2>
                        </div>

                        <textarea
                            value={globalAnnouncement}
                            onChange={(e) => setGlobalAnnouncement(e.target.value)}
                            placeholder="Type a global message for all participants..."
                            className="w-full h-40 bg-[#0a0b0f] border border-white/10 rounded-[24px] p-6 text-sm text-blue-100 placeholder:text-slate-700 focus:border-blue-500/50 outline-none transition-all resize-none"
                        />

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={updateGlobal}
                                disabled={updating === "global" || globalAnnouncement === originalGlobal}
                                className="flex-1 py-4 rounded-2xl bg-blue-500 text-black font-black text-xs uppercase tracking-widest hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                            >
                                {updating === "global" ? "Broadcasting..." : "Dispatch Global"}
                                <Send size={14} />
                            </button>
                            <button
                                onClick={() => { setGlobalAnnouncement(""); updateGlobal(); }}
                                className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-slate-500 hover:text-red-500 transition-all"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    </motion.div>

                    <div className="bg-white/[0.02] border border-white/10 rounded-[32px] p-6">
                        <div className="flex gap-4 items-start">
                            <Terminal size={18} className="text-slate-600 mt-1" />
                            <div>
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Protocol Note</h4>
                                <p className="text-[11px] font-medium text-slate-600 leading-relaxed">
                                    Global messages appear to all users in a blue high-intel popup upon their next state sync. Individual warnings use amber priority.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Team Dispatch List */}
                <div className="col-span-12 lg:col-span-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/[0.02] border border-white/10 rounded-[48px] overflow-hidden"
                    >
                        <div className="p-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Team Handlers</h2>
                            <div className="relative w-full md:w-64">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search handlers..."
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-xs text-white outline-none focus:border-white/20 transition-all"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/[0.02]">
                                    <tr>
                                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Team / Leader</th>
                                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Warning Signal</th>
                                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredLeaders.map((leader) => (
                                        <tr key={leader.id} className="group hover:bg-white/[0.01] transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="font-black text-white uppercase text-sm">{leader.team_name}</div>
                                                <div className="text-[10px] font-bold text-slate-600 mt-1">{leader.email}</div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-md ${leader.status === 'blocked' ? 'bg-red-500/10 text-red-500' :
                                                        leader.status === 'verified' ? 'bg-emerald-500/10 text-emerald-500' :
                                                            'bg-slate-500/10 text-slate-500'
                                                    }`}>
                                                    {leader.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <input
                                                    type="text"
                                                    defaultValue={leader.warning_message || ""}
                                                    placeholder="Set local warning..."
                                                    id={`msg-${leader.id}`}
                                                    className="w-full bg-transparent border-b border-white/5 py-1 text-xs text-amber-200 placeholder:text-slate-800 focus:border-amber-500/30 outline-none transition-all italic"
                                                />
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <button
                                                    onClick={() => {
                                                        const el = document.getElementById(`msg-${leader.id}`) as HTMLInputElement;
                                                        updateLocal(leader.id, el.value);
                                                    }}
                                                    disabled={updating === leader.id}
                                                    className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 hover:bg-amber-500 hover:text-black transition-all"
                                                >
                                                    {updating === leader.id ? (
                                                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                    ) : (
                                                        <Send size={16} />
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
