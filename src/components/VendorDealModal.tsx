"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Save, IndianRupee, User, Package, MessageSquare, CheckCircle2, ChevronRight, AlertCircle, PlusCircle } from "lucide-react";
import { useState } from "react";
import { useDeal } from "@/context/DealContext";

interface VendorDealModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function VendorDealModal({ isOpen, onClose }: VendorDealModalProps) {
    const { createDeal } = useDeal();
    const [step, setStep] = useState<'editing' | 'confirming' | 'celebrating'>('editing');
    const [rows, setRows] = useState([
        { name: "", qty: 0, cost: 0 },
    ]);
    const [notes, setNotes] = useState("");

    const totalCommittedCost = rows.reduce((sum, row) => sum + (row.qty * row.cost), 0);

    const addRow = () => {
        setRows([...rows, { name: "", qty: 0, cost: 0 }]);
    };

    const removeRow = (index: number) => {
        if (rows.length > 1) {
            setRows(rows.filter((_, i) => i !== index));
        }
    };

    const updateRow = (index: number, field: 'name' | 'qty' | 'cost', value: string | number) => {
        const newRows = [...rows];
        newRows[index] = { ...newRows[index], [field]: value };
        setRows(newRows);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setStep('confirming');
    };

    // ... existing handleConfirm ...


    const handleConfirm = async () => {
        // One-time deal recording
        await createDeal({
            totalValue: totalCommittedCost,
            itemCount: rows.filter(r => r.qty > 0).length,
            rows: rows,
            notes: notes
        });

        setStep('celebrating');
        setTimeout(() => {
            onClose();
            setTimeout(() => {
                setStep('editing');
            }, 500);
        }, 8000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={step === 'editing' ? onClose : undefined}
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-lg bg-[#0d0e12] border border-white/10 rounded-[32px] md:rounded-[48px] overflow-hidden shadow-[0_0_100px_rgba(255,0,127,0.15)] max-h-[90vh] md:max-h-[85vh] flex flex-col"
                    >
                        {/* Top Accent Line */}
                        <div className="h-2 w-full bg-gradient-to-r from-accent-pink to-accent-red shrink-0" />

                        <AnimatePresence mode="wait">
                            {step === 'editing' && (
                                <motion.div
                                    key="editing"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="flex flex-col h-full overflow-hidden"
                                >
                                    {/* Header - Fixed & Compact */}
                                    <div className="flex justify-between items-center px-6 md:px-10 py-6 md:py-8 border-b border-white/5 bg-white/[0.01]">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 text-accent-pink mb-1">
                                                <User className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] truncate">Contract Initialization</span>
                                            </div>
                                            <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight truncate">Create Vendor Deal</h2>
                                        </div>
                                        <button
                                            onClick={onClose}
                                            className="p-2.5 md:p-3 rounded-xl md:rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors shrink-0"
                                        >
                                            <X className="w-4 h-4 md:w-5 md:h-5" />
                                        </button>
                                    </div>

                                    {/* Scrollable Form Content */}
                                    <form className="flex-1 overflow-y-auto px-6 md:px-10 py-6 custom-scrollbar" onSubmit={handleFormSubmit}>
                                        <div className="space-y-4 md:space-y-6">
                                            {/* Column Labels - Hidden on mobile, shown on desktop */}
                                            <div className="hidden md:grid grid-cols-12 gap-2 px-1 text-[9px] font-black uppercase tracking-widest text-slate-600">
                                                <div className="col-span-6">Product Name</div>
                                                <div className="col-span-2">Qty</div>
                                                <div className="col-span-3 text-right pr-2">Unit Cost</div>
                                                <div className="col-span-1"></div>
                                            </div>

                                            {/* Compact Line Items */}
                                            <div className="space-y-3">
                                                {rows.map((row, i) => (
                                                    <motion.div
                                                        key={i}
                                                        layout
                                                        initial={{ opacity: 0, y: -10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, scale: 0.9 }}
                                                        className="relative flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-2 items-stretch md:items-center p-4 md:p-2 rounded-2xl bg-white/[0.02] border border-white/5 group focus-within:bg-white/[0.05] focus-within:border-accent-pink/20 transition-all"
                                                    >
                                                        <div className="md:col-span-6 flex items-center gap-3 md:gap-2">
                                                            <div className="w-8 h-8 md:w-5 md:h-5 rounded-lg bg-accent-pink/10 flex items-center justify-center shrink-0">
                                                                <Package className="w-4 h-4 md:w-2.5 md:h-2.5 text-accent-pink" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <label className="md:hidden text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1 block">Item Description</label>
                                                                <input
                                                                    type="text"
                                                                    value={row.name}
                                                                    onChange={(e) => updateRow(i, 'name', e.target.value)}
                                                                    placeholder="Specify Asset Name"
                                                                    className="w-full bg-transparent border-none text-[12px] md:text-[11px] text-white font-bold outline-none placeholder:text-slate-600 p-0"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="flex md:contents gap-3">
                                                            <div className="flex-1 md:col-span-2">
                                                                <label className="md:hidden text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1 block">Quantity</label>
                                                                <input
                                                                    type="number"
                                                                    value={row.qty || ""}
                                                                    onChange={(e) => updateRow(i, 'qty', parseFloat(e.target.value) || 0)}
                                                                    placeholder="0"
                                                                    className="w-full bg-white/5 md:bg-transparent border border-white/10 md:border-none rounded-lg py-2 md:py-1.5 px-3 md:px-2 text-[12px] md:text-[11px] text-white outline-none focus:border-accent-pink/50 transition-all text-center no-spinner"
                                                                />
                                                            </div>

                                                            <div className="flex-[2] md:col-span-3 relative group/input">
                                                                <label className="md:hidden text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1 block">Acquisition Cost</label>
                                                                <div className="relative">
                                                                    <span className="absolute left-3 md:left-2 top-1/2 -translate-y-1/2 text-accent-pink text-[10px] md:text-[9px] font-bold">₹</span>
                                                                    <input
                                                                        type="number"
                                                                        value={row.cost || ""}
                                                                        onChange={(e) => updateRow(i, 'cost', parseFloat(e.target.value) || 0)}
                                                                        placeholder="0"
                                                                        className="w-full bg-white/5 md:bg-transparent border border-white/10 md:border-none rounded-lg py-2 md:py-1.5 pl-7 md:pl-5 pr-3 md:pr-2 text-[12px] md:text-[11px] text-white font-black outline-none focus:border-accent-pink/50 transition-all text-right no-spinner"
                                                                    />
                                                                </div>
                                                            </div>

                                                            <div className="md:col-span-1 flex items-end md:items-center justify-end">
                                                                {rows.length > 1 && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeRow(i)}
                                                                        className="p-2 md:p-1.5 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-500 transition-colors"
                                                                    >
                                                                        <X className="w-4 h-4 md:w-3 md:h-3" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                                <button
                                                    type="button"
                                                    onClick={addRow}
                                                    className="w-full py-3 md:py-2 rounded-2xl md:rounded-xl border border-dashed border-white/10 text-[9px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:bg-white/[0.02] hover:text-accent-pink transition-colors flex items-center justify-center gap-2"
                                                >
                                                    <PlusCircle className="w-3.5 h-3.5 md:w-3 md:h-3" />
                                                    Add New Provision Row
                                                </button>
                                            </div>

                                            {/* Notes Area */}
                                            <div className="space-y-2 pt-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-slate-600 ml-1">Mission Notes & Logistics</label>
                                                <textarea
                                                    value={notes}
                                                    onChange={(e) => setNotes(e.target.value)}
                                                    placeholder="Specify delivery requirements or terms..."
                                                    rows={1}
                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl md:rounded-xl py-4 md:py-3 px-5 md:px-4 text-[13px] md:text-xs text-white outline-none focus:border-accent-pink/50 focus:bg-white/[0.08] transition-all resize-none min-h-[80px] md:min-h-[60px] font-medium"
                                                />
                                            </div>
                                        </div>
                                    </form>

                                    {/* Footer - Compact & Fixed */}
                                    <div className="px-6 md:px-10 py-6 md:py-10 pt-2 bg-gradient-to-t from-[#0a0b0f] via-[#0a0b0f] to-transparent shrink-0">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between px-6 py-4 rounded-[24px] md:rounded-3xl bg-accent-pink/5 border border-accent-pink/10">
                                                <span className="text-[9px] font-black uppercase tracking-widest text-accent-pink/60">Global Valuation</span>
                                                <div className="flex items-baseline gap-1 text-xl md:text-2xl font-black text-white">
                                                    <span className="text-[10px] md:text-xs font-bold text-accent-pink">₹</span>
                                                    <span>{totalCommittedCost.toLocaleString('en-IN')}</span>
                                                </div>
                                            </div>

                                            <motion.button
                                                whileHover={totalCommittedCost > 0 ? { scale: 1.01 } : {}}
                                                whileTap={totalCommittedCost > 0 ? { scale: 0.99 } : {}}
                                                disabled={totalCommittedCost === 0}
                                                onClick={() => {
                                                    if (totalCommittedCost > 0) {
                                                        setStep('confirming');
                                                    }
                                                }}
                                                className={`w-full py-5 rounded-[20px] md:rounded-[24px] font-black text-[11px] md:text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${totalCommittedCost > 0
                                                    ? "bg-gradient-to-r from-accent-pink to-accent-red text-white shadow-[0_15px_30px_rgba(255,0,127,0.3)] hover:scale-[1.02] cursor-pointer"
                                                    : "bg-white/5 text-slate-600 cursor-not-allowed border border-white/5"
                                                    }`}
                                            >
                                                {totalCommittedCost > 0 ? "Finalize Partnership" : "Awaiting Operational Data"}
                                                <ChevronRight className={`w-4 h-4 ${totalCommittedCost > 0 ? "opacity-100" : "opacity-30"}`} />
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {step === 'confirming' && (
                                <motion.div
                                    key="confirming"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 1.05 }}
                                    className="flex flex-col h-full px-6 md:px-10 py-8 md:py-10 overflow-y-auto custom-scrollbar"
                                >
                                    <div className="flex flex-col items-center text-center mt-2 md:mt-4 mb-8 md:mb-10">
                                        <div className="relative mb-6 md:mb-8">
                                            <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full animate-pulse" />
                                            <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-[28px] md:rounded-[32px] bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                                                <AlertCircle className="w-8 h-8 md:w-10 md:h-10 text-amber-500" />
                                            </div>
                                        </div>
                                        <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight uppercase">Verify Settlement</h2>
                                        <div className="flex items-center gap-2 mt-3">
                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-amber-500/80">Manifest Signage is Final</p>
                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                        </div>
                                    </div>

                                    {/* Digital Receipt View */}
                                    <div className="flex-1 space-y-5 mb-8 md:mb-10">
                                        <div className="relative p-6 md:p-8 rounded-[32px] md:rounded-[40px] bg-white/[0.03] border border-white/10 overflow-hidden group">
                                            {/* Decorative Receipt Cutout */}
                                            <div className="absolute top-0 right-10 w-24 h-48 bg-accent-pink/5 blur-[80px] -rotate-45" />

                                            <div className="relative space-y-5">
                                                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 block">Digital Receipt Manifest</span>

                                                {rows.some(r => r.qty > 0) ? (
                                                    <div className="space-y-4">
                                                        {rows.map((row, i) => row.qty > 0 && (
                                                            <div key={i} className="flex justify-between items-end group/item gap-4">
                                                                <div className="flex flex-col min-w-0">
                                                                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-tighter mb-1 truncate">{row.name || `Item 0${i + 1}`}</span>
                                                                    <span className="text-sm md:text-base font-bold text-white/90 truncate">{row.qty} Units <span className="text-slate-500 font-medium whitespace-nowrap">@ ₹{row.cost.toLocaleString('en-IN')}</span></span>
                                                                </div>
                                                                <span className="text-sm md:text-base font-black text-white tracking-tight shrink-0">₹{(row.qty * row.cost).toLocaleString('en-IN')}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-6 text-slate-500 text-[10px] font-bold border-2 border-dashed border-white/5 rounded-2xl italic">
                                                        No asset requirements detected
                                                    </div>
                                                )}

                                                <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-4" />

                                                <div className="flex justify-between items-center">
                                                    <div className="flex flex-col">
                                                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-accent-pink">Aggregate Valuation</span>
                                                        <span className="text-[8px] md:text-[9px] text-slate-500 font-bold">Authorized for secure transmission</span>
                                                    </div>
                                                    <div className="text-xl md:text-2xl font-black text-white flex items-baseline gap-1">
                                                        <span className="text-[10px] md:text-xs font-bold text-accent-pink">₹</span>
                                                        <span>{totalCommittedCost.toLocaleString('en-IN')}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {notes && (
                                            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 relative overflow-hidden">
                                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-800" />
                                                <span className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-2 px-1">Special Directives</span>
                                                <p className="text-[11px] md:text-xs text-slate-400 font-medium italic leading-relaxed px-1">"{notes}"</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Footer */}
                                    <div className="space-y-4 shrink-0">
                                        <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                                            <button
                                                onClick={() => setStep('editing')}
                                                className="order-2 sm:order-1 flex-1 py-4 md:py-5 rounded-[20px] md:rounded-[24px] bg-white/5 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-white hover:bg-white/10 transition-all border border-white/5"
                                            >
                                                Abort Protocol
                                            </button>
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={handleConfirm}
                                                className="order-1 sm:order-2 flex-[2] relative overflow-hidden group/btn bg-white text-[#0a0b0f] py-4 md:py-5 rounded-[20px] md:rounded-[24px] font-black text-xs md:text-sm uppercase tracking-widest shadow-[0_20px_40px_rgba(255,255,255,0.1)]"
                                            >
                                                <div className="relative z-10 flex items-center justify-center gap-2">
                                                    Authorize Signage
                                                    <ChevronRight className="w-4 h-4" />
                                                </div>
                                                <div className="absolute inset-0 bg-gradient-to-r from-accent-pink/10 to-transparent scale-x-0 group-hover/btn:scale-x-100 transition-transform origin-left" />
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {step === 'celebrating' && (
                                <motion.div
                                    key="celebrating"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="relative py-10 md:py-12 px-6 md:px-10 flex flex-col items-center justify-center text-center overflow-hidden h-full"
                                >
                                    {/* Artificial Popper Animation */}
                                    <div className="absolute inset-0 pointer-events-none">
                                        {Array.from({ length: 30 }).map((_, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{
                                                    top: "100%",
                                                    left: "50%",
                                                    scale: 0,
                                                    rotate: 0
                                                }}
                                                animate={{
                                                    top: [`${Math.random() * 20 + 20}%`, `${Math.random() * 50 + 50}%`],
                                                    left: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
                                                    scale: [1, 1, 0],
                                                    rotate: [0, 360 * 2]
                                                }}
                                                transition={{
                                                    duration: 1.5 + Math.random(),
                                                    ease: "easeOut",
                                                    delay: Math.random() * 0.5
                                                }}
                                                className={`absolute w-3 h-3 rounded-sm ${['bg-accent-pink', 'bg-accent-red', 'bg-amber-400', 'bg-emerald-400'][i % 4]
                                                    }`}
                                            />
                                        ))}
                                    </div>

                                    <motion.div
                                        initial={{ scale: 0, rotate: -20 }}
                                        animate={{ scale: [1, 1.2, 1], rotate: 0 }}
                                        transition={{ duration: 0.5 }}
                                        className="w-16 h-16 md:w-20 md:h-20 rounded-[24px] md:rounded-[28px] bg-gradient-to-br from-accent-pink to-accent-red flex items-center justify-center mb-6 shadow-[0_20px_40px_rgba(255,0,127,0.4)]"
                                    >
                                        <CheckCircle2 className="w-8 h-8 md:w-10 md:h-10 text-white" />
                                    </motion.div>

                                    <motion.h2
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        className="text-2xl md:text-3xl font-black text-white mb-2 uppercase tracking-tight"
                                    >
                                        Deal Authorized
                                    </motion.h2>

                                    <motion.p
                                        initial={{ y: 15, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                        className="text-slate-500 text-[11px] md:text-xs mb-8 font-medium italic"
                                    >
                                        The strategic partnership has been officially committed.
                                    </motion.p>

                                    {/* Final Deal Summary Card */}
                                    <motion.div
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-[28px] p-6 mb-8 relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-accent-pink/10 blur-2xl rounded-full -mr-12 -mt-12" />

                                        <div className="relative space-y-4">
                                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-600">
                                                <span>Final Manifest</span>
                                                <span className="text-emerald-500">Live</span>
                                            </div>

                                            <div className="flex flex-col items-center py-2">
                                                <div className="text-3xl font-black text-white flex items-baseline gap-1">
                                                    <span className="text-sm font-bold text-accent-pink">₹</span>
                                                    <span>{totalCommittedCost.toLocaleString('en-IN')}</span>
                                                </div>
                                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                                                    Market Valuation Secured
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                                                <div className="text-left">
                                                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest block mb-1">Status</span>
                                                    <span className="text-[10px] font-black text-emerald-500 uppercase">Synchronized</span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest block mb-1">Ledger Ref</span>
                                                    <span className="text-[10px] font-black text-slate-400 uppercase">#{Math.floor(Math.random() * 90000) + 10000}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        initial={{ scaleY: 0 }}
                                        animate={{ scaleY: 1 }}
                                        transition={{ delay: 1, duration: 1.5 }}
                                        className="h-1 w-32 bg-white/10 rounded-full overflow-hidden shrink-0"
                                    >
                                        <motion.div
                                            initial={{ x: "-100%" }}
                                            animate={{ x: "0%" }}
                                            transition={{ delay: 1, duration: 3, ease: "linear" }}
                                            className="h-full w-full bg-gradient-to-r from-accent-pink to-accent-red"
                                        />
                                    </motion.div>
                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-700 mt-4 animate-pulse">Closing manifest interface...</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                </div>
            )}
        </AnimatePresence>
    );
}
