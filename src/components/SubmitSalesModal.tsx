"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Send, Package, CheckCircle2, FileText, AlertCircle } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useDeal } from "@/context/DealContext";
import { supabase } from "@/utils/supabase/client";

interface SubmitSalesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface SaleItem {
    name: string;
    qty: number;
    price: number;
}

export function SubmitSalesModal({ isOpen, onClose }: SubmitSalesModalProps) {
    const { leaderId } = useDeal();
    const [step, setStep] = useState<'form' | 'submitting' | 'success' | 'error'>('form');
    const [errorMessage, setErrorMessage] = useState("");
    const [items, setItems] = useState<SaleItem[]>([]);
    const [inventoryMap, setInventoryMap] = useState<Record<string, number>>({});
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!leaderId || !isOpen) return;

        const fetchInventory = async () => {
            try {
                const res = await fetch(`/api/inventory?leader_id=${leaderId}`);
                const data = await res.json();
                if (Array.isArray(data)) {
                    const invMap: Record<string, number> = {};
                    const initialItems: SaleItem[] = data.map((inv: any) => {
                        invMap[inv.product_name] = inv.remaining_quantity;
                        return {
                            name: inv.product_name,
                            qty: 0,
                            price: 0
                        };
                    });
                    setInventoryMap(invMap);
                    setItems(initialItems);
                }
            } catch (err) {
                console.error("Failed to fetch inventory for modal:", err);
            }
        };

        fetchInventory();
    }, [leaderId, isOpen]);

    const updateItem = (index: number, field: keyof SaleItem, value: number) => {
        const newItems = [...items];
        const val = Math.max(0, value);

        newItems[index] = { ...newItems[index], [field]: val };
        setItems(newItems);
    };

    const totalSales = items.reduce((sum, item) => sum + (item.qty * item.price), 0);

    const uploadFile = async (file: File) => {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${leaderId}/${fileName}`;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('path', filePath);

        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to upload proof');
        }

        return { publicUrl: data.publicUrl, hash: data.hash };
    };

    const hasOversell = items.some(item => {
        if (item.qty <= 0) return false;
        return inventoryMap && item.qty > (inventoryMap[item.name] || 0);
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!leaderId || !file || hasOversell) return;

        setStep('submitting');
        setErrorMessage("");

        try {
            // 0. Final Inventory Check
            for (const item of items) {
                if (item.qty > 0) {
                    const stock = inventoryMap[item.name] || 0;
                    if (item.qty > stock) {
                        setErrorMessage(`Oversell Detected! You only have ${stock} units of ${item.name} remaining.`);
                        setStep('error');
                        return;
                    }
                }
            }

            // 1. Upload File
            const uploadResult = await uploadFile(file);

            // 2. Prepare Data
            const payload = {
                leader_id: leaderId,
                payment_type: "digital",
                claimed_amount: totalSales,
                items: items
                    .filter(i => i.qty > 0)
                    .map((item) => ({
                        product_name: item.name,
                        qty: item.qty,
                        price: item.price
                    })),
                screenshots: [
                    {
                        url: uploadResult.publicUrl,
                        hash: uploadResult.hash
                    }
                ]
            };

            // 3. Submit to API
            const response = await fetch('/api/submission/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok) throw new Error(result.error || "Submission failed");

            // 4. Success
            setStep('success');
            setTimeout(() => {
                onClose();
                setTimeout(() => {
                    setStep('form');
                    setItems(items => items.map(item => ({ ...item, qty: 0, price: 0 })));
                    setFile(null);
                }, 500);
            }, 3000);

        } catch (err: any) {
            console.error("Submission Error:", err);
            setErrorMessage(err.message || "Failed to submit sales.");
            setStep('error');
        }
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
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-2xl bg-[#0d0e12] border border-white/10 rounded-[32px] md:rounded-[48px] overflow-hidden shadow-[0_0_100px_rgba(255,0,127,0.15)] max-h-[90vh] md:max-h-[85vh] flex flex-col"
                    >
                        {/* Top Accent Line */}
                        <div className="h-2 w-full bg-gradient-to-r from-accent-pink to-accent-red shrink-0" />

                        <div className="p-6 md:p-10 flex flex-col h-full overflow-hidden">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-6 md:mb-10 shrink-0">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 text-accent-pink mb-1 md:mb-2">
                                        <Send className="w-4 h-4 md:w-5 md:h-5" />
                                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] truncate">Sales Finalization Protocol</span>
                                    </div>
                                    <h2 className="text-xl md:text-3xl font-black text-white uppercase tracking-tight truncate">Submit Sales Manifest</h2>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2.5 md:p-3 rounded-xl md:rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors shrink-0"
                                >
                                    <X className="w-4 h-4 md:w-5 md:h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <AnimatePresence mode="wait">
                                    {step === 'form' && (
                                        <motion.div
                                            key="form"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            className="space-y-8"
                                        >
                                            {/* Items Table */}
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">Inventory Manifest Control</span>
                                                </div>

                                                <div className="space-y-3 max-h-[250px] md:max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                                    {items.map((item, idx) => (
                                                        <motion.div
                                                            key={idx}
                                                            initial={{ opacity: 0, scale: 0.95 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            className="flex gap-4 items-center group"
                                                        >
                                                            <div className="flex-1 bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
                                                                <div className="flex-[2] space-y-1">
                                                                    <div className="flex justify-between items-center">
                                                                        <label className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest block">Product Category</label>
                                                                        {inventoryMap && (
                                                                            <span className="text-[8px] font-bold text-slate-500 uppercase">
                                                                                Stock: {inventoryMap[item.name] || 0}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <input
                                                                        readOnly
                                                                        type="text"
                                                                        value={item.name}
                                                                        className="w-full bg-transparent border-none p-0 text-xs md:text-sm font-bold text-accent-pink/80 cursor-default focus:ring-0"
                                                                    />
                                                                </div>
                                                                <div className="flex flex-row md:contents gap-4">
                                                                    <div className="flex-1 space-y-1 md:border-l md:border-white/5 md:pl-4">
                                                                        <div className="flex justify-between items-center">
                                                                            <label className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest block">Units</label>
                                                                            {inventoryMap && item.qty > (inventoryMap[item.name] || 0) && (
                                                                                <span className="md:hidden text-[8px] font-black text-red-500 uppercase">Error</span>
                                                                            )}
                                                                        </div>
                                                                        <input
                                                                            required
                                                                            type="number"
                                                                            min="0"
                                                                            value={item.qty}
                                                                            onChange={(e) => updateItem(idx, 'qty', parseInt(e.target.value) || 0)}
                                                                            className={`w-full bg-transparent border-none p-0 text-xs md:text-sm font-bold focus:ring-0 no-spinner ${inventoryMap && item.qty > (inventoryMap[item.name] || 0)
                                                                                ? "text-red-500" : "text-white"
                                                                                }`}
                                                                        />
                                                                    </div>
                                                                    <div className="flex-1 space-y-1 border-l border-white/5 pl-4">
                                                                        <label className="text-[8px] md:text-[9px] font-black text-slate-600 uppercase tracking-widest block">Unit Price</label>
                                                                        <div className="flex items-center gap-1">
                                                                            <span className="text-[10px] md:text-xs font-bold text-accent-pink italic">₹</span>
                                                                            <input
                                                                                required
                                                                                type="number"
                                                                                min="0"
                                                                                value={item.price}
                                                                                onChange={(e) => updateItem(idx, 'price', parseInt(e.target.value) || 0)}
                                                                                className="w-full bg-transparent border-none p-0 text-xs md:text-sm font-bold text-white focus:ring-0 no-spinner"
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Total and Upload Section */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 items-stretch pt-2">
                                                {/* Upload */}
                                                <div className="flex flex-col h-full space-y-3">
                                                    <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block">Secured Verification Proof</span>
                                                    <div
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className={`relative flex-1 p-6 md:p-8 rounded-[24px] md:rounded-[32px] border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-2 md:gap-3 ${file ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/10 hover:border-accent-pink/50 hover:bg-white/[0.02]'}`}
                                                    >
                                                        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center transition-colors ${file ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-600'}`}>
                                                            {file ? <FileText className="w-5 h-5 md:w-6 md:h-6" /> : <Upload className="w-5 h-5 md:w-6 md:h-6" />}
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="text-[11px] md:text-xs font-bold text-slate-300 px-2 line-clamp-1">
                                                                {file ? file.name : "Attach Ledger Proof"}
                                                            </p>
                                                            <p className="text-[8px] md:text-[9px] text-slate-600 font-black uppercase tracking-[0.2em] mt-1">
                                                                {file ? "Encrypted & Ready" : "PDF / JPG / PNG Max 5MB"}
                                                            </p>
                                                        </div>
                                                        <input
                                                            type="file"
                                                            ref={fileInputRef}
                                                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                                                            className="hidden"
                                                            accept=".pdf,.jpg,.jpeg,.png"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Summary */}
                                                <div className="flex flex-col h-full space-y-3">
                                                    <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block">Settlement Aggregation</span>
                                                    <div className="flex-1 flex flex-col gap-4">
                                                        <div className="flex-1 p-6 md:p-8 rounded-[24px] md:rounded-[32px] bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 flex flex-col justify-center">
                                                            <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Total Valuation</span>
                                                            <div className="text-3xl md:text-4xl font-black text-white flex items-baseline gap-1">
                                                                <span className="text-base md:text-lg font-bold text-accent-pink italic">₹</span>
                                                                <span>{totalSales.toLocaleString('en-IN')}</span>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="submit"
                                                            disabled={totalSales === 0 || !file || hasOversell}
                                                            className={`w-full py-4 md:py-5 rounded-2xl md:rounded-[24px] font-black text-xs md:text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${totalSales > 0 && file && !hasOversell
                                                                ? "bg-accent-pink text-white shadow-[0_15px_30px_rgba(255,0,127,0.3)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                                                                : "bg-white/5 text-slate-600 cursor-not-allowed border border-white/5"
                                                                }`}
                                                        >
                                                            {!file ? (
                                                                <>
                                                                    <Upload className="w-4 h-4 md:w-5 md:h-5" />
                                                                    Verify Proof
                                                                </>
                                                            ) : totalSales === 0 ? (
                                                                <>
                                                                    <Package className="w-4 h-4 md:w-5 md:h-5" />
                                                                    Pending Items
                                                                </>
                                                            ) : hasOversell ? (
                                                                <>
                                                                    <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-red-500" />
                                                                    Stock Alert
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
                                                                    Commit Sale
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 'submitting' && (
                                        <motion.div
                                            key="submitting"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="py-20 flex flex-col items-center justify-center text-center"
                                        >
                                            <div className="relative mb-8">
                                                <div className="absolute inset-0 bg-accent-pink/30 blur-3xl rounded-full animate-pulse" />
                                                <div className="relative w-24 h-24 border-4 border-accent-pink/20 border-t-accent-pink rounded-full animate-spin" />
                                            </div>
                                            <h3 className="text-2xl font-black text-white uppercase tracking-widest">Verifying Transaction</h3>
                                            <p className="text-slate-500 font-medium mt-2 italic">Cross-referencing ledger entries with payment manifest...</p>
                                        </motion.div>
                                    )}

                                    {step === 'error' && (
                                        <motion.div
                                            key="error"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="py-12 flex flex-col items-center"
                                        >
                                            <div className="w-32 h-32 rounded-full bg-red-500/20 flex items-center justify-center mb-8 relative">
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    transition={{ type: "spring", damping: 12 }}
                                                >
                                                    <AlertCircle className="w-16 h-16 text-red-500" />
                                                </motion.div>
                                            </div>

                                            <div className="text-center space-y-4">
                                                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Submission Failed</h3>
                                                <p className="text-slate-400 max-w-sm mx-auto">{errorMessage}</p>
                                                <button
                                                    onClick={() => setStep('form')}
                                                    className="mt-4 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold"
                                                >
                                                    Try Again
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 'success' && (
                                        <motion.div
                                            key="success"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="py-10 md:py-12 flex flex-col items-center"
                                        >
                                            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6 md:mb-8 relative">
                                                <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full animate-pulse" />
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    transition={{ type: "spring", damping: 12 }}
                                                >
                                                    <CheckCircle2 className="w-12 h-12 md:w-16 md:h-16 text-emerald-400" />
                                                </motion.div>
                                            </div>

                                            <div className="text-center space-y-4 px-2">
                                                <div className="space-y-1">
                                                    <span className="text-[9px] md:text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] md:tracking-[0.4em]">Settlement Secured</span>
                                                    <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">Manifest Synchronized</h3>
                                                </div>

                                                <div className="max-w-xs mx-auto p-4 rounded-2xl bg-white/5 border border-white/5 flex gap-4 items-center">
                                                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-accent-pink/10 flex items-center justify-center shrink-0">
                                                        <Package className="w-5 h-5 md:w-6 md:h-6 text-accent-pink" />
                                                    </div>
                                                    <div className="text-left min-w-0">
                                                        <p className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest">Global Entry ID</p>
                                                        <p className="text-xs md:text-sm font-black text-white uppercase truncate">SALE-{Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
                                                    </div>
                                                </div>

                                                <p className="text-slate-500 text-[11px] md:text-xs font-medium max-w-sm mx-auto italic mt-4 leading-relaxed">
                                                    The transaction manifest has been committed to the global ledger. Profit calculations will update in real-time across all operational nodes.
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
