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
            <div className={`flex gap-4 h-full ${horizontal ? "flex-row w-full" : "flex-col"}`}>
                {/* Create Vendor Deal (Now Glassy) */}
                <motion.div
                    whileHover={!hasDeal ? { y: -5 } : {}}
                    onClick={() => !hasDeal && setIsDealModalOpen(true)}
                    className={`flex-1 glass p-6 rounded-[24px] flex items-center gap-4 transition-all h-full ${hasDeal
                        ? "opacity-50 grayscale cursor-not-allowed pointer-events-none border-white/5"
                        : "cursor-pointer hover:bg-white/10 text-white"
                        }`}
                >
                    <PlusCircle className="w-6 h-6" />
                    <div className="flex flex-col">
                        <span className="font-semibold">Create Vendor Deal</span>
                        {hasDeal && <span className="text-[8px] font-black uppercase text-accent-pink">Executed</span>}
                    </div>
                </motion.div>

                {/* Submit Sales (Now Pink Gradient) */}
                <motion.div
                    whileHover={{ y: -5 }}
                    onClick={() => setIsSalesModalOpen(true)}
                    className={`flex-1 glass bg-gradient-to-br from-accent-pink to-accent-red p-6 rounded-[24px] flex items-center gap-4 cursor-pointer shadow-[0_10px_20px_rgba(255,0,127,0.2)] h-full text-white`}
                >
                    <Send className="w-6 h-6" />
                    <span className="font-semibold">Submit Sales</span>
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
