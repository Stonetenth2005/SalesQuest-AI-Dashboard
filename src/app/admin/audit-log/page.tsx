"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    History,
    Search,
    Clock,
    Terminal,
    Eye,
    RefreshCw,
    ShieldAlert,
    CheckCircle2,
    XCircle,
    FileText,
    Activity,
    Users,
    ArrowUpRight,
    Zap,
    Lock
} from "lucide-react";
import { useState, useEffect } from "react";

export default function AuditLogPage() {
    const [auditLogs, setAuditLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedLog, setSelectedLog] = useState<any>(null);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/admin/audit-logs');
            const data = await response.json();
            if (Array.isArray(data)) {
                setAuditLogs(data);
            }
        } catch (err) {
            console.error("Failed to fetch audit logs:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const getActionMeta = (action: string) => {
        const a = action.toLowerCase();
        if (a.includes('approve')) return { label: 'Approved', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle2 };
        if (a.includes('reject')) return { label: 'Rejected', color: 'text-red-500', bg: 'bg-red-500/10', icon: XCircle };
        if (a.includes('flag')) return { label: 'Flagged', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: ShieldAlert };
        if (a.includes('publish')) return { label: 'Published', color: 'text-blue-500', bg: 'bg-blue-500/10', icon: Zap };
        if (a.includes('update')) return { label: 'Modified', color: 'text-purple-500', bg: 'bg-purple-500/10', icon: FileText };
        if (a.includes('block')) return { label: 'Security Lockdown', color: 'text-red-500', bg: 'bg-red-500/10', icon: Lock };
        return { label: action, color: 'text-slate-400', bg: 'bg-white/5', icon: Activity };
    };

    const filteredLogs = auditLogs.filter(log =>
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.admins?.email || "System").toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.target_type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-10 min-h-screen">
            <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-[2px] bg-accent-red shadow-[0_0_10px_rgba(255,65,65,0.5)]" />
                        <span className="text-[12px] font-black uppercase tracking-[0.4em] text-accent-red/90">Immutable Protocol</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter uppercase leading-none text-white">Audit <span className="text-accent-red italic">Registry</span></h1>
                    <p className="text-slate-500 mt-4 font-medium max-w-md italic">A chronological ledger of every administrative directive and system intervention.</p>
                </motion.div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Locate protocol entry..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-accent-red/50 transition-all shadow-xl"
                        />
                    </div>
                    <button
                        onClick={fetchLogs}
                        className={`p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 transition-colors ${loading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="glass p-8 rounded-[40px] border border-white/5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Terminal size={60} />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Total Directives</p>
                    <h3 className="text-3xl font-black text-white italic">{auditLogs.length.toString().padStart(3, '0')} <span className="text-sm font-normal text-slate-600 not-italic">Actions</span></h3>
                </div>
                <div className="glass p-8 rounded-[40px] border border-white/5 relative overflow-hidden group">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Integrity Status</p>
                    <h3 className="text-3xl font-black text-emerald-500 italic">SECURE <span className="text-sm font-normal text-slate-600 not-italic">Verified</span></h3>
                </div>
                <div className="glass p-8 rounded-[40px] border border-white/5 relative overflow-hidden group">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Active Auditors</p>
                    <h3 className="text-3xl font-black text-white italic">01 <span className="text-sm font-normal text-slate-600 not-italic">Operator</span></h3>
                </div>
            </div>

            <div className="glass rounded-[48px] border border-white/5 overflow-hidden shadow-2xl relative bg-[#0d0e12]/60 backdrop-blur-xl">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-white/[0.02] border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-600">
                            <th className="py-6 px-10">Timestamp</th>
                            <th className="py-6 px-8">Authority Node</th>
                            <th className="py-6 px-8">Directive Executed</th>
                            <th className="py-6 px-8">Impacted Target</th>
                            <th className="py-6 px-10 text-right">Verification</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {loading && auditLogs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-32 text-center">
                                    <div className="flex flex-col items-center gap-4">
                                        <RefreshCw size={40} className="text-accent-red animate-spin opacity-20" />
                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs italic">Synchronizing audit trail...</p>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredLogs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-32 text-center text-slate-500 font-bold uppercase tracking-widest text-xs italic">
                                    Zero protocol entries found.
                                </td>
                            </tr>
                        ) : filteredLogs.map((log, idx) => {
                            const meta = getActionMeta(log.action);
                            const Icon = meta.icon;
                            return (
                                <motion.tr
                                    key={log.id}
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="group hover:bg-white/[0.01] transition-all duration-300"
                                >
                                    <td className="py-8 px-10">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-slate-600 group-hover:text-white transition-colors">
                                                <Clock size={16} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-white">{new Date(log.created_at).toLocaleDateString()}</p>
                                                <p className="text-[10px] font-bold text-slate-600">{new Date(log.created_at).toLocaleTimeString()}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-8 px-8">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full border border-white/10 bg-white/5 overflow-hidden">
                                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${log.admins?.email || 'System'}`} alt="Admin" />
                                            </div>
                                            <span className="text-xs font-black text-white uppercase tracking-tighter">{log.admins?.email?.split('@')[0] || "SYSTEM"}</span>
                                        </div>
                                    </td>
                                    <td className="py-8 px-8">
                                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest ${meta.bg} ${meta.color} ${meta.color === 'text-red-500' ? 'animate-pulse' : ''}`}>
                                            <Icon size={14} />
                                            {meta.label}
                                        </div>
                                    </td>
                                    <td className="py-8 px-8">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">{log.target_type}</span>
                                            <span className="text-xs font-mono text-white/60 truncate max-w-[150px]">{log.target_id}</span>
                                        </div>
                                    </td>
                                    <td className="py-8 px-10 text-right">
                                        <button
                                            onClick={() => setSelectedLog(log)}
                                            className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:border-accent-red hover:bg-accent-red transition-all"
                                        >
                                            View Details
                                        </button>
                                    </td>
                                </motion.tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Sidebar Inspector */}
            <AnimatePresence>
                {selectedLog && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedLog(null)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            className="fixed right-0 top-0 h-screen w-[450px] bg-[#0a0b0f] border-l border-white/10 z-[101] shadow-2xl p-10 flex flex-col"
                        >
                            <div className="flex justify-between items-center mb-12">
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 hover:text-white cursor-pointer transition-colors" onClick={() => setSelectedLog(null)}>
                                    <XCircle size={20} />
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-black text-accent-red uppercase tracking-[0.3em]">Protocol Inspect</span>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-10 pr-4">
                                <div>
                                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Authority Context</p>
                                    <div className="glass p-6 rounded-3xl border border-white/5 flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl border border-accent-red/20 overflow-hidden">
                                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedLog.admins?.email || 'System'}`} alt="Admin" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-black text-white">{selectedLog.admins?.email || "SYSTEM_PROTOCOL"}</h4>
                                            <span className="text-[10px] font-black text-accent-red uppercase tracking-widest">Level 4 Clearance</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Directive Information</p>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center py-4 border-b border-white/5">
                                            <span className="text-xs font-bold text-slate-500 uppercase">Action Executed</span>
                                            <span className="text-xs font-black text-white uppercase">{selectedLog.action}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-4 border-b border-white/5">
                                            <span className="text-xs font-bold text-slate-500 uppercase">Target Entity</span>
                                            <span className="text-xs font-black text-white uppercase">{selectedLog.target_type}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-4 border-b border-white/5">
                                            <span className="text-xs font-bold text-slate-500 uppercase">Timestamp</span>
                                            <span className="text-xs font-mono text-white/60">{new Date(selectedLog.created_at).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">System Trace ID</p>
                                    <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
                                        <code className="text-xs font-mono text-slate-400 break-all">{selectedLog.target_id}</code>
                                    </div>
                                </div>

                                {selectedLog.details && Object.keys(selectedLog.details).length > 0 && (
                                    <div>
                                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Extended Parameters</p>
                                        <pre className="bg-black/40 rounded-2xl p-6 border border-white/5 text-[10px] font-mono text-emerald-500/80 overflow-auto max-h-48">
                                            {JSON.stringify(selectedLog.details, null, 2)}
                                        </pre>
                                    </div>
                                )}
                            </div>

                            <div className="mt-12">
                                <button
                                    onClick={() => setSelectedLog(null)}
                                    className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/10 transition-all"
                                >
                                    Dismiss Inspector
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Background Accent */}
            <div className="fixed bottom-0 left-0 w-[500px] h-[500px] bg-accent-red/5 blur-[150px] rounded-full pointer-events-none -z-10" />
        </div>
    );
}

