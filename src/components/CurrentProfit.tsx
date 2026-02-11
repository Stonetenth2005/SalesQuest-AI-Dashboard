"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useDeal } from "@/context/DealContext";
import { useEffect, useState } from "react";

export function CurrentProfit() {
    const { leaderId, dealData } = useDeal();
    const [profit, setProfit] = useState(0);
    const [revenue, setRevenue] = useState(0);

    useEffect(() => {
        if (!leaderId) return;

        const fetchFinancials = async () => {
            try {
                // Get Revenue (Approved Submissions)
                const res = await fetch(`/api/submissions?leader_id=${leaderId}`);
                const data = await res.json();

                let totalRevenue = 0;
                if (Array.isArray(data)) {
                    totalRevenue = data
                        .filter((s: any) => s.status === 'approved')
                        .reduce((acc: number, sub: any) => {
                            return acc + (sub.submission_items.reduce((iAcc: number, item: any) =>
                                iAcc + (item.quantity * item.selling_price), 0));
                        }, 0);
                }
                setRevenue(totalRevenue);

                // Get Cost (Committed Deal)
                // If deal is not published, cost is 0 (so profit starts at 0 or moves with revenue)
                // The prompt says "initially 0... when admin publishes... logic similar to profits"
                // This implies until published, the "cost" part isn't active.
                const committedCost = dealData?.published ? (dealData.totalValue || 0) : 0;
                setProfit(totalRevenue - committedCost);

            } catch (err) {
                console.error("Error calculating profit:", err);
            }
        };

        fetchFinancials();
        const interval = setInterval(fetchFinancials, 15000); // 15s Poll
        return () => clearInterval(interval);

    }, [leaderId, dealData]); // Re-run if dealData loads/changes

    const formatCurrency = (val: number) => {
        const absVal = Math.abs(val);
        let formatted = "";

        if (absVal >= 100000) formatted = `${(absVal / 100000).toFixed(1)}L`;
        else if (absVal >= 1000) formatted = `${(absVal / 1000).toFixed(1)}k`;
        else formatted = `${absVal}`;

        return val < 0 ? `-${formatted}` : `+${formatted}`;
    };

    const isProfitable = profit > 0;
    const isLoss = profit < 0;

    return (
        <div className={`glass p-6 rounded-[24px] relative overflow-hidden h-full flex flex-col justify-between min-h-[220px] transition-colors duration-500
            ${isProfitable ? "bg-gradient-to-b from-emerald-500/15 to-[#14151a]/80" :
                isLoss ? "bg-gradient-to-b from-red-500/15 to-[#14151a]/80" :
                    "bg-gradient-to-b from-slate-500/15 to-[#14151a]/80"}`}>

            <h2 className="text-lg font-semibold mb-6 text-slate-200">Current Profit</h2>

            <div className="flex flex-col items-center justify-center relative z-10 py-6">
                <div className="flex items-start mb-2 group">
                    <span className={`text-xl font-bold translate-y-2 mr-1 ${isProfitable ? "text-emerald-400" : isLoss ? "text-red-400" : "text-slate-400"
                        }`}>₹</span>
                    <span className={`text-5xl font-extrabold drop-shadow-[0_0_20px_rgba(0,0,0,0.5)] ${isProfitable ? "text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]" :
                        isLoss ? "text-red-400 drop-shadow-[0_0_20px_rgba(239,68,68,0.3)]" :
                            "text-slate-400"
                        }`}>
                        {formatCurrency(profit).replace('+', '').replace('-', '')}
                    </span>
                </div>

                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ring-1 transition-colors duration-500 ${isProfitable ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20" :
                    isLoss ? "bg-red-500/10 text-red-400 ring-red-500/20" :
                        "bg-slate-500/10 text-slate-400 ring-slate-500/20"
                    }`}>
                    {isProfitable ? <TrendingUp className="w-3.5 h-3.5" /> :
                        isLoss ? <TrendingDown className="w-3.5 h-3.5" /> :
                            <Minus className="w-3.5 h-3.5" />}
                    <span>{profit === 0 ? "Break-even" : isProfitable ? "Net Positive" : "Deficit"}</span>
                </div>
            </div>

            <div className="absolute bottom-0 left-0 w-full h-[80px] overflow-hidden pointer-events-none opacity-40">
                <div className={`absolute bottom-0 left-[-50%] w-[200%] h-full rounded-[38%_44%_43%_40%] animate-wave transition-colors duration-500 ${isProfitable ? "bg-emerald-500/15" : isLoss ? "bg-red-500/15" : "bg-slate-500/15"
                    }`} />
                <div className={`absolute bottom-1 left-[-50%] w-[200%] h-full rounded-[40%_42%_45%_38%] animate-wave [animation-duration:15s] [animation-direction:reverse] opacity-50 transition-colors duration-500 ${isProfitable ? "bg-teal-500/15" : isLoss ? "bg-orange-500/15" : "bg-gray-500/15"
                    }`} />
            </div>
        </div>
    );
}
