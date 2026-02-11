"use client";

import { BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import { useDeal } from "@/context/DealContext";
import { useEffect, useState } from "react";

export function SalesStatus() {
    const { leaderId } = useDeal();
    const [salesData, setSalesData] = useState([
        { day: "Th", height: "5%", value: "₹0", rawValue: 0, active: false },
        { day: "Fr", height: "5%", value: "₹0", rawValue: 0, active: false },
        { day: "Sa", height: "5%", value: "₹0", rawValue: 0, active: false },
    ]);
    const [totalSales, setTotalSales] = useState(0);

    const formatCurrency = (val: number) => {
        if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
        if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
        return `₹${val}`;
    };

    useEffect(() => {
        if (!leaderId) return;

        const fetchSales = async () => {
            try {
                const res = await fetch(`/api/submissions?leader_id=${leaderId}`);
                const data = await res.json();

                if (Array.isArray(data)) {
                    const approved = data.filter((s: any) => s.status === 'approved');

                    // Simple logic: determine Thu, Fri, Sat based on the fixed quest schedule
                    // but we can also sum up based on the actual dates in the data
                    const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

                    // Let's stick to the 3 main days but we could make them dynamic
                    // For the Valentine Quest: Th=12, Fr=13, Sa=14
                    const questDays = ['Th', 'Fr', 'Sa'];
                    const totals: Record<string, number> = { Th: 0, Fr: 0, Sa: 0 };
                    let grandTotal = 0;

                    approved.forEach((sub: any) => {
                        const subTotal = sub.submission_items.reduce((acc: number, item: any) => {
                            return acc + (item.quantity * item.selling_price);
                        }, 0);

                        grandTotal += subTotal;

                        const date = new Date(sub.created_at);
                        const dayOfMonth = date.getDate();
                        const month = date.getMonth(); // 1 = February (0-indexed)

                        let dayKey = null;
                        if (month === 1) { // February
                            if (dayOfMonth === 12) dayKey = 'Th';
                            else if (dayOfMonth === 13) dayKey = 'Fr';
                            else if (dayOfMonth === 14) dayKey = 'Sa';
                        }

                        if (dayKey) {
                            totals[dayKey] += subTotal;
                        }
                    });

                    // Update state
                    setTotalSales(grandTotal);

                    const maxVal = Math.max(totals.Th, totals.Fr, totals.Sa, 1);

                    setSalesData(questDays.map(day => ({
                        day: day,
                        height: `${Math.max((totals[day] / maxVal) * 90, 5)}%`,
                        value: formatCurrency(totals[day]),
                        rawValue: totals[day],
                        active: totals[day] > 0
                    })));
                }
            } catch (err) {
                console.error("Error fetching sales:", err);
            }
        };

        fetchSales();
        // Poll for updates every 15s to keep dashboard live
        const interval = setInterval(fetchSales, 15000);
        return () => clearInterval(interval);

    }, [leaderId]);

    const formattedTotal = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(totalSales);

    return (
        <div className="glass pt-4 px-6 pb-6 rounded-[24px] h-full flex flex-col justify-between">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold">Daily Sales</h2>
                <button className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
                    <BarChart3 className="w-4 h-4" />
                </button>
            </div>

            <div className="relative h-[120px] mb-8">
                <div className="absolute inset-0 flex flex-col justify-between opacity-10 pointer-events-none">
                    <div className="w-full h-px bg-white" />
                    <div className="w-full h-px bg-white" />
                    <div className="w-full h-px bg-white" />
                </div>

                <div className="flex items-end justify-between h-full gap-4 relative z-10 px-4">
                    {salesData.map((d) => (
                        <motion.div
                            key={d.day}
                            className={`relative group flex-1 rounded-t-lg transition-all ${d.active ? "bg-gradient-to-t from-accent-pink to-accent-red shadow-[0_0_25px_rgba(255,0,127,0.4)]" : "bg-white/5"
                                }`}
                            style={{ height: d.height }}
                            initial={{ height: "5%" }}
                            animate={{ height: d.height }}
                            whileHover={{ scaleX: 1.1 }}
                        >
                            {/* Tooltip showing Rupee Value */}
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md px-2 py-1 rounded-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                                <span className="text-[10px] font-bold text-accent-pink">
                                    {d.value}
                                </span>
                            </div>

                            <span className={`absolute -bottom-7 left-1/2 -translate-x-1/2 text-xs transition-colors ${d.active ? "text-white font-bold" : "text-slate-400 font-medium"
                                }`}>
                                {d.day}
                            </span>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="border-t border-white/5 pt-8 mt-6">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">Total Sales</span>
                        <span className="text-3xl font-extrabold bg-gradient-to-r from-accent-pink to-accent-red bg-clip-text text-transparent">
                            {formattedTotal}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
