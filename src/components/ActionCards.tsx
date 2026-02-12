"use client";

import { PlusCircle, Send } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { VendorDealModal } from "./VendorDealModal";
import { SubmitSalesModal } from "./SubmitSalesModal";
import { useDeal } from "@/context/DealContext";

export function ActionCards({ horizontal = false }: { horizontal?: boolean }) {
    const [isDealModalOpen, setIsDealModalOpen] = useState(false);
    const [isSalesModalOpen, setIsSalesModalOpen] = useState(false);
    const { hasDeal } = useDeal();

    return (
        <>
            <div className={`flex flex-col gap-4 h-full w-full`}>
                {/* Create Vendor Deal (Now Glassy) */}
                <motion.div
                    whileHover={!hasDeal ? { y: -5, scale: 1.02 } : {}}
                    whileTap={!hasDeal ? { scale: 0.98 } : {}}
                    onClick={() => !hasDeal && setIsDealModalOpen(true)}
                    className={`flex-1 glass p-5 md:p-6 rounded-[24px] md:rounded-[32px] flex items-center gap-4 transition-all min-h-[80px] md:min-h-0 ${hasDeal
                        ? "opacity-50 grayscale cursor-not-allowed border-white/5"
                        : "cursor-pointer hover:bg-white/[0.08] text-white border-white/10"
                        }`}
                >
                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center ${hasDeal ? "bg-white/5 text-slate-500" : "bg-white/10 text-white"}`}>
                        <PlusCircle className="w-5 h-5 md:w-6 md:h-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs font-black uppercase tracking-widest text-slate-400 mb-0.5">Procurement</span>
                        <span className="text-sm md:text-base font-bold text-white">Initialize Vendor Deal</span>
                        {hasDeal && <span className="text-[8px] font-black uppercase text-accent-pink tracking-tighter mt-1">Locked into Ledger</span>}
                    </div>
                </motion.div>

                {/* Submit Sales (Now Pink Gradient) */}
                <motion.div
                    whileHover={{ y: -5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsSalesModalOpen(true)}
                    className="flex-1 p-5 md:p-6 rounded-[24px] md:rounded-[32px] bg-gradient-to-br from-accent-pink to-accent-red flex items-center gap-4 cursor-pointer shadow-[0_15px_30px_rgba(255,0,127,0.25)] min-h-[80px] md:min-h-0 text-white"
                >
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white/20 flex items-center justify-center">
                        <Send className="w-5 h-5 md:w-6 md:h-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs font-black uppercase tracking-widest text-white/60 mb-0.5">Settlement</span>
                        <span className="text-sm md:text-base font-bold text-white">Submit Sales Manifest</span>
                    </div>
                </motion.div>
            </div>

            <VendorDealModal
                isOpen={isDealModalOpen}
                onClose={() => setIsDealModalOpen(false)}
            />

            <SubmitSalesModal
                isOpen={isSalesModalOpen}
                onClose={() => setIsSalesModalOpen(false)}
            />
        </>
    );
}
