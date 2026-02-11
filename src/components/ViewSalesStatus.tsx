"use client";

import { CheckCircle2, Clock, XCircle, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useDeal } from "@/context/DealContext";
import { useEffect, useState } from "react";

export function ViewSalesStatus() {
    const { leaderId } = useDeal();
    const [stats, setStats] = useState({
        approved: 0,
        pending: 0,
        rejected: 0
    });

    const formatCurrency = (val: number) => {
        if (val === 0) return "₹0";
        if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
        if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
        return `₹${val}`;
    };

    useEffect(() => {
        if (!leaderId) return;

        const fetchStats = async () => {
            try {
                const res = await fetch(`/api/submissions?leader_id=${leaderId}`);
                const data = await res.json();

                if (Array.isArray(data)) {
                    const newStats = { approved: 0, pending: 0, rejected: 0 };

                    data.forEach((sub: any) => {
                        const total = sub.submission_items?.reduce((acc: number, item: any) => {
                            return acc + (item.quantity * item.selling_price);
                        }, 0) || 0;

                        if (sub.status === 'approved') {
                            newStats.approved += total;
                        } else if (sub.status === 'rejected') {
                            newStats.rejected += total;
                        } else {
                            // pending or flagged
                            newStats.pending += total;
                        }
                    });

                    setStats(newStats);
                }
            } catch (err) {
                console.error("Error fetching sales stats:", err);
            }
        };

        fetchStats();
        // Poll for updates
        const interval = setInterval(fetchStats, 15000);
        return () => clearInterval(interval);
    }, [leaderId]);

    const statusSummary = [
        { label: "Approved", value: formatCurrency(stats.approved), icon: CheckCircle2, color: "text-green-400", bg: "bg-green-400/10" },
        { label: "Pending", value: formatCurrency(stats.pending), icon: Clock, color: "text-amber-400", bg: "bg-amber-400/10" },
        { label: "Rejected", value: formatCurrency(stats.rejected), icon: XCircle, color: "text-red-400", bg: "bg-red-400/10" },
    ];

    return (
        <Link href="/sales-status">
            <motion.div
                whileHover={{ y: -5 }}
                className="glass p-6 rounded-[24px] flex flex-col gap-6 cursor-pointer hover:bg-white/[0.02] transition-colors group h-full"
            >
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Sales Status</h3>
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-accent-pink transition-colors">
                        <ChevronRight className="w-4 h-4" />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                    {statusSummary.map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/0 group-hover:border-white/5 group-hover:bg-white/[0.08] transition-all duration-300"
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center ${item.color} shadow-sm`}>
                                    <item.icon className="w-5 h-5" />
                                </div>
                                <span className="text-xs font-semibold text-white/90 group-hover:text-white transition-colors uppercase tracking-wider">{item.label}</span>
                            </div>
                            <span className={`text-sm font-bold ${item.color}`}>{item.value}</span>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-auto opacity-60 group-hover:opacity-100 group-hover:text-accent-pink transition-all">
                    <span>View Full Report</span>
                    <ChevronRight className="w-3 h-3 translate-y-[0.5px]" />
                </div>
            </motion.div>
        </Link>
    );
}
