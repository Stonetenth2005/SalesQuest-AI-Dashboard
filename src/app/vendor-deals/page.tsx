"use client";

import { Navbar } from "@/components/Navbar";
import { VendorDealModal } from "@/components/VendorDealModal";
import { useState } from "react";
import { PlusCircle, ShieldCheck, FileText, Fingerprint, Receipt, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useDeal } from "@/context/DealContext";

export default function VendorDealsPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { hasDeal, dealData } = useDeal();

    return (
        <div className="p-8">
            <Navbar />

            <div className="max-w-7xl mx-auto">
                <header className="mb-12 mt-8 flex justify-between items-end">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-[1px] bg-accent-pink" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent-pink">Partnership Portal</span>
                        </div>
                        <h1 className="text-5xl font-black tracking-tighter uppercase leading-none">Vendor Deals</h1>
                        <p className="text-slate-500 mt-4 font-medium max-w-md">
                            {hasDeal
                                ? "The procurement cycle is closed. Your immutable partnership manifest is secured below."
                                : "Initialize high-value inventory acquisitions through secured vendor partnerships."}
                        </p>
                    </motion.div>

                    {!hasDeal && (
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setIsModalOpen(true)}
                            className="bg-accent-pink text-white px-10 py-5 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-[0_20px_40px_rgba(255,0,127,0.25)] flex items-center gap-4 group transition-all"
                        >
                            <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                            Execute Procurement Manifest
                        </motion.button>
                    )}
                </header>

                <div className="flex-1">
                    {!hasDeal ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex-1 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-[60px] bg-white/[0.01] min-h-[500px]"
                        >
                            <div className="relative mb-8">
                                <div className="absolute inset-0 bg-accent-pink/20 blur-3xl rounded-full animate-pulse" />
                                <div className="relative w-24 h-24 rounded-[32px] bg-white/5 border border-white/10 flex items-center justify-center">
                                    <ShieldCheck className="w-10 h-10 text-slate-700" />
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-slate-500 uppercase tracking-widest mb-2">System Interlock Active</h3>
                            <p className="text-slate-600 text-sm font-medium">No procurement signal detected. Re-routing to initialization.</p>
                        </motion.div>
                    ) : (
                        dealData && (
                            <div className="grid grid-cols-12 gap-10 items-stretch pb-12">
                                {/* Left Side: Procurement Manifest */}
                                <motion.div
                                    initial={{ opacity: 0, x: -30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="col-span-12 lg:col-span-7 flex flex-col"
                                >
                                    <div className="bg-white/[0.02] border border-white/10 rounded-[48px] p-10 flex-1 flex flex-col relative overflow-hidden group shadow-2xl">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-pink/50 to-transparent" />

                                        <div className="flex justify-between items-start mb-12">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-accent-pink">
                                                    <Fingerprint className="w-4 h-4" />
                                                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Signature ID Verified</span>
                                                </div>
                                                <h2 className="text-4xl font-black text-white tracking-tight">{dealData.id}</h2>
                                            </div>
                                            <div className="px-6 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Immutable</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-8 mb-12">
                                            <div className="p-8 rounded-[36px] bg-white/[0.03] border border-white/5 hover:border-white/10 transition-colors">
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-3">Asset Allocation</span>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-4xl font-black text-white">{dealData.itemCount}</span>
                                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Master Units</span>
                                                </div>
                                            </div>
                                            <div className="p-8 rounded-[36px] bg-white/[0.03] border border-white/5 hover:border-white/10 transition-colors">
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-3">Recorded Timestamp</span>
                                                <div className="text-xl font-bold text-slate-300">{dealData.date}</div>
                                                <span className="text-[10px] text-slate-600 font-mono mt-1 block uppercase">GMT +5:30 Block-Synced</span>
                                            </div>
                                        </div>

                                        <div className="flex-1 flex flex-col gap-8">
                                            <div>
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-4 border-b border-white/5 pb-2">Internal Manifest Log</span>
                                                <div className="space-y-4">
                                                    {dealData.rows.map((row, idx) => row.qty > 0 && (
                                                        <div key={idx} className="flex justify-between items-center group/row">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[10px] font-black text-slate-500">
                                                                    0{idx + 1}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-bold text-slate-200">{row.name || `System Asset ${row.cost > 100000 ? 'Elite' : 'Prime'}`}</span>
                                                                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">Line Ref: {dealData.id}-0{idx + 1}</span>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <span className="text-sm font-black text-white">Qty: {row.qty}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {dealData.notes && (
                                                <div className="mt-auto pt-8 border-t border-white/5">
                                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-4">Strategic Notes</span>
                                                    <div className="p-6 rounded-[28px] bg-white/[0.01] border border-white/[0.03] italic text-slate-400 text-sm leading-relaxed relative">
                                                        <div className="absolute top-[-8px] left-6 px-2 bg-[#12141a] text-[8px] font-black text-slate-700 uppercase">Encrypted Block</div>
                                                        "{dealData.notes}"
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-12 flex justify-between items-center pt-8 border-t border-white/5 opacity-50">
                                            <div className="flex items-center gap-3">
                                                <ShieldCheck className="w-4 h-4 text-accent-pink" />
                                                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Quantum-Secured Transaction Ledger</span>
                                            </div>
                                            <div className="text-[8px] font-mono text-slate-600">
                                                HASH: {btoa(dealData.id).slice(0, 16)}...
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Right Side: Official Invoice */}
                                <motion.div
                                    initial={{ opacity: 0, x: 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="col-span-12 lg:col-span-5 flex flex-col h-full"
                                >
                                    <div className="bg-[#0d0e12] border border-white/10 rounded-[48px] flex-1 flex flex-col relative overflow-hidden shadow-2xl group/invoice">
                                        <div className="h-4 w-full bg-gradient-to-r from-accent-pink via-accent-red to-accent-pink bg-[length:200%_auto] animate-[gradient_8s_linear_infinite]" />

                                        <div className="flex-1 flex flex-col p-10 relative">
                                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02] rotate-[-25deg] select-none">
                                                <span className="text-[120px] font-black uppercase tracking-tighter">OFFICIAL</span>
                                            </div>

                                            <div className="flex justify-between items-start mb-16 relative z-10">
                                                <div>
                                                    <div className="flex items-center gap-2 text-accent-pink mb-2">
                                                        <Receipt className="w-5 h-5" />
                                                        <span className="text-[11px] font-black uppercase tracking-[0.4em]">Settlement Card</span>
                                                    </div>
                                                    <h3 className="text-2xl font-black text-white uppercase tracking-widest">Digital Invoice</h3>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Ledger Ref</span>
                                                    <span className="text-[11px] font-bold text-white">#{dealData.id.split('-')[1]}</span>
                                                </div>
                                            </div>

                                            <div className="flex-1 space-y-10 relative z-10">
                                                <div>
                                                    <div className="flex justify-between text-[10px] font-black text-slate-600 uppercase tracking-widest mb-6 border-b border-white/5 pb-2">
                                                        <span>Item Description</span>
                                                        <span className="text-right">Value Allocation</span>
                                                    </div>
                                                    <div className="space-y-6">
                                                        {dealData.rows.map((row, idx) => row.qty > 0 && (
                                                            <div key={idx} className="flex justify-between items-start group/item">
                                                                <div className="flex flex-col">
                                                                    <span className="text-[11px] font-black text-white uppercase tracking-tight">{row.name || `System Node 0${idx + 1}`}</span>
                                                                    <span className="text-[10px] font-medium text-slate-500 mt-1">{row.qty} Units × ₹{row.cost.toLocaleString('en-IN')}</span>
                                                                </div>
                                                                <span className="text-sm font-black text-slate-200">₹{(row.qty * row.cost).toLocaleString('en-IN')}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="space-y-4 pt-4">
                                                    <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                                                        <span>Cumulative Base</span>
                                                        <span>₹{dealData.totalValue.toLocaleString('en-IN')}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                                                        <div className="flex items-center gap-2">
                                                            <span>Regulatory Duties</span>
                                                            <span className="px-1.5 py-0.5 rounded-md bg-white/5 text-[8px] uppercase tracking-tighter">Pre-Applied</span>
                                                        </div>
                                                        <span className="text-[10px] font-black text-slate-600 uppercase">Settled</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-xs font-bold text-emerald-500/80">
                                                        <span>Processing & Surcharge</span>
                                                        <span className="uppercase text-[10px] font-black">Waived</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-12 pt-10 border-t-2 border-dashed border-white/10 relative z-10">
                                                <div className="flex justify-between items-end mb-10">
                                                    <div>
                                                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest block mb-1">Final Settlement</span>
                                                        <span className="text-[9px] text-slate-600 font-bold italic block">Consolidated Net Payable</span>
                                                    </div>
                                                    <div className="text-5xl font-black text-white flex items-baseline gap-1 group-hover/invoice:text-accent-pink transition-colors">
                                                        <span className="text-xl font-bold text-accent-pink">₹</span>
                                                        <span>{dealData.totalValue.toLocaleString('en-IN')}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <div className="flex flex-col">
                                                        <div className="w-24 h-[2px] bg-slate-800 mb-3" />
                                                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em]">Authorized Signature</span>
                                                        <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center gap-2">
                                                            <FileText className="w-3 h-3" />
                                                            {dealData.id}-SIGNED
                                                        </div>
                                                    </div>
                                                    <div className="relative w-24 h-24 flex items-center justify-center">
                                                        <div className="absolute inset-0 bg-accent-pink/5 rounded-full animate-pulse border border-accent-pink/20 border-dashed" />
                                                        <div className="absolute inset-2 border border-white/5 rounded-full rotate-45 transform" />
                                                        <CheckCircle2 className="w-10 h-10 text-accent-pink relative z-10" />
                                                    </div>
                                                </div>

                                                <div className="mt-12 flex flex-col items-center opacity-10 group-hover/invoice:opacity-20 transition-opacity">
                                                    <div className="flex gap-1 h-12 overflow-hidden items-end">
                                                        {Array.from({ length: 70 }).map((_, i) => (
                                                            <div
                                                                key={i}
                                                                className="bg-white w-[1px]"
                                                                style={{
                                                                    height: `${20 + Math.random() * 30}px`,
                                                                    width: Math.random() > 0.8 ? '2px' : '1px'
                                                                }}
                                                            />
                                                        ))}
                                                    </div>
                                                    <span className="text-[8px] font-mono tracking-[0.5em] mt-2">S Q L E D G E R - {dealData.id.split('-')[1]}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex w-full shrink-0">
                                            {Array.from({ length: 40 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className="flex-1 h-4 bg-white/[0.03]"
                                                    style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            </div>
                        )
                    )}
                </div>
            </div>

            <VendorDealModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

            <style jsx global>{`
                @keyframes gradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
            `}</style>
        </div>
    );
}
